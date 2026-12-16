# Changelog

Package releases are cut automatically from `main` and their notes are published on
[GitHub releases](https://github.com/ixoworld/domain.md/releases). This file records specification
changes.

## Unreleased

### Specification 1.0.0-rc.4: statement traceability

- Every normative statement in the specification carries a stable identifier (`DMD-001` to `DMD-226`).
  `spec/statements.json` records each statement's section, keyword, text, and verification layer;
  `spec/statements.lock.json` records every identifier issued, and `npm run spec:check` fails when a
  normative keyword sentence has no identifier, an identifier is duplicated, or an issued identifier
  disappears. No statement changed meaning; the schema shape is unchanged apart from the version and URN.
- `spec/rules.ts` is the only source of lint rules. Each rule cites the statements it enforces and declares
  `layer`, `status` (`implemented`, `runtime`, `planned`), and legacy `aliases`. §13 of the specification is
  generated from it, replacing the hand-written table that had drifted from the registry.
- The 31 `1.0.0-rc.3` §13 codes that no registry or validator carried are reconciled: 12 are legacy aliases
  of `schema` or `document-contract`, 10 are implemented, 7 are `runtime` rules, and 2 are `planned`.
  `anchoring-self-cid` is added as a `planned` rule.
- New implemented rules: `open-ended-agent-authority`, `missing-controller`, `missing-description-doc`,
  `missing-changelog-doc` (errors); `missing-manifest`, `operational-doc-expected`,
  `document-pass-mismatch`, `linked-entity-without-rel`, `claim-without-review-path`, `stale-domain-index`
  (warnings), plus `manifest-type-mismatch` (warning) for a manifest whose type does not follow `domain.type`. No existing finding code is renamed or removed.
- `runtime-external-checks-required` lists the runtime-layer statements left unverified for the document's
  profile. Findings carry `statements`. `domainmd spec --unchecked` and `domainmd lint --unchecked` list the
  statements static validation cannot verify; `domainmd lint --as-of <date>` enables `stale-domain-index`.
- SARIF rule metadata carries statement identifiers, layer, status, and a `helpUri` into `docs/spec.md`.
- Template errors carry a registry `code` (`template-contract`, `integrity-mismatch`, `network-policy`).
- `docs/statement-coverage.md` and `docs/statement-coverage.json` map each statement to its rules. A rule cites a statement only when a test fixture that violates the statement makes the rule fire; statements checked in part are listed with what is not checked.
- Migration: [docs/migrations/1.0.0-rc.4.md](docs/migrations/1.0.0-rc.4.md).

- Add a Workers `nodejs_compat` export for shared domain and capsule validation without filesystem reads or dynamic schema compilation.
- Generate schema validators ahead of time and verify generated-source drift in CI.

All notable package and specification changes are recorded here. Package versions and specification
versions are intentionally independent.

## Unreleased

### Added

- `1.0.0-rc.3` legal-form-independent constitutional-subject profiles for persons, organisations,
  assets, commodities, instruments, rights, agreements, work, services, claims, evidence, places,
  biological subjects, networks, and recursive agentic twins.
- Uniform subject facets including claims and wallets, reusable constitutional archetypes, the IXO constitutional agency cycle,
  and stable validation for subject classification, references, identity, and twin evaluation binding.
- `1.0.0-rc.2` constitutional subject, normative-system, instrument, governance, execution, legal-effect,
  and Constitutional-AI contracts, backed by the merged IXO constitutional vocabulary.
- Stable constitutional semantic rule codes, runtime external checks, public TypeScript types/constants,
  governed examples, and a passive `not_applicable` example.
- Migration guidance for rc.1 documents and deterministic protocol templates.

### Changed

- Unreleased package contract advanced to `0.3.0`.
- rc.3 domains require `constitution.subject_profile`; `domain.type` remains the coarse serialization
  category and no longer carries the full constitutional classification.
- Every document entry now requires a unique stable `id`; constitutional instruments reference that ID.
- Every rc.3 domain declares constitutional status, with complete packages required for governed and
  agentic domains.
