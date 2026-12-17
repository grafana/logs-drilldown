# Changelog

## [3.5.0](https://github.com/grafana/logs-drilldown/compare/v3.4.0...v3.5.0) (2026-12-17)


### 🎉 Features

* **config:** add organization defaults for log visualizations ([#2196](https://github.com/grafana/logs-drilldown/issues/2196)) ([478b6d0](https://github.com/grafana/logs-drilldown/commit/478b6d0bca6021d6bd8dfb986530b337b52c5a62))


### 🐛 Bug Fixes

* **IndexScene:** prevent empty state flicker while loading datasources ([#2223](https://github.com/grafana/logs-drilldown/issues/2223)) ([2ca6d3c](https://github.com/grafana/logs-drilldown/commit/2ca6d3ce1119943451465e70dfb87895697abfea))
* remove remaining boot-data dependencies ([#2229](https://github.com/grafana/logs-drilldown/issues/2229)) ([a831cc4](https://github.com/grafana/logs-drilldown/commit/a831cc41083d6b28fc3882cbb8d89a74111c1d5d))


### 📝 Documentation

* explain OR filtering for field values ([#2227](https://github.com/grafana/logs-drilldown/issues/2227)) ([11d6803](https://github.com/grafana/logs-drilldown/commit/11d6803e7e927897a11c47f45b3345c282711959))


### 🤖 Continuous Integrations

* migrate get-vault-secrets to v2.2.1 ([#2231](https://github.com/grafana/logs-drilldown/issues/2231)) ([b38bafb](https://github.com/grafana/logs-drilldown/commit/b38bafb3ef9ee2deccb775a86ad78e9f37e20f64))
* re-run Assistant approval check when a review is submitted ([#2237](https://github.com/grafana/logs-drilldown/issues/2237)) ([4c41bac](https://github.com/grafana/logs-drilldown/commit/4c41bace4554db12fffacb2a555d8ed0e9bfb610))


### 🧹 Chore

* **deps:** update Grafana packages to 13.4.0 ([#2230](https://github.com/grafana/logs-drilldown/issues/2230)) ([54df510](https://github.com/grafana/logs-drilldown/commit/54df51028ee5772004976aea9fcb34600e248899))

## [3.4.0](https://github.com/grafana/logs-drilldown/compare/v3.3.0...v3.4.0) (2026-12-10)


### 🎉 Features

* **MinMaxPanel:** Add visualization to find the minimum or maximum of a field in the range ([#2195](https://github.com/grafana/logs-drilldown/issues/2195)) ([6d11d9c](https://github.com/grafana/logs-drilldown/commit/6d11d9c733c9d159c2ecde67ad419005750ea002))


### 🐛 Bug Fixes

* **PatternLogsSampleScene:** check result before showing no-logs state ([#2226](https://github.com/grafana/logs-drilldown/issues/2226)) ([14a8487](https://github.com/grafana/logs-drilldown/commit/14a8487f3ceae88de5c161dfee84dd40e5335361))


### 🧪 Tests

* **json:** avoid theme-dependent filter assertion ([#2225](https://github.com/grafana/logs-drilldown/issues/2225)) ([4305cb7](https://github.com/grafana/logs-drilldown/commit/4305cb74cf69339177c6bf5c86903664772143a1))


### 🧹 Chore

* **ci:** update workflows and automate release approvals ([#2221](https://github.com/grafana/logs-drilldown/issues/2221)) ([edb94bd](https://github.com/grafana/logs-drilldown/commit/edb94bd0214e958eca0ff93d51b8dde741efe0fb))

## [3.3.0](https://github.com/grafana/logs-drilldown/compare/v3.2.0...v3.3.0) (2026-12-08)


### 🎉 Features

* **alert:** add go queryless for Loki alert rules ([#2161](https://github.com/grafana/logs-drilldown/issues/2161)) ([559e3e1](https://github.com/grafana/logs-drilldown/commit/559e3e17d6c862f25e9b2635ab4a28c499b7b0e2))
* **faro:** configure route-based tracing ([#2205](https://github.com/grafana/logs-drilldown/issues/2205)) ([9defa6c](https://github.com/grafana/logs-drilldown/commit/9defa6ce21c6d5d282f62b3d5369aadf730d73cf))
* **LogsTable:** add popover menu support ([#2194](https://github.com/grafana/logs-drilldown/issues/2194)) ([8761fdf](https://github.com/grafana/logs-drilldown/commit/8761fdf8126b0ddd1314388f5ce81137ecb5b0f2))


### 🐛 Bug Fixes

* align saved query icons, labels, and order with the panel editor ([#2207](https://github.com/grafana/logs-drilldown/issues/2207)) ([9eeb20e](https://github.com/grafana/logs-drilldown/commit/9eeb20eec8273ad6bd4594f60ec5c2159e34c705))
* **deps:** bump pnpm overrides for CVE remediation ([#2202](https://github.com/grafana/logs-drilldown/issues/2202)) ([66685db](https://github.com/grafana/logs-drilldown/commit/66685db4e53eb8799a6cbad4409a74187a44b441))
* **deps:** remediate i18next inherited built-in corruption ([#2208](https://github.com/grafana/logs-drilldown/issues/2208)) ([8ddc036](https://github.com/grafana/logs-drilldown/commit/8ddc0361dc9cf8763928218f9f76fc7e3bb01d4e))
* fit labels and fields layouts on small screens ([#2191](https://github.com/grafana/logs-drilldown/issues/2191)) ([8cfd41a](https://github.com/grafana/logs-drilldown/commit/8cfd41a6b34b7708e793bd2b473cfea638fe0793))
* **splitting:** fix time splitting when shards are not available ([#2219](https://github.com/grafana/logs-drilldown/issues/2219)) ([a057b87](https://github.com/grafana/logs-drilldown/commit/a057b87b06693328536e99a725fa68c2d86ee856))
* **table:** prepare managed sorting for TableNG ([#2214](https://github.com/grafana/logs-drilldown/issues/2214)) ([f5e45bf](https://github.com/grafana/logs-drilldown/commit/f5e45bfe8c95e6189876b06d78f6cf474184632f))
* use Grafana notebook icon in panel menu ([#2200](https://github.com/grafana/logs-drilldown/issues/2200)) ([9c13233](https://github.com/grafana/logs-drilldown/commit/9c13233eff22d7f41b418cffacb5a37eca6c0ee7))
* use OpenAssistantButton for empty state Assistant buttons ([#2203](https://github.com/grafana/logs-drilldown/issues/2203)) ([936122e](https://github.com/grafana/logs-drilldown/commit/936122e73e360bd0945c2f3bedd444b0920bf123))


### 📝 Documentation

* Update troubleshooting drilldown ([#2189](https://github.com/grafana/logs-drilldown/issues/2189)) ([d95a214](https://github.com/grafana/logs-drilldown/commit/d95a2144890d8b0537f365a7ed49bcc8d6a326e8))


### 🧹 Chore

* bump @grafana/create-plugin configuration to 10.0.0 ([#2211](https://github.com/grafana/logs-drilldown/issues/2211)) ([acae20f](https://github.com/grafana/logs-drilldown/commit/acae20f40ae402e70f2baa0286bedae350c67d8d))
* update packages ([#2217](https://github.com/grafana/logs-drilldown/issues/2217)) ([ae76d3a](https://github.com/grafana/logs-drilldown/commit/ae76d3a8a10050a41555a0295c22391e3fd6f4d3))

## [3.2.0](https://github.com/grafana/logs-drilldown/compare/v3.1.0...v3.2.0) (2026-11-10)


### 🎉 Features

* **IRM:** add IRM actions to panel menus ([#2151](https://github.com/grafana/logs-drilldown/issues/2151)) ([786aa91](https://github.com/grafana/logs-drilldown/commit/786aa91855050c5a559aa421a2c9d5a94e548aab))


### 🐛 Bug Fixes

* **a11y:** use aria-pressed on filter toggle buttons ([#2182](https://github.com/grafana/logs-drilldown/issues/2182)) ([45c16ac](https://github.com/grafana/logs-drilldown/commit/45c16ac4a3144c5ca1a3e2b97ad2f643a3eedcd5))
* **ci:** bump bundle-types action to the signed-commit release ([#2154](https://github.com/grafana/logs-drilldown/issues/2154)) ([5aa2b86](https://github.com/grafana/logs-drilldown/commit/5aa2b86fc72d94dd146f485a387dc78b8c8681a6))
* **datasource:** keep the data source variable active so switching works in Strict Mode ([#2179](https://github.com/grafana/logs-drilldown/issues/2179)) ([79634ae](https://github.com/grafana/logs-drilldown/commit/79634ae1d9cf0918d4dd89f09aefcc113d459e1c))
* **datasource:** switch to fixed requestId for volume ([#2177](https://github.com/grafana/logs-drilldown/issues/2177)) ([228bc74](https://github.com/grafana/logs-drilldown/commit/228bc741665a38f0b3f5ba5bf6126e2af1d76505))
* **deps:** resolve pnpm audit vulnerabilities ([#2180](https://github.com/grafana/logs-drilldown/issues/2180)) ([e55d5cd](https://github.com/grafana/logs-drilldown/commit/e55d5cd0a0f0c069fa4c10bd7b25a9dc7b8613b6))
* **deps:** update all non-major go dependencies ([#2168](https://github.com/grafana/logs-drilldown/issues/2168)) ([8ee4cb0](https://github.com/grafana/logs-drilldown/commit/8ee4cb01cf1ad575e7eba0c3a8318c8311750674))
* **dev:** inherit local Grafana version and align supported version with plugin.json ([#2164](https://github.com/grafana/logs-drilldown/issues/2164)) ([e59f132](https://github.com/grafana/logs-drilldown/commit/e59f13259b6522359095468fa61b8895337312ae))
* **LogsPanelScene:** wait for the plugin to load before attempting to set options ([#2162](https://github.com/grafana/logs-drilldown/issues/2162)) ([22b2eeb](https://github.com/grafana/logs-drilldown/commit/22b2eeba2d2d59c0fa8dace760e5c9408a94cb5d))
* **patterns:** stack the pattern table rows on narrow viewports ([#2150](https://github.com/grafana/logs-drilldown/issues/2150)) ([18e3c1e](https://github.com/grafana/logs-drilldown/commit/18e3c1ef04546dab8ee4cb4a1eb7b42a547f079e))


### 🧪 Tests

* add stable selectors for logs drilldown journeys ([#2184](https://github.com/grafana/logs-drilldown/issues/2184)) ([3f4f960](https://github.com/grafana/logs-drilldown/commit/3f4f960435e870de68e8a7dfa4c26b3e6dd00e41))


### 🧹 Chore

* **build:** migrate webpack to Rspack ([#2175](https://github.com/grafana/logs-drilldown/issues/2175)) ([b7c32f6](https://github.com/grafana/logs-drilldown/commit/b7c32f695740c6637b064d558b7b1bbf6cd4e88e))
* bump @grafana/create-plugin configuration to 7.17.0 ([#2167](https://github.com/grafana/logs-drilldown/issues/2167)) ([4b3d0c3](https://github.com/grafana/logs-drilldown/commit/4b3d0c347f1567d40cc1dda7cec21f842c4eb1fa))
* **deps:** drop expired minimumReleaseAgeExclude entries for [@grafana](https://github.com/grafana) 13.3.0 ([#2171](https://github.com/grafana/logs-drilldown/issues/2171)) ([ee89e15](https://github.com/grafana/logs-drilldown/commit/ee89e1572ea94889cba23b59c891e7f0c933d093))
* **deps:** fix available pnpm audit vulnerabilities ([#2163](https://github.com/grafana/logs-drilldown/issues/2163)) ([0c8c130](https://github.com/grafana/logs-drilldown/commit/0c8c1301e82c0056725aeb2ac3e50407966b3351))
* **deps:** update Grafana packages to 13.3.0 ([#2159](https://github.com/grafana/logs-drilldown/issues/2159)) ([214d167](https://github.com/grafana/logs-drilldown/commit/214d1679ae098bd71ddbb1a056b77c477405d7a4))
* **dev:** use the shared Drilldown generator ([#2172](https://github.com/grafana/logs-drilldown/issues/2172)) ([edf937c](https://github.com/grafana/logs-drilldown/commit/edf937c0594a303c36c8aa41810ef2da7a8b5e3f))
* **generator:** add exception fields and stack traces to shopping-cart error logs ([#2156](https://github.com/grafana/logs-drilldown/issues/2156)) ([dd75010](https://github.com/grafana/logs-drilldown/commit/dd7501099513cc061c7f6ad26ded0a80d161536b))
* **mt:** remove blocking multi-tenant readiness items ([#2174](https://github.com/grafana/logs-drilldown/issues/2174)) ([48effca](https://github.com/grafana/logs-drilldown/commit/48effcade5dc3f9d9590875b596df31d4733858c))
* update references ([#2173](https://github.com/grafana/logs-drilldown/issues/2173)) ([492dbd1](https://github.com/grafana/logs-drilldown/commit/492dbd1482b627cd6fbfa8b9233322682764b6dd))

## [3.1.0](https://github.com/grafana/logs-drilldown/compare/v3.0.0...v3.1.0) (2026-10-26)


### 🎉 Features

* **addToNotebook:** use exposed component to add to notebooks ([#2114](https://github.com/grafana/logs-drilldown/issues/2114)) ([9a4691a](https://github.com/grafana/logs-drilldown/commit/9a4691aed4bba5c505c31d3571603d3a93875a54))
* **kgAnnotations:** pass entityType and metadata filters ([#2134](https://github.com/grafana/logs-drilldown/issues/2134)) ([b9bb3ac](https://github.com/grafana/logs-drilldown/commit/b9bb3ac841c6ecc72e873012068eddf3f13d2f48))
* **LogsPanelScene:** Show logs query stats and notices ([#2143](https://github.com/grafana/logs-drilldown/issues/2143)) ([d685d32](https://github.com/grafana/logs-drilldown/commit/d685d324e2bcdb47327ebc0da41e71ab21a4d270))
* **timePicker:** support grafana quick ranges ([#2145](https://github.com/grafana/logs-drilldown/issues/2145)) ([7442b9c](https://github.com/grafana/logs-drilldown/commit/7442b9cef4876f253e1e4f67e844815a097e3b04))
* use OpenFeature providers from `@grafana/runtime` ([#2123](https://github.com/grafana/logs-drilldown/issues/2123)) ([30230b5](https://github.com/grafana/logs-drilldown/commit/30230b5d347d7d98f692d16e6f190dd9d59096ed))


### 🐛 Bug Fixes

* **ServiceScene:** Fix current page slug with trailing slashes and new primary label resolution ([#2149](https://github.com/grafana/logs-drilldown/issues/2149)) ([0219cb0](https://github.com/grafana/logs-drilldown/commit/0219cb03db5b6808fabd142de26d69f9bce3493b))
* **types:** use relative imports in exposed types so bundle-types resolves them ([#2126](https://github.com/grafana/logs-drilldown/issues/2126)) ([ee32f55](https://github.com/grafana/logs-drilldown/commit/ee32f556703e60339095b462edff91e30c61d57c))


### 🧹 Chore

* **ci:** bump create-github-app-token and remove unused deployment-tools workflow ([#2131](https://github.com/grafana/logs-drilldown/issues/2131)) ([b4410af](https://github.com/grafana/logs-drilldown/commit/b4410afdfea0cf27d6dab6bf6fe5b248215c5c3c))
* **ci:** read Node version from .nvmrc so Renovate can update it ([#2142](https://github.com/grafana/logs-drilldown/issues/2142)) ([9eefd61](https://github.com/grafana/logs-drilldown/commit/9eefd61e05d8f95f98f8f0dbb4e32892201cdc86))
* **ci:** update i18n workflows to match the other drilldown apps ([#2137](https://github.com/grafana/logs-drilldown/issues/2137)) ([4aa9231](https://github.com/grafana/logs-drilldown/commit/4aa92317cfc36610dcdc08e3e1cca48104d99ae9))
* **deps:** run create-plugin update to 7.12.1 for @grafana/eslint-config v10 ([#2127](https://github.com/grafana/logs-drilldown/issues/2127)) ([720ea4d](https://github.com/grafana/logs-drilldown/commit/720ea4d1d8f5d57c2d72f78240fcab7f412f50c5))
* **deps:** use @grafana/plugin-compat for datasources and plugin settings ([#2130](https://github.com/grafana/logs-drilldown/issues/2130)) ([d8a6691](https://github.com/grafana/logs-drilldown/commit/d8a669199d1591e5dceaf8a0eefe8fca0e869316))
* **e2e:** drop the duplicate showLogsButton test id alias ([#2135](https://github.com/grafana/logs-drilldown/issues/2135)) ([bfa8ebe](https://github.com/grafana/logs-drilldown/commit/bfa8ebed03985e7ddb09d5ae1a101f6c1548e826))
* **generator:** generate trace IDs in Tempo's 32-char hex format ([#2141](https://github.com/grafana/logs-drilldown/issues/2141)) ([5ce7ccf](https://github.com/grafana/logs-drilldown/commit/5ce7ccf9e355afcd3d3d73a7b509f1cf4c98f2cb))

## [3.0.0](https://github.com/grafana/logs-drilldown/compare/v2.6.0...v3.0.0) (2026-10-08)


### ⚠ BREAKING CHANGES

* **deps:** update Grafana compatibility to >=13.1.0-0 ([#2101](https://github.com/grafana/logs-drilldown/issues/2101))

### 🎉 Features

* **attribute-distribution:** emit explorer analytics events ([#2106](https://github.com/grafana/logs-drilldown/issues/2106)) ([cc8ffd3](https://github.com/grafana/logs-drilldown/commit/cc8ffd353875f1f26b08153b6c77843fcdf705a1))


### 🐛 Bug Fixes

* **deps:** resolve pnpm audit vulnerabilities ([#2118](https://github.com/grafana/logs-drilldown/issues/2118)) ([0f53087](https://github.com/grafana/logs-drilldown/commit/0f530871bee1e7d2f6f4b7392a9bc23aa4d077b4))
* **LogsVolumePanel:** make detected_level easier to reach as an aggre… ([#2116](https://github.com/grafana/logs-drilldown/issues/2116)) ([c2940aa](https://github.com/grafana/logs-drilldown/commit/c2940aab9cdee24c7e7a8892f153b2c6880f7e77))
* **VariableLayoutScene:** match sticky filter bar background to Grafana Chrome ([#2104](https://github.com/grafana/logs-drilldown/issues/2104)) ([2acce63](https://github.com/grafana/logs-drilldown/commit/2acce6329754469fa197a19d6c05b291c5232dd2))


### 📝 Documentation

* require signed commits in CONTRIBUTING and UI screenshots ([#2107](https://github.com/grafana/logs-drilldown/issues/2107)) ([6b9e331](https://github.com/grafana/logs-drilldown/commit/6b9e331291fb55bcbd590d7f76bccdf9c10049bd))


### 🧹 Chore

* bump @grafana/create-plugin configuration to 7.11.0 ([#2113](https://github.com/grafana/logs-drilldown/issues/2113)) ([ed16b50](https://github.com/grafana/logs-drilldown/commit/ed16b504ccf15b8c905efd251222769d542a9de9))
* cleanup overrides ([#2115](https://github.com/grafana/logs-drilldown/issues/2115)) ([97dcd44](https://github.com/grafana/logs-drilldown/commit/97dcd44995c0927f99289f4b041595c8286ece51))
* **deps:** update dependency overrides ([#2122](https://github.com/grafana/logs-drilldown/issues/2122)) ([77beefe](https://github.com/grafana/logs-drilldown/commit/77beefe731a20924c6e70717befb4369839d1a8a))
* **deps:** update Grafana compatibility to &gt;=13.1.0-0 ([#2101](https://github.com/grafana/logs-drilldown/issues/2101)) ([3837467](https://github.com/grafana/logs-drilldown/commit/38374673cd2b980312963b984f48ac47dba786b6))
* **deps:** update OpenTelemetry Go dependencies in generator ([#2124](https://github.com/grafana/logs-drilldown/issues/2124)) ([5789f84](https://github.com/grafana/logs-drilldown/commit/5789f84fe167b3785f164d291176e57674ca02a9))
* **i18n:** expose all supported languages ([#2105](https://github.com/grafana/logs-drilldown/issues/2105)) ([db99927](https://github.com/grafana/logs-drilldown/commit/db9992718a73e471e365889e2f81cd2f3beecc86))

## [2.6.0](https://github.com/grafana/logs-drilldown/compare/v2.5.2...v2.6.0) (2026-09-21)


### 🎉 Features

* **LosgVolume:** Support aggregation by other log fields ([#2071](https://github.com/grafana/logs-drilldown/issues/2071)) ([de19e4d](https://github.com/grafana/logs-drilldown/commit/de19e4d02e2ec3f395cb159f54d16e60b08aacb3))


### 🐛 Bug Fixes

* **deps:** bump pnpm overrides for CVE remediation ([#2073](https://github.com/grafana/logs-drilldown/issues/2073)) ([41ec5dd](https://github.com/grafana/logs-drilldown/commit/41ec5dd563dc65294a334a080c24351f21f7e515))
* **deps:** downgrade react-router-dom to 6.30.6 ([#2080](https://github.com/grafana/logs-drilldown/issues/2080)) ([37e1cff](https://github.com/grafana/logs-drilldown/commit/37e1cff97fa60c248de987a519f54a9cc472cec0))
* **deps:** remediate open Dependabot CVEs (grpc-go, csv-parse) ([#2079](https://github.com/grafana/logs-drilldown/issues/2079)) ([0af19dd](https://github.com/grafana/logs-drilldown/commit/0af19dd15144bd269ddaed76fd49a17162db938c))
* **VariableLayoutScene:** keep sticky header below global Grafana Chrome banners ([#2094](https://github.com/grafana/logs-drilldown/issues/2094)) ([b6c02f7](https://github.com/grafana/logs-drilldown/commit/b6c02f7ab60c7eb2d8c37634b9960508ca5cc2ab))
* **VariableLayoutScene:** remove sticky header background color ([#2100](https://github.com/grafana/logs-drilldown/issues/2100)) ([ef856ce](https://github.com/grafana/logs-drilldown/commit/ef856ceecb942c7d5314d62d875142df279581bf))


### 🧹 Chore

* **ci:** use GitHub App token broker for cp-update workflow ([#2076](https://github.com/grafana/logs-drilldown/issues/2076)) ([c0735b5](https://github.com/grafana/logs-drilldown/commit/c0735b594c379ef6f9d5e90f53e87d52e2ffb01c))
* **deps:** combine open Renovate PRs, create-plugin update, and pnpm audit CVE fixes ([#2077](https://github.com/grafana/logs-drilldown/issues/2077)) ([70926e8](https://github.com/grafana/logs-drilldown/commit/70926e8fcdeb4ed7ec36086de00af870e8f3cec8))
* **e2e:** make table.spec.ts feature-flag aware for logsTablePanelNG ([#2096](https://github.com/grafana/logs-drilldown/issues/2096)) ([fe404ea](https://github.com/grafana/logs-drilldown/commit/fe404eae1485840192bc28393ac2540375da496d))
* **faro:** ignore benign ResizeObserver loop errors like core ([#2050](https://github.com/grafana/logs-drilldown/issues/2050)) ([e460529](https://github.com/grafana/logs-drilldown/commit/e4605299b39f4eaf2644f5af38ee79cdf75dc3a6))
* **featureFlags:** add local-only toggle overrides for GoFF flags ([#2090](https://github.com/grafana/logs-drilldown/issues/2090)) ([7c51ea0](https://github.com/grafana/logs-drilldown/commit/7c51ea02115c1b7de39c0b46a1fe2ab020504508))
* move codeowners to whole drilldown squad ([#2078](https://github.com/grafana/logs-drilldown/issues/2078)) ([2a3f080](https://github.com/grafana/logs-drilldown/commit/2a3f080daad30b67a8cf184dea7956293862058a))
* **ui-refresh:** fix numeric filter button border color mismatch ([#2098](https://github.com/grafana/logs-drilldown/issues/2098)) ([11e6419](https://github.com/grafana/logs-drilldown/commit/11e6419d67be0a218e5bdb9b0deec558b214fcfa))

## [2.5.2](https://github.com/grafana/logs-drilldown/compare/v2.5.1...v2.5.2) (2026-08-26)


### 🐛 Bug Fixes

* **LogList:** show the exact log count in volume and logs panels ([#2056](https://github.com/grafana/logs-drilldown/issues/2056)) ([16a8e69](https://github.com/grafana/logs-drilldown/commit/16a8e69ea4a31a4a796cedbd77c81a9664f970fa))
* **LogsVolumePanel:** improve accuracy of results in the panel title displayed count ([#2057](https://github.com/grafana/logs-drilldown/issues/2057)) ([b96afa3](https://github.com/grafana/logs-drilldown/commit/b96afa3236e185c0e04d6ab60cd3992f12763791))
* **panels:** add mapping for trace color ([#2059](https://github.com/grafana/logs-drilldown/issues/2059)) ([7462da7](https://github.com/grafana/logs-drilldown/commit/7462da78e9a58456411eda023c5b6561d83c0e96))
* **VisualRefresh:** Fixes background in controls header ([#2058](https://github.com/grafana/logs-drilldown/issues/2058)) ([4418b4d](https://github.com/grafana/logs-drilldown/commit/4418b4d6f1048100b3475be69df057ce0b3eb09e))


### 📝 Documentation

* **table:** add logs table and update logs panel docs with images ([#2047](https://github.com/grafana/logs-drilldown/issues/2047)) ([7f77b97](https://github.com/grafana/logs-drilldown/commit/7f77b97d9c36692669067f349e37cc3ddf820a7a))


### 🧹 Chore

* update release please ([#2060](https://github.com/grafana/logs-drilldown/issues/2060)) ([614386f](https://github.com/grafana/logs-drilldown/commit/614386ffa365255914bad68b6264f4a78cd91fda))

## [2.5.1](https://github.com/grafana/logs-drilldown/compare/v2.5.0...v2.5.1) (2026-08-12)


### 🐛 Bug Fixes

* **assistant:** update to latest and fix context bugs ([#2041](https://github.com/grafana/logs-drilldown/issues/2041)) ([807ae88](https://github.com/grafana/logs-drilldown/commit/807ae881dc61610c03da330bd94df1ec6d5e065d))
* **deps:** bump pnpm overrides for CVE remediation ([#2036](https://github.com/grafana/logs-drilldown/issues/2036)) ([0f02b5c](https://github.com/grafana/logs-drilldown/commit/0f02b5c832006e348d81ce1479f0685f4351ad4c))
* **deps:** bump pnpm overrides for CVE remediation ([#2044](https://github.com/grafana/logs-drilldown/issues/2044)) ([b211e84](https://github.com/grafana/logs-drilldown/commit/b211e84d54a7d0b96b10b55fde84b720e7792b4e))
* **InterceptBanner:** add padding around the message ([#2043](https://github.com/grafana/logs-drilldown/issues/2043)) ([b2f7e89](https://github.com/grafana/logs-drilldown/commit/b2f7e896866ff448e22a9a9e4f97fcefe6a014ed))
* **levels:** use gray (dimgray) for debug level color ([#2021](https://github.com/grafana/logs-drilldown/issues/2021)) ([e8ddf8d](https://github.com/grafana/logs-drilldown/commit/e8ddf8d3dc9ada0c274596d30958d6026428e037))


### 📝 Documentation

* add local project context for docs skills ([#2046](https://github.com/grafana/logs-drilldown/issues/2046)) ([0b9a70d](https://github.com/grafana/logs-drilldown/commit/0b9a70d0efeebf47e2175bcc670e647622ead986))
* document recent UI changes and standardize product name usage ([#2045](https://github.com/grafana/logs-drilldown/issues/2045)) ([fa723fe](https://github.com/grafana/logs-drilldown/commit/fa723fe13e48cf4c7603275bb612e2ced4adf994))


### 🧹 Chore

* **deps:** add pnpm supply-chain security settings ([#2006](https://github.com/grafana/logs-drilldown/issues/2006)) ([459077f](https://github.com/grafana/logs-drilldown/commit/459077f75e0e7bd7b11b8edd9de9fb0e3e3d9f3d))
* **release:** show chore in changelog ([#2037](https://github.com/grafana/logs-drilldown/issues/2037)) ([b7cdf76](https://github.com/grafana/logs-drilldown/commit/b7cdf76f7d3159f7ce59f1d544a8d507dacb317f))

## [2.5.0](https://github.com/grafana/logs-drilldown/compare/v2.4.0...v2.5.0) (2026-08-04)


### 🎉 Features

* **LogsVolumePanel:** update color for the visible range ([#2019](https://github.com/grafana/logs-drilldown/issues/2019)) ([a85b467](https://github.com/grafana/logs-drilldown/commit/a85b46795aae759feeacde34ffc5213128d1bb89))


### 🐛 Bug Fixes

* **crypto:** use uuid ([#2017](https://github.com/grafana/logs-drilldown/issues/2017)) ([a026605](https://github.com/grafana/logs-drilldown/commit/a0266058a1191e867927e73c652dbac7a82aae50))
* **deps:** bump brace-expansion pnpm overrides for CVE remediation ([#2002](https://github.com/grafana/logs-drilldown/issues/2002)) ([5132ae2](https://github.com/grafana/logs-drilldown/commit/5132ae2a482c269e05815bd935a5087e8594cd22))
* **deps:** resolve pnpm audit vulnerabilities ([#2005](https://github.com/grafana/logs-drilldown/issues/2005)) ([2568a22](https://github.com/grafana/logs-drilldown/commit/2568a2237c975dbcb0f8baad2c1b81e014c0b3cc))
* **deps:** resolve pnpm audit vulnerabilities ([#2012](https://github.com/grafana/logs-drilldown/issues/2012)) ([8567ef3](https://github.com/grafana/logs-drilldown/commit/8567ef3e76d18d036f725ab9cd1da6d1bfe1f933))
* **embed:** do not show the welcome banner in embed ([#2003](https://github.com/grafana/logs-drilldown/issues/2003)) ([1a8ac7f](https://github.com/grafana/logs-drilldown/commit/1a8ac7f563a62ead0411ee193c8446c06eed7415))
* **header:** use ButtonGroup for plugin header toolbar ([#2009](https://github.com/grafana/logs-drilldown/issues/2009)) ([f802cc4](https://github.com/grafana/logs-drilldown/commit/f802cc414a75568cf495a993bd2e78fc5c20ca95))

## [2.4.0](https://github.com/grafana/logs-drilldown/compare/v2.3.0...v2.4.0) (2026-07-20)


### 🎉 Features

* **DefaultColumns:** add support for stored multiple values of the same label as a regex ([#1997](https://github.com/grafana/logs-drilldown/issues/1997)) ([ddb5e1f](https://github.com/grafana/logs-drilldown/commit/ddb5e1fbe9f2c63b82e6b1d58a2609f9d4d54650))


### 🐛 Bug Fixes

* **LogsTablePanelScene:** fix missing title in Table NG ([#1998](https://github.com/grafana/logs-drilldown/issues/1998)) ([6515f41](https://github.com/grafana/logs-drilldown/commit/6515f41671d2314467ab69391c1b1ff00b5c7afc))

## [2.3.0](https://github.com/grafana/logs-drilldown/compare/v2.2.1...v2.3.0) (2026-07-16)


### 🎉 Features

* **store:** refactor expanded/collapsed logs storage ([#1991](https://github.com/grafana/logs-drilldown/issues/1991)) ([072e886](https://github.com/grafana/logs-drilldown/commit/072e88655e9b1f260a9490dcd5ec1161939ffe44))

## [2.2.1](https://github.com/grafana/logs-drilldown/compare/v2.2.0...v2.2.1) (2026-07-10)


### 🐛 Bug Fixes

* **generator:** add otel address ([#1986](https://github.com/grafana/logs-drilldown/issues/1986)) ([c092087](https://github.com/grafana/logs-drilldown/commit/c09208701d7f5375dbafb2d005135873b7f8ec9a))
* **levels:** use neutral blue for info level instead of green ([#1990](https://github.com/grafana/logs-drilldown/issues/1990)) ([6b61807](https://github.com/grafana/logs-drilldown/commit/6b6180773fc6a4a34cd3b9245bcfb035787f2219))
* **parsePrometheusDuration:** fix regexp builder. ([#1987](https://github.com/grafana/logs-drilldown/issues/1987)) ([1e3dcdf](https://github.com/grafana/logs-drilldown/commit/1e3dcdf6a975776a908e59b89d4c5abde8947fd3))
* **url:** update scenes, remove json and line filter from service url ([#1977](https://github.com/grafana/logs-drilldown/issues/1977)) ([ee5a651](https://github.com/grafana/logs-drilldown/commit/ee5a651eb2fad17ec6f593e316256ab1e2b39f20))

## [2.2.0](https://github.com/grafana/logs-drilldown/compare/v2.1.5...v2.2.0) (2026-07-01)


### 🎉 Features

* **Fields:** Add support for optional parsers ([#1975](https://github.com/grafana/logs-drilldown/issues/1975)) ([a8f10be](https://github.com/grafana/logs-drilldown/commit/a8f10befca364368d7b1b224b41d9d6a6270bb16))


### 🐛 Bug Fixes

* **deps:** update all non-major dependencies ([#1982](https://github.com/grafana/logs-drilldown/issues/1982)) ([971957a](https://github.com/grafana/logs-drilldown/commit/971957ad9ad02e8f7959cda65380734beb9aabb6))


### 📝 Documentation

* add GenAI policy, contributor guide, and issue template updates ([#1983](https://github.com/grafana/logs-drilldown/issues/1983)) ([1a4d93d](https://github.com/grafana/logs-drilldown/commit/1a4d93df23605e3fd9d5bb70c8c25e73d2b0e137))

## [2.1.5](https://github.com/grafana/logs-drilldown/compare/v2.1.4...v2.1.5) (2026-06-24)


### 🐛 Bug Fixes

* **deps:** bump dompurify override to 3.4.11 for CVE remediation ([#1970](https://github.com/grafana/logs-drilldown/issues/1970)) ([b607808](https://github.com/grafana/logs-drilldown/commit/b60780830c857198f55650efa3b7a7c67e3630ce))

## [2.1.4](https://github.com/grafana/logs-drilldown/compare/v2.1.3...v2.1.4) (2026-06-22)


### 🐛 Bug Fixes

* **generateLinkFromFilters:** fix potentially duplicated filters ([#1969](https://github.com/grafana/logs-drilldown/issues/1969)) ([e2bb984](https://github.com/grafana/logs-drilldown/commit/e2bb98424477ecda91c2f2b7006d7383c7f9760e))
* **Layout:** improve layout resizing ([#1966](https://github.com/grafana/logs-drilldown/issues/1966)) ([c63373a](https://github.com/grafana/logs-drilldown/commit/c63373aebbfcd4016f7f95cb6526ec67fe0dbfc5))

## 2.1.3

##### Chores

* **ci:**
  *  update version-pr trigger (#1949) (23d225ef)
  *  update bundle-types node version (#1950) (e759c4e0)
* **deps:**  update to 13.0.2, remove unused, pin (#1941) (3c18411d)

##### New Features

* **logs:**  new options for service selection (show context, go to log line, show similar log lines, add line filter) and updated permalinks (#1940) (158acbf0)

##### Bug Fixes

* **security/high/:**  update security protobufjs to v8.6.0 [security] (#1956) (6a229187)
* **ServiceSelection:**  fix broken context queries in due to trailing commas (#1953) (34b809e7)


## 2.1.2

##### Chores

* **version-pr:**  try creating a pr for version-bump-changelog (#1942) (2b21a5d1)
* **release-please:**  update trigger to autogenerate git tags (#1939) (6f233d77)


## 2.1.1

##### Bug Fixes

* **ServiceSelectionTabsScene:**  rename add tab action (#1937) (732e748c)


## [2.1.0](https://github.com/grafana/logs-drilldown/compare/v2.0.4...v2.1.0) (2026-06-09)


### 🎉 Features

* **ExpandCondenseLosgsView:** Move to Panel Menu ([#1932](https://github.com/grafana/logs-drilldown/issues/1932)) ([1ce28e0](https://github.com/grafana/logs-drilldown/commit/1ce28e0c7114bbc7405da34606d4f2a045d933a2))
* **LogsListScene:** Allow logs panel to fit the screen height with an option to use full screen size ([#1895](https://github.com/grafana/logs-drilldown/issues/1895)) ([2812f8b](https://github.com/grafana/logs-drilldown/commit/2812f8b24d572ed3a27af23322dcde8302b815ea))
* **LogsTablePanel:** Add support for the Logs Table native visualization ([#1752](https://github.com/grafana/logs-drilldown/issues/1752)) ([d6da40b](https://github.com/grafana/logs-drilldown/commit/d6da40b4b75e47b6e24623bfa504ae5e61f5ec10))


### 🐛 Bug Fixes

* **BreadownView:** remove hardcoded min height ([#1903](https://github.com/grafana/logs-drilldown/issues/1903)) ([edc2993](https://github.com/grafana/logs-drilldown/commit/edc2993610005d458eb278feccf27cb1631e8c8b))
* **ci:** use JSON output for Crowdin token from get-vault-secrets ([#1935](https://github.com/grafana/logs-drilldown/issues/1935)) ([e9aed5e](https://github.com/grafana/logs-drilldown/commit/e9aed5ef4e945a206afae2c967bfd0016ef6ffba)), closes [#1934](https://github.com/grafana/logs-drilldown/issues/1934)
* **deps:** patch transitive vulnerabilities via pnpm overrides ([#1920](https://github.com/grafana/logs-drilldown/issues/1920)) ([591bce0](https://github.com/grafana/logs-drilldown/commit/591bce0b981de722ed14221d6723e5a37cd47888))
* **filters:** add tooltips for each type of filter ([#1876](https://github.com/grafana/logs-drilldown/issues/1876)) ([a48af80](https://github.com/grafana/logs-drilldown/commit/a48af805343eb417578a17e8d6af5fb406fff5bc))
* **levels filter:** reuse levels from Logs Volume if available ([#1873](https://github.com/grafana/logs-drilldown/issues/1873)) ([b121272](https://github.com/grafana/logs-drilldown/commit/b1212724a37008f7e5894649162aa4843496fc03))
* **LevelsVariableScene:** fix negative values in queries and the displayed value in the combobox ([#1893](https://github.com/grafana/logs-drilldown/issues/1893)) ([1ed53ff](https://github.com/grafana/logs-drilldown/commit/1ed53ffbb331b17f0c071ea68aa83b80c3c564ad))
* **lineFilters:** cancel debounced requests when onToggleExclusive changes ([#1899](https://github.com/grafana/logs-drilldown/issues/1899)) ([7284df1](https://github.com/grafana/logs-drilldown/commit/7284df169ac7f7682ecb72144052df91d9631a27))
* **lineLimit:** show invalid for values over the max line limit ([#1902](https://github.com/grafana/logs-drilldown/issues/1902)) ([39d3245](https://github.com/grafana/logs-drilldown/commit/39d3245e463a56dd49042ea9aee43f84c9f9ce11))
* **LogsPanelScene:** set timestamp resolution from viz options ([#1892](https://github.com/grafana/logs-drilldown/issues/1892)) ([50fed81](https://github.com/grafana/logs-drilldown/commit/50fed813dda88d800d71d3d5df94b5b3df6def36))
* **security/unknown/generator:** update module golang.org/x/net to v0.55.0 [security] ([#1923](https://github.com/grafana/logs-drilldown/issues/1923)) ([1f0d313](https://github.com/grafana/logs-drilldown/commit/1f0d313a3ba2d1d86bba5c0ff70128922971948e))


### 🤖 Continuous Integrations

* **advisor:** turn off the advisor app ([#1886](https://github.com/grafana/logs-drilldown/issues/1886)) ([6c9a8f4](https://github.com/grafana/logs-drilldown/commit/6c9a8f4081babbae428393ef0ac4959437aad88d))
* **release-please:** add release please ([#1885](https://github.com/grafana/logs-drilldown/issues/1885)) ([3857226](https://github.com/grafana/logs-drilldown/commit/3857226f9f81c05b0fa050e66c97ce9eebccc4cc))

## 2.0.4

##### Build System / Dependencies

*  migrate to pnpm (#1859) (d28540f5)

##### Chores

* **e2e:**  combobox selecter getByRole (#1872) (74f20560)
* **ci:**
  *  update conventional commits check for i18n prs (#1868) (b1933342)
  *  update grafana deps for compatibility (#1850) (ff6622ed)
* **lint:**  upgrade to combobox, silence warnings (#1845) (743db798)
* **deps:**
  *  downgrade data and i18n for compaotibility (#1863) (24a0f393)
  *  update dependency dompurify to v3.4.0 [security] (#1853) (7f3bf9cf)
* **i18n:**  add Crowdin GitHub Actions (#1849) (1049c517)
* **tests:**  cleanup loggin output, warnings, act (#1840) (c109ca59)

##### New Features

* **line filters:**  move to the top, update tests (#1860) (6579d444)
* **attribute-distribution:**  per-value colored bars and label layout improvements (#1870) (12286eda)
* **LandingPage:**  add analytics (#1866) (f953cced)
* **errors:**  expose AttributeDistribution component via UI extension (#1830) (afa65bfe)

##### Bug Fixes

* **attribute-distribution:**  adjust color palette for attribute distribution component (#1874) (6b3fe990)
* **combobox:**  open numeric popover react19, run against react19 dev image (#1869) (daf6d230)
* **TagProviders:**  add missing time range to keys and values providers (#1867) (2edec579)
* **deps:**
  *  update dependency uuid to v14 [security] (#1864) (26b5c8fe)
  *  update module go.opentelemetry.io/otel/sdk to v1.43.0 [security] (#1842) (00b0aaba)


## 2.0.3

##### Chores

* **i18n:**
  *  update translation keys to represent usage (#1837) (528e86e7)
  *  enable eslint rules and translate all user-facing strings (#1833) (59041da0)

##### Documentation Changes

*  Add permissions info (#1838) (d2ecb3e8)

##### Bug Fixes

* **Feature Flags:**  remove logsPanelControls (#1844) (47ad21e9)
* **Config:**  initialize feature flags in the configuration page (#1843) (a7942b72)

##### Performance Improvements

* **i18n:**  prevent loading en-US translations at runtime (#1841) (c7579309)


## 2.0.2

##### Chores

* **ErrorStates:**  use EmptyState remove GrotError, translate (#1827) (287dfc26)
* **i18n:**  add @grafana/i18n infrastructure (#1814) (e09c0823)

##### New Features

*  add Knowledge Graph insights annotations to timeseries (#1819) (4463f560)
* **alerts:**  add log panel alerts (#1822) (16f1fc8f)

##### Bug Fixes

* **Breakdown Search:**  Fix visual overflow (#1832) (decc4ffd)
* **insights:**  use namespaced goff flag for KG annotations (#1831) (70f24b69)
* **cve:**  lodash and brace-expansion (#1829) (828ac54d)


## 2.0.1

##### Chores

* **deps:**  update dependency serialize-javascript to v7.0.5 [security] (#1820) (07cbaadc)
* **drilldown:**  run drilldown apps together locally (#1748) (6607b9c1)
* **cve:**  undici resolutions (#1806) (1c9a3897)
* **GOFF:**  update all feature flags to goff (#1810) (11ae7a6b)

##### Bug Fixes

* **renonvate:**  prCreation: not-pending (#1821) (84987dce)
* **goff:**  use appSubUrl in the base path of the api call (#1818) (4099e5be)
* **e2e:**  stabilize flaky savedSearches and exploreServices tests (#1816) (9efd0df6)
* **links:**  improve escaping of the primary label (#1805) (48b460f4)
* **ServiceSelection:**  Reset scene when changing tabs (#1809) (834b7de5)
* **deps:**  update module google.golang.org/grpc to v1.79.3 [security] (#1808) (e302ea8f)


## 2.0.0

##### Chores

* **react19:**  update to latest for react19 (#1799) (f4621a3c)

##### Documentation Changes

*  Updates for Logs Drilldown docs features and UI (#1807) (fe65dba7)


## 1.0.41

##### Chores

* **deps:**  update dependency tar to v7.5.11 [security] (#1802) (928f526c)
* **DefaultColumns:**  replace local rtkq with @grafana/api-clients (#1792) (8db4e341)
* **cve:**  update immutable, go, dompurify, serialize-javascript (#1795) (6a390325)

##### New Features

* **Service Selection:**  Add support for configured default labels (#1755) (a426e79d)
* **AppConfig:**  add support to set a custom default time range (#1801) (c9ac6f0f)

##### Bug Fixes

* **Breakdowns:**  Fix tab counts and add empty state to Patterns (#1797) (df53b2d4)


## 1.0.40

##### Chores

* **cp:**  revert create-plugin updates bundler externals (#1788) (9a92236d)
* **deps:**
  *  update grafanaDependency version (#1793) (78335386)
  *  update dependency tar to v7.5.10 [security] (#1790) (f5fd3aaa)
  *  update supported grafana versions (#1789) (07b8c110)
* **ci:**  run e2e tests only on PRs (#1786) (2154024f)


## 1.0.39

##### Chores

* **cd:**  remove github-draft-release (#1785) (4b0f27d4)


## 1.0.38

##### Chores

* **goff:**  update exploreLogsShardSplitting to goff (#1766) (2056eb88)
* **deps:**
  *  update dependency css-loader to v7.1.4 (#1782) (6629fbdf)
  *  update dependency @stylistic/eslint-plugin-ts to v4.4.1 (#1779) (c7119896)
  *  update dependency @types/lodash to v4.17.24 (#1780) (fe5b9492)
  *  update dependency copy-webpack-plugin to v13.0.1 (#1781) (482fda0e)
  *  update dependency webpack to v5.104.1 [security] (#1772) (0d3fa3d7)
* **renonvate:**  use strict (#1783) (4959d9b5)
* **agents:**  update create plugin to get the latest agents.md and add a logs specific agents.md (#1770) (ec593303)
* **ci:**  update deps for compatibility check  (#1763) (1519638e)

##### New Features

* **patterns:**  alert to explain only index labels are applied to patterns (#1769) (cd9e1b3a)

##### Bug Fixes

* **deps:**  update github.com/grafana/loki-client-go digest to 7465710 (#1777) (ed824665)
* **wasm:**  check if wasm enabled and no errors (#1762) (83441484)
* **default datasource:**  update default data source resolution (#1771) (d4e312fe)
* **IndexScene:**  use custom placeholder for comboboxes (#1745) (72dd64d8)


## 1.0.37

##### Chores

* **deps:**  update dependency tar to v7.5.8 [security] (#1753) (ae8e728b)
* **cd:**  publish github release (#1751) (0be14ed6)

##### Bug Fixes

* **augurs:**  fallback if wasm fails (#1757) (8452c3c5)


## 1.0.36

##### Chores

* **deps:**
  *  update dependency qs to v6.14.2 [security] (#1749) (2649c557)
  *  update dependency webpack to v5.104.1 [security] (#1741) (9e95e41c)
  *  update module golang.org/x/net to v0.45.0 [security] (#1740) (61976d2f)
* **yarn:**  update yarn to 4 berry (#1742) (58e34de8)
* **LoadSearchScene:**  pass drilldown as context (#1744) (4205286a)
* **ci:**  check grafanaVersion in the tests, turn on running dev version (#1715) (806ed278)

##### Bug Fixes

* **contextToLink:**  filter out labels generated by label_format (#1746) (18833aa0)
* **Load Search:**  respect relative time ranges in the time picker (#1739) (b2aa75b4)


## 1.0.35

##### Chores

* **cve:**  tar, remix, node 24 (#1736) (afd1ac99)
*  add memberlist store and per request limits (#1648) (2812f4cb)
* **deps:**
  *  update dependency @lezer/lr to v1.4.8 (#1725) (10a424e5)
  *  update dependency @types/node to v20.19.30 (#1726) (622bfd57)
  *  update dependency terser-webpack-plugin to v5.3.16 (#1727) (b3c1c914)
  *  update grafana/shared-workflows/create-github-app-token action to v0.2.2 (#1728) (bbe62f04)
  *  update actions/cache action to v4.3.0 (#1732) (938f0a41)
  *  update actions/checkout action to v4.3.1 (#1733) (e6bcfab8)
  *  update actions/setup-node action to v4.4.0 (#1734) (81cfcbce)
* **feature flags:**  add openfeature flags (#1711) (10a8cc4c)

##### New Features

* **config:**  wrap default columns in error boundary (#1735) (c004f683)
* **SaveSearch:**  Add support to save filters (or queries) to local storage or to Saved Queries if available (#1702) (c3003ed0)

##### Bug Fixes

*  set correct datasource when embedding log drilldown component (#1737) (9ed21863)
* **deps:**
  *  update dependency @gtk-grafana/react-json-tree to ^0.0.13 (#1729) (50597cf1)
  *  update module github.com/spf13/pflag to v1.0.10 (#1731) (b7f486f8)
  *  update grafana packages (#1730) (3f2f2e96)
* **LoadSearchScene:**  pass context to exposed component (#1724) (08b14163)
* **assistant:**  add `instructions` for structured metadata for Assistant (#1723) (23f45935)


## 1.0.34

##### Chores

* **cp:**  update create-plugin (#1716) (b66d9a4b)
* **default-columns:**
  *  fix version gate (#1710) (47d2c4dd)
  *  Tracking events (#1700) (d02be463)
  *  upgrade API from alpha to beta (#1698) (093ea429)
* **version:**  match grafana version to the playwright matrix version (#1701) (ed0883c2)
* **deps:**  add lint-staged as dep (#1697) (97b2f321)
*  remove investigations (#1690) (0452541f)

##### Documentation Changes

*  Second attempt to fix shared content (#1719) (5c5cf885)
*  remove version (#1717) (44bf000d)
*  Update troubleshooting topic (#1714) (40355e79)

##### New Features

*  App config default columns (#1664) (28b4ca93)

##### Bug Fixes

* **links:**  upgrade to clipboard.write for ios/safari (#1707) (948229a9)
* **table:**  Improve table size container and fix resize behavior with docked Mega Menu (#1695) (80114e8e)

##### Other Changes

* enterprise (#1708) (fd352740)

##### Tests

*  App config default columns  (#1686) (3b54605e)


## 1.0.33

##### Chores

*  show logs when primary is regex (#1680) (e2001ada)
*  add menuPosition=absolute (#1673) (1462866a)
* **deps:**
  *  update otel/opentelemetry-collector-contrib:latest docker digest to b14234c (#1658) (1b8f06a4)
  *  update grafana/alloy:latest docker digest to 85e4a70 (#1657) (aeaa4516)

##### Documentation Changes

*  Updating for new visualization (#1674) (628efe82)

##### New Features

*  auto-tab on service selection when pop first label key (#1691) (8d129529)
*  allow numeric operators on int fields (#1677) (89ba07a8)
* **embedded:**  field filters support (#1683) (ef4445db)

##### Bug Fixes

* **js-yaml:**  update js-yaml to 4.1.1 (#1688) (612fb4ee)
* **qs:**  update qs to 6.14.1 (#1687) (ab7b59d0)
* **EmbeddedLogs:**  use custom value prefix for regular expressions (#1678) (fdf6c289)
*  non-portaled select options (#1676) (07e1be7c)


## 1.0.32

##### Chores

* **ci/cd:**  pin workflow to verison 4.0.0 (#1671) (7f01482e)
* **deps:**
  *  update dependency @types/lodash to v4.17.21 (#1661) (a775a87f)
  *  update dependency @lezer/lr to v1.4.4 (#1660) (e4a528c0)
  *  update dependency @babel/core to v7.28.5 (#1659) (b5b5fd46)
  *  update grafana/shared-workflows/ action to (#1655) (5ab50003)
  *  update grafana/grafana-enterprise:latest docker digest to 96a793a (#1654) (64cc204c)
  *  update golang:1.24 docker digest to 7b13449 (#1653) (fc3cfde9)
  *  update actions/checkout digest to 34e1148 (#1652) (534a2df4)
  *  pin dependencies (#1651) (b80907a9)
* **renovate:**  remove minimunReleaseAge (#1656) (b8468687)
* **ci:**  update grafana levitate dependencies (#1646) (00b552bb)

##### New Features

* **fields:**  support `avg_over_time` for `int` fields (#1637) (8a5be4e0)
* **lokiConfig:**  disable patterns if pattern_ingester_enabled is false (#1669) (b364f56c)
* **embedded:**  allow hiding time picker (#1666) (0eaab841)
* **links:**  add sortOrder support (#1649) (85e57038)
* **time-picker:**  add rolling time window options (#1625) (038e5dfa)


## 1.0.31

##### Chores

* **deps-dev:**  bump glob in the npm_and_yarn group across 1 directory (#1638) (787bb202)
* **ci:**
  *  update permissions (#1633) (fb786b2b)
  *  use new token generation (#1619) (075a6415)
  *  used outputs (#1610) (57575f65)
  *  update deployment tools wf (#1603) (d4f4af3c)
*  update nvmrc (#1628) (48aa341e)
*  hide toast (#1605) (c8a7663d)
*  comment local live reload (#1607) (1890b8b3)
*  update playwright (#1606) (acf6cb1b)
*  update border radii (#1602) (4c353583)
*  set override modifier (#1599) (0bc9211b)
* **deps:**
  *  update dependency style-loader to v3.3.4 (#1614) (d1a05e05)
  *  update grafana/alloy:latest docker digest to 8c7256f (#1613) (529289ea)
  *  update golang:1.24 docker digest to 5034fa4 (#1612) (b46d194b)
  *  pin grafana/plugin-ci-workflows action to ddc6565 (#1611) (d7b4bf10)
  *  update dependency sass-loader to v13.3.3 (#1594) (7095a5b4)
  *  update dependency eslint-config-prettier to v8.10.2 (#1593) (f3f2d9b9)
  *  update golang:1.24 docker digest to 5056a22 (#1592) (552e5e21)
* **config:**  migrate config renovate.json (#1596) (d8d23822)

##### Documentation Changes

*  Add patterns troubleshooting (#1600) (3055db7b)

##### New Features

* **time-picker:**  filter time ranges that exceed max retention (#1621) (010becaa)
* **config:**  Support Loki config API endpoint (#1526) (23c627f2)
* **Dashboards:**  Add to dashboard from any panel (#1608) (2d3d8c3d)
* **Grafana Assistant:**  Improve context, provide questions, and cleanup (#1598) (c7024136)
* **Extensions:**  expose a function to create URL to the app dynamically (#1573) (37b60a11)

##### Bug Fixes

* **Table:**  copy from the right source (#1643) (a444b2ac)
*  logs volume not showing logs without detected_level (#1630) (01a42e4f)
* **deps:**  update grafana packages (#1615) (b02e67a1)

##### Other Changes

*  bump version to 0.1.4 (#1618) (2742a609)


## 1.0.30

##### Chores

* **renovate:**  add renovate.json, pin gha to versions, remove old workflows (#1591) (bfca4fb9)
* **deps:**
  *  update dependency @types/testing-library__jest-dom to v5.14.9 (#1587) (a71d0d49)
  *  update dependency @grafana/plugin-e2e to v2.2.2 (#1585) (b9177b7f)
  *  update dependency @babel/core to v7.28.4 (#1584) (12bbee06)
  *  update grafana/shared-workflows/ action to (#1583) (d47ab19c)
  *  update grafana/shared-workflows/ action to (#1578) (379bbf45)
  *  pin dependencies (#1577) (e02237b2)
*  bump @grafana/assistant to 0.1.0 (#1575) (fee5ebb0)
*  bump @grafana/create-plugin configuration to 5.26.9 (#1559) (9e677349)

##### New Features

* **LogsPanel:**  enable field selector (#1590) (44f217f6)
* **LogsListScene:**  add defaultDisplayedFields support (#1554) (cf080432)
* **EmptyLogs:**  add button to fix with assistant (#1571) (01e343da)
* **table:**  preferences (#1534) (924ebd23)

##### Bug Fixes

* **extensions:**  context.targets null check (#1589) (bdccee20)
* **deps:**  update github.com/grafana/loki-client-go digest to c42bbdd (#1579) (9e08a22a)


## 1.0.29

##### Documentation Changes

*  Update troubleshooting page (#1568) (437a568a)
*  Update install and troubleshooting (#1564) (657880b3)
*  update stale readme, fix docker install script (#1565) (fc776d76)

##### Bug Fixes

*  unexpected clear variable behavior (#1567) (089fdfa2)
*  validate primary label correctly (#1561) (ee12a20b)
*  fix RegExp.source removing flags, use toString instead (#1563) (a9207d23)
*  stale urls (#1562) (e2eae8b8)


## 1.0.28

##### Chores

*  fix runtime error when viewing label value breakdown (#1552) (e55074b5)
*  upgrade Scenes and Grafana deps (#1548) (1f4455a7)
* **docker:**  use grafana version from base docker file, run cp weekly (#1550) (c0955ffa)

##### New Features

* **embedded:**  allow resetting filters (#1549) (d6e536c6)
*  add expanded log controls state (#1546) (77c9815f)
*  Asserts insight timeline widget integration (#1543) (ec1c37ad)
* **VariableLayoutScene:**
  *  add control to expand and collapse (#1541) (053d8c90)
  *  add control to expand and collapse (12eee7b1)

##### Bug Fixes

* **volume:**  Y-axis labels not shortened (#1540) (d63e2a32)

##### Other Changes

* **VariableLayoutScene:**  add control to expand and collapse" (f801ae66)


## 1.0.27

##### Chores

* **LineFilter:**  increase default width to accommodate for placeholder (#1539) (9ed579a4)
*  update line filters placeholder (#1538) (4b3e342e)
*  bump @grafana/create-plugin configuration to 5.26.0 (#1524) (eca1d90a)
*  add tenant id to generator, and enable auth in loki (#1519) (6ff03d0a)
*  downgrade field errors (#1518) (defa358e)
*  externalized component events (#1517) (a032cf2a)
* **faro:**  faro log successful plugin load (#1529) (025ed256)

##### New Features

* **LineLimitScene:**
  *  error message, invalidation state (#1537) (d978a797)
  *  track max lines (#1530) (b82d9768)
* **logs:**  expose line limit in all visualizations (#1527) (f107e0e7)

##### Bug Fixes

*  add tenant id to log-generator (#1522) (5225d621)


## 1.0.26

##### Chores

* **@grafana/assistant:**  bump grafana/assistant sdk (#1514) (f23ba6d5)
* **JSON:**  remove experimental banner (#1508) (37c843bc)
* **playwright:**  run smoke tests for older grafana versions (#1479) (d803b75c)
*  bump @grafana/create-plugin configuration to 5.25.7 (#1470) (45980e3f)

##### Documentation Changes

*  Add links to Explore (#1504) (83ea6090)

##### New Features

* **levels:**  allow custom options in level variable (#1509) (2d6bec3f)
* **EmbeddedLogs:**  fix missing keyLabel in parsed line filters (#1500) (4a8678d7)
*  grafana assistant expr based links (#1491) (92d76722)
*  add data source image (#1485) (764cda81)

##### Bug Fixes

* **json:**  light icon buttons (#1513) (20cd5a2e)
* **ServiceSelectionScene:**  roll back showing stored displayed fields (#1510) (9f99a2f1)
* **links:**  show queryless button when no label selector is present (#1507) (9eeafdcc)
* **table:**  make column menu keyboard accessible (#1490) (b177429a)
* **ci:**  e2e fails (#1506) (d9e707f7)
*  force reset metadata on embedded instantation (#1489) (b844998c)

##### Tests

* **e2e:**  add matrix test suite (#1480) (44ebd92f)


## 1.0.25

##### New Features

* **fields:**  field name view (#1374) (79378a18)

##### Bug Fixes

* **assistant:**  move `getObservablePluginLinks` to `@grafana/assistant` package (#1477) (1cbbe3d9)
*  prevent runtime error in Grafana 11.6 from crashing in Drilldown 1.0.24 (#1475) (a0b6fca7)


## 1.0.24

##### Chores

* **performance:**  Sharding - always join on labels (#1472) (1e3bf13d)
* **ci:**  turn on the argo workflows for releasing to prod without auto merge (#1445) (20c219ec)
* **dep:**  update grafana dependencies for compatibility (#1451) (8f0dbdcd)
* **JSON:**
  *  replace inline svgs with background images (#1446) (c1796e05)
  *  memoize to prevent uncessary re-renders (#1441) (531348cb)

##### New Features

* **Patterns:**  filter by level (#1459) (65a92234)
* **assistant-context:**  provide datasource and labels as context to Assistant (#1458) (b085e756)

##### Bug Fixes

*  prevent runtime error (#1473) (adc8fc3c)
* **shardQuerySplitting:**  stop when hitting max series (#1469) (0f3b1de9)
* **ServiceSelection:**
  *  header offset conflict with sidebar apps (#1468) (2e3f7edb)
  *  reset service selection after changing data source (#1455) (d43f0180)
* **fields:**  show max series notice in panel (#1467) (131b2502)
* **serviceSelection:**  respect displayed fields if previously set (#1456) (8dbbceb9)
* **Links:**  multi dashboard variable interpolation (#1454) (a5e4ed9c)

##### Other Changes

*  hide certain commit msgs (#1442) (7eb6b3e8)

##### Tests

* **e2e:**  fix e2e (#1448) (4cc60c31)


## 1.0.23

##### Chores

*  prevent search undefined error (#1444) (96b3f2b4)
*  track panels on activation (#1439) (68e9d7e9)
*  add tracking on go to explore button used in embedded UI (#1438) (767477a5)
*  refactor root navigation component out (#1402) (da7b3daf)
* **analytics:**  on query event (#1440) (24bce571)
* **deps:**  bump golang.org/x/oauth2 (#1434) (0c0789f9)
* **JSON:**
  *  refactor JSON methods (#1431) (2db009c6)
  *  only calculate line filter matches if highlighting is enabled (#1416) (f8a1393f)

##### New Features

* **analytics:**  report viz init once (#1443) (b6f59ccc)
* **assistant:**  add `Explain in Assistant` panel option (#1426) (4bb4a1be)
* **table:**
  *  column width estimator and toggle logsPanelControls (#1422) (12930739)
  *  core table unification (#1354) (823926d7)
*  implement ux feedback (#1429) (5238f67b)
* **LogsPanel:**  exclude panels from interactions and add custom patterns key (#1432) (7d7ab85b)
* **JSON:**
  *  links (#1420) (0ae7cd2e)
  *  hover & selected styles (#1418) (9d654c87)
  *  share link to line (#1406) (4ab18e92)
  *  Add detected_level button (#1407) (2bcce8f6)
  *  add copy log text button (#1393) (9beae02c)
  *  line wrap (#1388) (d24cc109)
  *  line filter and syntax highlighting (#1382) (767f8c15)

##### Bug Fixes

* **ad-hoc filters:**  fix duplicate filters (#1430) (892c238b)
* **JSON:**
  *  tooltip copy not updating (#1415) (20da3bab)
  *  selected buttons not showing active style (#1413) (28791c3b)
  *  sort dataframe before transform (#1386) (8b51090c)
* **LogsPanelScene:**  pass setDisplayedFields (#1421) (c77f0435)
* **LogsPanel:**  visible range and panel improvements (#1410) (616ef849)
* **links:**  interpolate expression and datasource variable (#1411) (b3840645)
* **table:**  fix overflow with docked nav (#1403) (e51dcdcc)


## 1.0.22

##### Chores

* **eslint:**  disable sort/object-properties, remove recommendations (#1392) (c7941852)
*  bump @grafana/create-plugin configuration to 5.25.1 (#1365) (65e6e53d)
*  whitelist grafana-plugins-platform-bot[bot] (#1383) (ac0f59d7)

##### New Features

*  enable Logs Drilldown link in Metrics Drilldown (#1389) (8fb4422e)
* **LogsPanel:**  set details mode (#1391) (d1befe8c)

##### Bug Fixes

*  limit patterns to 500 (#1390) (e2abf9a7)


## 1.0.21

##### New Features

* **JSON:**  support labels/metadata filtering in JSON viz (#1370) (2de9c052)
* **Embbedding:**  open embedding API for default line filters (#1376) (0d866b88)
* **patterns:**  allow disabling patterns in Logs Drilldown (#1361) (76bd7196)
*  calculate sparsity on errored/partial data (#1358) (e3bcb5ac)

##### Bug Fixes

* **JSON:**  detected fields not always getting called on activation (#1368) (987874cc)
*  dont run volume query when collapse (#1363) (f29bc32a)

##### Other Changes

*  Publish each commit to dev + ops, auto-merge dev and ops PRs (#1375) (a25eb8c6)


## 1.0.20

##### Chores

* **gha:**  update ci to deploy ops with new argo workflows (#1349) (250c5444)

##### New Features

* **EmbeddedLogs:**  embedded logs url parameter namespace (#1353) (11340a2c)


## 1.0.19

##### Chores

*  add bundle-types workflow (#1327) (ef3bc6df)

##### New Features

* **FieldsBreakdown:**  Show panels with errors (#1346) (7d0f70bc)
* **FieldValues:**  add better max series limit error message (#1345) (7f1df4cd)

##### Bug Fixes

* **datasources:**  default datasources (#1348) (b0842eab)

##### Refactors

* **changelog:**  manually fix changelog (#1342) (63333a8e)

##### Tests

*  hopeful flake fix (21c05825)


## 1.0.18

##### Chores

* **gha:**
  *  id-token permission (#1338) (283b1fb2)
  *  update ci to ci/cd job to auto deploy to dev (#1321) (a600310f)
  *  github permissions are fun (#1314) (d650a4f1)
  *  add proper permissions to format gh issues (#1312) (118774d3)
  *  update deployment tools wf (#1297) (6ccbf550)
* **deps:**  bump golang.org/x/net (#1326) (b43e2320)
* **gh issues:**
  *  formate issues with labels and project (#1291) (8e4777c1)
  *  update issue templates (#1290) (ffe12ffb)

##### New Features

* **embedding:**
  *  Embedded readonly filters (#1315) (43abb74d)
  *  Embedded Service Scene Component (#1294) (bd4f5e36)
* **LogsPanelScene:**  pass custom items to new panel (#1306) (3d011c63)
*  add token to generator (#1305) (784f7764)

##### Bug Fixes

* **logs-panel:**  infinite scroll broken by double jsonFields interpolation (#1302) (97619800)
* **JSON:**  add second json parser stage (#1301) (20b338dd)
* **EmbeddedLogs:**  Prevent readonly filter removal (#1323) (39678dbe)

## 1.0.17

##### Chores

* **gh issues:**
  *  format issues with labels and project (#1291) (8e4777c1)
  *  update issue templates (#1290) (ffe12ffb)
* **lint:**  lint all the things, except ignore (#1289) (5798dec4)

##### Bug Fixes

* **table:**  move sorting and remove initial sorting from table (#1284) (f0561406)

## 1.0.16

##### Chores

*  Call interpolateExpression (#1276) (796cacee)
*  Run lint (#1274) (fa1d3b7d)
*  Update Grafana assets to 11.6.1 (#1270) (505a307a)
*  Add option to output to syslog from the generator (#1240) (14057e9f)
* **vault:**  Use vault, remove old gha (#1272) (b4b9a896)
* **plugin-ci-workflows:**
  *  Publish skip playwright (#1263) (5becc84a)
  *  Playwright skip dev image (#1262) (99ef2c9b)

##### Documentation Changes

*  Add favorites docs to readme (#1277) (cd64dbfc)
*  Dashboards > Visualizations (#1261) (216b9256)

## 1.0.15

##### Chores

- (plugin-ci-workflows) - init vanilla plugin-ci-workflows (#1215) (ea21ded8)
- bump @grafana/create-plugin configuration to 5.19.8 (#1232) (9ffc46f6)
- **plugin-ci-workflows:** temporarily disable release.yml (#1256) (8517cc0f)
- **bundle-stats:** swap bundlewatch for cp gha bundle-stats (#1252) (2121df39)
- **e2e:** clean up & flake prevention (#1247) (0ee52382)
- **eslint:** sort, a11y, cleanup husky, lint (#1219) (f3505456)

##### Documentation Changes

- Updating screenshots and docs (#1248) (a1db542d)
- update the versions in the README (#1249) (6f4c3c48)
- JSON viewer documentation (#1243) (a78469d9)

##### Bug Fixes

- Fix field filters causing fields to disappear from table & logs panel (#1253) (f8882f08)
- **aggregated-metric:** Dropdown broken on click (#1246) (bf4f021d)
- **links:** Single escaped doublequote bug (#1242) (cd8168ac)

## 1.0.14

##### Chores

- **docker-compose:** update loki to 3.5.0 (#1235) (a1a763c3)
- add a few fixes to the logs needed for the GrafanaCon talk (#1231) (02661080)
- update version check for controls (#1220) (7fa43723)
- otel generator changes (#1206) (60738a68)
- add changelog (ac81678c)
- **zizmor:** update for template-injection (#1222) (e565937a)
- **gh actions:** check pr titles for conventional commits (#1218) (8d6f25df)

##### New Features

- Use new Log Controls component (#1204) (a58e2762)
- JSON Viz (#1209)" (#1210) (5e014e98)
- support numeric operators for int fields (#1227) (4f4b7981)

##### Bug Fixes

- **line-filters:** Expand no longer working. (#1238) (1dbbb75d)
- Empty results layout in JSON and Table (#1236) (beb9489e)
- Panel menu visibility in json (#1216) (af1ed41a)
- JSON - line format containing unsupported chars (#1214) (c2c8bf23)
- **table:** missing line filter (#1237) (a1a4ea82)
- **zizmor:** fix conventional-commits error (#1229) (93cc282c)

## 1.0.13

##### Bug Fixes

- Fix issue with release pipeline

## 1.0.12

##### Chores

- Remove `ToolbarExtensionsRenderer` (#1187) (ba7383ac)
- (Provisioning) - Add loki datasource and env (#1175) (9d319574)
- (Grafana 11.6) - Update to latest grafana 11.6 and latest plugin libraries, remove comments (#1162) (d8edbcb5)
- Updating to Scenes v6 (#1019) (a13d9e21)
- Conditionally display "show logs" buttons (#1194) (fad95388)
- Simplify panel buttons (#1188) (37c50063)

##### New Features

- (LogPanelTable) - Sync the display fields and urlColumns between the logs panel and table (#1189) (139c5803)
- (LayoutSwitcher) - Set layoutSwitcher from localStorage (#1172) (df7454e3)
- Line filter validation (#1190) (f38aa5fd)

##### Bug Fixes

- Patterns table displaying percentage relative to current search results (#1186) (f3bb1fe4)
- ParseLabelFilters throw error (#1181) (72378ff9)
- Fix url sharing and line filter migrations (#1176) (7c2ecb77)

## 1.0.11

##### Chores

- (gh actions) - pin to tag for security (#1173) (a58f29ec)
- Bump @grafana/create-plugin configuration to 5.19.1 (#1159) (ae36050c)
- Fix e2e test (#1135) (7873d6dd)

##### Documentation Changes

- Update readme to include discover_log_levels config requirement (#1143) (359e9766)

##### New Features

- Add critical/fatal log level (#1146) (038a8146)
- Add support for uppercase log level and color warning as a warn (#1137) (4675f4a7)

##### Bug Fixes

- Links should use `firstValueFrom` (#1170) (7caf11c8)
- Changelog (#1169) (c662e796)
- Error being thrown when toggling case sensitivity with empty value (#1153) (156245c9)
- Set step as 10s for aggregated metric queries (#1145) (b370c190)

##### Other Changes

- Remove padding and combine level with fields (#1168) (977a839d)
- Make extensions compatibly with different Grafana versions (#1148) (e2c75d29)

## 1.0.10

##### Chores

- Fix e2e test (#1135) (7873d6dd)

##### Documentation Changes

- Update readme to include discover_log_levels config requirement (#1143) (359e9766)

##### New Features

- Add critical/fatal log level (#1146) (038a8146)
- Add support for uppercase log level and color warning as a warn (#1137) (4675f4a7)

##### Bug Fixes

- Error thrown when toggling case sensitivity with an empty value (#1153) (156245c9)
- Set step as 10s for aggregated metric queries (#1145) (b370c190)

##### Other Changes

- Make extensions compatibly with different Grafana versions (#1148) (e2c75d29)


View [releases](https://github.com/grafana/explore-logs/releases/) on GitHub for up-to-date changelog information.

## 1.0.9

##### New Features

- Value drilldown UX: Multiple include filters (https://github.com/grafana/explore-logs/pull/1074)
- Service selection pagination: generate options based on totalCount (https://github.com/grafana/explore-logs/pull/1077)
- Display error message when logs fail to load (https://github.com/grafana/explore-logs/pull/1079)
- No Loki datasource splash page: (https://github.com/grafana/explore-logs/pull/1061)
- Navigation UX: Open pages in new tab (https://github.com/grafana/explore-logs/pull/1106)
- Table UX: surface field menu options in column header (https://github.com/grafana/explore-logs/pull/1064)
- Table UX: Add Manage columns button to table header (https://github.com/grafana/explore-logs/pull/1057)
- Line filters UX: expand input on focus (https://github.com/grafana/explore-logs/pull/1113)
- Service Scene UX: Pagination (https://github.com/grafana/explore-logs/pull/1058)
- Link extensions: Open in Explore logs button (https://github.com/grafana/explore-logs/pull/1035)
- Link extensions: Add pattern filter support (https://github.com/grafana/explore-logs/pull/1036)
- Link extensions: Support multiple include filters in queries from Explore (https://github.com/grafana/explore-logs/pull/1103)

##### Bug Fixes

- Empty label values missing labelValues (https://github.com/grafana/explore-logs/pull/1111)
- Move share button to right side on mobile (https://github.com/grafana/explore-logs/pull/1115)
- Clear filters icon not working with detected_level (https://github.com/grafana/explore-logs/pull/1105)
- Add overflow-y to tabs container (https://github.com/grafana/explore-logs/pull/1104)
- ServiceSelectionPagination: check for undefined in options (https://github.com/grafana/explore-logs/pull/1080
- Cannot add more then 2 values for same label (https://github.com/grafana/explore-logs/pull/1088)
- Allow direction to be updated when sort order changes (https://github.com/grafana/explore-logs/pull/1082)

##### Chores

- Increase loki max log length (https://github.com/grafana/explore-logs/pull/1112)
- Add missing image, remove empty section (https://github.com/grafana/explore-logs/pull/1089)
- Make OTEL endpoint configurable in generator dockerfile (https://github.com/grafana/explore-logs/pull/1075)
- Rename: rename exposed component (https://github.com/grafana/explore-logs/pull/1094)
- Add metadata to logged error (https://github.com/grafana/explore-logs/pull/1129)

##### Documentation Changes

- Fix title copy (https://github.com/grafana/explore-logs/pull/1092)

##### Other Changes

- Add `fieldConfig` to investigations context (https://github.com/grafana/explore-logs/pull/1124)
- Investigations: change investigations plugin id (https://github.com/grafana/explore-logs/pull/1084)
- E2E flake (https://github.com/grafana/explore-logs/pull/1101)

## 1.0.8

- Open in Explore logs button by @kozhuhds in https://github.com/grafana/explore-logs/pull/1035
- Table: Add manage columns button to table header by @gtk-grafana in https://github.com/grafana/explore-logs/pull/1057
- Table: Hide custom pixel width, surface field menu options in column header by @gtk-grafana in https://github.com/grafana/explore-logs/pull/1064
- Service selection: Pagination by @gtk-grafana in https://github.com/grafana/explore-logs/pull/1058
- Make OTEL endpoint configurable in generator dockerfile by @shantanualsi in https://github.com/grafana/explore-logs/pull/1075
- Service Selection Pagination: Generate options based on total count by @matyax in https://github.com/grafana/explore-logs/pull/1077
- Service Selection Pagination: Check for possibly undefined in options by @matyax in https://github.com/grafana/explore-logs/pull/1080
- Explore links: Add pattern filter support by @gtk-grafana in https://github.com/grafana/explore-logs/pull/1036
- Logs Panel: Display error message when logs fail to load by @matyax in https://github.com/grafana/explore-logs/pull/1079
- Docs: Migrate images to media service by @robbymilo in https://github.com/grafana/explore-logs/pull/1081
- Query runner: Allow direction to be updated when sort order changes by @matyax in https://github.com/grafana/explore-logs/pull/1082
- Investigations: change investigations plugin id by @svennergr in https://github.com/grafana/explore-logs/pull/1084
- Grafana Drilldown Logs by @gtk-grafana in https://github.com/grafana/explore-logs/pull/1054
- Labels combobox: Cannot add more then 2 values for same label by @gtk-grafana in https://github.com/grafana/explore-logs/pull/1088
- README: Fix missing image, empty section by @gtk-grafana in https://github.com/grafana/explore-logs/pull/1089
- No loki datasource: Splash page by @gtk-grafana in https://github.com/grafana/explore-logs/pull/1061
- Fix splash page relative URL, update img in readme by @gtk-grafana in https://github.com/grafana/explore-logs/pull/1090
- Docs: Fix title copy by @knylander-grafana in https://github.com/grafana/explore-logs/pull/1092

## 1.0.7

- Link extensions: Add support for line filters by @gtk-grafana in https://github.com/grafana/explore-logs/pull/997
- Link extensions: Add support for fields by @gtk-grafana in https://github.com/grafana/explore-logs/pull/999
- Patterns: Patterns containing quotes break when added as filter by @gtk-grafana in https://github.com/grafana/explore-logs/issues/1003
- Service Selection: make volume search case-insensitive by @gtk-grafana in https://github.com/grafana/explore-logs/issues/1012
- Regex labels: Support queries from explore by @gtk-grafana in https://github.com/grafana/explore-logs/issues/1010
- Table: Open in Explore links do not add labelFieldName by @gtk-grafana in https://github.com/grafana/explore-logs/pull/1018
- Patterns: Not configured state not working by @gtk-grafana in https://github.com/grafana/explore-logs/issues/1021
- Fields: Regex by @gtk-grafana in https://github.com/grafana/explore-logs/pull/1023
- Logs Volume: Set axis soft min of 0 by @gtk-grafana in https://github.com/grafana/explore-logs/issues/1041
- Logs: Apply query direction in query runner by @matyax in https://github.com/grafana/explore-logs/pull/1047
- Filters: Expression builder - differentiate user input from selected tags/values by @gtk-grafana in https://github.com/grafana/explore-logs/issues/1045
- Upgrade scenes to prevent panels from not being hidden by @svennergr in https://github.com/grafana/explore-logs/issues/1025

## 1.0.6

- Line filters: Regex support by @gtk-grafana in https://github.com/grafana/explore-logs/pull/963
- Line filters: Allow backticks5 by @gtk-grafana in https://github.com/grafana/explore-logs/pull/992
- Fix: use urlUtil instead of UrlSearchParams by @gtk-grafana in https://github.com/grafana/explore-logs/pull/994
- Sorting: prevent sorting timeFields in place by @svennergr in https://github.com/grafana/explore-logs/pull/996

## 1.0.5

- feat(explorations): remove disabled state by @svennergr in https://github.com/grafana/explore-logs/pull/913
- Webpack: upgrade to 5.95 by @gtk-grafana in https://github.com/grafana/explore-logs/pull/914
- chore: cleanup faro error messages by @gtk-grafana in https://github.com/grafana/explore-logs/pull/915
- Logs Panel: move log panel options and add sort order by @gtk-grafana in https://github.com/grafana/explore-logs/pull/920
- Panel Menus by @gtk-grafana in https://github.com/grafana/explore-logs/pull/892
- fix(firefox-panel-hidden): add position absolute by @svennergr in https://github.com/grafana/explore-logs/pull/928
- SortLevelTransformation: account for possibly empty fields by @matyax in https://github.com/grafana/explore-logs/pull/929
- Chore: Better type safety with ts-reset by @gtk-grafana in https://github.com/grafana/explore-logs/pull/926
- Queries: remove placeholder query and sanitize stream selector by @matyax in https://github.com/grafana/explore-logs/pull/930
- Field labels: histogram option for numeric fields by @gtk-grafana in https://github.com/grafana/explore-logs/pull/924
- LogsVolumePanel: Add infinite scroll for logs and display visible range by @matyax in https://github.com/grafana/explore-logs/pull/925
- Upgrade scenes to v5.29.0 by @gtk-grafana in https://github.com/grafana/explore-logs/pull/938
- Breakdown panels: Add shared crosshairs by @gtk-grafana in https://github.com/grafana/explore-logs/pull/940
- Logs Panel: Combine wrapLogMessage with prettifyLogMessage by @matyax in https://github.com/grafana/explore-logs/pull/944
- Value breakdowns: Update UI by @gtk-grafana in https://github.com/grafana/explore-logs/pull/936
- Remove go to explore button, add PanelMenu to logs & table panels by @gtk-grafana in https://github.com/grafana/explore-logs/pull/942
- Timeseries panels: Map field display names to color by @gtk-grafana in https://github.com/grafana/explore-logs/pull/937
- Panels: Keybindings by @gtk-grafana in https://github.com/grafana/explore-logs/pull/946
- chore: update livereload plugin port by @fcjack in https://github.com/grafana/explore-logs/pull/948
- fix(LogsVolumePanel): fix display of visible range when using cached data by @matyax in https://github.com/grafana/explore-logs/pull/955
- Line filter: add case sensitive line filter state to local storage by @gtk-grafana in https://github.com/grafana/explore-logs/pull/956
- Keybindings: support time range copy/paste by @gtk-grafana in https://github.com/grafana/explore-logs/pull/960
- Logs Volume: Set relative height and allow to collapse by @matyax in https://github.com/grafana/explore-logs/pull/964
- Logs Tab: Show log line count by @gtk-grafana in https://github.com/grafana/explore-logs/pull/951
- Logs panel: update service data when receiving new logs by @matyax in https://github.com/grafana/explore-logs/pull/967
- fix(panel-menu): menu throwing error in logs table by @svennergr in https://github.com/grafana/explore-logs/pull/968
- fix(panelmenu): `Investigations` causing multiple same keys by @svennergr in https://github.com/grafana/explore-logs/pull/965
- feat(patterns): use grafana's calculated `interval` as `step` by @svennergr in https://github.com/grafana/explore-logs/pull/974
- Table: Show log text not preserved in URL state by @gtk-grafana in https://github.com/grafana/explore-logs/pull/979
- Table: Column order not preserved in URL by @gtk-grafana in https://github.com/grafana/explore-logs/pull/978
- chore: run `yarn audit fix` by @gtk-grafana in https://github.com/grafana/explore-logs/pull/982
- Update `make docs` procedure by @github-actions in https://github.com/grafana/explore-logs/pull/972
- Add support to generate OTEL logs in generate script by @shantanualsi in https://github.com/grafana/explore-logs/pull/973
- Logs: Issue queries in forward or backward direction depending on the selected sorting option by @matyax in https://github.com/grafana/explore-logs/pull/970
- Breakdowns: Add share menu by @gtk-grafana in https://github.com/grafana/explore-logs/pull/983
- chore: clean up copy texts by @gtk-grafana in https://github.com/grafana/explore-logs/pull/987
- Logs panel: Direction and wrap URL state by @gtk-grafana in https://github.com/grafana/explore-logs/pull/985

## 1.0.4

- fix: console error when undefined jsondata.interval by @gtk-grafana in https://github.com/grafana/explore-logs/pull/877
- ServiceSelectionScene: Manual query runners by @gtk-grafana in https://github.com/grafana/explore-logs/pull/868
- Detected fields: Use detected_fields response to determine if avg_over_time query should be run by @gtk-grafana in https://github.com/grafana/explore-logs/pull/871
- feat(combineResponses): improve label comparison performance by @matyax in https://github.com/grafana/explore-logs/pull/880
- chore: bump @bsull/augurs to 0.6.0 by @sd2k in https://github.com/grafana/explore-logs/pull/882
- Labels variable: Combobox by @gtk-grafana in https://github.com/grafana/explore-logs/pull/878
- Chore: Rename the sorting option in explore metrics by @itsmylife in https://github.com/grafana/explore-logs/pull/883
- Go to Explore button: keep visual preferences in Explore link by @matyax in https://github.com/grafana/explore-logs/pull/885
- Service selection: Label selection UI by @gtk-grafana in https://github.com/grafana/explore-logs/pull/881
- Fix favoriting on label select by @gtk-grafana in https://github.com/grafana/explore-logs/pull/908
- Panel UI: Numeric filtering by @gtk-grafana in https://github.com/grafana/explore-logs/pull/894

## 1.0.3

- feat(exploration): add `grafana-lokiexplore-app/metric-exploration/v1` entrypoint by @svennergr in https://github.com/grafana/explore-logs/pull/840
- Initial label docs by @stevendungan in https://github.com/grafana/explore-logs/pull/853
- chore(intercept-banner): move into `container` by @svennergr in https://github.com/grafana/explore-logs/pull/854
- Logs panel: add button to copy link to log line by @matyax in https://github.com/grafana/explore-logs/pull/855
- fix: fix broken tsc-files command by @gtk-grafana in https://github.com/grafana/explore-logs/pull/860
- Add conditional extension point for testing sidecar functionality by @aocenas in https://github.com/grafana/explore-logs/pull/828
- Ad hoc variables: add support for detected_field/.../values by @gtk-grafana in https://github.com/grafana/explore-logs/pull/848
- Fix: tsc-files ignores tsconfig.json when called through husky hooks by @gtk-grafana in https://github.com/grafana/explore-logs/pull/867
- Config: Administrator config - max interval by @gtk-grafana in https://github.com/grafana/explore-logs/pull/843
- feat(shardSplitting): improve error handling by @matyax in https://github.com/grafana/explore-logs/pull/873

## 1.0.2

- Module: Split it up + heavy refactor by @gtk-grafana in https://github.com/grafana/explore-logs/pull/768
- Breakdowns: Remove service_name requirement by @gtk-grafana in https://github.com/grafana/explore-logs/pull/801
- docs: update installation instructions by @JStickler in https://github.com/grafana/explore-logs/pull/815
- Shard query splitting: use dynamic grouping by @matyax in https://github.com/grafana/explore-logs/pull/814
- fix(routing): check for sluggified value in URL by @matyax in https://github.com/grafana/explore-logs/pull/817
- Shard query splitting: add retrying flag to prevent cancelled requests by @matyax in https://github.com/grafana/explore-logs/pull/818
- Service selection: Showing incorrect list of services after changing datasource on breakdown views by @gtk-grafana in https://github.com/grafana/explore-logs/pull/811
- Service selection: Starting with labels besides service_name by @gtk-grafana in https://github.com/grafana/explore-logs/pull/813
- chore: upgrade grafana deps to 11.2.x and update extensions to use `addLink` by @svennergr in https://github.com/grafana/explore-logs/pull/824
- Patterns: Fix broken data link in pattern viz by @gtk-grafana in https://github.com/grafana/explore-logs/pull/831
- Shard query splitting: limit group size to be less than the remaining shards by @matyax in https://github.com/grafana/explore-logs/pull/829
- Patterns: fix flashing no patterns UI when loading by @gtk-grafana in https://github.com/grafana/explore-logs/pull/833
- Bundlewatch by @gtk-grafana in https://github.com/grafana/explore-logs/pull/830
- Bundlewatch: add main as base branch by @gtk-grafana in https://github.com/grafana/explore-logs/pull/836
- Primary label selection: Better empty volume UI by @gtk-grafana in https://github.com/grafana/explore-logs/pull/835
- Structured metadata: Refactor into new variable by @gtk-grafana in https://github.com/grafana/explore-logs/pull/826
- Breakdowns: Changing primary label doesn't update tab count by @gtk-grafana in https://github.com/grafana/explore-logs/pull/845
- Structured metadata: Changes to ad-hoc variable doesn't run detected_fields by @gtk-grafana in https://github.com/grafana/explore-logs/pull/849

## 1.0.0

- fix(shardQuerySplitting): do not emit empty data by @matyax in https://github.com/grafana/explore-logs/pull/793
- removed preview warning and updated some copy (added link to support) by @matryer in https://github.com/grafana/explore-logs/pull/792
- Frontend instrumentation by @gtk-grafana in https://github.com/grafana/explore-logs/pull/790
- Aggregated metrics: Use sum_over_time query for aggregated metric queries by @gtk-grafana in https://github.com/grafana/explore-logs/pull/789
- fix: fall back to mixed parser if the field is missing parser in url parameter by @gtk-grafana in https://github.com/grafana/explore-logs/pull/788
- Update workflows to use actions that don't need organization secrets by @svennergr in https://github.com/grafana/explore-logs/pull/784
- label values: fix label values stuck in loading state by @gtk-grafana in https://github.com/grafana/explore-logs/pull/783
- Shard query splitting: send the whole stream selector to fetch shard values by @gtk-grafana in https://github.com/grafana/explore-logs/pull/782
- chore(shardQuerySplitting): start in Streaming state by @BitDesert in https://github.com/grafana/explore-logs/pull/781
- fix(patterns-breakdown): fix expression to create pattern key breakdown by @gtk-grafana in https://github.com/grafana/explore-logs/pull/780
- fix(service-selection-scrolling): remove forced overflow scroll by @matyax in https://github.com/grafana/explore-logs/pull/779
- GA: remove preview badge by @gtk-grafana in https://github.com/grafana/explore-logs/pull/778
- GA: Remove preview copy in intercept banner by @gtk-grafana in https://github.com/grafana/explore-logs/pull/777

## 0.1.4

- Fields: include and exclude empty values by @gtk-grafana in https://github.com/grafana/explore-logs/pull/703
- Update `make docs` procedure by @github-actions in https://github.com/grafana/explore-logs/pull/716
- Displayed fields: persist selection in local storage and URL by @matyax in https://github.com/grafana/explore-logs/pull/733
- Sync loki versions in docker-compose.dev.yaml by @gtk-grafana in https://github.com/grafana/explore-logs/pull/745
- fix: grafana image tag by @BitDesert in https://github.com/grafana/explore-logs/pull/743
- generator: add new service with mix of json and logfmt by @gtk-grafana in https://github.com/grafana/explore-logs/pull/749
- Logs Volume Panel: properly handle "logs" detected level by @matyax in https://github.com/grafana/explore-logs/pull/751
- feat(detected-fields): use `/detected_fields` API by @svennergr in https://github.com/grafana/explore-logs/pull/736
- enable sharding in docker containers by @gtk-grafana in https://github.com/grafana/explore-logs/pull/754
- Line filter: Case sensitive search by @gtk-grafana in https://github.com/grafana/explore-logs/pull/744
- Shard query splitting: Split queries by stream shards by @matyax in https://github.com/grafana/explore-logs/pull/715
- chore: replace react-beautiful-dnd with successor by @gtk-grafana in https://github.com/grafana/explore-logs/pull/579
- Service selection: show previous filter text in service search input by @gtk-grafana in https://github.com/grafana/explore-logs/pull/763
- feat(generator): log `traceID` as structured metadata by @svennergr in https://github.com/grafana/explore-logs/pull/766
- Labels: Fix labels list not updating when detected_labels loads while user is viewing another tab by @gtk-grafana in https://github.com/grafana/explore-logs/pull/757
- Fields: Fix incorrect field count by @gtk-grafana in https://github.com/grafana/explore-logs/pull/761
- Link extensions: fix services with slash by @gtk-grafana in https://github.com/grafana/explore-logs/pull/770

## New Contributors

- @moxious made their first contribution in https://github.com/grafana/explore-logs/pull/673
- @github-actions made their first contribution in https://github.com/grafana/explore-logs/pull/716
- @BitDesert made their first contribution in https://github.com/grafana/explore-logs/pull/743

## 0.1.3

- added better hero image by @matryer in https://github.com/grafana/explore-logs/pull/598
- Updated plugin links to docs by @matryer in https://github.com/grafana/explore-logs/pull/599
- docs: Copyedit for style and docs standards by @JStickler in https://github.com/grafana/explore-logs/pull/582
- docs: embedded video by @matryer in https://github.com/grafana/explore-logs/pull/601
- docs: Fix heading levels by @JStickler in https://github.com/grafana/explore-logs/pull/602
- Docs update docs link by @matryer in https://github.com/grafana/explore-logs/pull/603
- docs: better sentence by @matryer in https://github.com/grafana/explore-logs/pull/604
- feat(log-context): add LogContext to logspanel by @svennergr in https://github.com/grafana/explore-logs/pull/607
- docs: more standardization edits by @JStickler in https://github.com/grafana/explore-logs/pull/605
- chore(main-release): bump patch version before doing a main build by @svennergr in https://github.com/grafana/explore-logs/pull/612
- docs: Update metadata with canonical URLs by @JStickler in https://github.com/grafana/explore-logs/pull/610
- Release 0.1.1 by @svennergr in https://github.com/grafana/explore-logs/pull/613
- chore: do not run release if triggered from drone by @svennergr in https://github.com/grafana/explore-logs/pull/615
- added a note about ephemeral patterns by @matryer in https://github.com/grafana/explore-logs/pull/619
- Value breakdowns: maintain filters between value changes by @matyax in https://github.com/grafana/explore-logs/pull/609
- Sorting: memoize sorting function by @matyax in https://github.com/grafana/explore-logs/pull/584
- Fields: fix loading forever when fields return empty by @gtk-grafana in https://github.com/grafana/explore-logs/pull/620
- Patterns: Show UI message when time range is too old to show patterns by @gtk-grafana in https://github.com/grafana/explore-logs/pull/618
- Chore: Clean up subscriptions by @gtk-grafana in https://github.com/grafana/explore-logs/pull/624
- Label queries: remove unneccessary filters and parsers in query expression by @svennergr in https://github.com/grafana/explore-logs/pull/628
- Service views: Prevent extra queries by @gtk-grafana in https://github.com/grafana/explore-logs/pull/629

## New Contributors

- @moxious made their first contribution in https://github.com/grafana/explore-logs/pull/673

## 0.1.2

- added better hero image by @matryer in https://github.com/grafana/explore-logs/pull/598
- Updated plugin links to docs by @matryer in https://github.com/grafana/explore-logs/pull/599
- docs: Copyedit for style and docs standards by @JStickler in https://github.com/grafana/explore-logs/pull/582
- docs: embedded video by @matryer in https://github.com/grafana/explore-logs/pull/601
- docs: Fix heading levels by @JStickler in https://github.com/grafana/explore-logs/pull/602
- Docs update docs link by @matryer in https://github.com/grafana/explore-logs/pull/603
- docs: better sentence by @matryer in https://github.com/grafana/explore-logs/pull/604
- feat(log-context): add LogContext to logspanel by @svennergr in https://github.com/grafana/explore-logs/pull/607
- docs: more standardization edits by @JStickler in https://github.com/grafana/explore-logs/pull/605
- chore(main-release): bump patch version before doing a main build by @svennergr in https://github.com/grafana/explore-logs/pull/612
- docs: Update metadata with canonical URLs by @JStickler in https://github.com/grafana/explore-logs/pull/610
- Release 0.1.1 by @svennergr in https://github.com/grafana/explore-logs/pull/613
- chore: do not run release if triggered from drone by @svennergr in https://github.com/grafana/explore-logs/pull/615
- added a note about ephemeral patterns by @matryer in https://github.com/grafana/explore-logs/pull/619
- Value breakdowns: maintain filters between value changes by @matyax in https://github.com/grafana/explore-logs/pull/609
- Sorting: memoize sorting function by @matyax in https://github.com/grafana/explore-logs/pull/584
- Fields: fix loading forever when fields return empty by @gtk-grafana in https://github.com/grafana/explore-logs/pull/620
- Patterns: Show UI message when time range is too old to show patterns by @gtk-grafana in https://github.com/grafana/explore-logs/pull/618
- Chore: Clean up subscriptions by @gtk-grafana in https://github.com/grafana/explore-logs/pull/624
- Label queries: remove unneccessary filters and parsers in query expression by @svennergr in https://github.com/grafana/explore-logs/pull/628
- Service views: Prevent extra queries by @gtk-grafana in https://github.com/grafana/explore-logs/pull/629

**Full Changelog**: https://github.com/grafana/explore-logs/compare/v0.1.1...v0.1.2

## 0.1.1

- feat(log-context): add LogContext to logspanel [#607](https://github.com/grafana/explore-logs/pull/607)

## 0.1.0

- Release public preview version.
