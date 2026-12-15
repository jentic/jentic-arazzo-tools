# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [1.0.0-alpha.37](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.36...v1.0.0-alpha.37) (2026-12-15)

**Note:** Version bump only for package @jentic/arazzo-ui

# [1.0.0-alpha.36](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.35...v1.0.0-alpha.36) (2026-12-14)

### Bug Fixes

- **ui:** choose loop-back edges by cycle instead of DFS order ([cfe54e0](https://github.com/jentic/jentic-arazzo-tools/commit/cfe54e020eb04a634f16eb35216a8e836e5656e2))
- **ui:** classify loop-backs by dominance and branch ancestry ([b5227b2](https://github.com/jentic/jentic-arazzo-tools/commit/b5227b2a95568d9bef5daf8db5b8e3bd0277b5a2))
- **ui:** estimate heights for promoted external workflow nodes ([421d92b](https://github.com/jentic/jentic-arazzo-tools/commit/421d92b36e48f7cd3f4cfcfc7f16573bd23ad261))
- **ui:** exclude self-loop targets from main node promotion ([9d6ae06](https://github.com/jentic/jentic-arazzo-tools/commit/9d6ae06afafbcc17e35b65ecf43654f159cc4978))
- **ui:** handle empty lanes in sequential edge routing ([f70088f](https://github.com/jentic/jentic-arazzo-tools/commit/f70088f6c6396be9e9d74cfcfbcb8bb952e793eb))
- **ui:** include return-path targets in edge collision checks ([6f62235](https://github.com/jentic/jentic-arazzo-tools/commit/6f6223555be85ef26bee17bdd54da7232a1edf8f))
- **ui:** keep branch-to-join edges when selecting loop-backs ([f2ed740](https://github.com/jentic/jentic-arazzo-tools/commit/f2ed740e427160f79817e3be97dce35a56e6d84a))
- **ui:** keep left-routed edges out of a sibling target card ([e1999f5](https://github.com/jentic/jentic-arazzo-tools/commit/e1999f5e7c259c42eeecb412e348b2c60c7a62bf))
- **ui:** preserve branch-to-join edges when scoring loop-backs ([bf599c5](https://github.com/jentic/jentic-arazzo-tools/commit/bf599c50cdd9e6fba9716529f3f5ec173ddfcf15))
- **ui:** rank loop-backs by dominance and route around branch cards ([1aaaa87](https://github.com/jentic/jentic-arazzo-tools/commit/1aaaa87d24c26834d1dbf94f16286d7cde4bc877))
- **ui:** route backward edges to top handles around obstacles ([5b84aeb](https://github.com/jentic/jentic-arazzo-tools/commit/5b84aeb734a9e6a5d1c7818f3f66928388075010))
- **ui:** route failure edges past sibling cards ([2e4ac4f](https://github.com/jentic/jentic-arazzo-tools/commit/2e4ac4f0161b42acfde0f79631d543e5e9f98893))
- **ui:** route multi-row sequential edges around intervening cards ([92fe9da](https://github.com/jentic/jentic-arazzo-tools/commit/92fe9da22435b88cc9e85512e3aac2ce3935c718))
- **ui:** select loop-backs by path ancestry ([3cd210e](https://github.com/jentic/jentic-arazzo-tools/commit/3cd210eb69a88eb0adb4258b23c4af7a1b143061))
- **ui:** select loop-backs by traversal from the entry ([8ba71dc](https://github.com/jentic/jentic-arazzo-tools/commit/8ba71dc03e029b7410361426565519643cd8eb0f))

### Features

- **ui:** show workflow branches side by side ([c1c12e4](https://github.com/jentic/jentic-arazzo-tools/commit/c1c12e4936cb245242c452648503f2c19312f377))

# [1.0.0-alpha.35](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.34...v1.0.0-alpha.35) (2026-12-10)

### Bug Fixes

- **ui:** add url field focus ring and visible border ([1a2c1cd](https://github.com/jentic/jentic-arazzo-tools/commit/1a2c1cd5add4c9806d671b9d7db42d0693a68dc8)), closes [#7a8a84](https://github.com/jentic/jentic-arazzo-tools/issues/7a8a84)
- **ui:** border mermaid note tiles in black instead of blue ([9ac7c49](https://github.com/jentic/jentic-arazzo-tools/commit/9ac7c49063a5e16fd5a4addee7fbb45922090d16))
- **ui:** cancel stale diagnostic highlight callbacks ([cef0417](https://github.com/jentic/jentic-arazzo-tools/commit/cef0417699fca1427c290f1c0fcc80efb5620b50))
- **ui:** clear severity when a diagnostic highlight ends ([bcc3c05](https://github.com/jentic/jentic-arazzo-tools/commit/bcc3c05115a6253a150e03f258dac80f6e958dd3))
- **ui:** color step parameter names in docs dark ([f46eb50](https://github.com/jentic/jentic-arazzo-tools/commit/f46eb506936ae6fd1b736e9cd646255635f3c484))
- **ui:** darken sequential edges to meet 3:1 graphics contrast ([80506af](https://github.com/jentic/jentic-arazzo-tools/commit/80506af7851a3e8b675c7f6a17bf1933dfd3deff)), closes [#fbfaf9](https://github.com/jentic/jentic-arazzo-tools/issues/fbfaf9)
- **ui:** encode diagnostic paths with lone surrogates ([59ae695](https://github.com/jentic/jentic-arazzo-tools/commit/59ae695b034a929ea74794b198dc846df9573a74))
- **ui:** give PATCH pills a distinct orange from PUT ([ed611c0](https://github.com/jentic/jentic-arazzo-tools/commit/ed611c0032239fc396630d98ee59e1bc7f966b41)), closes [#8e5a0](https://github.com/jentic/jentic-arazzo-tools/issues/8e5a0) [#b3450](https://github.com/jentic/jentic-arazzo-tools/issues/b3450)
- **ui:** give workflow tabs room for long workflow ids ([1cd2b99](https://github.com/jentic/jentic-arazzo-tools/commit/1cd2b99f93977ea6274d1d7e307b6e367507a843))
- **ui:** guard operation label parsing against non-string refs ([85e405f](https://github.com/jentic/jentic-arazzo-tools/commit/85e405fd889c2501cc4be6b8e4038305bf582227))
- **ui:** handle Cmd+scroll zoom in unfocused diagrams ([ec6d937](https://github.com/jentic/jentic-arazzo-tools/commit/ec6d937444cd99bea9206ec8da09950e1a9c3754))
- **ui:** label operationPath steps by their decoded path ([783d04a](https://github.com/jentic/jentic-arazzo-tools/commit/783d04a302b09c8590a4db93ee5e47cec80674a8))
- **ui:** let nested viewers inherit outer theme overrides ([a678ea9](https://github.com/jentic/jentic-arazzo-tools/commit/a678ea9d8bca5d99c6f20dd9585b5f7ae32bea71))
- **ui:** lighten pop-up backdrop ([7c03af7](https://github.com/jentic/jentic-arazzo-tools/commit/7c03af77e82ef035c265c496cc373a9dd5bd00e3))
- **ui:** make the flowchart start label readable ([e6681d8](https://github.com/jentic/jentic-arazzo-tools/commit/e6681d80c26d132070205df9dc07ce812223ac12))
- **ui:** match diagram step operation label to docs ([c49c40c](https://github.com/jentic/jentic-arazzo-tools/commit/c49c40c329e637bb982b82415ff6e003f2387952))
- **ui:** match validation colors to existing badges and tags ([db8c675](https://github.com/jentic/jentic-arazzo-tools/commit/db8c675dba2e52b200015fcd2fc95e89b0bdd1c4))
- **ui:** mount request body dialogs in their owning viewer ([2ce2254](https://github.com/jentic/jentic-arazzo-tools/commit/2ce225494ce4071e332f2ffdb08bb65441caee44))
- **ui:** move focus to the diagnostic destination ([aa80734](https://github.com/jentic/jentic-arazzo-tools/commit/aa8073449df4a358083211f2359bc77318333910))
- **ui:** move validation notes onto brand tokens ([b85c8bf](https://github.com/jentic/jentic-arazzo-tools/commit/b85c8bf85963e44abcc302c8ac842ad6ea0cd554))
- **ui:** raise contrast of orange and success text ([29262be](https://github.com/jentic/jentic-arazzo-tools/commit/29262bec7cd3486d8ee1475d5f2778fe3901755c)), closes [#d48611](https://github.com/jentic/jentic-arazzo-tools/issues/d48611) [#8e5a0](https://github.com/jentic/jentic-arazzo-tools/issues/8e5a0) [#0c8d5](https://github.com/jentic/jentic-arazzo-tools/issues/0c8d5) [#06744](https://github.com/jentic/jentic-arazzo-tools/issues/06744)
- **ui:** raise contrast of retry badges ([1d7179c](https://github.com/jentic/jentic-arazzo-tools/commit/1d7179c5acdbfcebe5f20d5bfef0c4f9f966dd99)), closes [#bd770](https://github.com/jentic/jentic-arazzo-tools/issues/bd770) [#8e5a0](https://github.com/jentic/jentic-arazzo-tools/issues/8e5a0)
- **ui:** replace leftover blue with brand colors ([136bacd](https://github.com/jentic/jentic-arazzo-tools/commit/136bacd9370680b2c1efaab6e757b21df0a3c917))
- **ui:** require diagram focus for the F shortcut ([7b86dab](https://github.com/jentic/jentic-arazzo-tools/commit/7b86dabf5fe140e65de9a27c3c402685bb88d8a1))
- **ui:** set heading font on drop overlay ([a532bec](https://github.com/jentic/jentic-arazzo-tools/commit/a532bec569d4b033283dfa9eb4b06b7058bb759e))
- **ui:** show runtime expressions in neutral teal ([a943c47](https://github.com/jentic/jentic-arazzo-tools/commit/a943c47397ff9da64f3370537ff1b05da8d6cd58)), closes [#305256](https://github.com/jentic/jentic-arazzo-tools/issues/305256)
- **ui:** soften sequence diagram note borders ([704046c](https://github.com/jentic/jentic-arazzo-tools/commit/704046c2a5b3a68e84be4db4722f32990b4bb34c))
- **ui:** split docs inline code into names and values ([f0f089f](https://github.com/jentic/jentic-arazzo-tools/commit/f0f089f245e48f0874334de6bc757d6dcbd2b8e1))
- **ui:** style goto pills like the view button ([93441ac](https://github.com/jentic/jentic-arazzo-tools/commit/93441acfcd838d79db286c665eab8d80cb21455a))
- **ui:** tint selected diagram nodes light green instead of blue ([311a9ff](https://github.com/jentic/jentic-arazzo-tools/commit/311a9ff68fb0a4528fbb987d28097f57837e8109))
- **ui:** underline the selected workflow tab in black ([8e9f078](https://github.com/jentic/jentic-arazzo-tools/commit/8e9f078fb7adf3acea816a78f0922c46b929b414))
- **ui:** use darker secondary grey for small text ([6ac3ac6](https://github.com/jentic/jentic-arazzo-tools/commit/6ac3ac625c81fd4b2b08879994a8fa763e86a855)), closes [#5a6b65](https://github.com/jentic/jentic-arazzo-tools/issues/5a6b65)

### Features

- **ui:** add a navigation help dialog to the diagram toolbar ([54a045a](https://github.com/jentic/jentic-arazzo-tools/commit/54a045a6b1987f7afb8c88b259943535bbaf71db))
- **ui:** add badge and validation highlight theme tokens ([db65926](https://github.com/jentic/jentic-arazzo-tools/commit/db65926ae2b9b14fbdd1076cbb35a4266bd65a16))
- **ui:** add F keybinding to fit the diagram to view ([3f4f45c](https://github.com/jentic/jentic-arazzo-tools/commit/3f4f45c28f909f4551af432ba765f8672ea37519))
- **ui:** adopt the Jentic OS light color scheme ([124d60a](https://github.com/jentic/jentic-arazzo-tools/commit/124d60a8507753087907c682a18add20b8ae725e)), closes [#d9e3](https://github.com/jentic/jentic-arazzo-tools/issues/d9e3)
- **ui:** jump to and highlight validation diagnostics in docs ([1aada54](https://github.com/jentic/jentic-arazzo-tools/commit/1aada548270ffe37a7b9b292f761526252f4ac5d))
- **ui:** use the Jentic website brand fonts ([c53fc83](https://github.com/jentic/jentic-arazzo-tools/commit/c53fc831e5d0288aba9266d9edb9a004db361d6c))

# [1.0.0-alpha.34](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.33...v1.0.0-alpha.34) (2026-11-18)

### Bug Fixes

- keep the viewer usable when an Arazzo document is invalid ([78309b2](https://github.com/jentic/jentic-arazzo-tools/commit/78309b2c30af26f210ddf75c25ad5f8e696c3882))
- **ui:** align arazzo detection adapters with ApiDOM 7 ([425ba1d](https://github.com/jentic/jentic-arazzo-tools/commit/425ba1db14ec5c96b98652e3136564292aabae25))
- **ui:** detect inline validation input the same way as parseArazzo ([dbf45d3](https://github.com/jentic/jentic-arazzo-tools/commit/dbf45d3db8855e462277eac03832a5f09d4df7ad))
- **ui:** fetch a document once for parsing and validation ([ea7dc48](https://github.com/jentic/jentic-arazzo-tools/commit/ea7dc482dfd2448b5d43432373ed5f132ee4a0b7))
- **ui:** forward Vite options from npm run dev ([744762a](https://github.com/jentic/jentic-arazzo-tools/commit/744762ad7db32b3c4067a3d1b09009635201d413))
- **ui:** keep inline notes on the right step after normalization ([a93abfc](https://github.com/jentic/jentic-arazzo-tools/commit/a93abfc6ee0736bb7d55381349b3d87b249a9e74))
- **ui:** place validation notes correctly and harden invalid input ([cc2e62c](https://github.com/jentic/jentic-arazzo-tools/commit/cc2e62ce1d9f647374f99fe07083d36bfc4da53d))
- **ui:** skip non-array step lists when collecting inline notes ([f36f371](https://github.com/jentic/jentic-arazzo-tools/commit/f36f3712aafe7621be001b8bf27af698f3499f88))
- **ui:** time out document fetches and validate only for docs view ([04e5330](https://github.com/jentic/jentic-arazzo-tools/commit/04e533084f2ad0e4818430dd2de46499128e4f90))

### Features

- **ui:** add option to ignore unsupported Arazzo versions ([30f1c21](https://github.com/jentic/jentic-arazzo-tools/commit/30f1c21f45972739dbb7fd188594983e81d40a71))
- **ui:** add switch to toggle inline validation notes ([015dee6](https://github.com/jentic/jentic-arazzo-tools/commit/015dee64f05d51aef73d6d58fe243f7fa450ade4))
- **ui:** add validation section to docs view ([5c023b9](https://github.com/jentic/jentic-arazzo-tools/commit/5c023b9577b99b8f9d7aa8c44460af24caef3f80))
- **ui:** show validation diagnostics inline in docs view ([96340d6](https://github.com/jentic/jentic-arazzo-tools/commit/96340d670a1122b7ec40ffd1c956c06c649d0417))

# [1.0.0-alpha.33](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.32...v1.0.0-alpha.33) (2026-11-09)

### Bug Fixes

- escape HTML in step header title ([67e1ab5](https://github.com/jentic/jentic-arazzo-tools/commit/67e1ab529d7724850c744c8a54f4bf6ef7c110ec))
- **ui:** account for request body section in node layout ([fa97919](https://github.com/jentic/jentic-arazzo-tools/commit/fa97919d6ee4ef867fe541df15c3201fbacad64f))
- **ui:** display explicit null request body payload ([72df1bb](https://github.com/jentic/jentic-arazzo-tools/commit/72df1bbd64667fb94fe6d50ebe20c5e5e5c30957))
- **ui:** label workflow-referencing steps as Workflow, not Operation ([8fb2bf7](https://github.com/jentic/jentic-arazzo-tools/commit/8fb2bf7eaa7734e4b192a5ba4cb30b3b51290f11))
- **ui:** make petstore sample workflow valid Arazzo ([66afeac](https://github.com/jentic/jentic-arazzo-tools/commit/66afeac732800128bdf17d5eaff35761a81aa49b))
- **ui:** only parse url-encoded strings as form fields ([a2f00e7](https://github.com/jentic/jentic-arazzo-tools/commit/a2f00e7ac63653dd1cbfe5831795fced3d0cdfab))
- **ui:** Remove context and type from successCriteria ([4f7a78d](https://github.com/jentic/jentic-arazzo-tools/commit/4f7a78d2e9dbfe53f21e5c65934a8fc7dc455bce))
- **ui:** render parameters of steps invoking workflows ([7106aa9](https://github.com/jentic/jentic-arazzo-tools/commit/7106aa9759c0a29ce4ded3a5a60532998629cee2))
- **ui:** show bottom border on request body tables ([f0c39d1](https://github.com/jentic/jentic-arazzo-tools/commit/f0c39d18a2949f3f61885abbb291666cafb54d87))
- **ui:** show whole-payload runtime expressions as code in forms ([37b0c89](https://github.com/jentic/jentic-arazzo-tools/commit/37b0c8949159a7cab0e171ec0564c8f4fb68a6da))
- **ui:** style workflow name like operation refs in step description ([025a004](https://github.com/jentic/jentic-arazzo-tools/commit/025a004f3b1e70835b70f29aa51ef425079f1134))
- **ui:** trap focus in request body dialog ([5cebe94](https://github.com/jentic/jentic-arazzo-tools/commit/5cebe94f97166a75d592e98ec3cd476c7c39badd))
- **ui:** use a single color for operation and workflow references ([c41185e](https://github.com/jentic/jentic-arazzo-tools/commit/c41185e0ed450ffc4fb5d72441dd119d484c7a60))

### Features

- **parser:** resolve step HTTP methods with typed OpenAPI APIs ([0795f96](https://github.com/jentic/jentic-arazzo-tools/commit/0795f96d6ca93203d2766b5ee6315502ef6bf989))
- **resolver:** resolve path item refs of source descriptions ([8fca2e7](https://github.com/jentic/jentic-arazzo-tools/commit/8fca2e7b69fa3fb8c7aa79af7f46a8ae81b62e6f))
- **ui:** Add requestBody dialog to diagram view ([a6abe2f](https://github.com/jentic/jentic-arazzo-tools/commit/a6abe2f7b496e2b163044f19c3a0ee4e3d871e64))
- **ui:** Add requestBody to docs view ([5f33e04](https://github.com/jentic/jentic-arazzo-tools/commit/5f33e04f279c0955c06334174f59932cff7c841e))
- **ui:** display requestBody payloads (except forms) as YAML ([3f331d2](https://github.com/jentic/jentic-arazzo-tools/commit/3f331d2288b1a0b71fd2a107f39426eac7f15b43))
- **ui:** Move StepOperation stuff out of arrazo type def ([67cfbe7](https://github.com/jentic/jentic-arazzo-tools/commit/67cfbe7ba8a189171c1063d72ede40a29475ca4d))
- **ui:** render requestBody by content type ([ff75c17](https://github.com/jentic/jentic-arazzo-tools/commit/ff75c17560586ac7eac55f47b1741748d341819a))
- **ui:** Revert unnecessary formatting changes ([7d48e7e](https://github.com/jentic/jentic-arazzo-tools/commit/7d48e7e555280b2092450ff36a8fae1cf48e7683))
- **ui:** show Arazzo logo instead of method badge for workflow steps ([9393386](https://github.com/jentic/jentic-arazzo-tools/commit/939338650c8ffb68a469ed86005ecad248f183f7))
- **ui:** show form requestBody fields and replacements as tables ([52c7bcd](https://github.com/jentic/jentic-arazzo-tools/commit/52c7bcd8dec76576a96a124f3acfa0e7c9b29df6))
- **ui:** show HTTP method of each step's operation ([9671a14](https://github.com/jentic/jentic-arazzo-tools/commit/9671a148440b78f9b51bd1de8915cb3926792919))
- **ui:** Use existing logic in parser for OpenAPI doc parsing ([4b7bf5e](https://github.com/jentic/jentic-arazzo-tools/commit/4b7bf5e4cedfb536b9ba05a83bd4ee1fd699b19b))
- **ui:** Use generic helper to render HTTP method badge ([6ab8cd6](https://github.com/jentic/jentic-arazzo-tools/commit/6ab8cd616c0b202a9584cbe62e956a6171c01b25))
- **ui:** Use sourceDescription.type to check for OpenAPI doc ([f5d4e3f](https://github.com/jentic/jentic-arazzo-tools/commit/f5d4e3f900b94ec586c1f649b762e9f5a1e7c27c))

# [1.0.0-alpha.32](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.31...v1.0.0-alpha.32) (2026-07-21)

**Note:** Version bump only for package @jentic/arazzo-ui

# [1.0.0-alpha.31](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.30...v1.0.0-alpha.31) (2026-05-19)

**Note:** Version bump only for package @jentic/arazzo-ui

# [1.0.0-alpha.30](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.29...v1.0.0-alpha.30) (2026-04-04)

**Note:** Version bump only for package @jentic/arazzo-ui

# [1.0.0-alpha.29](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.28...v1.0.0-alpha.29) (2026-03-19)

### Bug Fixes

- **parser:** avoid dumping entire source document to error ([#176](https://github.com/jentic/jentic-arazzo-tools/issues/176)) ([2e51fde](https://github.com/jentic/jentic-arazzo-tools/commit/2e51fdea7d0d7aa9be0d54ae1df30eee2117fb76))
- **ui:** fix file upload UX accessibility ([#175](https://github.com/jentic/jentic-arazzo-tools/issues/175)) ([704f07e](https://github.com/jentic/jentic-arazzo-tools/commit/704f07e27b4848bd95277944a93e01e205cb9786))

### Features

- **ui:** open local files via CLI in browser ([#177](https://github.com/jentic/jentic-arazzo-tools/issues/177)) ([ef440d3](https://github.com/jentic/jentic-arazzo-tools/commit/ef440d36fdff0f1a1bab2453e57ae1b957f9ccc5)), closes [#144](https://github.com/jentic/jentic-arazzo-tools/issues/144)

# [1.0.0-alpha.28](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.27...v1.0.0-alpha.28) (2026-03-19)

### Features

- **ui:** add support for locale file upload ([#174](https://github.com/jentic/jentic-arazzo-tools/issues/174)) ([2166e3f](https://github.com/jentic/jentic-arazzo-tools/commit/2166e3f42beae19c630b5f1614420ddfd7ced1ee)), closes [#110](https://github.com/jentic/jentic-arazzo-tools/issues/110)

# [1.0.0-alpha.27](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.26...v1.0.0-alpha.27) (2026-03-12)

**Note:** Version bump only for package @jentic/arazzo-ui

# [1.0.0-alpha.26](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.25...v1.0.0-alpha.26) (2026-03-11)

**Note:** Version bump only for package @jentic/arazzo-ui

# [1.0.0-alpha.25](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.24...v1.0.0-alpha.25) (2026-03-11)

**Note:** Version bump only for package @jentic/arazzo-ui

# [1.0.0-alpha.24](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.23...v1.0.0-alpha.24) (2026-03-11)

**Note:** Version bump only for package @jentic/arazzo-ui

# [1.0.0-alpha.23](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.22...v1.0.0-alpha.23) (2026-03-11)

**Note:** Version bump only for package @jentic/arazzo-ui

# [1.0.0-alpha.22](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.21...v1.0.0-alpha.22) (2026-03-10)

### Performance Improvements

- address memory issues with SpecLynx data model ([#124](https://github.com/jentic/jentic-arazzo-tools/issues/124)) ([90ee10d](https://github.com/jentic/jentic-arazzo-tools/commit/90ee10d52dbe7314d7dc2e48e0e656fd74a97cff))

# [1.0.0-alpha.21](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.20...v1.0.0-alpha.21) (2026-02-24)

### Bug Fixes

- **parser:** parse YAML document larger than 32768 lines ([#111](https://github.com/jentic/jentic-arazzo-tools/issues/111)) ([b155660](https://github.com/jentic/jentic-arazzo-tools/commit/b155660a608f4f5a0614cb5b3496bcd28a27a447))

# [1.0.0-alpha.20](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.19...v1.0.0-alpha.20) (2026-02-24)

**Note:** Version bump only for package @jentic/arazzo-ui

# [1.0.0-alpha.19](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.18...v1.0.0-alpha.19) (2026-02-23)

### Bug Fixes

- **arazzo-ui:** fix demo URL ([418982e](https://github.com/jentic/jentic-arazzo-tools/commit/418982e231e83e509e2e0705d9a2029ea639b6ae))

### Features

- **arazoo-ui:** align with Arazzo logo color scheme ([#101](https://github.com/jentic/jentic-arazzo-tools/issues/101)) ([850fdca](https://github.com/jentic/jentic-arazzo-tools/commit/850fdca3d067c28b79b6590ed1cbf449b7d510a1))
- **arazzo-ui:** add CLI for opening any URL from command cli ([#103](https://github.com/jentic/jentic-arazzo-tools/issues/103)) ([6923e7b](https://github.com/jentic/jentic-arazzo-tools/commit/6923e7bdcb62e86266789e18ef6af5dc27459110)), closes [#96](https://github.com/jentic/jentic-arazzo-tools/issues/96)
- **arazzo-ui:** add support for document url query param ([2a1aed6](https://github.com/jentic/jentic-arazzo-tools/commit/2a1aed6cb1f07bcbe9a0cd7fd9d2e04cc27cf599))
- **arazzo-ui:** provide Arazzo favicon ([019b45d](https://github.com/jentic/jentic-arazzo-tools/commit/019b45d42a8746b23e7328d5d03ce9328e82fb70))

# [1.0.0-alpha.18](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.17...v1.0.0-alpha.18) (2026-02-20)

**Note:** Version bump only for package @jentic/arazzo-ui

# [1.0.0-alpha.17](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.16...v1.0.0-alpha.17) (2026-02-20)

### Bug Fixes

- **deps:** use caret ranges for @speclynx/\* dependencies ([#90](https://github.com/jentic/jentic-arazzo-tools/issues/90)) ([2be9f0b](https://github.com/jentic/jentic-arazzo-tools/commit/2be9f0b06a38ee28d3b2ee344ff9a764d2ed3de4))

# [1.0.0-alpha.16](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.15...v1.0.0-alpha.16) (2026-02-20)

### Bug Fixes

- **security:** fix security vulnerability in minimatch ([#89](https://github.com/jentic/jentic-arazzo-tools/issues/89)) ([7e16a0f](https://github.com/jentic/jentic-arazzo-tools/commit/7e16a0ff16aa4e87d09e149dd1bd6cfcf7f23e23))

# [1.0.0-alpha.15](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.14...v1.0.0-alpha.15) (2026-02-20)

**Note:** Version bump only for package @jentic/arazzo-ui

# [1.0.0-alpha.14](https://github.com/jentic/jentic-arazzo-tools/compare/v1.0.0-alpha.13...v1.0.0-alpha.14) (2026-02-20)

### Features

- add jentic-arazzo-ui package ([#83](https://github.com/jentic/jentic-arazzo-tools/issues/83)) ([08812b0](https://github.com/jentic/jentic-arazzo-tools/commit/08812b05670c534a28773dbf5e1939f5e55f2b20))
