# Changelog

This changelog starts with 0.5.0. Earlier versions are described in the [GitHub releases](https://github.com/hendrik77/cap-decisions/releases) up to v0.4.3.

## 0.10.1: Release candidate for 1.0.0

The package behaves as in 0.10.0. This release prepares the npm publication and is the archive for the remaining acceptance runs; see the [hardening plan](docs/plans/hardening-for-1.0.md), tasks H10 to H12.

### Breaking changes

None.

### Changed

- `package.json` has `homepage` and `bugs`.
- The error that `cds-plugin.js` logs for a leftover `cds.requires.systemone` points to the 0.10.0 entry of this changelog, because the README no longer has a migration section.
- The release workflow runs `npm publish --dry-run` on the packed archive before it creates the GitHub release. Nothing is published to npm.
- The test of the example app for its fixture rule fails when `examples/cap-app/test/data/decisions.json` is missing. Before, the message matched no keyword, and the mock's seeded choice happened to give the same answer.
- `scripts/acceptance.cjs` (not part of the package): the note of a passed `limit scoreCriteria.min` check says "one fewer refused".
- The development dependencies in the lockfile are updated; `npm audit` reports no critical or high finding in the development tree. The package has no runtime dependencies.
- ESLint ignores the `.claude` directory.
- 695 tests in all.

### Documentation

- [docs/acceptance.md](docs/acceptance.md) records the acceptance runs of 2026-10-29 against `cap-decisions-0.10.0.tgz`: TypeSafe Jev (12 passed, 1 skipped) and Cloudflare Clef (10 passed, 1 skipped).
- [ADR 0009](docs/decisions/0009-npm-publication.md) proposes npm trusted publishing from the release workflow, with a staged version that the maintainer approves.
- [ADR 0008](docs/decisions/0008-rename-to-cap-decisions.md) is accepted.
- The README has no section "Migrating from cap-jev" any more; the table of new names is in the 0.10.0 entry below.

## 0.10.0: Renamed to cap-decisions

The package serves decision models of several providers (TypeSafe Jev, Laya, Cloudflare Clef, SubQ Snap), so `cap-jev` is now `cap-decisions`. The reasons are in [ADR 0008](docs/decisions/0008-rename-to-cap-decisions.md); the new names are in the table below. The wire format is unchanged: requests, responses, the question types and the mock server's default path `/v1/systemone` stay, so no provider or server needs a change.

### Breaking: renamed to cap-decisions

| What | Up to 0.9.2 | From 0.10.0 |
| --- | --- | --- |
| Package | `cap-jev` | `cap-decisions` |
| Release archive | `cap-jev-<version>.tgz` | `cap-decisions-<version>.tgz` |
| Entry points | `cap-jev/mock-server`, `cap-jev/testing`, `cap-jev/providers/*` | `cap-decisions/mock-server`, `cap-decisions/testing`, `cap-decisions/providers/*` |
| Service | `cds.requires.systemone`, `cds.connect.to('systemone')` | `cds.requires.decisions`, `cds.connect.to('decisions')` |
| Facet | `cds add systemone` | `cds add decisions` |
| Kinds | `systemone-<x>`, such as `systemone-laya`, `systemone-defaults` | `decisions-<x>`, such as `decisions-laya`, `decisions-defaults` |
| Environment variables | `CDS_REQUIRES_SYSTEMONE_*` | `CDS_REQUIRES_DECISIONS_*` |
| Mock server token | `CAP_JEV_MOCK_TOKEN` | `CAP_DECISIONS_MOCK_TOKEN`; the old name is not read |
| Log channel | `systemone` | `decisions` |
| Types | `SystemOneService`, `SystemOneError`, `SystemOneErrorCode`, `SystemOneSettings`, `SystemOneCredentials` | `DecisionsService`, `DecisionsError`, `DecisionsErrorCode`, `DecisionsSettings`, `DecisionsCredentials` |
| Error brand | `Symbol.for('cap-jev.SystemOneError')` | `Symbol.for('cap-decisions.DecisionsError')` |
| Bin | `cap-jev-mock` | `cap-decisions-mock` |
| Mock fixtures | `test/data/systemone.json` | `test/data/decisions.json` |

`DecisionRequest`, `DecisionResult`, `DecisionOptions`, `DecideOptions`, `decide()` and the error codes keep their names. There are no aliases for the old names.

- A provider package built against `cap-jev` must change its peer dependency to `"cap-decisions": ">=0.10.0"`, its imports, its base class and its kind names.
- The error brand changed, so `cap-jev` and `cap-decisions` in one application do not recognise each other's errors with `instanceof`. Install a provider package together with `cap-decisions` only.
- The messages of `DecisionsError` say "decision provider" or "decision request" where they said "System One"; the error codes are the same.

### Added

- `cds-plugin.js` logs an error on the `decisions` channel when `cds.requires.systemone` is still set, pointing to the migration section, so an old configuration does not silently fall back to the defaults.

### Documentation

- The README describes the package as a CAP plugin for decision models, as a community project that is not affiliated with SAP or TypeSafe, and has the section "Migrating from cap-jev".
- ADR 0008 records the rename; the planned ADR on npm publication becomes ADR 0009.
- The GitHub repository moves to `hendrik77/cap-decisions`; GitHub redirects the old URLs, including the archives of earlier releases.

## 0.9.2: Windows and review feedback

Changes from the review in [issue #12](https://github.com/hendrik77/cap-jev/issues/12) and from the new Windows CI job.

### Breaking changes

None.

### Fixed

- `error instanceof SystemOneError` holds for an error of another copy of `cap-jev`. On Windows the example application's handler loaded a second copy, so its check failed and it answered with the raw error instead of 502. `SystemOneError` carries a global symbol brand; subclasses keep the usual check.

### Changed

- CI also runs on Windows (Node 24, CAP 10), and every job runs with `FORCE_COLOR=1`.
- The retry delay is split into `Retry-After` handling (seconds or an HTTP date, RFC 9110) and the jittered backoff; the behaviour is the same.
- The tests run npm and the `cap-jev-mock` bin through `node`, which works on Windows, and skip the SIGTERM and SIGINT tests there, because Windows has no catchable signal from another process. Two tests no longer break when `FORCE_COLOR` is set.
- 679 tests in all.

### Documentation

- The shell examples say that they are for a POSIX shell and give the PowerShell forms.
- Comments on the role of the internal classes and helpers, the two parts of `decide` (the typed method and CAP's `on` handler), the main entry point in `index.ts`, and the default hooks `unwrap` and `errorCode`.

## 0.9.1: Review fixes

### Breaking changes

None.

### Added

- JSDoc on the exported names of every entry point, with `@experimental` on the experimental ones and `@internal` on the protected `settings` and `transport`.
- A list of the package's entry points in the README, and the kit types `WireError` and `WireErrorInput` in `docs/providers.md`.

### Security

- The transport no longer follows redirects. A 307 or 308 sent the request body, with the state, and custom destination headers to the new location; `fetch` dropped only `Authorization`, and only across origins. A 3xx answer is an `HTTP_ERROR` with its status, without a retry.
- A token or destination header with a character that is invalid in a header is refused as `INVALID_CONFIG` without echoing the value; before, the secret appeared in the message of a retried `NETWORK_ERROR`.
- An endpoint URL with a user name or password is refused as `INVALID_CONFIG`, when the service connects or when a destination is resolved. The message does not contain the URL.
- A success response larger than 1 MiB is `INVALID_RESPONSE`; it was read without a limit.

### Fixed

- `queued`, `outboxed` and `outbox` settings that are truthy fail with `INVALID_CONFIG`; a queued service resolved `decide()` to `undefined`.
- A failing destination resolver at start-up logs a warning instead of rejecting the connection, which CAP caches until restart; each call resolves the destination again.
- A rejected body cancel before a retry no longer escapes as a `TypeError`.
- When the `errorCode` hook returns an unsafe value, the provider code falls back to `error.type`.
- A subclass whose `setup()` created no transport fails with `INVALID_CONFIG` that names the cause, not a `TypeError`.
- `systemone-cloudflare` treats `{ success: true, result: null }` as a missing result (`INVALID_RESPONSE`).
- The mock: errors of the `fail` setting name the setting, not a fixture rule; `stateIncludes` matches inside one state value, not across two; an empty `CAP_JEV_MOCK_TOKEN` counts as unset.
- The test kit links packages as junctions, which need no administrator rights on Windows, and reports a failing write to the CAP process instead of crashing the test process.
- Loopback hosts (`localhost`, `127.x.x.x`, `::1`) are defined once for the transport, `cds add` and the mock server command line.

### Changed

- CI runs on pushes to `main` and on pull requests, so a branch with an open pull request runs once.
- `npm run release:check` also compares the `cap-jev` range in `examples/provider-package/README.md` and the `@sap/cds` range in `docs/providers.md`, and finds Linux temporary paths and short home paths.
- New tests cover the changes above: 678 tests in all.

### Documentation

- The guides state the new behaviour: redirects, the response size limit, token and URL checks, the queued settings, the destination warning. `docs/providers.md` names what the example provider overrides, and ADR 0006 no longer counts the README's stability rows.

## 0.9.0: SubQ Snap, provider test kit, coverage

### Breaking changes

- The `@sap/cds` peer range is `^9 || ^10` instead of `>=9`, in `package.json` and in `examples/provider-package`. `cap-jev` supports the last two stable CAP major versions; a CAP major that is not tested is no longer in the range. When CAP 11 is released, one release adds it and drops CAP 9.

### Added

- Kind `systemone-subq` for [SubQ Snap](https://docs.subq.ai/endpoints/decisions-api/): `https://api.subq.ai/v1/systemone`, `modelId` `subq-snap-preview`, a token, and the limits 16 questions, 255 choice options and 2 to 10 score criteria. Its subclass `cap-jev/providers/subq` (`SubqService`) overrides only `errorCode`, because SubQ reports its error type in `detail.error_type`. Both are experimental while SubQ's model is in preview. Images in a request are not supported.
- `cap-jev/testing`, the provider test kit: `testProviderKind({ kind, packageDir?, appDir?, settings?, credentials?, encode?, encodeError? })` registers `node:test` checks that every kind must pass, from the three question types and the limits to tokens, error codes, retries, invalid responses, network errors and timeouts. CAP runs in a child process of a temporary app, the provider's wire format is described by `encode` and `encodeError`, and checks that do not apply to a kind are skipped with the reason. It does not load `@sap/cds` when required and is never loaded at runtime. Experimental.
- `examples/provider-package/test/provider.test.cjs` runs the kit for `systemone-acme`; `npm test` runs it.
- `npm run coverage`: the test suite with Node's coverage of `dist/` and the thresholds 98 % of lines, 96 % of branches and 98 % of functions.
- `npm run release:check` fails when the `@sap/cds` peer range of `package.json` or `examples/provider-package/package.json` differs from the CAP majors of the CI matrix.
- Architecture decision records `docs/decisions/0006-public-api-for-1.0.md` (the public API of 1.0.0: what is stable, experimental or internal, what counts as breaking, the CAP and Node support policies) and `docs/decisions/0007-provider-test-kit.md`, both proposed; the plan `docs/plans/hardening-for-1.0.md`.

### Changed

- CI runs `npm run coverage` instead of `npm test` in the Node 24 / CAP 10 job.
- New tests close coverage gaps in the transport (aborts during retry pauses and destination resolution, endpoint schemes, error bodies), destinations, the HTTP mock server, the Cloudflare and mock providers, validation and the fixtures. 649 tests.
- The README states the CAP support policy next to the requirements and lists the new kind, the kit and the coverage command; `docs/providers.md` has a section "Testing a provider package"; `AGENTS.md` describes the new files, the peer-range rule and coverage.

### Fixed

None.

## 0.8.0: cds add systemone

### Breaking changes

None.

### Added

- `cds add systemone`, a facet of CAP's `cds add` command, in `src/add.ts` and `dist/add.js`. It sets up an application for production without turning off the mock in development: it writes the kind into a profile, not at the base level. It needs `@sap/cds-dk` (9 or 10), as every `cds add` does; the package does not depend on it. It is experimental until the first npm publication.
- The options `--kind <kind>` (default `systemone-laya`) and `--with-fixtures`, and CAP's own `--for <profile>` (default `production`) and `--force`. `--kind` accepts every installed kind that extends `systemone-defaults`, including the kinds of provider packages, except `systemone-defaults` and the mock. An unknown or refused kind fails, lists the selectable kinds and writes nothing. A profile name may contain letters, digits, `_` and `-`.
- The files it writes, with `P` the target profile:
  - `package.json`: `cds.requires.systemone["[P]"].kind`. Other keys and the indentation stay as they are.
  - `.cdsrc-private.json`: for a kind with `requiresToken` only, an empty `credentials.token` under `requires.systemone["[P]"]`. An existing token is never replaced, also with `--force`.
  - `.gitignore`: the line `.cdsrc-private.json`, when that file is written or exists and the line is missing.
  - `test/data/systemone.json`: with `--with-fixtures`, an example with two rules, a fixed `choice` answer and a simulated 503. An existing file is kept unless `--force` is set.
- Messages, one line each with the prefix `[systemone]`, that say what was written or kept, warn about a base-level `kind` in `package.json` (it applies to every profile and turns off the mock in development and test), and end with the next steps: fill in the token, set `credentials.url` for a kind without a URL, or start `npx cap-jev-mock` for a kind with a local URL. A different kind in the profile is kept unless `--force` is set. A second run with the same options changes nothing. Errors, such as a Java project or an invalid `package.json`, `.cdsrc-private.json` or `.gitignore`, print a message without a stack trace and write nothing.
- `src/add-core.ts`, the pure planner (`planSystemOne`, `resolveKind`, `exampleFixtures`). It imports no CAP code, touches no files and is not exported.
- `@sap/cds-dk` `^10` as a development dependency.
- Section "Set up with `cds add systemone`" in `README.md`, and the facet in the stability table. `docs/local-development.md`, `docs/providers.md` and both example READMEs describe it where it applies.
- Architecture decision record `docs/decisions/0005-cds-add-facet.md` and the plan `docs/plans/cds-add-systemone.md`.

### Changed

- `cds-plugin.js` has a second job: when `cds.cli.command` is `add` or `help` and `cds.add` exists, it registers the facet with `cds.add.register`. `cds add --help` runs as the command `help`, so the facet and its options appear there too. For every other command and at runtime it loads no facet code. It still never throws; a failed registration is logged.
- CI installs `@sap/cds-dk@^9` together with `@sap/cds@^9` in the CAP 9 jobs; the CAP 10 jobs use the `@sap/cds-dk` 10 development dependency.
- New tests cover the planner (`tests/add-core.test.cjs`), the real `cds add systemone` command line of `@sap/cds-dk` in temporary apps (`tests/cds-add.test.cjs`), the registration in `cds-plugin.js` (`tests/plugin.test.cjs`), and the facet from the installed archive in `tests/cap-integration.test.cjs`.
- To test against CAP 9 locally, `AGENTS.md` and the README now use `npm install --no-save @sap/cds@^9 @sap/cds-dk@^9` and describe the `better-sqlite3` workaround for npm 12.

### Fixed

- The install commands in `README.md` and `examples/cap-app/README.md` named the archive `cap-jev-0.6.0.tgz` after downloading `cap-jev-0.7.1.tgz`. `npm run release:check` now also checks these file names, and `AGENTS.md` lists them among the places to update for a release.

## 0.7.1: No machine paths

### Breaking changes

None.

### Added

- `npm run release:check` fails when a tracked text file contains a path from a developer's machine: a home directory (`/Users/<name>/`, `/home/<name>/`, `C:\Users\<name>`) or a temporary directory (`/private/tmp/`, `/private/var/`, `/var/folders/`). It names the file and line.
- `npm run release:check -- --archive <file.tgz>` extracts a packed archive and applies the same check to its files. The release workflow runs it after `npm pack`.

### Fixed

- No committed file or file in the release archive contained a machine path, so nothing had to be replaced. The checks keep it that way.

## 0.7.0: HTTP mock server and automated releases

### Breaking changes

None.

### Added

- An HTTP mock server, `startMockServer`, on `node:http`. It answers like a Jev server and gives the same answer as the in-process mock for the same request, fixtures and settings. It accepts and ignores `model`, and answers 404, 405, 413, 400, 401 and 500 (`mock_fixture_error`) as the guide describes. It imports no CAP code. It is experimental until the first npm publication.
- Failures simulated on the HTTP level, so the client's own transport produces the error code: a status code with the retry statuses 429, 502, 503, 504 and 529, a closed connection, no answer, an invalid body, and the provider error. `latencyMs` delays each answer.
- The `cap-jev-mock` command line (`npx cap-jev-mock`) with the options `--port`, `--host`, `--path`, `--fixtures`, `--strategy`, `--latency-ms`, `--fail`, `--status`, `--provider-code`, `--token` (or `CAP_JEV_MOCK_TOKEN`), `--format`, `--quiet`, `--help` and `--version`. The defaults match `systemone-laya`, so `npx cap-jev-mock` and `CDS_REQUIRES_SYSTEMONE_KIND=systemone-laya npm start` work together. Invalid options exit with code 2, a failed listen with code 1. The server listens on the loopback address by default and warns on any other host.
- The `cap-jev/mock-server` export with `startMockServer` and the types `MockServerOptions` and `MockServer`.
- `--format cloudflare` (option `format`), which wraps answers and errors in the Cloudflare envelope, so `systemone-cloudflare` can be tried locally with `credentials.url`.
- An optional bearer token for the server, for kinds with `requiresToken`.
- `npm run release:check` (`scripts/release-check.cjs`), which checks that the version in `package.json` appears in `package-lock.json`, the example app's `cap-jev` range, the release archive URLs of both READMEs and the changelog headings, and with `--tag` that the tag is `v<version>`.
- `scripts/release-notes.cjs`, which prints the release title and extracts the changelog section as release notes.
- The release workflow `.github/workflows/release.yml`: pushing a tag `v<x.y.z>` runs CI on the tagged commit, then checks the release and creates the GitHub release with the archive and the changelog section as notes. Only the release job has write permission.
- Guide section "HTTP mock server" in `docs/local-development.md`: the command, the options, the request and failure tables, `systemone-laya`, `systemone-cloudflare`, fixtures and the programmatic API.
- Architecture decision records `docs/decisions/0003-http-mock-server.md` and `docs/decisions/0004-tag-triggered-releases.md`.

### Changed

- `MockService` uses a shared mock core (`src/providers/mock-core.ts`) for the settings checks, fixture loading and the decision order. Its behaviour is unchanged, and the core has no CAP imports.
- CI runs on pushes to branches and on pull requests, and as a reusable workflow, but no longer on pushes of tags. The release workflow calls it for the tagged commit.
- Changelog headings carry the release title, `## <x.y.z>: <title>`, which becomes the title of the GitHub release. The release steps in `AGENTS.md` add `npm run release:check` and let the tag push create the release.
- New tests cover the mock core, the mock server (the request and failure tables, the Cloudflare format, the token, latency and disconnects, the options, loading without `@sap/cds`), the server against temporary CAP apps in the production profile, the command line in child processes, the `MockServerOptions` types, the release scripts, and the installed `cap-jev-mock` command in `tests/cap-integration.test.cjs`.

## 0.6.0: Local-first mock provider

### Breaking changes

None for applications that set an explicit `kind`: they are unaffected, because an explicit kind always wins over the mock. See "Changed" for applications that set no `kind`.

### Added

- A `systemone-mock` kind (`cap-jev/providers/mock`) that answers in-process, without a server, a token or network access. The plugin selects it by default in the `development` and `test` profiles, so `cds watch`, `cds serve` and `cds.test` work out of the box. Production keeps `systemone-generic`.
- Deterministic answers: the seed is a hash of the state and the question ID. The `strategy` setting is `keywords` (default; word overlap between the state and each choice label and its criteria text) or `seeded`.
- Fixtures: ordered rules in `test/data/systemone.json`, or in the file named by `fixtures`, that give fixed answers or simulated failures for matching input.
- Simulated latency and failures: the `latencyMs` and `fail` settings. `latencyMs` honours `timeoutMs` (`TIMEOUT`) and the caller's `signal` (`ABORTED`).
- Production refusal: the mock fails with `INVALID_CONFIG` in the `production` profile unless `allowInProduction` is `true`.
- A startup warning from the mock that says answers are simulated and that a `kind` selects a real endpoint in development.
- The `MockSettings` type.
- Guide `docs/local-development.md`: the mock, fixtures, simulated failures, the activation table, and when to use Laya or a real provider.
- Architecture decision record `docs/decisions/0002-in-process-mock-provider.md`.

### Changed

- An application that sets no `kind` gets the mock in `development` and `test` instead of `systemone-generic`. Production is unchanged. An application that sets only `credentials.url` without a `kind` also gets the mock in development; set a `kind` to use a real endpoint there.
- A network failure whose retry delay does not fit into the remaining call deadline now fails at once with `NETWORK_ERROR` and its cause, as HTTP failures already did, instead of waiting until the deadline and failing with `TIMEOUT`. No request starts at the deadline any more.
- The example app uses the mock in development and `systemone-laya` in production.
- The example app's tests run without a fake server and cover the mock, a fixture rule and a simulated failure.
- The integration test runs its server calls in the production profile, and adds one call in development on the mock.
- Each transport test uses its own URL path, so a late request from an earlier test cannot reach it.

## 0.5.1: Install instructions for npm 12

### Fixed

- The install instructions failed with npm 12, which refuses tarball URLs by default (`allow-remote`). The README now shows two ways that work: allowing URLs listed in `package.json` through the project's `.npmrc`, or downloading the archive and installing the file.
- The example app's README told readers to install the release archive inside the repository, where the app is an npm workspace that uses the local `cap-jev`. It now describes the workspace setup and the release archive for copies outside the repository.

## 0.5.0: Provider kinds as CAP service subclasses

### Breaking changes

`cap-jev` is not published and has no users yet, so there is no migration guide.

- **Kind names.** The kinds are `systemone-defaults`, `systemone-generic`, `systemone-typesafe`, `systemone-cloudflare` and `systemone-laya`. The `systemone` kind is removed; use `systemone-generic`. Applications select a kind by its full name. Short names such as `typesafe` resolve only through an undocumented CAP lookup and are not documented or tested.
- **`model` is now `modelId`.** CAP reads `model` as the CDS model of a service. Setting `model` fails the connection and logs an error that names `modelId`.
- **The `provider` setting is removed.** Request `limits` and `requiresToken` are now kind settings.
- **Exports.** `SystemOneTransport`, `DestinationResolver`, `ResolvedDestination`, `DecisionOptions` and `SystemOneProvider` are no longer exported. `DecideOptions` is added as the type of the options of `decide()`.

### Fixed

- `cds.connect.to('systemone')` failed with `MODEL_NOT_FOUND` for `systemone-typesafe` and `systemone-cloudflare`, because CAP read the `model` setting as a CDS model.
- After a network failure, a retry could start at the call deadline when the retry pause used up the remaining time. No attempt starts after the deadline now.
- Every provider kind resolved to the generic provider, because the service and the base kind were both named `systemone` and CAP merged the base kind over the selected one. Provider limits and settings now apply.

### Added

- Configurable request limits: `limits.questions`, `limits.choiceOptions` and `limits.scoreCriteria.min` and `.max` are kind settings that an application can override. A request that breaks a limit fails with `INVALID_REQUEST`.
- Settings validation. Misplaced secrets at service level, unknown `credentials` keys, a malformed `modelId`, `requiresToken`, `limits` or `timeoutMs`, and a missing token when `requiresToken` is set fail with `INVALID_CONFIG`. Unknown service-level keys log a warning.
- Subclass hooks on `SystemOneService`: `setup`, `call`, `endpoint`, `unwrap`, `errorCode`, and the static `settingsKeys` and `credentialKeys`. The hooks are experimental until the first npm publication.
- Support for `@sap/cds` 9 as well as 10 (peer range `>=9`). CI runs Node.js 22, 24 and 26 against CAP 9 and CAP 10.
- `cds-plugin.js` logs an error that names `modelId` when `model` is configured. It does not throw.
- The example app requires an authenticated user (`@requires: 'authenticated-user'`) and is tested with `cds.test`.
- A provider package example, `examples/provider-package`, and a test for an app-local subclass.
- Guide `docs/providers.md`: adding a provider.
- Architecture decision record `docs/decisions/0001-provider-kinds-as-cap-service-subclasses.md`.

### Changed

- Cloudflare is a subclass of `SystemOneService` (`cap-jev/providers/cloudflare`) instead of a provider check in the transport. Its request and response handling is unchanged.
- The HTTP transport is internal and contains no provider names.
- Tests use temporary CAP apps and `cds.test`; one test installs the packed package.
- The README describes the kinds, settings, error codes, stability and development workflow for 0.5.0. `AGENTS.md` describes the provider rule, decision records, plans and release steps.
