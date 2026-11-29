# 9. npm publication through trusted publishing

**Date:** 2026-11-29
**Status:** Proposed

## Context

`cap-decisions` is installed from the archives of its GitHub releases. Version 1.0.0 is the first one on npm ([hardening plan](../plans/hardening-for-1.0.md), tasks H11 and H13). [ADR 0004](0004-tag-triggered-releases.md) left the publish step open: the release workflow `.github/workflows/release.yml` runs on a pushed `v*.*.*` tag, runs CI, packs the archive and creates the GitHub release.

The publication has to answer three questions: which credential publishes, whether a person confirms each publication, and how the first publication of a name that does not exist on npm yet is done.

Facts from npm's [trusted publishers](https://docs.npmjs.com/trusted-publishers) page, read on 2026-11-29:

- Trusted publishing needs npm 11.5.1 or later and Node.js 22.14.0 or later, a cloud-hosted runner, and the permission `id-token: write` on the publishing job. No token is stored.
- The trusted publisher of a package names the repository and the file name of the workflow. For a workflow that calls a reusable one, npm checks the calling workflow. `release.yml` is the calling workflow and would hold the publish job itself, so its name is the one to configure. `repository.url` in `package.json` must match the repository.
- Provenance is created automatically when a public package is published from a public repository; `--provenance` is not needed.
- A trusted publisher always may run `npm stage publish`; `npm publish` and `npm dist-tag` are separate permissions. A configuration created now allows only `npm stage publish` unless `npm publish` is added. A staged version is approved or rejected by a person who is signed in; the workflow cannot do that.
- A new configuration expires when no publication succeeds within two days, and npm does not check a configuration when it is saved.
- The page does not say how a trusted publisher is set up for a package that does not exist yet. The configuration is in the package's settings, which suggests that the package must exist first.

## Options considered

### The credential

| Option | Outcome | Verdict |
| --- | --- | --- |
| **A.** Publish by hand from the maintainer's machine | No workflow change; the published files are not tied to the tagged commit, and there is no provenance | Rejected |
| **B.** An npm access token as a repository secret, `npm publish --provenance` in the workflow | Works for the first publication too; a long-lived secret that can publish any version has to be stored, rotated and protected | Rejected |
| **C.** Trusted publishing from `release.yml` (OIDC) | No stored secret; only this repository's release workflow can publish; provenance is automatic | **Recommended** |

### Confirmation by a person

| Option | Outcome | Verdict |
| --- | --- | --- |
| **A.** The workflow runs `npm publish`: a pushed tag publishes | One step; a tag pushed by mistake is on npm, and a published version cannot be replaced | Rejected |
| **B.** The workflow runs `npm stage publish`, and the maintainer approves the staged version on npm | npm's default for a new trusted publisher; the maintainer sees the staged version before anyone can install it; one manual step per release | **Recommended** |

### The first publication

| Option | Outcome | Verdict |
| --- | --- | --- |
| **A.** Publish a placeholder version early to reserve the name | The name is safe; it contradicts H13, which allows no publication before the user acceptance test is signed off | Rejected |
| **B.** If npm accepts a trusted publisher for a name that does not exist: configure it, then push the `v1.0.0` tag within two days | 1.0.0 already has provenance | **Recommended**, if npm allows it |
| **C.** Otherwise: the maintainer publishes 1.0.0 by hand from the archive of the GitHub release, with two-factor authentication, and configures the trusted publisher afterwards | Works in any case; 1.0.0 itself has no provenance, later versions have | Fallback |

## Decision

Proposed, for the maintainer's review:

1. `cap-decisions` is published from `.github/workflows/release.yml` through npm trusted publishing. No npm token is stored in the repository.
2. The workflow stages the version (`npm stage publish`), and the maintainer approves it on npm. The trusted publisher gets no permission for `npm publish` or `npm dist-tag`.
3. The workflow publishes the archive that `npm pack` wrote and that is attached to the GitHub release, so both are the same file.
4. The publish job gets `id-token: write`; the other jobs keep `contents: read`.
5. Until the user acceptance test (H13) is signed off, the workflow only runs `npm publish --dry-run` on the packed archive. The publish step replaces the dry run in the release that becomes 1.0.0.
6. The first publication follows option B, or option C if npm refuses a trusted publisher for a new name. The maintainer checks which one applies when the npm account is set up.
7. The npm account has two-factor authentication, and the package disallows tokens once the trusted publisher works.

## Consequences

- A release to npm is: push the tag, wait for the workflow, approve the staged version on npm.
- The dry run shows on every release before 1.0.0 that the archive is publishable: the file list, the name and the version. It needs no credentials, and it does not test the OIDC exchange or the trusted publisher; those are tested by the first real publication.
- The trusted publisher is configured at most two days before the tag of 1.0.0 is pushed, because an unused configuration expires.
- If the repository or the workflow file is renamed, the trusted publisher is deleted and created again; it cannot be edited.
- `npm stage publish` has not been run from this repository yet. If it does not behave as described here, the decision in point 2 is reviewed before 1.0.0.
- When this ADR is accepted, the install instructions and `release:check` change as the plan's section "Publication" describes.

## References

- [Plan](../plans/hardening-for-1.0.md), tasks H11 and H13
- npm: [Trusted publishing for npm packages](https://docs.npmjs.com/trusted-publishers)
