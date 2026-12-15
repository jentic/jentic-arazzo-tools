import nameRequiredLint from './name--required.ts';
import nameTypeLint from './name--type.ts';
import inTypeLint from './in--type.ts';
import inEqualsLint from './in--equals.ts';
import valueRequiredLint from './value--required.ts';
import valueRuntimeExpressionLint from './value--runtime-expression.ts';
import parameterUniqueLint from './unique.ts';
import allowedFieldsLint from './allowed-fields.ts';
import type { LinterMeta } from '@speclynx/api-languageservice';

// the language service also applies Parameter rules to Reusable Objects that reference a
// parameter (`referenced-element` metadata); those are validated by the Reusable rules instead
const skipReusableReferences = (lint: LinterMeta): LinterMeta => ({
  ...lint,
  conditions: [
    ...(lint.conditions ?? []),
    { function: 'apilintArazzoIsReusableElement', negate: true },
  ],
});

// structural rules only: the runtime expression check still applies to reusable overrides
const structuralLints = [
  nameRequiredLint,
  nameTypeLint,
  parameterUniqueLint,
  inTypeLint,
  inEqualsLint,
  valueRequiredLint,
  valueRuntimeExpressionLint,
  allowedFieldsLint,
].map(skipReusableReferences);

const lints = [...structuralLints, valueRuntimeExpressionLint];

export default lints;
