import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { assert } from 'chai';
import { isArazzoSpecification1Element } from '@speclynx/apidom-ns-arazzo-1';
import { isOpenApi3_0Element } from '@speclynx/apidom-ns-openapi-3-0';

import { DocumentRegistry, ArazzoDocument, OpenAPIDocument } from '../../src/index.ts';
import InvalidEntryDocumentError from '../../src/errors/InvalidEntryDocumentError.ts';
import UnmatchedProviderError from '../../src/errors/UnmatchedProviderError.ts';
import type APIDocument from '../../src/document/APIDocument.ts';
import type DocumentRegistryProvider from '../../src/registry/providers/DocumentRegistryProvider.ts';
import { MAX_DOCUMENT_REGISTRY_SIZE } from '../../src/constants.ts';

const deferred = <T>() => {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturePath = path.join(__dirname, '..', 'fixtures', 'petstore-order-workflow.arazzo.yaml');
const openapiFixturePath = path.join(__dirname, '..', 'fixtures', 'petstore.openapi.json');
const externalPathItemFixturePath = path.join(
  __dirname,
  '..',
  'fixtures',
  'external-pathitem',
  'workflow.arazzo.yaml',
);

describe('DocumentRegistry', function () {
  context('acquireEntryDocument', function () {
    specify('should acquire and return an ArazzoDocument', async function () {
      const registry = new DocumentRegistry();
      const doc = await registry.acquireEntryDocument(fixturePath);

      assert.instanceOf(doc, ArazzoDocument);
    });

    specify('should mark the document as entry', async function () {
      const registry = new DocumentRegistry();
      const doc = await registry.acquireEntryDocument(fixturePath);

      assert.isTrue(doc.isEntry);
    });

    specify('should set the entry document on the registry', async function () {
      const registry = new DocumentRegistry();
      await registry.acquireEntryDocument(fixturePath);

      assert.instanceOf(registry.entryDocument, ArazzoDocument);
      assert.isTrue(registry.entryDocument!.isEntry);
    });

    specify('should contain Arazzo specification in parseResult', async function () {
      const registry = new DocumentRegistry();
      const doc = await registry.acquireEntryDocument(fixturePath);

      assert.isTrue(isArazzoSpecification1Element(doc.parseResult.api));
    });

    specify('should build a workflow index', async function () {
      const registry = new DocumentRegistry();
      const doc = await registry.acquireEntryDocument(fixturePath);

      assert.deepEqual(Object.fromEntries(doc.workflowIndex), {
        authenticateAndOrderPet: '/workflows/0',
      });
    });
  });

  context('acquire', function () {
    specify('should share a canonical URI acquisition and its document', async function () {
      const loading = deferred<APIDocument>();
      const entered = deferred<void>();
      const document = {} as APIDocument;
      let calls = 0;
      const provider: DocumentRegistryProvider = {
        canProvide: async () => true,
        provide: async () => {
          calls += 1;
          entered.resolve();
          return loading.promise;
        },
      };
      const registry = new DocumentRegistry({ providers: [provider] });
      const first = registry.acquire('https://example.test/spec.yaml#first');
      await entered.promise;
      const second = registry.acquire('https://example.test/spec.yaml#second');
      loading.resolve(document);

      const [firstDocument, secondDocument] = await Promise.all([first, second]);
      assert.strictEqual(calls, 1);
      assert.strictEqual(firstDocument, secondDocument);
      assert.strictEqual(firstDocument, document);
      assert.strictEqual(await registry.acquire('https://example.test/spec.yaml'), document);
      assert.strictEqual(calls, 1);
    });

    specify('should load different URIs independently', async function () {
      const loads = new Map<string, ReturnType<typeof deferred<APIDocument>>>();
      const bothEntered = deferred<void>();
      const provider: DocumentRegistryProvider = {
        canProvide: async () => true,
        provide: async (uri) => {
          const loading = deferred<APIDocument>();
          loads.set(uri, loading);
          if (loads.size === 2) bothEntered.resolve();
          return loading.promise;
        },
      };
      const registry = new DocumentRegistry({ providers: [provider] });
      const first = registry.acquire('https://example.test/first');
      const second = registry.acquire('https://example.test/second');
      await bothEntered.promise;
      const firstDocument = {} as APIDocument;
      const secondDocument = {} as APIDocument;
      loads.get('https://example.test/first')!.resolve(firstDocument);
      loads.get('https://example.test/second')!.resolve(secondDocument);

      assert.strictEqual(await first, firstDocument);
      assert.strictEqual(await second, secondDocument);
      assert.strictEqual(loads.size, 2);
    });

    specify('should propagate a shared failure and allow retry', async function () {
      const loading = deferred<APIDocument>();
      const entered = deferred<void>();
      const failure = new Error('provider failed');
      const document = {} as APIDocument;
      let calls = 0;
      const provider: DocumentRegistryProvider = {
        canProvide: async () => true,
        provide: async () => {
          calls += 1;
          if (calls === 1) {
            entered.resolve();
            return loading.promise;
          }
          return document;
        },
      };
      const registry = new DocumentRegistry({ providers: [provider] });
      const first = registry.acquire('https://example.test/spec');
      await entered.promise;
      const second = registry.acquire('https://example.test/spec');
      loading.reject(failure);

      const results = await Promise.allSettled([first, second]);
      assert.deepEqual(results, [
        { status: 'rejected', reason: failure },
        { status: 'rejected', reason: failure },
      ]);
      assert.strictEqual(calls, 1);
      assert.strictEqual(await registry.acquire('https://example.test/spec'), document);
      assert.strictEqual(calls, 2);
    });

    specify('should not recache an acquisition cleared while loading', async function () {
      const loading = deferred<APIDocument>();
      const entered = deferred<void>();
      let calls = 0;
      const provider: DocumentRegistryProvider = {
        canProvide: async () => true,
        provide: async () => {
          calls += 1;
          if (calls === 1) {
            entered.resolve();
            return loading.promise;
          }
          return {} as APIDocument;
        },
      };
      const registry = new DocumentRegistry({ providers: [provider] });
      const first = registry.acquire('https://example.test/spec');
      await entered.promise;
      registry.clear();
      loading.resolve({} as APIDocument);
      await first;

      assert.isUndefined(registry.get('https://example.test/spec'));
      await registry.acquire('https://example.test/spec');
      assert.strictEqual(calls, 2);
    });

    specify('should retain LRU eviction for completed documents', async function () {
      let calls = 0;
      const provider: DocumentRegistryProvider = {
        canProvide: async () => true,
        provide: async () => {
          calls += 1;
          return {} as APIDocument;
        },
      };
      const registry = new DocumentRegistry({ providers: [provider] });
      const uri = (index: number) => `https://example.test/spec-${index}`;
      for (let index = 0; index < MAX_DOCUMENT_REGISTRY_SIZE; index += 1) {
        await registry.acquire(uri(index));
      }
      const retained = registry.get(uri(0));
      await registry.acquire(uri(MAX_DOCUMENT_REGISTRY_SIZE));

      assert.strictEqual(registry.get(uri(0)), retained);
      assert.isUndefined(registry.get(uri(1)));
      assert.strictEqual(calls, MAX_DOCUMENT_REGISTRY_SIZE + 1);
    });

    specify('should return cached document on second call', async function () {
      const registry = new DocumentRegistry();
      const doc1 = await registry.acquireEntryDocument(fixturePath);
      const doc2 = await registry.acquire(fixturePath);

      assert.strictEqual(doc1, doc2);
    });

    context('given entry document with OpenAPI source description', function () {
      specify('should acquire OpenAPI source document', async function () {
        const registry = new DocumentRegistry();
        const entryDoc = await registry.acquireEntryDocument(fixturePath);
        const sourceURI = entryDoc.resolveSourceDescriptionURI('petstoreAPI');
        const sourceDoc = await registry.acquire(sourceURI!);

        assert.instanceOf(sourceDoc, OpenAPIDocument);
      });

      specify('should contain OpenAPI specification in parseResult', async function () {
        const registry = new DocumentRegistry();
        const entryDoc = await registry.acquireEntryDocument(fixturePath);
        const sourceURI = entryDoc.resolveSourceDescriptionURI('petstoreAPI')!;
        const sourceDoc = await registry.acquire(sourceURI);

        assert.isTrue(isOpenApi3_0Element(sourceDoc.parseResult.api));
      });

      specify('should build an operation index', async function () {
        const registry = new DocumentRegistry();
        const entryDoc = await registry.acquireEntryDocument(fixturePath);
        const sourceURI = entryDoc.resolveSourceDescriptionURI('petstoreAPI');
        const sourceDoc = (await registry.acquire(sourceURI!)) as OpenAPIDocument;

        assert.deepEqual(Object.fromEntries(sourceDoc.operationIndex), {
          updatePet: '/paths/~1pet/put',
          addPet: '/paths/~1pet/post',
          findPetsByStatus: '/paths/~1pet~1findByStatus/get',
          findPetsByTags: '/paths/~1pet~1findByTags/get',
          getPetById: '/paths/~1pet~1{petId}/get',
          updatePetWithForm: '/paths/~1pet~1{petId}/post',
          deletePet: '/paths/~1pet~1{petId}/delete',
          uploadFile: '/paths/~1pet~1{petId}~1uploadImage/post',
          getInventory: '/paths/~1store~1inventory/get',
          placeOrder: '/paths/~1store~1order/post',
          getOrderById: '/paths/~1store~1order~1{orderId}/get',
          deleteOrder: '/paths/~1store~1order~1{orderId}/delete',
          createUser: '/paths/~1user/post',
          createUsersWithListInput: '/paths/~1user~1createWithList/post',
          loginUser: '/paths/~1user~1login/get',
          logoutUser: '/paths/~1user~1logout/get',
          getUserByName: '/paths/~1user~1{username}/get',
          updateUser: '/paths/~1user~1{username}/put',
          deleteUser: '/paths/~1user~1{username}/delete',
        });
      });
    });
  });

  context('resolveSourceDescriptionURI', function () {
    specify('should resolve known source description to absolute path', async function () {
      const registry = new DocumentRegistry();
      const entryDoc = await registry.acquireEntryDocument(fixturePath);
      const sourceURI = entryDoc.resolveSourceDescriptionURI('petstoreAPI');

      assert.strictEqual(sourceURI, openapiFixturePath);
    });

    specify('should return undefined for unknown source description', async function () {
      const registry = new DocumentRegistry();
      const entryDoc = await registry.acquireEntryDocument(fixturePath);
      const sourceURI = entryDoc.resolveSourceDescriptionURI('nonExistent');

      assert.isUndefined(sourceURI);
    });
  });

  context('acquireEntryDocument with non-Arazzo document', function () {
    specify('should throw InvalidEntryDocumentError', async function () {
      const registry = new DocumentRegistry();

      try {
        await registry.acquireEntryDocument(openapiFixturePath);
        assert.fail('Expected InvalidEntryDocumentError to be thrown');
      } catch (error) {
        assert.instanceOf(error, InvalidEntryDocumentError);
      }
    });
  });

  context('acquire with unsupported document', function () {
    specify('should throw UnmatchedProviderError', async function () {
      const registry = new DocumentRegistry();
      const unsupportedPath = path.join(__dirname, '..', 'fixtures', 'unsupported.txt');

      try {
        await registry.acquire(unsupportedPath);
        assert.fail('Expected UnmatchedProviderError to be thrown');
      } catch (error) {
        assert.instanceOf(error, UnmatchedProviderError);
      }
    });
  });

  context('clear', function () {
    specify('should remove all documents', async function () {
      const registry = new DocumentRegistry();
      await registry.acquireEntryDocument(fixturePath);

      registry.clear();

      assert.isUndefined(registry.entryDocument);
    });
  });

  context('given OpenAPI source with external PathItem $ref', function () {
    specify(
      'should include operations from external path item in operation index',
      async function () {
        const registry = new DocumentRegistry();
        const entryDoc = await registry.acquireEntryDocument(externalPathItemFixturePath);
        const sourceURI = entryDoc.resolveSourceDescriptionURI('testAPI')!;
        const sourceDoc = (await registry.acquire(sourceURI)) as OpenAPIDocument;

        assert.deepEqual(Object.fromEntries(sourceDoc.operationIndex), {
          listPets: '/paths/~1pets/get',
          createPet: '/paths/~1pets/post',
          getPetById: '/paths/~1pets~1{petId}/get',
        });
      },
    );
  });
});
