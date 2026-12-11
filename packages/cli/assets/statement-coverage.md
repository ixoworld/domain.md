<!-- Generated from spec/spec.mdx, spec/rules.ts and spec/statement-register.json | version: 1.0.0-rc.4 -->
<!-- Do not edit directly. Run npm run spec:generate. -->

# domain.md statement coverage

Specification `1.0.0-rc.4` carries 226 identified statements. This map records, for each statement, the rules that cite it and whether the bundled static validator verifies it.

## Summary

| Layer | Statements | Meaning |
| :---- | ----: | :---- |
| static | 119 | decidable from the file |
| runtime | 52 | needs canonical resolution, capability or revocation state, trusted time, or fetched bytes |
| reading | 55 | behavioural or definitional; no machine check |

| Coverage | Statements | Meaning |
| :---- | ----: | :---- |
| implemented | 105 | static statement cited by at least one implemented rule; 19 of these are checked in part (see below) |
| planned | 4 | static statement cited only by planned rules |
| uncovered | 10 | static statement cited by no rule, with a recorded reason |
| runtime | 52 | left to a runtime validator; an implemented rule that cites it checks only its static portion |
| reading | 55 | no machine check |

The static validator verifies 105 statements and leaves 121 unchecked; `domainmd spec --unchecked` prints that list.

## Statements

| Statement | Section | Keyword | Layer | Rules | Coverage | Text |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| [DMD-001](spec.md#DMD-001) | Preamble | — | static | `schema` (implemented) | implemented | \| **Normative artifacts** \| This document plus `domain-md.schema.json`; neither artifact may be used without the matching version \| |
| [DMD-002](spec.md#DMD-002) | Preamble | — | static | `encoding` (implemented), `unsafe-yaml` (implemented) | implemented | \| **Encoding** \| UTF-8, no byte-order mark; YAML 1.2 core schema; duplicate keys, aliases, custom tags, and merge keys are errors \| |
| [DMD-003](spec.md#DMD-003) | Preamble | MUST NOT, MUST, SHOULD, MAY | reading | — | reading | The keywords **MUST**, **MUST NOT**, **SHOULD**, and **MAY** are used as described by RFC 2119 and RFC 8174 when they appear in capitals. |
| [DMD-004](spec.md#DMD-004) | Preamble | — | reading | — | reading | The JSON Schema is normative for frontmatter shape and primitive constraints; this document is normative for semantic, authorization, lifecycle, and runtime behavior. |
| [DMD-005](spec.md#DMD-005) | Preamble | MUST NOT, MUST | static | `spec-artifact-conflict` (planned) | planned | If the two artifacts disagree, validation **MUST** fail with `spec-artifact-conflict`; an implementation **MUST NOT** choose whichever interpretation is more permissive. |
| [DMD-006](spec.md#DMD-006) | Preamble | — | reading | — | reading | On a conflict between a conforming `domain.md` and live canonical domain state, agents apply §6. |
| [DMD-221](spec.md#DMD-221) | Preamble | MUST NOT, MUST | reading | — | reading | An identifier names one statement for the life of the specification: a retired identifier **MUST NOT** be reused, and a new statement **MUST** receive the next unused number. |
| [DMD-007](spec.md#DMD-007) | §0 | — | static | `schema` (implemented) | implemented | Every `domain.md` declares `conformance.spec_version`, `conformance.schema`, and one profile. |
| [DMD-008](spec.md#DMD-008) | §0 | MUST NOT, MUST | static | `schema` (implemented), `profile-mismatch` (implemented) | implemented | Validators **MUST** validate the declared profile and **MUST NOT** silently downgrade it. |
| [DMD-009](spec.md#DMD-009) | §0 | MAY | reading | — | reading | \| `authoring_draft` \| Local, non-operational composition before persistence \| `domain.id` MAY be a `urn:uuid`; `domain.iid` and document CIDs MAY be `null`; the document grants no runtime authority \| |
| [DMD-010](spec.md#DMD-010) | §0 | MAY | runtime | `schema` (implemented) | runtime | \| `persisted_draft` \| Content-addressed draft stored outside canonical IID state \| every linked document has a verified CID; the index MAY remain unanchored and MAY still use a `urn:uuid` \| |
| [DMD-011](spec.md#DMD-011) | §0 | — | runtime | `schema` (implemented), `document-unanchored` (runtime) | runtime | \| `anchored` \| Index identity is bound to the canonical IID \| `domain.id` and `domain.iid` are DIDs; anchoring evidence identifies the exact `domain.md` CID; every linked-document CID verifies \| |
| [DMD-012](spec.md#DMD-012) | §0 | — | runtime | `runtime-prerequisite-failed` (runtime) | runtime | \| `runtime` \| Safe to load for live agent decisions \| satisfies `anchored`; canonical sources resolve without conflict; required capabilities, freshness, and review policies pass runtime checks \| |
| [DMD-013](spec.md#DMD-013) | §0 | — | static | `template-placeholder` (implemented) | implemented | Template placeholders such as `{{name}}` and `<<FILL_AT_PUBLISH:...>>` are never valid in a conforming `domain.md`. |
| [DMD-014](spec.md#DMD-014) | §0 | — | reading | — | reading | Passing static conformance never proves runtime authorization. |
| [DMD-015](spec.md#DMD-015) | §1 | MUST NOT | reading | — | reading | Protocol state, IID records, Blocksync graph reads, Matrix rooms, claims, evidence, rubrics, and UDIDs are distinct authorities and **MUST NOT** collapse into one opaque context. |
| [DMD-016](spec.md#DMD-016) | §1 | — | runtime | `runtime-prerequisite-failed` (runtime) | runtime | Human, governance, or protocol review is mandatory for high-value, irreversible, ambiguous, disputed, or authority-sensitive actions. |
| [DMD-225](spec.md#DMD-225) | §2 | — | static | `missing-frontmatter` (implemented), `frontmatter-fence` (implemented) | implemented | Two layers: normative YAML frontmatter, then human-readable Markdown. |
| [DMD-017](spec.md#DMD-017) | §2 | SHOULD, MAY | static | `section-order` (implemented) | implemented | Any section **MAY** be omitted when irrelevant; present sections **SHOULD** appear in the order above. |
| [DMD-018](spec.md#DMD-018) | §2 | — | static | `duplicate-section` (implemented), `unknown-section` (implemented) | implemented | A duplicated canonical section is an **error**; an unknown section is **preserved with a warning**. |
| [DMD-019](spec.md#DMD-019) | §2 | MUST | static | `file-too-large` (implemented), `unsafe-yaml` (implemented) | implemented | Processors **MUST** parse frontmatter with YAML 1.2 core semantics, reject duplicate mapping keys, aliases, anchors, merge keys, custom tags, non-UTF-8 input, and documents larger than the implementation's declared limit. |
| [DMD-020](spec.md#DMD-020) | §2 | — | static | `file-too-large` (implemented), `unsafe-yaml` (implemented) | implemented | The baseline interoperability limits are 1 MiB for `domain.md`, 2 MiB per linked text document, 64 mapping levels, 10,000 aggregate YAML nodes, and 10,000 scalar characters per field. |
| [DMD-021](spec.md#DMD-021) | §2 | MAY | reading | — | reading | Implementations MAY enforce lower limits when declared before parsing. |
| [DMD-022](spec.md#DMD-022) | §3 | — | reading | — | reading | **Missing authority is denial, not ambiguity.** |
| [DMD-023](spec.md#DMD-023) | §3 | — | reading | — | reading | \| Read domain state \| `source_of_truth`, `services`, `resources`, `linked_entities` \| Overview; Privacy & Source-of-Truth Boundaries \| |
| [DMD-024](spec.md#DMD-024) | §3 | — | reading | — | reading | \| Submit / evaluate a claim \| `claims`, `resources`, `rights`, `agents`, `pods.flows` \| Claims, Evidence & Evaluation; POD, Flows & Agents \| |
| [DMD-025](spec.md#DMD-025) | §3 | — | reading | — | reading | \| Update IID / domain settings \| `controllers`, `rights`, `services`, `resources` \| Authority & Control; Services; Resources \| |
| [DMD-026](spec.md#DMD-026) | §3 | — | reading | — | reading | \| Use Matrix / private rooms \| `services` (type `matrix`), `pods.matrix_room`, `privacy`, `agents` \| POD, Flows & Agents; Privacy & Source-of-Truth Boundaries \| |
| [DMD-027](spec.md#DMD-027) | §3 | — | reading | — | reading | \| Move funds / settle \| `accounts`, `rights`, `claims`, `pods.flows`, `agent_default_mode.human_review_required_for` \| Accounts & Value; Claims; Playbooks \| |
| [DMD-028](spec.md#DMD-028) | §3 | — | reading | — | reading | \| Traverse related entities \| `linked_entities`, `graph_policy`, `privacy` \| Linked Entities; Privacy & Source-of-Truth Boundaries \| |
| [DMD-029](spec.md#DMD-029) | §3 | — | reading | — | reading | \| Participate in governance \| `constitution`, `controllers`, `governance`, `rights`, `claims` \| Authority & Control; Constitutional Governance; Playbooks \| |
| [DMD-030](spec.md#DMD-030) | §3 | — | reading | — | reading | \| Evaluate or execute as an agent \| `constitution`, `agent_default_mode`, `agents`, `rights`, `services`, `resources` \| Constitutional Governance; Rights & Capabilities; POD, Flows & Agents \| |
| [DMD-031](spec.md#DMD-031) | §3 | MUST NOT | runtime | — | runtime | An agent **MUST NOT** load private evidence, room history, account detail, or personal data unless the task requires it **and** a matching right, role, or delegation is present. |
| [DMD-032](spec.md#DMD-032) | §3 | — | runtime | `invalid-cid` (runtime) | runtime | Every fetched document is verified against its declared `cid` before use (§4.4); on mismatch, do not use it and flag. |
| [DMD-033](spec.md#DMD-033) | §4.1 | — | static | `unknown-top-level-key` (implemented) | implemented | An unknown, unprefixed top-level key produces a **warning**. |
| [DMD-034](spec.md#DMD-034) | §4.2 | MUST | static | `broken-local-reference` (implemented) | implemented | A **bare id** (e.g. `rubric-service-delivery-v1`) refers to an entry in *this* file (a `resources.entries[].id`, `rights.entries[].id`, etc.) and **MUST** resolve locally — lint-checked. |
| [DMD-035](spec.md#DMD-035) | §4.3 | MUST | static | `schema` (implemented) | implemented | A production validator **MUST** validate against the matching JSON Schema before applying the semantic lint rules in §13. |
| [DMD-036](spec.md#DMD-036) | §4.3 | — | static | `schema` (implemented) | implemented | id: "did:ixo:entity:...\|urn:uuid:..." # urn:uuid only for authoring_draft or persisted_draft |
| [DMD-037](spec.md#DMD-037) | §4.3 | — | static | `schema` (implemented) | implemented | iid: "did:ixo:entity:..." \| null # required for anchored and runtime |
| [DMD-038](spec.md#DMD-038) | §4.3 | — | static | `schema` (implemented) | implemented | class_binding: # required when class is non-null |
| [DMD-039](spec.md#DMD-039) | §4.3 | — | static | `schema` (implemented) | implemented | merge_policy: "local_explicit_only" # no implicit deep merge; omitted local keys do not inherit authority |
| [DMD-040](spec.md#DMD-040) | §4.3 | MUST NOT | static | `prose-conflicts-yaml` (planned) | planned | conflict_resolution_order: # CANONICAL — see §6. Prose MUST NOT restate a different order. |
| [DMD-226](spec.md#DMD-226) | §4.3 | — | static | `source-authority` (implemented) | implemented | sources: [ string ] # ordered subset of conflict_resolution_order |
| [DMD-041](spec.md#DMD-041) | §4.3 | — | reading | — | reading | not_applicable: [ "governance\|data-policy\|agents\|operations" ] # surfaces this domain lacks; suppresses operational-doc warnings |
| [DMD-042](spec.md#DMD-042) | §4.3 | — | static | `duplicate-entry-id` (implemented) | implemented | - id: string # unique stable identifier used by constitution.instruments |
| [DMD-043](spec.md#DMD-043) | §4.3 | — | static | — | uncovered | manifest_type: "charter\|dossier\|prospectus\|terms\|specification\|datasheet\|device-profile\|custom" \| null # only when category: manifest |
| [DMD-044](spec.md#DMD-044) | §4.3 | — | static | `schema` (implemented) | implemented | uri: string \| null # null only in authoring_draft |
| [DMD-045](spec.md#DMD-045) | §4.3 | — | static | `schema` (implemented) | implemented | cid: string \| null # null only in authoring_draft; REQUIRED from persisted_draft onward |
| [DMD-046](spec.md#DMD-046) | §4.3 | — | static | `document-contract` (implemented) | implemented | authority: "interpretive\|defining\|advisory" # defining = manifest; advisory = changelog; else interpretive |
| [DMD-047](spec.md#DMD-047) | §4.3 | — | static | `schema` (implemented) | implemented | reason: string \| null # required when status is not_applicable |
| [DMD-048](spec.md#DMD-048) | §4.3 | MUST | static | `constitution-required` (implemented) | implemented | subject: "did:ixo:...\|urn:uuid:..." # MUST exactly equal domain.id |
| [DMD-049](spec.md#DMD-049) | §4.3 | — | static | `schema` (implemented), `constitutional-subject-profile-unresolved` (implemented) | implemented | subject_profile: # required for every status, including not_applicable |
| [DMD-050](spec.md#DMD-050) | §4.3 | — | static | `constitutional-subject-profile-unresolved` (implemented) | implemented | subject_types: [ string ] # ≥1 class IRI from the legal-form-independent subject taxonomy |
| [DMD-051](spec.md#DMD-051) | §4.3 | MUST | static | `constitutional-subject-profile-unresolved` (implemented) | implemented | identity: [ string ] # MUST include constitution.subject |
| [DMD-052](spec.md#DMD-052) | §4.3 | — | static | `constitution-required` (implemented) | implemented | legal_effect: # required unless status is not_applicable |
| [DMD-053](spec.md#DMD-053) | §4.3 | — | static | `constitutional-instrument-unresolved` (implemented) | implemented | - document_ref: string # documents.entries[].id |
| [DMD-054](spec.md#DMD-054) | §4.3 | MAY | static | `open-ended-agent-authority` (implemented) | implemented | overrides: # MAY only LOWER the ceiling; raising it requires a rights.entries grant |
| [DMD-055](spec.md#DMD-055) | §4.3 | — | runtime | `invalid-grant` (runtime) | runtime | require_explicit_grant_for: # actions that ALWAYS need a matching rights.entries grant, regardless of mode |
| [DMD-056](spec.md#DMD-056) | §4.3 | — | runtime | `invalid-grant` (runtime) | runtime | effect: "allow\|deny" # deny overrides allow; absence of allow is denial |
| [DMD-057](spec.md#DMD-057) | §4.3 | MUST | static | `schema` (implemented) | implemented | max_document_bytes: integer # MUST be <= 1048576 for interoperable domain.md files |
| [DMD-058](spec.md#DMD-058) | §4.3 | MUST | static | `schema` (implemented) | implemented | max_linked_document_bytes: integer # MUST be <= 2097152 for interoperable text documents |
| [DMD-059](spec.md#DMD-059) | §4.3.1 | MUST | static | `constitutional-subject-profile-unresolved` (implemented) | implemented | Bare identifiers MUST resolve to the corresponding local documents, resources, rights, services, controllers, agents, or linked entities. |
| [DMD-060](spec.md#DMD-060) | §4.3.1 | — | reading | — | reading | An instrument's title, CID, executable form, or model use never proves adoption, legal effect, current validity, or authority. |
| [DMD-061](spec.md#DMD-061) | §4.3.1 | — | reading | — | reading | A twin's internal constitutional evaluation does not grant the live capability to act for the parent. |
| [DMD-062](spec.md#DMD-062) | §4.3.1 | — | static | `constitution-required` (implemented), `constitutional-subject-profile-unresolved` (implemented) | implemented | Every document declares constitutional status and a complete `subject_profile`, including passive `not_applicable` domains. |
| [DMD-063](spec.md#DMD-063) | §4.3.1 | MUST | static | `constitution-required` (implemented), `constitution-not-applicable-invalid` (implemented) | implemented | `dao`, `organisation`, `project`, `protocol`, `marketplace`, and `pod` domains, domains with declared agents, domains permitting agent controllers, and domains using `bounded_evaluate` or `bounded_execute` MUST provide the complete package. |
| [DMD-064](spec.md#DMD-064) | §4.3.1 | MUST | static | `constitution-not-applicable-invalid` (implemented) | implemented | Only a passive domain with no agent/controller agency or executable governance and a `read_only` or `propose_only` ceiling may use `not_applicable`, and it MUST explain why. |
| [DMD-065](spec.md#DMD-065) | §4.3.1 | — | static | `constitutional-authority-unverified` (implemented) | implemented | `legal_effect.status: verified` requires a jurisdiction plus externally resolvable authority evidence. |
| [DMD-066](spec.md#DMD-066) | §4.3.1 | — | runtime | `runtime-prerequisite-failed` (runtime) | runtime | Static validation verifies only structure and local references; runtime must verify adoption, competence, currency, amendment, and jurisdiction against canonical sources. |
| [DMD-067](spec.md#DMD-067) | §4.3.1 | MUST | static | `constitutional-execution-incomplete` (implemented) | implemented | `machine_executable` and `hybrid` execution MUST identify immutable implementations, conformance tests, enforcement points, a fail-closed policy, and human-review gates. |
| [DMD-068](spec.md#DMD-068) | §4.3.1 | MAY | reading | — | reading | Constitutional AI MAY supply principles as model context, critique and revise proposals, or evaluate a policy, following the critique-and-revision mechanism described in [Constitutional AI](https://arxiv.org/abs/2212.08073). |
| [DMD-069](spec.md#DMD-069) | §4.3.1 | MUST NOT | runtime | — | runtime | It MUST NOT grant identity, rights, capabilities, approvals, or execution authority. |
| [DMD-070](spec.md#DMD-070) | §4.3.1 | — | static | `constitutional-ai-incomplete` (implemented) | implemented | On conflict, canonical authority prevails. |
| [DMD-071](spec.md#DMD-071) | §4.3.1 | MUST NOT | runtime | — | runtime | Audit records contain principle IDs, reason codes, outcomes, evidence references, and execution receipts; they MUST NOT require or expose private chain-of-thought. |
| [DMD-072](spec.md#DMD-072) | §4.3.1 | MUST | static | `constitutional-ai-incomplete` (implemented) | implemented | Every declared agent controller MUST be included in `constitutional_ai.applies_to_agents`, so its proposals are evaluated against the same identified principles and procedures before live authorization is resolved. |
| [DMD-073](spec.md#DMD-073) | §4.4 | — | static | `schema` (implemented), `document-contract` (implemented), `missing-description-doc` (implemented), `document-pass-mismatch` (implemented) | implemented | \| `description` \| universal \| 2 \| always — **error** if absent \| |
| [DMD-074](spec.md#DMD-074) | §4.4 | — | static | `schema` (implemented), `document-contract` (implemented), `missing-changelog-doc` (implemented), `document-pass-mismatch` (implemented) | implemented | \| `changelog` \| universal \| 2 \| always — **error** if absent \| |
| [DMD-075](spec.md#DMD-075) | §4.4 | — | static | `document-contract` (implemented), `missing-manifest` (implemented), `document-pass-mismatch` (implemented) | implemented | \| manifest (typed below) \| manifest \| 3 \| the domain type defines one — **warn** if absent \| |
| [DMD-076](spec.md#DMD-076) | §4.4 | — | static | `operational-doc-expected` (implemented) | implemented | \| `operations` \| operational \| 2 \| the domain has live flows \| |
| [DMD-077](spec.md#DMD-077) | §4.4 | — | static | `operational-doc-expected` (implemented) | implemented | \| `governance` \| operational \| 2 \| control is collective (dao/org/project/pod) \| |
| [DMD-078](spec.md#DMD-078) | §4.4 | — | static | `operational-doc-expected` (implemented) | implemented | \| `data-policy` \| operational \| 2 \| PII, regulated, or private evidence flows \| |
| [DMD-079](spec.md#DMD-079) | §4.4 | — | static | `operational-doc-expected` (implemented) | implemented | \| `agents` \| operational \| 2 \| ≥1 agent operates \| |
| [DMD-080](spec.md#DMD-080) | §4.4 | — | reading | — | reading | \| `compliance` / `risk-register` \| advanced \| 3 \| opt-in \| |
| [DMD-081](spec.md#DMD-081) | §4.4 | — | reading | — | reading | \| `x-*` \| extension \| declared \| opt-in \| |
| [DMD-082](spec.md#DMD-082) | §4.4 | — | static | `operational-doc-expected` (implemented) | implemented | Operational docs are **default** for any domain that has the corresponding surface; an absent operational doc warns unless the domain lists that surface in `documents.not_applicable`. |
| [DMD-083](spec.md#DMD-083) | §4.4 | — | static | `schema` (implemented), `document-contract` (implemented), `missing-manifest` (implemented), `manifest-type-mismatch` (implemented) | implemented | Exactly one manifest per domain that has a defining form; its `manifest_type` follows `domain.type`: |
| [DMD-084](spec.md#DMD-084) | §4.4 | — | static | `manifest-type-mismatch` (implemented) | implemented | \| dao / organisation / project / pod \| `charter` \| normative — mandate, principles, non-negotiable commitments \| |
| [DMD-085](spec.md#DMD-085) | §4.4 | — | static | `manifest-type-mismatch` (implemented) | implemented | \| asset \| `dossier` \| factual — specification, provenance, custody, condition-of-record \| |
| [DMD-086](spec.md#DMD-086) | §4.4 | — | static | `manifest-type-mismatch` (implemented) | implemented | \| investment / portfolio \| `prospectus` \| offering — thesis, instruments, terms, risk disclosures \| |
| [DMD-087](spec.md#DMD-087) | §4.4 | — | static | `manifest-type-mismatch` (implemented) | implemented | \| deed \| `terms` \| contractual — request/offer/agreement terms, acceptance criteria \| |
| [DMD-088](spec.md#DMD-088) | §4.4 | — | static | `manifest-type-mismatch` (implemented) | implemented | \| protocol \| `specification` \| definitional — the protocol's defining narrative \| |
| [DMD-089](spec.md#DMD-089) | §4.4 | — | static | `manifest-type-mismatch` (implemented) | implemented | \| dataset \| `datasheet` \| provenance — collection method, license, limitations \| |
| [DMD-090](spec.md#DMD-090) | §4.4 | — | static | `manifest-type-mismatch` (implemented) | implemented | \| device \| `device-profile` \| technical — make/model, capabilities, calibration \| |
| [DMD-091](spec.md#DMD-091) | §4.4 | MUST | runtime | `document-unanchored` (runtime) | runtime | Instead an `anchored` or `runtime` `domain.md` identifies the canonical anchoring method, reference, exact CID, and verification time in `documents.anchoring`; the canonical IID state **MUST** resolve to the same CID. |
| [DMD-092](spec.md#DMD-092) | §4.4 | — | static | `schema` (implemented) | implemented | Every linked document carries the CID of its exact UTF-8 bytes and an explicit media type. |
| [DMD-093](spec.md#DMD-093) | §4.4 | MUST | runtime | `invalid-cid` (runtime) | runtime | Agents **MUST** fetch by an allowlisted scheme, enforce size and redirect limits, verify the returned bytes against the declared CID, and only then parse or disclose content. |
| [DMD-094](spec.md#DMD-094) | §4.4 | — | runtime | `invalid-cid` (runtime) | runtime | A mismatch, unsupported multicodec/hash, ambiguous gateway transform, or mutable response without immutable verification makes the document untrusted. |
| [DMD-095](spec.md#DMD-095) | §4.4 | MUST | static | `anchoring-self-cid` (planned) | planned | When the serialized `domain.md` carries the `documents.anchoring` object, its `cid` **MUST** remain `null`; the resolved IID linked-resource record supplies the exact CID and the runtime validator compares that record to the fetched bytes. |
| [DMD-096](spec.md#DMD-096) | §4.4 | MAY | reading | — | reading | Implementations that use a detached signed envelope MAY materialize the CID in the envelope's copy. |
| [DMD-097](spec.md#DMD-097) | §4.4 | MAY | reading | — | reading | In `authoring_draft`, linked-document `uri` and `cid` MAY be `null`. |
| [DMD-098](spec.md#DMD-098) | §4.4 | — | runtime | `schema` (implemented) | runtime | From `persisted_draft` onward, both are required and verified. |
| [DMD-099](spec.md#DMD-099) | §4.4 | — | runtime | `document-unanchored` (runtime) | runtime | Changing a document changes its CID and the containing `domain.md` bytes, so a new index CID and, for anchored profiles, a new canonical anchor are always required. |
| [DMD-100](spec.md#DMD-100) | §4.4 | — | runtime | `runtime-prerequisite-failed` (runtime) | runtime | Staleness is tracked per document via `freshness.max_age`; an old document does not by itself make the index bytes invalid, but it prevents `runtime` conformance when the current task requires that document. |
| [DMD-101](spec.md#DMD-101) | §4.4 | — | reading | — | reading | All `documents` resolve at the `domain_md` precedence tier (§6); none may authorize a stateful or value-bearing action. |
| [DMD-102](spec.md#DMD-102) | §4.4 | — | runtime | `manifest-overrides-canonical` (runtime) | runtime | For any fact also represented in canonical state — controller, ownership, balance, claim status — canonical state governs; a stale manifest never overrides it (lint: `manifest-overrides-canonical`). |
| [DMD-103](spec.md#DMD-103) | §4.4 | — | reading | — | reading | On conflict with canonical state, treat the entry as premature or erroneous and flag. |
| [DMD-104](spec.md#DMD-104) | §4.4 | — | runtime | — | runtime | An entry is **required** for every §14 security-sensitive change (controllers, rights, accounts, privacy, source\_of\_truth, rubric/evaluation\_kit, agents, manifest), **recommended** for operational changes, and optional for informational ones. |
| [DMD-105](spec.md#DMD-105) | §5 | MUST | static | `schema` (implemented) | implemented | Each IID property **MUST** carry operating context beyond raw identifiers: |
| [DMD-106](spec.md#DMD-106) | §5 | — | static | `schema` (implemented), `missing-controller` (implemented) | implemented | \| `controllers` \| `controllers` \| type, role, verification methods, signer addresses, approval threshold/quorum/timelock, limitations, escalation, audit target, agent-controller allowed? \| |
| [DMD-107](spec.md#DMD-107) | §5 | — | static | `schema` (implemented) | implemented | \| `services` \| `services` \| type, auth method \+ scopes, allowed/forbidden agent uses, data classification, rate limits, fallback, health check, `canonical` vs convenience \| |
| [DMD-108](spec.md#DMD-108) | §5 | — | static | `schema` (implemented) | implemented | \| `resources` / `linkedResource` \| `resources` \| type, URI/CID/hash, version, owner, update authority, access policy, sensitivity, freshness, `canonical_for`, agent read/cite/transform/write \| |
| [DMD-109](spec.md#DMD-109) | §5 | — | static | `schema` (implemented) | implemented | \| `rights` / `accordedRight` \| `rights` \| capability format \+ reference, subject/object/action, conditions (flow\_state, claim\_type, max\_value, expiry, role, credential), human-review gate, revocation, audit \| |
| [DMD-110](spec.md#DMD-110) | §5 | — | static | `schema` (implemented) | implemented | \| `claims` / `linkedClaim` \| `claims` \| collection, claim type \+ schema, evidence requirements, rubric, evaluation kit, allowed outcomes, status, UDID link, visibility, settlement policy \| |
| [DMD-111](spec.md#DMD-111) | §5 | — | static | `linked-entity-without-rel` (implemented) | implemented | \| `linkedEntity` \| `linked_entities` \| relationship, direction, role, authority implication, traversal policy, canonical reference \| |
| [DMD-112](spec.md#DMD-112) | §5 | — | static | `schema` (implemented) | implemented | \| `accounts` \| `accounts` \| address/chain, owner, controllers, authz grants, spending policy, settlement triggers, audit \| |
| [DMD-113](spec.md#DMD-113) | §6 | — | runtime | `canonical-conflict` (runtime) | runtime | protocol_state ▸ iid_document ▸ udid ▸ credential ▸ claim ▸ claim_collection_state ▸ blocksync ▸ matrix_state ▸ domain_md ▸ user_prompt ▸ agent_memory |
| [DMD-114](spec.md#DMD-114) | §6 | — | runtime | `unscoped-authority-conflict` (runtime) | runtime | If no scope covers the disputed fact, stop with `unscoped-authority-conflict`; do not apply the global list mechanically. |
| [DMD-115](spec.md#DMD-115) | §6 | — | runtime | `canonical-conflict` (runtime) | runtime | It is a read projection; on any divergence from `protocol_state`, protocol state governs and the projection is treated as stale. |
| [DMD-116](spec.md#DMD-116) | §6 | — | reading | — | reading | **A model response, transcript, scratchpad, or dashboard is never sufficient authority** for settlement, credential issuance, controller change, or high-value state update. |
| [DMD-117](spec.md#DMD-117) | §6 | MUST NOT | static | `prose-conflicts-yaml` (planned) | planned | Prose **MUST NOT** restate a different order. |
| [DMD-118](spec.md#DMD-118) | §6 | — | runtime | `canonical-conflict` (runtime) | runtime | If `domain.md` conflicts with resolved protocol/IID state, the file is wrong (lint: `canonical-conflict`). |
| [DMD-119](spec.md#DMD-119) | §6 | — | runtime | `runtime-prerequisite-failed` (runtime) | runtime | Current adoption, controller, right, capability, revocation, approval, and execution authority must resolve from the competent canonical source. |
| [DMD-120](spec.md#DMD-120) | §7 | MAY | static | `schema` (implemented) | implemented | A `domain.md` declares exactly one primary `domain.type` and **MAY** add secondary roles. |
| [DMD-121](spec.md#DMD-121) | §7 | — | static | `schema` (implemented) | implemented | Each type unlocks one conditional top-level block (§4.1). |
| [DMD-122](spec.md#DMD-122) | §7 | — | reading | — | reading | `domain.class` records lineage; it does not implicitly import authority. |
| [DMD-123](spec.md#DMD-123) | §7 | MUST | static | `schema` (implemented) | implemented | When non-null, `domain.class_binding` **MUST** pin an immutable class resource, CID, version, and `local_explicit_only` merge policy. |
| [DMD-124](spec.md#DMD-124) | §7 | MUST NOT | runtime | — | runtime | Controllers, rights, accounts, privacy, agent authority, and value policies **MUST NOT** be inherited by omission. |
| [DMD-125](spec.md#DMD-125) | §7 | — | static | `schema` (implemented) | implemented | A missing local security-sensitive field is denial or a validation error, never permission inherited through a generic deep merge. |
| [DMD-126](spec.md#DMD-126) | §7 | — | static | `schema` (implemented) | implemented | \| **dao / organisation** \| `governance: { proposal_service, voting_policy, quorum_policy, execution_policy, emergency_policy }` \| who may draft/submit/vote/execute/veto; member & delegation rules; conflict-of-interest policy; treasury policy; private governance-room boundary \| |
| [DMD-127](spec.md#DMD-127) | §7 | — | static | `schema` (implemented) | implemented | \| **project** \| `protocols: [...]` \+ `pods` \+ `claims.collections` \+ `accounts` \| lifecycle stage; protocol constraints; field/operator/verifier roles; claim & evidence flows; oracle services; payout/escrow/dispute paths \| |
| [DMD-128](spec.md#DMD-128) | §7 | — | static | `schema` (implemented) | implemented | \| **asset** \| `asset: { class, owner, custody_model, transfer_policy, valuation_policy }` \| custody & ownership boundary; permitted transfers; provenance/linked claims; valuation evidence; issue/sell/retire/tokenize rights; compliance constraints \| |
| [DMD-129](spec.md#DMD-129) | §7 | — | static | `schema` (implemented) | implemented | \| **deed** \| `deed: { mode: request\|offer\|agreement\|fulfillment, requester, provider, terms_resource, claim_collection, fulfillment_flow }` \| what is requested/offered; acceptance criteria; instantiated claim collection; fulfillment evidence; settlement conditions; correction path \| |
| [DMD-130](spec.md#DMD-130) | §7 | — | static | `schema` (implemented) | implemented | \| **protocol** \| `protocol: { version, schemas, rubrics, compatible_domain_types, governance: { change_policy, deprecation_policy } }` \| schema versioning; thresholds/disqualifiers; allowed outcomes; test fixtures; inheritance & migration rules \| |
| [DMD-131](spec.md#DMD-131) | §7 | — | static | `schema` (implemented) | implemented | \| **investment / portfolio** \| `investment: { thesis, instruments, investees, risk_policy, reporting_policy, disbursement_policy }` \| allowed instruments; diligence resources; MNPI boundary; decision authority; milestone/disbursement claims; portfolio signals; reporting format \| |
| [DMD-132](spec.md#DMD-132) | §7 | MUST NOT | static | — | uncovered | They **MUST NOT** borrow the required block or authority semantics of a superficially similar type. |
| [DMD-133](spec.md#DMD-133) | §8 | — | runtime | `invalid-grant` (runtime) | runtime | \| read / summarize \| ✓ \| ✓ \| ✓ \| ✓ \| |
| [DMD-134](spec.md#DMD-134) | §8 | — | runtime | `invalid-grant` (runtime) | runtime | \| propose (draft, recommend, flag gaps, propose transition) \| — \| ✓ \| ✓ \| ✓ \| |
| [DMD-135](spec.md#DMD-135) | §8 | — | runtime | `invalid-grant` (runtime) | runtime | \| evaluate (create Evaluation Claim) \| — \| — \| ✓¹ \| ✓¹ \| |
| [DMD-136](spec.md#DMD-136) | §8 | — | runtime | `invalid-grant` (runtime) | runtime | \| execute transition \| — \| — \| — \| ✓² \| |
| [DMD-137](spec.md#DMD-137) | §8 | — | runtime | `invalid-grant` (runtime) | runtime | \| move value / issue / mint / change rights / change rubrics \| — \| — \| — \| ✗³ \| |
| [DMD-138](spec.md#DMD-138) | §8 | — | runtime | `invalid-grant` (runtime) | runtime | ¹ permitted claim types only • ² delegated, scoped, with capability ref \+ expiry \+ audit \+ revocation • ³ **never implied by mode** — always requires a specific `rights.entries` grant. |
| [DMD-139](spec.md#DMD-139) | §8 | — | runtime | `invalid-grant` (runtime) | runtime | allow(action) = canonical_action(action) is recognized AND mode_ceiling_allows(action) AND NOT overrides_disable(action) AND no matching, currently-valid deny grant exists AND (action ∉ rights.agent_baseline.require_explicit_grant_for OR a matching allow grant exists AND its capability proof and delegation chain verify AND it is not revoked AND not_before <= trusted_time < expiry AND subject, object, action, value denomination, Flow state, claim type, role, credential, and all custom conditions are satisfied) AND human review has a verifiable approval proof when required |
| [DMD-140](spec.md#DMD-140) | §8 | — | runtime | `invalid-grant` (runtime) | runtime | Authorization is default-deny. |
| [DMD-141](spec.md#DMD-141) | §8 | — | runtime | `invalid-grant` (runtime) | runtime | Deny grants override allow grants at equal or broader scope. |
| [DMD-142](spec.md#DMD-142) | §8 | — | runtime | `invalid-grant` (runtime) | runtime | Subjects and objects compare by canonical DID/URI/resource identifiers, not display strings. |
| [DMD-143](spec.md#DMD-143) | §8 | — | runtime | `invalid-grant` (runtime) | runtime | Value limits compare unsigned base-unit integers only when denominations match exactly; conversion and price-oracle logic require a separate governed policy. |
| [DMD-144](spec.md#DMD-144) | §8 | — | runtime | `invalid-grant` (runtime) | runtime | Time checks use a declared trusted clock and fail closed when clock confidence is insufficient. |
| [DMD-145](spec.md#DMD-145) | §8 | MAY | static | `open-ended-agent-authority` (implemented) | implemented | `overrides` MAY only lower the ceiling. |
| [DMD-146](spec.md#DMD-146) | §8 | — | static | `open-ended-agent-authority` (implemented) | implemented | Raising it is invalid (lint: `open-ended-agent-authority`). |
| [DMD-147](spec.md#DMD-147) | §8 | MAY | reading | — | reading | They MAY normalize facts, apply rubrics, recommend, produce determinations, trigger *delegated* actions, and route ambiguity. |
| [DMD-148](spec.md#DMD-148) | §8 | MUST NOT | reading | — | reading | They MUST NOT silently change rubrics, exceed delegated authority, treat private reasoning as canonical state, or be the sole final authority for material settlement, credentialing, or governance. |
| [DMD-149](spec.md#DMD-149) | §9 | MUST | static | `schema` (implemented), `incomplete-claim-contract` (implemented), `claim-without-review-path` (implemented) | implemented | For every evaluable claim type, `domain.md` MUST specify: schema and version; admissible evidence types with freshness and sensitivity; fact-ledger schema; a pinned rubric resource and version with ordered rules, disqualifiers, and reason codes; allowed outcomes; rights for evaluation and determination; the required UDID schema and record authority; a structured human-review policy; and outcome-specific next transitions or settlement-policy references. |
| [DMD-150](spec.md#DMD-150) | §9 | — | reading | — | reading | Free-form policy prose is explanatory only and cannot authorize an action. |
| [DMD-151](spec.md#DMD-151) | §9 | MUST NOT | reading | — | reading | Evidence is turned into typed facts, then those facts are scored against a governed rubric — an evaluator MUST NOT decide directly over raw files or free-form model text. |
| [DMD-152](spec.md#DMD-152) | §9 | — | runtime | — | runtime | When a flow reaches a determination point, a **UDID** binds decision, evidence, authority, rubric, and proof trail together; settlement references the UDID, not a chat outcome. |
| [DMD-153](spec.md#DMD-153) | §10 | MUST | static | `schema` (implemented), `invalid-flow` (implemented) | implemented | Each **Flow** MUST define a typed trigger, one initial state, a finite set of unique state identifiers, and explicit transitions. |
| [DMD-154](spec.md#DMD-154) | §10 | — | static | `schema` (implemented), `invalid-flow` (implemented) | implemented | Every transition names its source and target states, required actor rights, evidence, checks, human-review gate, and bounded effects. |
| [DMD-155](spec.md#DMD-155) | §10 | MUST | static | `schema` (implemented), `duplicate-entry-id` (implemented), `broken-local-reference` (implemented) | implemented | Transition identifiers, state identifiers, POD identifiers, and right references MUST resolve uniquely. |
| [DMD-156](spec.md#DMD-156) | §10 | — | static | `invalid-flow` (implemented) | implemented | Effects never authorize themselves: payment, credential, mint, burn, or transfer effects still require the matching right, account policy, claim/UDID condition, and human approval. |
| [DMD-157](spec.md#DMD-157) | §10 | — | static | — | uncovered | Agents propose transitions; `execute_transition` stays in `disabled_agent_actions` unless explicitly delegated. |
| [DMD-158](spec.md#DMD-158) | §10 | — | reading | — | reading | Reference it for human/agent collaboration and evidence exchange; never publish room history or private payloads to protocol fields. |
| [DMD-159](spec.md#DMD-159) | §11 | MAY | reading | — | reading | **Protocol layer** MAY publish DIDs, controllers, service/resource/claim references, proofs, and state transitions. |
| [DMD-160](spec.md#DMD-160) | §11 | MUST NOT | runtime | — | runtime | It MUST NOT publish evidence payloads, secrets, personal data, or unredacted traces. |
| [DMD-161](spec.md#DMD-161) | §11 | MUST | runtime | — | runtime | **Service layer** MUST encrypt private evidence, room history, personal data, commercial terms, and regulated data; only references, proofs, or hashes are eligible for public fields. |
| [DMD-162](spec.md#DMD-162) | §11 | MUST NOT | static | `secret-in-index` (implemented) | implemented | The index itself **MUST NOT** contain credentials, bearer tokens, private keys, seed phrases, raw evidence, personal data, private room history, or sensitive query parameters. |
| [DMD-163](spec.md#DMD-163) | §11 | MUST NOT, SHOULD | reading | — | reading | Private locators SHOULD be opaque identifiers resolved only after authorization; public URIs MUST NOT reveal confidential path names or identifiers. |
| [DMD-164](spec.md#DMD-164) | §12 | — | static | `schema` (implemented) | implemented | **Load** — parse safely; validate the declared conformance profile against the matching schema; verify `kind: domain.md`; verify `domain.id` and, for anchored/runtime profiles, `source_of_truth.iid_document`. |
| [DMD-165](spec.md#DMD-165) | §12 | — | reading | — | reading | Treat missing authority as denial. |
| [DMD-166](spec.md#DMD-166) | §12 | — | runtime | `runtime-prerequisite-failed` (runtime) | runtime | **Resolve constitution** — require the tier-appropriate constitutional declaration; resolve the legal-form-independent subject types, archetypes, referenced subject facets, exact instrument bytes, effective/superseded status, norms, procedures, execution artifacts, and constitutional-AI profile. |
| [DMD-167](spec.md#DMD-167) | §12 | — | runtime | `constitution-conflicts-canonical` (implemented), `runtime-prerequisite-failed` (runtime) | runtime | A missing or conflicting constitutional dependency fails closed. |
| [DMD-168](spec.md#DMD-168) | §12 | — | runtime | `runtime-prerequisite-failed` (runtime) | runtime | **Resolve live authority** — resolve the current IID/DID and protocol state before stateful work; verify adoption, controllers, rights, capabilities, revocation, approvals, and enforcement-point authority. |
| [DMD-169](spec.md#DMD-169) | §12 | — | reading | — | reading | Use Blocksync only as a consistent read projection and Matrix only for permitted context. |
| [DMD-170](spec.md#DMD-170) | §12 | — | runtime | — | runtime | **Constitutional evaluate** — evaluate the proposed action against applicable constitutive, prescriptive, and procedural norms. |
| [DMD-171](spec.md#DMD-171) | §12 | — | static | `constitutional-ai-incomplete` (implemented) | implemented | Bind every declared agentic twin and agent controller to the identified principles and procedures. |
| [DMD-172](spec.md#DMD-172) | §12 | — | reading | — | reading | Constitutional AI may supply context, critique/revision, or policy evaluation but may not authorize the action. |
| [DMD-173](spec.md#DMD-173) | §12 | — | runtime | `invalid-grant` (runtime) | runtime | **Authorize** — run §8 authorization resolution and check Flow state before any claim, evaluation, payment, credential, or transition. |
| [DMD-174](spec.md#DMD-174) | §12 | — | runtime | — | runtime | Both constitutional conformance and live authorization must pass. |
| [DMD-175](spec.md#DMD-175) | §12 | — | reading | — | reading | **Act** — cite evidence for every evidence-based output; emit Evaluation Claims where configured; refuse anything exceeding delegated authority. |
| [DMD-176](spec.md#DMD-176) | §12 | — | reading | — | reading | **Record** — write determinations as UDIDs at determination points; log authority, principle IDs, inputs, evidence references, tool results, policy/rubric versions, reason codes, outcomes, and receipts. |
| [DMD-177](spec.md#DMD-177) | §12 | — | reading | — | reading | Never require, store, or expose private chain-of-thought; an audit trace contains decision-relevant facts and reproducible rationale only. |
| [DMD-178](spec.md#DMD-178) | §12 | — | reading | — | reading | **Escalate or amend** — route to human/governance review whenever the action is gated, ambiguous, disputed, or high-value. |
| [DMD-179](spec.md#DMD-179) | §12 | — | runtime | `constitutional-amendment-unapproved` (implemented) | runtime | Constitutional change follows the declared amendment procedure and produces a new instrument, document CID, index revision, and canonical approval evidence. |
| [DMD-180](spec.md#DMD-180) | §12 | — | reading | — | reading | **Stop and escalate (never auto-proceed) when:** evidence is ambiguous; a claim is disputed; the action is high-value or irreversible; a credential, controller, rights, or rubric change is implied; value moves; or `domain.md` conflicts with resolved protocol/IID state. |
| [DMD-181](spec.md#DMD-181) | §12 | — | static | `duplicate-section` (implemented), `unknown-section` (implemented), `unknown-top-level-key` (implemented) | implemented | **Unknown content:** `x-`\-prefixed keys are allowed; unknown sections are preserved; unknown unprefixed top-level keys warn; duplicate canonical sections error. |
| [DMD-222](spec.md#DMD-222) | §13 | MUST NOT, MUST | reading | — | reading | A validator that reports a registry rule **MUST** use that rule's code, and **MUST NOT** use a registry code or legacy alias for a different condition. |
| [DMD-223](spec.md#DMD-223) | §13 | SHOULD NOT | reading | — | reading | A legacy alias is a `1.0.0-rc.3` code whose condition the listed rule now reports; a validator **SHOULD NOT** emit a legacy alias as a finding code. |
| [DMD-224](spec.md#DMD-224) | §13 | MUST | reading | `runtime-external-checks-required` (implemented) | reading | For an `anchored` or `runtime` document, a static validator **MUST** list the runtime-layer statements that it leaves unverified; the bundled validator carries them on `runtime-external-checks-required`. |
| [DMD-182](spec.md#DMD-182) | §14 | — | static | — | uncovered | **Security-sensitive — controller/governance review required:** `constitution`, `controllers`, `rights`, `accounts`, `privacy`, `source_of_truth`, `claims.collections.evaluation_kit`, `claims.collections.rubric`, `agents.permitted_outputs`, `agents.forbidden_outputs`, `agent_default_mode`, `critical_do_not`. |
| [DMD-183](spec.md#DMD-183) | §14 | — | static | — | uncovered | **Operational — domain-operator review required:** `services`, `resources`, `linked_entities`, `pods`, `flows`, `claims.collections.evidence_requirements`, `graph_policy`. |
| [DMD-184](spec.md#DMD-184) | §14 | — | static | — | uncovered | **Informational — maintainer review only:** `description`, Markdown Overview/Playbooks/Changelog, `x-*` fields. |
| [DMD-185](spec.md#DMD-185) | §14 | MUST | static | — | uncovered | `validation.review_required_for_changes_to` MUST stay consistent with the security-sensitive set above. |
| [DMD-186](spec.md#DMD-186) | §14 | — | static | — | uncovered | Document roles map onto the same tiers: a **manifest**, `governance`, `data-policy`, `compliance`, and `risk-register` — and any change to a security-sensitive document's `cid`, `update_authority`, `access_policy`, or `sensitivity` — are **security-sensitive**; `operations`, `agents`, and adding or removing operational docs are **operational**; `description` content, appending a `changelog` entry, document `freshness` updates, and `x-*` docs are **informational**. |
| [DMD-187](spec.md#DMD-187) | §14 | — | runtime | — | runtime | A `changelog` entry is **required** for every security-sensitive change, **recommended** for operational changes, and optional for informational ones. |
| [DMD-188](spec.md#DMD-188) | §14 | MUST NOT | reading | — | reading | Runtime agents **MUST NOT** auto-migrate an authority-bearing document. |
| [DMD-189](spec.md#DMD-189) | §16 | MUST | reading | — | reading | A production implementation **MUST** execute these gates in order and emit a machine-readable conformance report: |
| [DMD-190](spec.md#DMD-190) | §16 | — | static | `file-too-large` (implemented) | implemented | **Acquire bytes** — enforce the declared byte limit before parsing; preserve the exact bytes for CID verification; reject compression bombs and ambiguous character encodings. |
| [DMD-191](spec.md#DMD-191) | §16 | — | static | `unsafe-yaml` (implemented) | implemented | **Parse safely** — use YAML 1.2 core semantics with duplicate keys, aliases, anchors, merge keys, and custom tags disabled. |
| [DMD-192](spec.md#DMD-192) | §16 | — | reading | — | reading | YAML is data, never executable configuration. |
| [DMD-193](spec.md#DMD-193) | §16 | — | static | `schema` (implemented) | implemented | **Validate structure** — select `domain-md.schema.json` by the exact declared spec version; reject unavailable or mismatched schema artifacts; apply profile-specific JSON Schema rules. |
| [DMD-194](spec.md#DMD-194) | §16 | — | static | `duplicate-entry-id` (implemented), `constitution-required` (implemented), `broken-local-reference` (implemented), `invalid-flow` (implemented), `prose-conflicts-yaml` (planned) | implemented | **Validate semantics** — run §13 lints, unique-ID and local-reference checks, constitutional tiering, class-binding checks, graph/Flow reachability, denomination-safe value checks, and prose/frontmatter consistency checks. |
| [DMD-195](spec.md#DMD-195) | §16 | — | runtime | `invalid-cid` (runtime) | runtime | **Verify integrity** — verify each required CID, including constitutional instruments and executable implementations, over the exact returned bytes using supported multicodecs and hashes. |
| [DMD-196](spec.md#DMD-196) | §16 | — | reading | — | reading | Do not assume that two storage systems produce equivalent CIDs unless their codec, chunking, and hash contracts are explicitly compatible. |
| [DMD-197](spec.md#DMD-197) | §16 | — | runtime | `canonical-conflict` (runtime), `document-unanchored` (runtime) | runtime | **Resolve runtime state** — for `anchored` and `runtime`, resolve constitutional adoption/effectiveness plus canonical IID/protocol state and anchoring evidence, then apply fact-scoped conflict resolution. |
| [DMD-198](spec.md#DMD-198) | §16 | — | runtime | `invalid-grant` (runtime) | runtime | **Authorize per action** — require constitutional evaluation and independently verify mode ceiling, deny/allow grants, capability/delegation proofs, revocation, trusted time, conditions, Flow state, value denomination, account policy, and human-review proof. |
| [DMD-199](spec.md#DMD-199) | §16 | — | reading | — | reading | **Report** — return spec version, profile, input digest/CID, schema identity, validator version, errors, warnings, resolved canonical references, capability evidence identifiers, and final state. |
| [DMD-200](spec.md#DMD-200) | §16 | — | reading | — | reading | Never include secrets or private evidence in the report. |
| [DMD-201](spec.md#DMD-201) | §16 | MUST | static | `network-policy` (implemented) | implemented | External retrieval **MUST** use an allowlist of schemes and destinations, block loopback/link-local/private-network targets unless explicitly configured, cap redirects and response bytes, separate authenticated from public fetches, and avoid forwarding authorization headers across origins. |
| [DMD-202](spec.md#DMD-202) | §16 | — | runtime | `invalid-cid` (runtime) | runtime | Mutable HTTP responses are context only unless verified against an immutable CID or digest. |
| [DMD-203](spec.md#DMD-203) | §16 | MUST | reading | — | reading | Conformance fixtures **MUST** include valid authoring, persisted, anchored, and runtime examples plus failures for unsafe YAML, duplicate IDs, invalid class binding, missing CIDs, CID mismatch, stale required documents, broken references, deny/allow conflicts, expired/revoked capabilities, denomination mismatch, incomplete claim contracts, invalid/unreachable Flow transitions, private-data leakage, and canonical-state conflict. |
| [DMD-204](spec.md#DMD-204) | §18 | MAY | reading | — | reading | A protocol MAY publish a template manifest with `kind: domain.md/template-manifest` to offer deterministic starting bundles for derived domains. |
| [DMD-205](spec.md#DMD-205) | §18 | MUST | static | `template-contract` (implemented), `integrity-mismatch` (implemented) | implemented | Every file entry MUST declare a recognized `role`, a relative `.tmpl` path under `templates/<type>/`, a recognized media type, `max_bytes`, a required/optional flag, and at least one immutable SHA-256 or CID identity. |
| [DMD-206](spec.md#DMD-206) | §18 | MUST | static | `template-contract` (implemented) | implemented | A bundle MUST contain exactly one required Markdown file with role `domain.md`. |
| [DMD-207](spec.md#DMD-207) | §18 | MUST | static | `template-contract` (implemented) | implemented | Bundle types and logical paths MUST be unique within their respective scopes. |
| [DMD-208](spec.md#DMD-208) | §18 | — | static | `template-contract` (implemented) | implemented | Paths containing traversal, absolute paths, ambiguous separators, or symbolic links are invalid. |
| [DMD-209](spec.md#DMD-209) | §18 | MUST | static | `template-contract` (implemented), `integrity-mismatch` (implemented) | implemented | Remote HTTPS manifests MUST be pinned by SHA-256 or CID before their bytes are parsed. |
| [DMD-210](spec.md#DMD-210) | §18 | — | static | `template-contract` (implemented) | implemented | An `ipfs://` root URI is pinned by its CID; an IPFS URI below the root additionally requires a manifest SHA-256. |
| [DMD-211](spec.md#DMD-211) | §18 | — | static | `template-contract` (implemented) | implemented | IPFS resolution requires an explicitly configured HTTPS gateway. |
| [DMD-212](spec.md#DMD-212) | §18 | MUST | static | `network-policy` (implemented) | implemented | HTTPS resolution MUST reject credentials in URLs, non-HTTPS redirects, private/reserved/link-local/loopback destinations, DNS rebinding, excess redirects, timeouts, oversized responses, and resolver results that cross from a remote manifest to a local file. |
| [DMD-213](spec.md#DMD-213) | §18 | MUST | static | `template-contract` (implemented) | implemented | A Markdown `domain.md.tmpl` MUST carry an `x-template` mapping that binds the exact protocol DID, derived type, template version, and parameter declarations. |
| [DMD-214](spec.md#DMD-214) | §18 | — | static | `template-contract` (implemented) | implemented | Typed YAML substitutions use a whole-node `{$param: name}` form only. |
| [DMD-215](spec.md#DMD-215) | §18 | — | static | `template-contract` (implemented) | implemented | Markdown prose substitutions use declared `{{name}}` markers only and are escaped as Markdown text. |
| [DMD-216](spec.md#DMD-216) | §18 | — | static | `template-contract` (implemented) | implemented | Unknown parameters, unresolved parameters, type mismatches, unresolved markers, and required declarations that are never used are errors. |
| [DMD-217](spec.md#DMD-217) | §18 | — | static | `template-contract` (implemented) | implemented | Conforming rendered output contains no `x-template` metadata or template markers. |
| [DMD-218](spec.md#DMD-218) | §18 | MUST | static | `template-contract` (implemented) | implemented | A renderer MUST generate a deterministic `urn:uuid` draft identity from the verified template and parameter inputs, set unresolved IID and receipt/CID values to YAML `null`, produce a provenance record containing source identities and output digests but not raw parameter values, and run full static `authoring_draft` validation. |
| [DMD-219](spec.md#DMD-219) | §18 | MUST | static | — | uncovered | It MUST render into a temporary sibling directory and atomically rename only after validation succeeds. |
| [DMD-220](spec.md#DMD-220) | §18 | MUST NOT | static | — | uncovered | It MUST NOT overwrite a non-empty target, persist to VFS, anchor, publish, register an entity, execute a Flow, grant a right, or move value. |

## Rules

| Rule | Scope | Severity | Layer | Status | Statements | Legacy aliases |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| `file-too-large` | domain.md | error | static | implemented | [DMD-019](spec.md#DMD-019) [DMD-020](spec.md#DMD-020) [DMD-190](spec.md#DMD-190) | — |
| `encoding` | domain.md | error | static | implemented | [DMD-002](spec.md#DMD-002) | — |
| `missing-frontmatter` | domain.md | error | static | implemented | [DMD-225](spec.md#DMD-225) | — |
| `frontmatter-fence` | domain.md | error | static | implemented | [DMD-225](spec.md#DMD-225) | — |
| `frontmatter-shape` | domain.md | error | static | implemented | — | — |
| `unsafe-yaml` | domain.md | error | static | implemented | [DMD-002](spec.md#DMD-002) [DMD-019](spec.md#DMD-019) [DMD-020](spec.md#DMD-020) [DMD-191](spec.md#DMD-191) | — |
| `schema` | domain.md | error | static | implemented | [DMD-001](spec.md#DMD-001) [DMD-007](spec.md#DMD-007) [DMD-008](spec.md#DMD-008) [DMD-010](spec.md#DMD-010) [DMD-011](spec.md#DMD-011) [DMD-035](spec.md#DMD-035) [DMD-036](spec.md#DMD-036) [DMD-037](spec.md#DMD-037) [DMD-038](spec.md#DMD-038) [DMD-039](spec.md#DMD-039) [DMD-044](spec.md#DMD-044) [DMD-045](spec.md#DMD-045) [DMD-047](spec.md#DMD-047) [DMD-049](spec.md#DMD-049) [DMD-057](spec.md#DMD-057) [DMD-058](spec.md#DMD-058) [DMD-073](spec.md#DMD-073) [DMD-074](spec.md#DMD-074) [DMD-083](spec.md#DMD-083) [DMD-092](spec.md#DMD-092) [DMD-098](spec.md#DMD-098) [DMD-105](spec.md#DMD-105) [DMD-106](spec.md#DMD-106) [DMD-107](spec.md#DMD-107) [DMD-108](spec.md#DMD-108) [DMD-109](spec.md#DMD-109) [DMD-110](spec.md#DMD-110) [DMD-112](spec.md#DMD-112) [DMD-120](spec.md#DMD-120) [DMD-121](spec.md#DMD-121) [DMD-123](spec.md#DMD-123) [DMD-125](spec.md#DMD-125) [DMD-126](spec.md#DMD-126) [DMD-127](spec.md#DMD-127) [DMD-128](spec.md#DMD-128) [DMD-129](spec.md#DMD-129) [DMD-130](spec.md#DMD-130) [DMD-131](spec.md#DMD-131) [DMD-149](spec.md#DMD-149) [DMD-153](spec.md#DMD-153) [DMD-154](spec.md#DMD-154) [DMD-155](spec.md#DMD-155) [DMD-164](spec.md#DMD-164) [DMD-193](spec.md#DMD-193) | `account-without-policy`, `claim-without-schema`, `document-without-cid`, `invalid-class-binding`, `invalid-conformance-profile`, `invalid-kind`, `missing-domain-id`, `missing-rights-baseline`, `missing-source-of-truth`, `resource-without-sensitivity`, `service-without-auth-boundary` |
| `profile-mismatch` | domain.md | error | static | implemented | [DMD-008](spec.md#DMD-008) | — |
| `template-placeholder` | domain.md | error | static | implemented | [DMD-013](spec.md#DMD-013) | — |
| `secret-in-index` | domain.md | error | static | implemented | [DMD-162](spec.md#DMD-162) | — |
| `privacy-public-sensitive` | domain.md | error | static | implemented | — | — |
| `duplicate-entry-id` | domain.md | error | static | implemented | [DMD-042](spec.md#DMD-042) [DMD-155](spec.md#DMD-155) [DMD-194](spec.md#DMD-194) | — |
| `duplicate-section` | domain.md | error | static | implemented | [DMD-018](spec.md#DMD-018) [DMD-181](spec.md#DMD-181) | — |
| `missing-required-section` | domain.md | error | static | implemented | — | — |
| `section-order` | domain.md | warning | static | implemented | [DMD-017](spec.md#DMD-017) | — |
| `unknown-section` | domain.md | info | static | implemented | [DMD-018](spec.md#DMD-018) [DMD-181](spec.md#DMD-181) | — |
| `unknown-top-level-key` | domain.md | warning | static | implemented | [DMD-033](spec.md#DMD-033) [DMD-181](spec.md#DMD-181) | — |
| `document-contract` | domain.md | error | static | implemented | [DMD-046](spec.md#DMD-046) [DMD-073](spec.md#DMD-073) [DMD-074](spec.md#DMD-074) [DMD-075](spec.md#DMD-075) [DMD-083](spec.md#DMD-083) | `duplicate-document-role` |
| `constitution-required` | domain.md | error | static | implemented | [DMD-048](spec.md#DMD-048) [DMD-052](spec.md#DMD-052) [DMD-062](spec.md#DMD-062) [DMD-063](spec.md#DMD-063) [DMD-194](spec.md#DMD-194) | — |
| `constitutional-subject-profile-unresolved` | domain.md | error | static | implemented | [DMD-049](spec.md#DMD-049) [DMD-050](spec.md#DMD-050) [DMD-051](spec.md#DMD-051) [DMD-059](spec.md#DMD-059) [DMD-062](spec.md#DMD-062) | — |
| `constitution-not-applicable-invalid` | domain.md | error | static | implemented | [DMD-063](spec.md#DMD-063) [DMD-064](spec.md#DMD-064) | — |
| `constitutional-instrument-unresolved` | domain.md | error | static | implemented | [DMD-053](spec.md#DMD-053) | — |
| `constitutional-authority-unverified` | domain.md | error | static | implemented | [DMD-065](spec.md#DMD-065) | — |
| `constitutional-execution-incomplete` | domain.md | error | static | implemented | [DMD-067](spec.md#DMD-067) | — |
| `constitutional-ai-incomplete` | domain.md | error | static | implemented | [DMD-070](spec.md#DMD-070) [DMD-072](spec.md#DMD-072) [DMD-171](spec.md#DMD-171) | — |
| `constitution-conflicts-canonical` | domain.md | error | static | implemented | [DMD-167](spec.md#DMD-167) | — |
| `constitutional-amendment-unapproved` | domain.md | error | static | implemented | [DMD-179](spec.md#DMD-179) | — |
| `broken-local-reference` | domain.md | error | static | implemented | [DMD-034](spec.md#DMD-034) [DMD-155](spec.md#DMD-155) [DMD-194](spec.md#DMD-194) | — |
| `source-authority` | domain.md | error | static | implemented | [DMD-226](spec.md#DMD-226) | — |
| `incomplete-claim-contract` | domain.md | error | static | implemented | [DMD-149](spec.md#DMD-149) | — |
| `invalid-flow` | domain.md | error | static | implemented | [DMD-153](spec.md#DMD-153) [DMD-154](spec.md#DMD-154) [DMD-156](spec.md#DMD-156) [DMD-194](spec.md#DMD-194) | — |
| `template-contract` | template-manifest | error | static | implemented | [DMD-205](spec.md#DMD-205) [DMD-206](spec.md#DMD-206) [DMD-207](spec.md#DMD-207) [DMD-208](spec.md#DMD-208) [DMD-209](spec.md#DMD-209) [DMD-210](spec.md#DMD-210) [DMD-211](spec.md#DMD-211) [DMD-213](spec.md#DMD-213) [DMD-214](spec.md#DMD-214) [DMD-215](spec.md#DMD-215) [DMD-216](spec.md#DMD-216) [DMD-217](spec.md#DMD-217) [DMD-218](spec.md#DMD-218) | — |
| `integrity-mismatch` | template-manifest | error | static | implemented | [DMD-205](spec.md#DMD-205) [DMD-209](spec.md#DMD-209) | — |
| `network-policy` | template-manifest | error | static | implemented | [DMD-201](spec.md#DMD-201) [DMD-212](spec.md#DMD-212) | — |
| `runtime-external-checks-required` | domain.md | info | static | implemented | [DMD-224](spec.md#DMD-224) | — |
| `open-ended-agent-authority` | domain.md | error | static | implemented | [DMD-054](spec.md#DMD-054) [DMD-145](spec.md#DMD-145) [DMD-146](spec.md#DMD-146) | — |
| `missing-controller` | domain.md | error | static | implemented | [DMD-106](spec.md#DMD-106) | — |
| `missing-description-doc` | domain.md | error | static | implemented | [DMD-073](spec.md#DMD-073) | — |
| `missing-changelog-doc` | domain.md | error | static | implemented | [DMD-074](spec.md#DMD-074) | — |
| `missing-manifest` | domain.md | warning | static | implemented | [DMD-075](spec.md#DMD-075) [DMD-083](spec.md#DMD-083) | — |
| `manifest-type-mismatch` | domain.md | warning | static | implemented | [DMD-083](spec.md#DMD-083) [DMD-084](spec.md#DMD-084) [DMD-085](spec.md#DMD-085) [DMD-086](spec.md#DMD-086) [DMD-087](spec.md#DMD-087) [DMD-088](spec.md#DMD-088) [DMD-089](spec.md#DMD-089) [DMD-090](spec.md#DMD-090) | — |
| `operational-doc-expected` | domain.md | warning | static | implemented | [DMD-076](spec.md#DMD-076) [DMD-077](spec.md#DMD-077) [DMD-078](spec.md#DMD-078) [DMD-079](spec.md#DMD-079) [DMD-082](spec.md#DMD-082) | — |
| `document-pass-mismatch` | domain.md | warning | static | implemented | [DMD-073](spec.md#DMD-073) [DMD-074](spec.md#DMD-074) [DMD-075](spec.md#DMD-075) | — |
| `linked-entity-without-rel` | domain.md | warning | static | implemented | [DMD-111](spec.md#DMD-111) | — |
| `claim-without-review-path` | domain.md | warning | static | implemented | [DMD-149](spec.md#DMD-149) | — |
| `stale-domain-index` | domain.md | warning | static | implemented | — | — |
| `unscoped-authority-conflict` | domain.md | error | runtime | runtime | [DMD-114](spec.md#DMD-114) | — |
| `canonical-conflict` | domain.md | error | runtime | runtime | [DMD-113](spec.md#DMD-113) [DMD-115](spec.md#DMD-115) [DMD-118](spec.md#DMD-118) [DMD-197](spec.md#DMD-197) | — |
| `document-unanchored` | domain.md | error | runtime | runtime | [DMD-011](spec.md#DMD-011) [DMD-091](spec.md#DMD-091) [DMD-099](spec.md#DMD-099) [DMD-197](spec.md#DMD-197) | — |
| `invalid-cid` | domain.md | error | runtime | runtime | [DMD-032](spec.md#DMD-032) [DMD-093](spec.md#DMD-093) [DMD-094](spec.md#DMD-094) [DMD-195](spec.md#DMD-195) [DMD-202](spec.md#DMD-202) | — |
| `invalid-grant` | domain.md | error | runtime | runtime | [DMD-055](spec.md#DMD-055) [DMD-056](spec.md#DMD-056) [DMD-133](spec.md#DMD-133) [DMD-134](spec.md#DMD-134) [DMD-135](spec.md#DMD-135) [DMD-136](spec.md#DMD-136) [DMD-137](spec.md#DMD-137) [DMD-138](spec.md#DMD-138) [DMD-139](spec.md#DMD-139) [DMD-140](spec.md#DMD-140) [DMD-141](spec.md#DMD-141) [DMD-142](spec.md#DMD-142) [DMD-143](spec.md#DMD-143) [DMD-144](spec.md#DMD-144) [DMD-173](spec.md#DMD-173) [DMD-198](spec.md#DMD-198) | — |
| `manifest-overrides-canonical` | domain.md | error | runtime | runtime | [DMD-102](spec.md#DMD-102) | — |
| `runtime-prerequisite-failed` | domain.md | error | runtime | runtime | [DMD-012](spec.md#DMD-012) [DMD-016](spec.md#DMD-016) [DMD-066](spec.md#DMD-066) [DMD-100](spec.md#DMD-100) [DMD-119](spec.md#DMD-119) [DMD-166](spec.md#DMD-166) [DMD-167](spec.md#DMD-167) [DMD-168](spec.md#DMD-168) | — |
| `prose-conflicts-yaml` | domain.md | warning | static | planned | [DMD-040](spec.md#DMD-040) [DMD-117](spec.md#DMD-117) [DMD-194](spec.md#DMD-194) | — |
| `spec-artifact-conflict` | domain.md | error | static | planned | [DMD-005](spec.md#DMD-005) | — |
| `anchoring-self-cid` | domain.md | error | static | planned | [DMD-095](spec.md#DMD-095) | — |
| `capsule-file-too-large` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-encoding` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-json-syntax` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-duplicate-key` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-unicode` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-number` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-limit` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-schema` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-cid` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-integrity` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-uri-policy` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-duplicate-id` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-reference` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-dependency-cycle` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-lock` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-duplicate-path` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-path-collision` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-release-digest` | x-oracle-capsule | error | static | implemented | — | — |
| `capsule-canonicalization` | x-oracle-capsule | error | static | implemented | — | — |

Rules by status (domain.md and template-manifest scope): implemented 46, runtime 7, planned 3. Oracle Capsule rules (19) are governed by the experimental `x-oracle-capsule` contract, which carries no `DMD` statements.

## Legacy alias codes

A legacy alias is a `1.0.0-rc.3` §13 code that no validator emitted. The listed rule reports its condition.

| Legacy code | Reported as | Status |
| :---- | :---- | :---- |
| `account-without-policy` | `schema` | implemented |
| `claim-without-schema` | `schema` | implemented |
| `document-without-cid` | `schema` | implemented |
| `invalid-class-binding` | `schema` | implemented |
| `invalid-conformance-profile` | `schema` | implemented |
| `invalid-kind` | `schema` | implemented |
| `missing-domain-id` | `schema` | implemented |
| `missing-rights-baseline` | `schema` | implemented |
| `missing-source-of-truth` | `schema` | implemented |
| `resource-without-sensitivity` | `schema` | implemented |
| `service-without-auth-boundary` | `schema` | implemented |
| `duplicate-document-role` | `document-contract` | implemented |

## Rules without a statement

| Rule | Reason |
| :---- | :---- |
| `missing-required-section` | validation.required_sections is defined by the schema and the §4.3 notation only; no prose statement requires the listed sections to be present. |
| `stale-domain-index` | Carried over from the 1.0.0-rc.3 §13 table; no prose statement defines index staleness against validation.stale_after. |
| `frontmatter-shape` | No prose statement requires frontmatter to decode to a mapping; the schema's root type implies it. |
| `privacy-public-sensitive` | Carried over from the 1.0.0-rc.3 §13 table ("Sensitive payload marked public"); no prose statement ties sensitivity to access_policy. |

## Statements checked in part

An implemented rule cites each of these statements and a fixture proves the rule fails for a violation, but part of the statement is not checked.

| Statement | Section | Layer | Not checked |
| :---- | :---- | :---- | :---- |
| [DMD-019](spec.md#DMD-019) | §2 | static | Non-UTF-8 byte input is rejected by the CLI reader before lint, not as a finding. |
| [DMD-020](spec.md#DMD-020) | §2 | static | The 2 MiB linked-document limit is not checked; static validation fetches no linked document. |
| [DMD-046](spec.md#DMD-046) | §4.3 | static | Only the manifest/defining pairing is checked; changelog/advisory and the interpretive default are not. |
| [DMD-065](spec.md#DMD-065) | §4.3.1 | static | That the authority evidence resolves externally is a runtime check. |
| [DMD-067](spec.md#DMD-067) | §4.3.1 | static | That an implementation is immutable is not checked. |
| [DMD-092](spec.md#DMD-092) | §4.4 | static | That the CID matches the exact bytes is a runtime check (DMD-093). |
| [DMD-105](spec.md#DMD-105) | §5 | static | Only schema-required fields are checked. |
| [DMD-106](spec.md#DMD-106) | §5 | static | Only schema-required fields are checked. |
| [DMD-107](spec.md#DMD-107) | §5 | static | Only schema-required fields are checked. |
| [DMD-108](spec.md#DMD-108) | §5 | static | Only schema-required fields are checked. |
| [DMD-109](spec.md#DMD-109) | §5 | static | Only schema-required fields are checked. |
| [DMD-110](spec.md#DMD-110) | §5 | static | Only schema-required fields are checked. |
| [DMD-111](spec.md#DMD-111) | §5 | static | Only the relationship field is checked. |
| [DMD-112](spec.md#DMD-112) | §5 | static | Only schema-required fields are checked. |
| [DMD-156](spec.md#DMD-156) | §10 | static | Only the human-review gate is checked; the matching right, account policy and claim or UDID condition are runtime checks. |
| [DMD-162](spec.md#DMD-162) | §11 | static | Raw evidence, personal data and private room history are not detectable statically. |
| [DMD-190](spec.md#DMD-190) | §16 | static | Compression bombs and ambiguous encodings are not detected. |
| [DMD-194](spec.md#DMD-194) | §16 | static | Denomination-safe value checks and prose/frontmatter consistency checks are not implemented. |
| [DMD-201](spec.md#DMD-201) | §16 | static | Covers template retrieval only; static validation retrieves no linked document. |

## Static statements without a rule

| Statement | Section | Reason |
| :---- | :---- | :---- |
| [DMD-043](spec.md#DMD-043) | §4.3 | No schema or lint rule ties manifest_type to category: manifest. |
| [DMD-132](spec.md#DMD-132) | §7 | No rule rejects a conditional type block borrowed by a type without a profile row; the schema accepts it. |
| [DMD-157](spec.md#DMD-157) | §10 | No rule checks that execute_transition remains in disabled_agent_actions absent an explicit delegation. |
| [DMD-182](spec.md#DMD-182) | §14 | Change classification is applied by `domainmd diff`, not by a lint rule; the diff classifier is not traced to this statement. |
| [DMD-183](spec.md#DMD-183) | §14 | Change classification is applied by `domainmd diff`, not by a lint rule; the diff classifier is not traced to this statement. |
| [DMD-184](spec.md#DMD-184) | §14 | Change classification is applied by `domainmd diff`, not by a lint rule; the diff classifier is not traced to this statement. |
| [DMD-185](spec.md#DMD-185) | §14 | No rule compares validation.review_required_for_changes_to with the §14 security-sensitive set. |
| [DMD-186](spec.md#DMD-186) | §14 | Document-role change tiers are applied by `domainmd diff`, not by a lint rule; the diff classifier is not traced to this statement. |
| [DMD-219](spec.md#DMD-219) | §18 | Renderer control flow in `domainmd init`; a violation is not expressible as a finding on a document. |
| [DMD-220](spec.md#DMD-220) | §18 | Renderer control flow in `domainmd init`; a violation is not expressible as a finding on a document. |

## Retired statements

None.
