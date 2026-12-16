<!-- Generated from spec/spec.mdx and spec/rules.ts | version: 1.0.0-rc.4 -->
<!-- Do not edit directly. Run npm run spec:generate. -->

# domain.md Specification

|  |  |
| :---- | :---- |
| **Specification version** | `1.0.0-rc.4` |
| **Status** | `release-candidate` — suitable for controlled production pilots; promote to `1.0.0` only after resolver, anchoring, and migration interoperability tests pass |
| **Consumers** | AI agents, Agentic Oracles, Qi workflows, SDK automation, governance assistants, domain operators |
| **Purpose** | The index operating document an AI agent loads before acting within an IXO entity domain |
| **Normative artifacts** | This document plus `domain-md.schema.json`; neither artifact may be used without the matching version <sup id="DMD-001">[DMD-001]</sup> |
| **Encoding** | UTF-8, no byte-order mark; YAML 1.2 core schema; duplicate keys, aliases, custom tags, and merge keys are errors <sup id="DMD-002">[DMD-002]</sup> |

`domain.md` is the IXO-domain analogue of `claude.md` / `skill.md` / `design.md`: a persistent, machine-first context file that tells an agent **what domain it is in, where authority lives, what state is canonical, what it may inspect, what it may propose, and what it must never do without explicit authority.**

It indexes and constrains IXO state; it does **not** replace it. The IID/DID document and IXO Protocol remain canonical. `domain.md` adds the operating context — constitution, controllers, services, resources, rights, claims, linked entities, accounts, flows, and agent authority — that raw identifiers do not carry.

The keywords **MUST**, **MUST NOT**, **SHOULD**, and **MAY** are used as described by RFC 2119 and RFC 8174 when they appear in capitals. <sup id="DMD-003">[DMD-003]</sup> The JSON Schema is normative for frontmatter shape and primitive constraints; this document is normative for semantic, authorization, lifecycle, and runtime behavior. <sup id="DMD-004">[DMD-004]</sup> If the two artifacts disagree, validation **MUST** fail with `spec-artifact-conflict`; an implementation **MUST NOT** choose whichever interpretation is more permissive. <sup id="DMD-005">[DMD-005]</sup> On a conflict between a conforming `domain.md` and live canonical domain state, agents apply §6. <sup id="DMD-006">[DMD-006]</sup>

Each normative statement carries an opaque identifier of the form `DMD-NNN`, shown after the statement. An identifier names one statement for the life of the specification: a retired identifier **MUST NOT** be reused, and a new statement **MUST** receive the next unused number. <sup id="DMD-221">[DMD-221]</sup> `statements.json` lists every statement with its section, keyword, verbatim text, and verification layer: `static` (decidable from the file), `runtime` (needs canonical resolution, capability or revocation state, trusted time, or fetched bytes), or `reading` (behavioural or definitional, with no machine check). The [statement coverage map](statement-coverage.md) records which rules cite each statement.

---

## 0\. Conformance profiles and lifecycle

Every `domain.md` declares `conformance.spec_version`, `conformance.schema`, and one profile. <sup id="DMD-007">[DMD-007]</sup> Validators **MUST** validate the declared profile and **MUST NOT** silently downgrade it. <sup id="DMD-008">[DMD-008]</sup>

| Profile | Purpose | Required state |
| :---- | :---- | :---- |
| `authoring_draft` | Local, non-operational composition before persistence | `domain.id` MAY be a `urn:uuid`; `domain.iid` and document CIDs MAY be `null`; the document grants no runtime authority <sup id="DMD-009">[DMD-009]</sup> |
| `persisted_draft` | Content-addressed draft stored outside canonical IID state | every linked document has a verified CID; the index MAY remain unanchored and MAY still use a `urn:uuid` <sup id="DMD-010">[DMD-010]</sup> |
| `anchored` | Index identity is bound to the canonical IID | `domain.id` and `domain.iid` are DIDs; anchoring evidence identifies the exact `domain.md` CID; every linked-document CID verifies <sup id="DMD-011">[DMD-011]</sup> |
| `runtime` | Safe to load for live agent decisions | satisfies `anchored`; canonical sources resolve without conflict; required capabilities, freshness, and review policies pass runtime checks <sup id="DMD-012">[DMD-012]</sup> |

Profile names describe artifact assurance, not entity lifecycle. `domain.status` separately describes whether the entity is draft, active, paused, deprecated, or archived.

Template placeholders such as `{{name}}` and `<<FILL_AT_PUBLISH:...>>` are never valid in a conforming `domain.md`. <sup id="DMD-013">[DMD-013]</sup> Templates are pre-conformance inputs. An `authoring_draft` represents unknown identity with a generated `urn:uuid` and unknown CIDs with YAML `null`, then records the unresolved items outside normative frontmatter in its authoring report.

Conformance has two layers:

1. **Static conformance** — safe YAML parsing, JSON Schema validation, reference resolution, lint rules, and profile-specific invariants.
2. **Runtime conformance** — immutable-content verification, canonical IID/protocol resolution, capability and revocation checks, freshness checks, and policy evaluation against the current task.

Passing static conformance never proves runtime authorization. <sup id="DMD-014">[DMD-014]</sup>

---

## 1\. Principles

1. **Legible before active.** An agent loads the operating brief before it calls a tool, queries a service, submits a claim, mutates state, or votes.
2. **Preserve source-of-truth boundaries.** Protocol state, IID records, Blocksync graph reads, Matrix rooms, claims, evidence, rubrics, and UDIDs are distinct authorities and **MUST NOT** collapse into one opaque context. <sup id="DMD-015">[DMD-015]</sup> Protocol owns transaction/state truth; Blocksync is a read projection of it.
3. **Constitution before agency.** Every domain declares whether it has a constitution. Governed and agentic domains identify the norms, instruments, authority sources, procedures, execution mechanisms, and constitutional-AI policy that constrain their agency.
4. **Operationalise IID properties.** Each of `controllers`, `services`, `resources`, `rights`, `claims`, `linked_entities`, `accounts` carries the extra context needed to act, not just IDs (§4–§5).
5. **Progressive disclosure.** Load frontmatter \+ brief first; open deeper sections only when the task requires them (§3).
6. **Bounded agency by default.** Read and propose before execute. Human, governance, or protocol review is mandatory for high-value, irreversible, ambiguous, disputed, or authority-sensitive actions. <sup id="DMD-016">[DMD-016]</sup>

---

## 2\. Document structure

Two layers: normative YAML frontmatter, then human-readable Markdown. <sup id="DMD-225">[DMD-225]</sup>

```
---
# YAML frontmatter — normative, machine-readable operating index
---
# domain.md
## Overview
## Operating Model
## Authority & Control
## Constitutional Governance
## Services
## Resources
## Rights & Capabilities
## Claims, Evidence & Evaluation
## Linked Entities
## Accounts & Value
## POD, Flows & Agents
## Privacy & Source-of-Truth Boundaries
## Playbooks
## Do's and Don'ts
## Changelog
```

Sections use `##` headings. Any section **MAY** be omitted when irrelevant; present sections **SHOULD** appear in the order above. <sup id="DMD-017">[DMD-017]</sup> A duplicated canonical section is an **error**; an unknown section is **preserved with a warning**. <sup id="DMD-018">[DMD-018]</sup>

Processors **MUST** parse frontmatter with YAML 1.2 core semantics, reject duplicate mapping keys, aliases, anchors, merge keys, custom tags, non-UTF-8 input, and documents larger than the implementation's declared limit. <sup id="DMD-019">[DMD-019]</sup> The baseline interoperability limits are 1 MiB for `domain.md`, 2 MiB per linked text document, 64 mapping levels, 10,000 aggregate YAML nodes, and 10,000 scalar characters per field. <sup id="DMD-020">[DMD-020]</sup> Implementations MAY enforce lower limits when declared before parsing. <sup id="DMD-021">[DMD-021]</sup>

Where a `documents` entry backs a section (§4.4), the section is a **summary stub**: it carries enough for its disclosure pass and links to the backing document for Pass-3 depth — the index holds the summary, the linked file holds the full content. Default section ↔ role links: Overview → `description` (and the manifest for depth); Authority & Control → `governance`; Playbooks → `operations`; POD, Flows & Agents → `agents`; Privacy & Source-of-Truth Boundaries → `data-policy`; Changelog → `changelog`.

---

## 3\. Progressive disclosure

Three passes. Each pass references **only keys that exist in the schema (§4).**

### Pass 1 — Always load

```
version • kind • conformance • document_revision • domain.id • domain.type
source_of_truth                       (esp. iid_document, conflict_resolution_order)
documents                             (index + cids only; content loads per each entry's disclosure_pass)
constitution                          (status, subject, type, instruments, authority, execution, AI policy)
agent_default_mode                    (mode, human_review_required_for)
controllers.summary
rights.agent_baseline
privacy.default_policy
critical_do_not
```

Purpose: never act before authority and source-of-truth boundaries are known. **Missing authority is denial, not ambiguity.** <sup id="DMD-022">[DMD-022]</sup>

### Pass 2 — Load by task intent

| Task intent | Required frontmatter | Required sections |
| :---- | :---- | :---- |
| Read domain state | `source_of_truth`, `services`, `resources`, `linked_entities` | Overview; Privacy & Source-of-Truth Boundaries <sup id="DMD-023">[DMD-023]</sup> |
| Submit / evaluate a claim | `claims`, `resources`, `rights`, `agents`, `pods.flows` | Claims, Evidence & Evaluation; POD, Flows & Agents <sup id="DMD-024">[DMD-024]</sup> |
| Update IID / domain settings | `controllers`, `rights`, `services`, `resources` | Authority & Control; Services; Resources <sup id="DMD-025">[DMD-025]</sup> |
| Use Matrix / private rooms | `services` (type `matrix`), `pods.matrix_room`, `privacy`, `agents` | POD, Flows & Agents; Privacy & Source-of-Truth Boundaries <sup id="DMD-026">[DMD-026]</sup> |
| Move funds / settle | `accounts`, `rights`, `claims`, `pods.flows`, `agent_default_mode.human_review_required_for` | Accounts & Value; Claims; Playbooks <sup id="DMD-027">[DMD-027]</sup> |
| Traverse related entities | `linked_entities`, `graph_policy`, `privacy` | Linked Entities; Privacy & Source-of-Truth Boundaries <sup id="DMD-028">[DMD-028]</sup> |
| Participate in governance | `constitution`, `controllers`, `governance`, `rights`, `claims` | Authority & Control; Constitutional Governance; Playbooks <sup id="DMD-029">[DMD-029]</sup> |
| Evaluate or execute as an agent | `constitution`, `agent_default_mode`, `agents`, `rights`, `services`, `resources` | Constitutional Governance; Rights & Capabilities; POD, Flows & Agents <sup id="DMD-030">[DMD-030]</sup> |

### Pass 3 — Deep context, only when the task requires it

Schemas, rubrics, legal terms, protocol specs, evidence packages, account policies, DAO proposals, room state, linked-entity documents. An agent **MUST NOT** load private evidence, room history, account detail, or personal data unless the task requires it **and** a matching right, role, or delegation is present. <sup id="DMD-031">[DMD-031]</sup>

**Document disclosure.** Pass 1 loads the `documents` index (roles, cids, passes, sensitivity) — pointers, not content — so the agent knows what context exists and can verify it. A document's *content* loads when its `disclosure_pass` is reached **or** the current task intent appears in its `required_for_tasks`. Defaults: `description` and `changelog` at Pass 2; the manifest at Pass 3; operational docs at Pass 2\. Every fetched document is verified against its declared `cid` before use (§4.4); on mismatch, do not use it and flag. <sup id="DMD-032">[DMD-032]</sup>

---

## 4\. Frontmatter schema

### 4.1 Recognized top-level keys

**Core (always valid):** `version`, `kind`, `conformance`, `document_revision`, `name`, `description`, `last_updated`, `maintainers`, `domain`, `source_of_truth`, `documents`, `constitution`, `agent_default_mode`, `controllers`, `services`, `resources`, `rights`, `claims`, `linked_entities`, `accounts`, `pods`, `agents`, `privacy`, `graph_policy`, `validation`, `critical_do_not`.

**Conditional type blocks (valid only when `domain.type` matches, see §7):** `governance`, `protocols`, `asset`, `deed`, `protocol`, `investment`.

**Extensions:** any key prefixed `x-`.

An unknown, unprefixed top-level key produces a **warning**. <sup id="DMD-033">[DMD-033]</sup>

### 4.2 Reference convention

- A **bare id** (e.g. `rubric-service-delivery-v1`) refers to an entry in *this* file (a `resources.entries[].id`, `rights.entries[].id`, etc.) and **MUST** resolve locally — lint-checked. <sup id="DMD-034">[DMD-034]</sup>
- A **URI / CID / DID** or `resource:`\-prefixed string points outside the file and is **not** required to be defined locally.

### 4.3 Structural model

The block below is readable notation, not a substitute for `domain-md.schema.json`. A production validator **MUST** validate against the matching JSON Schema before applying the semantic lint rules in §13. <sup id="DMD-035">[DMD-035]</sup>

<a id="DMD-036"></a><a id="DMD-037"></a><a id="DMD-038"></a><a id="DMD-039"></a><a id="DMD-040"></a><a id="DMD-226"></a><a id="DMD-041"></a><a id="DMD-042"></a><a id="DMD-043"></a><a id="DMD-044"></a><a id="DMD-045"></a><a id="DMD-046"></a><a id="DMD-047"></a><a id="DMD-048"></a><a id="DMD-049"></a><a id="DMD-050"></a><a id="DMD-051"></a><a id="DMD-052"></a><a id="DMD-053"></a><a id="DMD-054"></a><a id="DMD-055"></a><a id="DMD-056"></a><a id="DMD-057"></a><a id="DMD-058"></a>

```
version: "1.0.0-rc.4"
kind: "domain.md"
conformance:
  spec_version: "1.0.0-rc.4"
  schema: "urn:ixo:domain-md:schema:1.0.0-rc.4"
  profile: "authoring_draft|persisted_draft|anchored|runtime"
document_revision: string                 # monotonic domain-controlled revision, e.g. semver or date-build id
name: string
description: string
last_updated: "YYYY-MM-DD"
maintainers:
  - { id: "did:ixo:...", name: string, role: string, contact: string | null }

domain:
  id: "did:ixo:entity:...|urn:uuid:..."  # urn:uuid only for authoring_draft or persisted_draft [DMD-036]
  iid: "did:ixo:entity:..." | null        # required for anchored and runtime [DMD-037]
  type: "dao|organisation|person|project|asset|commodity|financial_instrument|property_right|agreement|deed|work|protocol|investment|oracle|service|claim|credential|evidence|decision|outcome|event|process|relationship|information_object|normative_object|capability|biological_entity|network|dataset|device|place|portfolio|marketplace|pod|claim_collection|custom"
  class: "did:ixo:entity:..." | null
  class_binding:                            # required when class is non-null [DMD-038]
    resource: string                       # immutable protocol class or template-manifest locator
    cid: string
    version: string
    merge_policy: "local_explicit_only"   # no implicit deep merge; omitted local keys do not inherit authority [DMD-039]
  network:
    chain_id: string
    environment: "mainnet|testnet|devnet|local"
    resolver: string
    blocksync_endpoint: string | null
    rpc_endpoint: string | null
  status: "draft|active|paused|deprecated|archived"
  purpose: string
  operating_boundary: string

source_of_truth:
  protocol_state: "ixo-protocol"
  iid_document: "did:ixo:entity:..." | null   # null only before canonical registration
  graph_query_layer: "ixo-blocksync" | null
  private_collaboration: "ixo-matrix" | null
  claims_registry: string | null
  evidence_store: string | null
  code_repository: string | null
  ontology_contexts:
    - { uri: string, purpose: string }
  conflict_resolution_order:                # CANONICAL — see §6. Prose MUST NOT restate a different order. [DMD-040]
    - "protocol_state"
    - "iid_document"
    - "udid"
    - "credential"
    - "claim"
    - "claim_collection_state"
    - "blocksync"                           # read projection; defer to protocol_state on any divergence
    - "matrix_state"
    - "domain_md"
    - "user_prompt"
    - "agent_memory"
  authority_scopes:                         # precedence applies only where a source is competent for the same fact
    - fact: "controller|right|account_balance|claim_status|credential_status|flow_state|domain_intent|custom"
      sources: [ string ]                   # ordered subset of conflict_resolution_order [DMD-226]

documents:
  anchoring:
    method: "none|iid_linked_resource|content_address|resolver"
    reference: string | null                # canonical linked-resource/resolver reference
    cid: string | null                      # exact domain.md CID; null before anchoring
    verified_at: "YYYY-MM-DDTHH:mm:ssZ" | null
  not_applicable: [ "governance|data-policy|agents|operations" ]   # surfaces this domain lacks; suppresses operational-doc warnings [DMD-041]
  entries:
    - id: string                         # unique stable identifier used by constitution.instruments [DMD-042]
      role: "description|changelog|manifest|operations|governance|data-policy|agents|compliance|risk-register|custom"
      category: "universal|manifest|operational|advanced|extension"
      manifest_type: "charter|dossier|prospectus|terms|specification|datasheet|device-profile|custom" | null  # only when category: manifest [DMD-043]
      name: string
      uri: string | null                # null only in authoring_draft [DMD-044]
      cid: string | null                # null only in authoring_draft; REQUIRED from persisted_draft onward [DMD-045]
      media_type: string
      version: string | null
      owner: "did:ixo:..."
      update_authority: [ "did:ixo:..." ]
      authority: "interpretive|defining|advisory"   # defining = manifest; advisory = changelog; else interpretive [DMD-046]
      disclosure_pass: 1 | 2 | 3
      required_for_tasks: [ string ]    # task intents (§3 Pass 2) that pull this document early
      sensitivity: "public|internal|confidential|restricted|regulated"
      access_policy: "public|controller_only|role_based|capability_based|matrix_room|private|custom"
      agent_use: { read: boolean, cite: boolean, summarize: boolean }   # context only — never transform/write
      freshness: { last_verified: "YYYY-MM-DD" | null, max_age: string | null }
      supersedes: string | null         # prior documents.entries[].id, for amendments

constitution:
  status: "not_applicable|draft|adopted|in_force|suspended|superseded"
  reason: string | null                 # required when status is not_applicable [DMD-047]
  subject: "did:ixo:...|urn:uuid:..."   # MUST exactly equal domain.id [DMD-048]
  type: string                          # constitutional type IRI from the IXO constitutional vocabulary
  subject_profile:                      # required for every status, including not_applicable [DMD-049]
    subject_types: [ string ]           # ≥1 class IRI from the legal-form-independent subject taxonomy [DMD-050]
    archetypes: [ string ]              # any of Stewarded, Owned, Managed, Governed, Regulated, Verified, Settled
    identity: [ string ]                # MUST include constitution.subject [DMD-051]
    purposes: [ string ]
    interests: [ string ]
    values: [ string ]
    rights: [ string ]
    obligations: [ string ]
    capabilities: [ string ]
    claims: [ string ]
    wallets: [ string ]
    authorities: [ string ]
    memory: [ string ]
    evidence_policies: [ string ]
    evaluation_policies: [ string ]
    decision_policies: [ string ]
    settlement_policies: [ string ]
    governance: [ string ]
    custodians: [ string ]
    stewards: [ string ]
    owners: [ string ]
    beneficiaries: [ string ]
    oracles: [ string ]
    agentic_twins: [ string ]
  legal_effect:                         # required unless status is not_applicable [DMD-052]
    status: "none|claimed|verified|unknown"
    jurisdiction: string | null
    authority_evidence: [ string ]
  norms: [ string ]                     # resource IDs or immutable external references
  instruments:
    - document_ref: string              # documents.entries[].id [DMD-053]
      type: string                      # constitutional instrument IRI
      functions: [ "constitutive|governing|amending|interpretive|executable" ]
      canonical: boolean
      effective_from: "YYYY-MM-DDTHH:mm:ssZ" | null
      effective_until: "YYYY-MM-DDTHH:mm:ssZ" | null
  governance:
    authority_sources: [ string ]       # document/resource IDs or canonical external references
    decision_procedure: string | null
    amendment_procedure: string | null
    interpretation_procedure: string | null
    dispute_resolution_procedure: string | null
    suspension_procedure: string | null
    dissolution_procedure: string | null
  execution:
    mode: "human_interpreted|machine_assisted|machine_executable|hybrid"
    implementations: [ string ]
    conformance_tests: [ string ]
    enforcement_points: [ string ]
    failure_policy: "deny|pause_and_escalate"
    human_review_required_for: [ string ]
  constitutional_ai:
    mode: "none|context_only|critique_and_revise|policy_evaluate|hybrid"
    applies_to_agents: [ string ]
    principles: [ string ]
    critique_procedure: string | null
    revision_procedure: string | null
    decision_procedure: string | null
    model_profile: string | null
    conflict_policy: "canonical_authority_prevails"
    audit_record: string | null

agent_default_mode:
  mode: "read_only|propose_only|bounded_evaluate|bounded_execute"   # the capability CEILING (§8)
  overrides:                                # MAY only LOWER the ceiling; raising it requires a rights.entries grant [DMD-054]
    move_value: false
    issue_credentials: false
    change_rights: false
    change_rubrics: false
  human_review_required_for:
    - "high_value_action"
    - "irreversible_state_change"
    - "ambiguous_evidence"
    - "disputed_claim"
    - "credential_issuance"
    - "payment_release"
    - "controller_change"
    - "rights_change"
    - "rubric_change"

controllers:
  summary:
    primary_controller: "did:ixo:..."
    governance_model: "single_controller|multisig|dao|group|hybrid|protocol_controlled"
    agent_controllers_allowed: boolean
  entries:
    - id: "did:ixo:..."
      type: "human|organisation|dao|group|multisig|agent|service|module_account|protocol"
      name: string
      role: string
      verification_methods:
        - { id: string, type: string,
            purpose: "authentication|assertionMethod|capabilityInvocation|capabilityDelegation|keyAgreement" }
      addresses:
        - { chain: string, address: string, purpose: string }
      authorities:                          # subset of: update_iid, manage_services, manage_resources,
        - string                            #   grant_rights, revoke_rights, submit_claim, evaluate_claim,
                                            #   verify_claim, issue_credential, manage_accounts,
                                            #   transfer_ownership, governance_vote
      approval_policy:
        { threshold: string | null, quorum: string | null, timelock: string | null, escalation: string | null }
      limitations: [ string ]
      audit_requirements:
        { log_to: "protocol|matrix|claim|udid|external", signature_required: boolean }

services:
  entries:
    - id: "#service-id"
      type: "registry|resolver|blocksync|matrix|qi|oracle|claim_api|evidence_store|credential_issuer|payment|escrow|dashboard|mcp|webhook|external_api|custom"
      name: string
      endpoint: string
      service_did: string | null
      auth:
        method: "none|did_auth|ucan|oauth|api_key|jwt|cosmos_signer|matrix_access_token|custom"
        required_scopes: [ string ]
      allowed_agent_uses: [ "read|query|submit|evaluate|notify|propose_transition" ]
      forbidden_agent_uses: [ string ]
      data_classification: "public|internal|confidential|restricted|regulated"
      canonical: boolean                    # true = source-of-truth service; false = convenience only
      fallback_service: string | null
      rate_limits: string | null
      verification: { expected_hash: string | null, health_check: string | null }

resources:
  entries:
    - id: string
      type: "schema|blueprint|flow|rubric|policy|legal|dataset|evidence|credential_template|model|notebook|dashboard|document|repo|matrix_room|ontology|asset_registry|investment_memo|deed_terms|custom"
      name: string
      uri: string
      cid: string | null
      hash: string | null
      version: string | null
      owner: "did:ixo:..."
      update_authority: [ "did:ixo:..." ]
      access_policy: "public|controller_only|role_based|capability_based|matrix_room|private|custom"
      sensitivity: "public|internal|confidential|restricted|regulated"
      agent_use: { read: boolean, cite: boolean, summarize: boolean, transform: boolean, write: boolean }
      freshness: { last_verified: "YYYY-MM-DD" | null, max_age: string | null }
      canonical_for: [ "claim_schema|evidence_rule|rubric|flow_state|account_policy|legal_terms|governance_policy" ]

rights:
  agent_baseline:
    require_explicit_grant_for:             # actions that ALWAYS need a matching rights.entries grant, regardless of mode [DMD-055]
      - "write"
      - "evaluate"
      - "execute"
      - "pay"
      - "issue"
      - "mint"
      - "transfer"
      - "govern"
      - "delete"
      - "revoke"
  entries:
    - id: string
      type: "ownership|control|read|write|submit_claim|evaluate_claim|verify_claim|issue_credential|mint|burn|transfer|pay|escrow_release|vote|delegate|dispute|manage_agent|manage_account|update_iid|link_entity|custom"
      effect: "allow|deny"                  # deny overrides allow; absence of allow is denial [DMD-056]
      subject: "did:ixo:..."
      object: "did:ixo:...|resource-id|claim-collection-id|account-name|flow-id"
      action: string
      capability:
        format: "ucan|cosmos_authz|did_auth|matrix_power_level|dao_proposal|policy|custom"
        reference: string | null
      conditions:
        flow_state: string | null
        claim_type: string | null
        max_value: { amount: string, denom: string } | null  # amount is an unsigned base-10 integer in base units
        not_before: "YYYY-MM-DDTHH:mm:ssZ" | null
        expiry: "YYYY-MM-DDTHH:mm:ssZ" | null
        role_required: string | null
        credential_required: string | null
        human_review: boolean
      revocation: { method: string, authority: [ "did:ixo:..." ] }
      audit: { record_as: "claim|evaluation_claim|udid|protocol_tx|matrix_event|external_log", signature_required: boolean }

claims:
  collections:
    - id: string
      name: string
      purpose: string
      owner: "did:ixo:..."
      claim_types:
        - id: string
          schema: string                    # bare id (local) or external ref — see §4.2
          schema_version: string
          fact_schema: string
          evidence_requirements:
            - { resource_id: string, required: boolean, max_age: string | null, sensitivity: "public|internal|confidential|restricted|regulated" }
          evaluation_kit: string | null
          rubric:
            resource_id: string
            version: string
            order: [ string ]
            disqualifiers: [ string ]
            reason_codes: [ string ]
          evaluator_right: string
          determiner_right: string
          udid: { required: boolean, schema: string, record_authority: string }
          allowed_outcomes: [ "approved|rejected|manual_review_required|partial_success|disputed" ]
          human_review_policy: { required_for: [ string ], reviewer_right: string, approval_proof: string }
          next_actions:
            - { outcome: string, flow_id: string, transition: string, settlement_policy: string | null }
  linked_claims:
    - id: string
      type: string
      subject: "did:ixo:..."
      issuer: "did:ixo:..."
      status: "submitted|evaluating|approved|rejected|disputed|closed|unknown"
      evidence: [ string ]
      udid: string | null
      agent_visibility: "visible|redacted|private|forbidden"

linked_entities:
  entries:
    - id: "did:ixo:entity:..."
      type: "<same enum as domain.type>"
      relationship: "owns|controls|implements|funds|verifies|issues|uses|contains|offers|requests|invests_in|governs|supplies|depends_on|replaces|derived_from|member_of|custom"
      direction: "outbound|inbound|bidirectional"
      role_in_domain: string
      authority_implication: "none|read_context|requires_right_check|inherits_policy|delegates_authority|custom"
      traversal_policy: { agent_may_resolve: boolean, max_depth: integer, require_privacy_check: boolean }
      canonical_reference: string | null

accounts:
  entries:
    - name: "treasury|operations|payouts|escrow|fees|rewards|investment|reserve|custom"
      address: string
      chain_id: string
      owner: "did:ixo:..."
      purpose: string
      asset_types: [ "IXO|stablecoin|impact_credit|outcome_unit|voucher|custom" ]
      controllers: [ "did:ixo:..." ]
      authz_grants:
        - { grantee: "did:ixo:...", msg_type_url: string, max_amount: { amount: string, denom: string } | null, expiry: "...Z" | null }
      spending_policy:
        max_single_transaction: { amount: string, denom: string } | null
        daily_limit: { amount: string, denom: string } | null
        allowed_recipients: [ string ]
        requires_claim: boolean
        requires_udid: boolean
        requires_human_approval: boolean
      settlement_triggers:
        - { claim_type: string, outcome_required: string, flow_state_required: string,
            action: "hold|release|pay|refund|mint|burn|transfer" }
      audit: { record_as: "protocol_tx|udid|claim|matrix_event|external_ledger" }

pods:
  entries:
    - id: string
      name: string
      purpose: string
      matrix_room: string | null
      members: [ "did:ixo:..." ]
      roles:
        - { id: string, responsibilities: [ string ], rights: [ string ] }   # rights = rights.entries ids
      blueprints: [ { resource_id: string } ]
      flows:
        - id: string
          name: string
          trigger: { type: "manual|claim|protocol_event|schedule|webhook|custom", reference: string | null }
          initial_state: string
          states: [ string ]
          human_review_states: [ string ]
          allowed_agent_actions: [ "read_claim|read_evidence|read_rubric|create_evaluation_claim|propose_transition" ]
          disabled_agent_actions: [ "execute_transition" ]
          transitions:
            - id: string
              from: string
              to: string
              actor_rights: [ string ]
              required_evidence: [ string ]
              checks: [ string ]
              human_review: boolean
              effects: [ "none|message|credential|payment|mint|burn|transfer|custom" ]
      value_mechanisms: [ "payment|reward|fee|credit|escrow|settlement" ]

agents:
  entries:
    - id: "did:ixo:agent-or-oracle"
      name: string
      type: "assistant|agentic_oracle|evaluation_oracle|workflow_bot|state_bot|monitor|custom"
      operator: "did:ixo:..."
      service: "#service-id"
      p_functions: [ "proofing|protocol_adherence|prediction|pattern_recognition|performance_monitoring|analysis|pathfinding|planning|risk_prevention|privacy_protection|governance_support|payment_recommendation|policy_enforcement|reporting" ]
      permitted_context: { domains: [...], claims: [...], resources: [...], rooms: [...] }
      permitted_outputs: [ "summary|risk_flag|evidence_gap|fact_ledger|evaluation_claim|recommendation|proposed_transition|human_review_request" ]
      forbidden_outputs: [ "unreviewed_final_approval|unbounded_payment|silent_rubric_change|private_reasoning_as_state" ]
      logging: { must_cite_evidence: boolean, must_record_authority: boolean, must_emit_trace: boolean, trace_visibility: "public_redacted|private_encrypted|both" }
      escalation: { human_role: string, matrix_room: string | null, timeout: string | null }

privacy:
  default_policy: "public_by_exception|private_by_default|mixed"
  protocol_layer:
    may_publish: [ "DID|controller|service_reference|resource_reference|claim_reference|proof|state_transition" ]
    must_not_publish: [ "private_evidence_payload|secret|personal_data|unredacted_trace" ]
  service_layer:
    encrypted_storage_required_for: [ "private_evidence|room_history|personal_data|commercial_terms|regulated_data" ]
  redaction: { public_trace_policy: string, citation_policy: string }
  unauthorized_read_behavior: "deny|redact|request_capability|escalate"

graph_policy:
  default_traversal: "same_domain_only|linked_entities_depth_1|explicit_allowlist|custom"
  max_depth: integer
  require_rights_check_for: [ "controller|account|private_resource|claim_evidence|investment_terms|beneficiary_data" ]

validation:
  lint_profile: "strict|standard|permissive"
  max_document_bytes: integer               # MUST be <= 1048576 for interoperable domain.md files [DMD-057]
  max_linked_document_bytes: integer        # MUST be <= 2097152 for interoperable text documents [DMD-058]
  required_sections: [ "Overview", "Authority & Control", "Constitutional Governance", "Rights & Capabilities", "Privacy & Source-of-Truth Boundaries", "Do's and Don'ts" ]
  required_frontmatter: [ "version", "kind", "conformance", "document_revision", "domain.id", "source_of_truth", "constitution", "controllers.summary", "rights.agent_baseline", "privacy.default_policy", "agent_default_mode.mode" ]
  stale_after: "P30D"
  review_required_for_changes_to: [ "constitution", "controllers", "rights", "accounts", "privacy", "source_of_truth", "claims.collections.evaluation_kit", "claims.collections.rubric", "agents", "agent_default_mode" ]   # see §14

critical_do_not:
  - "Do not treat chat history, a model response, or private reasoning as canonical domain state."
  - "Do not execute a state change without verified controller authority or an explicit, unexpired delegated right."
  - "Do not approve a high-value claim from an LLM response alone."
  - "Do not move value unless account policy, claim outcome, authority, and human-review requirements are all satisfied."
  - "Do not expose private evidence, personal data, or regulated data in public protocol fields."
```

### 4.3.1 Constitutional model and catalogue

The canonical vocabulary is `https://w3id.org/ixo/vocab/v1/constitution#` (`con:`). It makes five
non-interchangeable commitments:

1. A `con:ConstitutionalSubject` is any thing explicitly modeled as possessing identity and a governing
   normative system. It is orthogonal to legal form and may be an entity, event, process, relationship,
   information object, normative object, or capability.
2. A `con:Constitution` is the authoritative and relatively fundamental normative system that constitutes,
   governs, constrains, and enables that subject.
3. A `con:ConstitutionalInstrument` is a document or artifact that creates, expresses, amends, interprets,
   or evidences part of that constitution.
4. A `con:ConstitutionalMechanism` is a human, institutional, technical, or hybrid procedure that evaluates,
   applies, enforces, records, or escalates constitutional norms.
5. A `con:ConstitutionalSubjectProfile` classifies the subject and references its constitutional facets
   without duplicating or overriding their canonical sources.

`domain.type` is a coarse serialization and manifest-selection category. `constitution.subject_profile`
is the semantic classification layer: `subject_types` contains one or more subject-class IRIs and
`archetypes` contains zero or more reusable governance-pattern IRIs. Multiple subject types are expected.
A forest may be both `con:NaturalAsset` and `con:BiologicalEntity`; a trust deed may be both `con:Deed` and
a constitutional instrument; an oracle may also be a service. Typing something as a subject is an explicit
modeling assertion, not a claim that every real-world instance of the ordinary-language category has a
constitution.

The canonical subject taxonomy spans persons; organisations; physical, digital, financial, natural,
infrastructure, knowledge, and intangible assets; commodities; financial instruments; property rights;
agreements; deeds; projects and work; protocols; services; oracles; claims; credentials; evidence;
decisions; outcomes; places; biological subjects and disease outbreaks; networks; and agentic twins. It
therefore supports subjects such as a GPU, solar farm, forest, gold lot, investment, licence, employment
deed, mission, clinical guideline, scientific hypothesis, authenticated claim, professional credential,
watershed, pathogen outbreak, or supply chain without pretending that they are organisations.

Every subject profile exposes the same reference vocabulary: identity, purposes, interests, values, rights,
obligations, capabilities, claims, wallets, authorities, memory, evidence policies, evaluation policies,
decision policies, settlement policies, governance, custodians, stewards, owners, beneficiaries, oracles,
and agentic twins.
All keys are present for deterministic processing; arrays may be empty when a facet is genuinely absent.
Bare identifiers MUST resolve to the corresponding local documents, resources, rights, services,
controllers, agents, or linked entities. <sup id="DMD-059">[DMD-059]</sup> URI, DID, CID, and compact-IRI references are external and require
runtime resolution when the task depends on them.

Seven non-exclusive archetypes provide reusable governance mixins: `con:Stewarded`, `con:Owned`,
`con:Managed`, `con:Governed`, `con:Regulated`, `con:Verified`, and `con:Settled`. They do not replace the
subject type or constitution type.

Constitutions contain `con:ConstitutiveNorm` rules that establish institutional facts, `con:PrescriptiveNorm`
rules that create permissions, prohibitions, duties, and entitlements, and `con:ProceduralNorm` rules for
valid decisions, amendments, interpretations, disputes, suspensions, and dissolution. These distinctions are
grounded in [FIBO](https://spec.edmcouncil.org/fibo/index.html),
[OASIS LegalRuleML](https://docs.oasis-open.org/legalruleml/legalruleml-core-spec/v1.0/legalruleml-core-spec-v1.0.html),
the [W3C Organization Ontology](https://www.w3.org/TR/2013/CR-vocab-org-20130625/), and
[ODRL](https://www.w3.org/TR/odrl-model/). JSON-LD field semantics follow
[JSON-LD 1.1](https://www.w3.org/TR/json-ld11/). They do not make this specification jurisdiction-specific
legal advice.

**Canonical constitutional catalogue**

| Subject | Constitution type | Common instruments |
| :---- | :---- | :---- |
| person | `con:PersonalConstitution` | `con:OperationalConstitutionDocument` |
| asset / commodity | `con:AssetConstitution` | `con:AssetCharter`, `con:OperationalConstitutionDocument` |
| financial instrument / property right / agreement / deed | `con:FinancialSubjectConstitution` | `con:TermsInstrument`, `con:GovernancePolicy` |
| programme / mission / work | `con:WorkConstitution` | `con:ProjectCharter`, `con:OperationalConstitutionDocument` |
| service | `con:ServiceConstitution` | `con:ServiceCharter`, `con:ServiceAgreementInstrument` |
| oracle | `con:OracleConstitution` | `con:OracleCharter`, `con:EvaluationPolicy` |
| claim / credential / evidence / decision | `con:InformationSubjectConstitution` | `con:EvaluationPolicy`, `con:LifecyclePolicy` |
| place | `con:PlaceConstitution` | `con:StewardshipCharter`, `con:GovernancePolicy` |
| biological entity / disease outbreak | `con:BiologicalSubjectConstitution` | `con:StewardshipCharter`, `con:EvidencePolicy` |
| network | `con:NetworkConstitution` | `con:NetworkCharter`, `con:ProtocolSpecification` |
| state | `con:StateConstitution` | `con:ConstitutionDocument`, `con:BasicLaw` |
| international organisation | `con:InternationalOrganizationConstitution` | `con:ConstituentTreaty`, `con:OrganizationCharter` |
| company | `con:CorporateConstitution` | `con:ArticlesOfAssociation`, `con:CorporateCharter`, `con:Bylaws` |
| trust | `con:TrustConstitution` | `con:TrustDeed`, `con:DeclarationOfTrust`, `con:TestamentaryInstrument` |
| cooperative | `con:CooperativeConstitution` | `con:CooperativeStatutes`, `con:CooperativeArticles`, `con:Bylaws`, jurisdiction-specific `con:DeedOfFormation` |
| partnership | `con:PartnershipConstitution` | `con:PartnershipAgreement`, `con:PartnershipDeed` |
| LLC-like entity | `con:OrganizationalConstitution` | `con:OperatingAgreement` |
| foundation | `con:FoundationConstitution` | `con:FoundationCharter`, `con:FoundationDeed`, `con:FoundationStatutes` |
| public body | `con:PublicBodyConstitution` | `con:EnablingStatute` |
| membership organisation | `con:OrganizationalConstitution` | `con:OrganizationConstitutionDocument`, `con:Bylaws` |
| project / POD / marketplace | `con:ProjectConstitution` | `con:ProjectCharter`, `con:CollectiveCharter`, `con:MarketplaceCharter` |
| protocol | `con:ProtocolConstitution` | `con:ProtocolSpecification`, `con:GovernancePolicy` |
| DAO | `con:DAOConstitution` | `con:DAOCharter`, `con:GovernancePolicy`, `con:ExecutableGovernancePolicy` |
| agentic twin | `con:AgenticConstitution` | `con:AgenticConstitutionDocument` |
| regulated fund or scheme | `con:SchemeConstitution` | `con:SchemeRules` |

This catalogue is a jurisdiction-neutral normalization. A trust deed is one possible trust instrument; it is
not the trust or a universal prerequisite. A cooperative deed of formation is jurisdiction-specific. An
instrument's title, CID, executable form, or model use never proves adoption, legal effect, current validity,
or authority. <sup id="DMD-060">[DMD-060]</sup> Representative legal anchors include the
[UK Companies Act 2006 section 17](https://www.legislation.gov.uk/ukpga/2006/46/section/17),
[HCCH Trusts Convention](https://www.hcch.net/en/instruments/conventions/full-text/?cid=59),
[European Cooperative Society Regulation](https://eur-lex.europa.eu/legal-content/EN/AUTO/?uri=CELEX:02003R1435-20030821),
and [UN Charter](https://www.un.org/en/about-us/un-charter). `commonInstrument` and subject-class mappings
are annotation metadata for authoring and discovery, not inference-producing instance relationships.

**Recursive twins and the constitutional agency cycle.** A constitutional subject may have no agentic twin,
one twin, or multiple scoped twins. Each `con:AgenticTwin` is itself a constitutional subject with its own
identity, constitution, claims, wallet, memory, world model, decision engine, capability tokens, and
constitutional governor. The parent subject and its twin remain distinct. A twin's internal constitutional
evaluation does not grant the live capability to act for the parent. <sup id="DMD-061">[DMD-061]</sup> A declared claim does not establish
truth, and a wallet reference does not prove control or authorize an action.

The IXO cycle is:

`Identity → Constitution → Claims → Evidence → Evaluation → Decision → Capability → Action → Settlement → Memory`.

This sequence is a reasoning and authoring aid. Each transition still resolves the applicable canonical
state and authority; no stage self-authorizes the next.

**Tiered requirement.** Every document declares constitutional status and a complete `subject_profile`,
including passive `not_applicable` domains. <sup id="DMD-062">[DMD-062]</sup> `dao`, `organisation`, `project`,
`protocol`, `marketplace`, and `pod` domains, domains with declared agents, domains permitting agent
controllers, and domains using `bounded_evaluate` or `bounded_execute` MUST provide the complete package. <sup id="DMD-063">[DMD-063]</sup>
Only a passive domain with no agent/controller agency or executable governance and a `read_only` or
`propose_only` ceiling may use `not_applicable`, and it MUST explain why. <sup id="DMD-064">[DMD-064]</sup> `domain.type: deed` identifies a
deed subject; it is not automatically a constitution.

**Legal effect.** A de-novo constitution defaults to operational effect. `legal_effect.status: verified`
requires a jurisdiction plus externally resolvable authority evidence. <sup id="DMD-065">[DMD-065]</sup> Static validation verifies only
structure and local references; runtime must verify adoption, competence, currency, amendment, and
jurisdiction against canonical sources. <sup id="DMD-066">[DMD-066]</sup>

**Executable governance and constitutional AI.** `machine_executable` and `hybrid` execution MUST identify
immutable implementations, conformance tests, enforcement points, a fail-closed policy, and human-review
gates. <sup id="DMD-067">[DMD-067]</sup> Constitutional AI MAY supply principles as model context, critique and revise proposals, or evaluate a
policy, following the critique-and-revision mechanism described in
[Constitutional AI](https://arxiv.org/abs/2212.08073). <sup id="DMD-068">[DMD-068]</sup> It MUST NOT grant identity, rights, capabilities,
approvals, or execution authority. <sup id="DMD-069">[DMD-069]</sup> On conflict,
canonical authority prevails. <sup id="DMD-070">[DMD-070]</sup> Audit records contain principle IDs, reason codes, outcomes, evidence
references, and execution receipts; they MUST NOT require or expose private chain-of-thought. <sup id="DMD-071">[DMD-071]</sup>
Every declared agent controller MUST be included in `constitutional_ai.applies_to_agents`, so its proposals
are evaluated against the same identified principles and procedures before live authorization is resolved. <sup id="DMD-072">[DMD-072]</sup>

### 4.4 Linked documents

`documents` carries operating **context** — interpretive, human-first files that describe and govern the domain. It is deliberately **not** `linkedResource`/`resources`: those are machine-consumed canonical artifacts (schemas, rubrics, evidence) registered on the IID, whereas `documents` are operating-layer files an agent reads to understand and run the domain. Three boundaries hold:

- `documents` ≠ `resources` — interpretive context vs. canonical machine artifacts.
- `changelog` ≠ the Blocksync transaction log — semantic significance pointing *up* to proofs, never an enumeration of chain events (Blocksync already holds the auditable transaction history).
- a manifest's defining facts ≠ live state — intent / terms / facts-of-record vs. current ownership, balance, controller, or claim status, which always resolve from canonical sources.

**Roles**

| Role | Category | Default pass | Expected when |
| :---- | :---- | :---: | :---- |
| `description` | universal | 2 | always — **error** if absent <sup id="DMD-073">[DMD-073]</sup> |
| `changelog` | universal | 2 | always — **error** if absent <sup id="DMD-074">[DMD-074]</sup> |
| manifest (typed below) | manifest | 3 | the domain type defines one — **warn** if absent <sup id="DMD-075">[DMD-075]</sup> |
| `operations` | operational | 2 | the domain has live flows <sup id="DMD-076">[DMD-076]</sup> |
| `governance` | operational | 2 | control is collective (dao/org/project/pod) <sup id="DMD-077">[DMD-077]</sup> |
| `data-policy` | operational | 2 | PII, regulated, or private evidence flows <sup id="DMD-078">[DMD-078]</sup> |
| `agents` | operational | 2 | ≥1 agent operates <sup id="DMD-079">[DMD-079]</sup> |
| `compliance` / `risk-register` | advanced | 3 | opt-in <sup id="DMD-080">[DMD-080]</sup> |
| `x-*` | extension | declared | opt-in <sup id="DMD-081">[DMD-081]</sup> |

Operational docs are **default** for any domain that has the corresponding surface; an absent operational doc warns unless the domain lists that surface in `documents.not_applicable`. <sup id="DMD-082">[DMD-082]</sup>

**Manifest — the polymorphic defining document.** Exactly one manifest per domain that has a defining form; its `manifest_type` follows `domain.type`: <sup id="DMD-083">[DMD-083]</sup>

| `domain.type` | `manifest_type` | Character |
| :---- | :---- | :---- |
| dao / organisation / project / pod | `charter` | normative — mandate, principles, non-negotiable commitments <sup id="DMD-084">[DMD-084]</sup> |
| asset | `dossier` | factual — specification, provenance, custody, condition-of-record <sup id="DMD-085">[DMD-085]</sup> |
| investment / portfolio | `prospectus` | offering — thesis, instruments, terms, risk disclosures <sup id="DMD-086">[DMD-086]</sup> |
| deed | `terms` | contractual — request/offer/agreement terms, acceptance criteria <sup id="DMD-087">[DMD-087]</sup> |
| protocol | `specification` | definitional — the protocol's defining narrative <sup id="DMD-088">[DMD-088]</sup> |
| dataset | `datasheet` | provenance — collection method, license, limitations <sup id="DMD-089">[DMD-089]</sup> |
| device | `device-profile` | technical — make/model, capabilities, calibration <sup id="DMD-090">[DMD-090]</sup> |

The manifest is the *full authoritative defining document* (Pass 3 — pulled for diligence, disputes, onboarding); `description` is the *short operating summary* (Pass 2 — read-me-first). Manifest amendments (a charter amendment, a prospectus supplement, an asset re-spec) are exactly what `changelog` records, linked via `supersedes`.

**Integrity — profile-aware anchored index and verified references.** `documents` files are not required to be individually registered on the IID. Instead an `anchored` or `runtime` `domain.md` identifies the canonical anchoring method, reference, exact CID, and verification time in `documents.anchoring`; the canonical IID state **MUST** resolve to the same CID. <sup id="DMD-091">[DMD-091]</sup> Every linked document carries the CID of its exact UTF-8 bytes and an explicit media type. <sup id="DMD-092">[DMD-092]</sup> Agents **MUST** fetch by an allowlisted scheme, enforce size and redirect limits, verify the returned bytes against the declared CID, and only then parse or disclose content. <sup id="DMD-093">[DMD-093]</sup> A mismatch, unsupported multicodec/hash, ambiguous gateway transform, or mutable response without immutable verification makes the document untrusted. <sup id="DMD-094">[DMD-094]</sup>

`domain.md` does not place its own CID in the bytes that are hashed. The `documents.anchoring.cid` field is therefore populated only in a canonical anchoring record or an out-of-band envelope, not by rewriting the already-hashed file. When the serialized `domain.md` carries the `documents.anchoring` object, its `cid` **MUST** remain `null`; the resolved IID linked-resource record supplies the exact CID and the runtime validator compares that record to the fetched bytes. <sup id="DMD-095">[DMD-095]</sup> Implementations that use a detached signed envelope MAY materialize the CID in the envelope's copy. <sup id="DMD-096">[DMD-096]</sup> This distinction removes the self-hash ambiguity.

In `authoring_draft`, linked-document `uri` and `cid` MAY be `null`. <sup id="DMD-097">[DMD-097]</sup> From `persisted_draft` onward, both are required and verified. <sup id="DMD-098">[DMD-098]</sup> Changing a document changes its CID and the containing `domain.md` bytes, so a new index CID and, for anchored profiles, a new canonical anchor are always required. <sup id="DMD-099">[DMD-099]</sup> Review scope may remain targeted according to §14, but integrity re-anchoring is never optional. Staleness is tracked per document via `freshness.max_age`; an old document does not by itself make the index bytes invalid, but it prevents `runtime` conformance when the current task requires that document. <sup id="DMD-100">[DMD-100]</sup>

**Authority.** All `documents` resolve at the `domain_md` precedence tier (§6); none may authorize a stateful or value-bearing action. <sup id="DMD-101">[DMD-101]</sup> Two role-specific rules:

- A **manifest** (`authority: defining`) is authoritative only for intent, terms, principles, and facts-of-record at issuance. For any fact also represented in canonical state — controller, ownership, balance, claim status — canonical state governs; a stale manifest never overrides it (lint: `manifest-overrides-canonical`). <sup id="DMD-102">[DMD-102]</sup>
- A **changelog** (`authority: advisory`) is semantic history: an agent uses it to understand change and flag staleness ("did the rubric or account policy change since this claim was submitted?"), never to authorize. On conflict with canonical state, treat the entry as premature or erroneous and flag. <sup id="DMD-103">[DMD-103]</sup>

All other roles are `interpretive` context only.

**Significance — what the changelog records.** An entry is **required** for every §14 security-sensitive change (controllers, rights, accounts, privacy, source\_of\_truth, rubric/evaluation\_kit, agents, manifest), **recommended** for operational changes, and optional for informational ones. <sup id="DMD-104">[DMD-104]</sup> Each entry points to the canonical proof (UDID, governance proposal, or rubric CID) and supplies the semantic "what changed and why" that the raw transaction does not.

---

## 5\. IID-property mappings

Each IID property **MUST** carry operating context beyond raw identifiers: <sup id="DMD-105">[DMD-105]</sup>

| IID property | Block | Required operating context |
| :---- | :---- | :---- |
| `controllers` | `controllers` | type, role, verification methods, signer addresses, approval threshold/quorum/timelock, limitations, escalation, audit target, agent-controller allowed? <sup id="DMD-106">[DMD-106]</sup> |
| `services` | `services` | type, auth method \+ scopes, allowed/forbidden agent uses, data classification, rate limits, fallback, health check, `canonical` vs convenience <sup id="DMD-107">[DMD-107]</sup> |
| `resources` / `linkedResource` | `resources` | type, URI/CID/hash, version, owner, update authority, access policy, sensitivity, freshness, `canonical_for`, agent read/cite/transform/write <sup id="DMD-108">[DMD-108]</sup> |
| `rights` / `accordedRight` | `rights` | capability format \+ reference, subject/object/action, conditions (flow\_state, claim\_type, max\_value, expiry, role, credential), human-review gate, revocation, audit <sup id="DMD-109">[DMD-109]</sup> |
| `claims` / `linkedClaim` | `claims` | collection, claim type \+ schema, evidence requirements, rubric, evaluation kit, allowed outcomes, status, UDID link, visibility, settlement policy <sup id="DMD-110">[DMD-110]</sup> |
| `linkedEntity` | `linked_entities` | relationship, direction, role, authority implication, traversal policy, canonical reference <sup id="DMD-111">[DMD-111]</sup> |
| `accounts` | `accounts` | address/chain, owner, controllers, authz grants, spending policy, settlement triggers, audit <sup id="DMD-112">[DMD-112]</sup> |

---

## 6\. Source-of-truth & conflict resolution

When two sources that are both competent for the same fact disagree, the default order is `source_of_truth.conflict_resolution_order`:

```
protocol_state ▸ iid_document ▸ udid ▸ credential ▸ claim ▸ claim_collection_state ▸ blocksync ▸ matrix_state ▸ domain_md ▸ user_prompt ▸ agent_memory
```

<sup id="DMD-113">[DMD-113]</sup>

Rules:

- **Authority is scoped by fact.** `source_of_truth.authority_scopes` identifies which source types are competent for controllers, rights, balances, claim status, credential status, Flow state, domain intent, and any custom fact. A source absent from the matching scope is context, not a contender. If no scope covers the disputed fact, stop with `unscoped-authority-conflict`; do not apply the global list mechanically. <sup id="DMD-114">[DMD-114]</sup>
- **Blocksync is never independently authoritative.** It is a read projection; on any divergence from `protocol_state`, protocol state governs and the projection is treated as stale. <sup id="DMD-115">[DMD-115]</sup>
- **A model response, transcript, scratchpad, or dashboard is never sufficient authority** for settlement, credential issuance, controller change, or high-value state update. <sup id="DMD-116">[DMD-116]</sup>
- Prose **MUST NOT** restate a different order. <sup id="DMD-117">[DMD-117]</sup> If `domain.md` conflicts with resolved protocol/IID state, the file is wrong (lint: `canonical-conflict`). <sup id="DMD-118">[DMD-118]</sup>
- **Constitutions and linked documents resolve at this `domain_md` tier** — they constrain and explain intended governance but do not self-authorize. A manifest is additionally authoritative for intent, terms, and facts-of-record at issuance, but defers to canonical state for any on-chain fact. Current adoption, controller, right, capability, revocation, approval, and execution authority must resolve from the competent canonical source. <sup id="DMD-119">[DMD-119]</sup>

---

## 7\. Domain-type profiles

A `domain.md` declares exactly one primary `domain.type` and **MAY** add secondary roles. <sup id="DMD-120">[DMD-120]</sup> Each type unlocks one conditional top-level block (§4.1). <sup id="DMD-121">[DMD-121]</sup>

`domain.class` records lineage; it does not implicitly import authority. <sup id="DMD-122">[DMD-122]</sup> When non-null, `domain.class_binding` **MUST** pin an immutable class resource, CID, version, and `local_explicit_only` merge policy. <sup id="DMD-123">[DMD-123]</sup> A runtime resolves the class only to validate constraints and defaults explicitly named by that class contract. Controllers, rights, accounts, privacy, agent authority, and value policies **MUST NOT** be inherited by omission. <sup id="DMD-124">[DMD-124]</sup> A missing local security-sensitive field is denial or a validation error, never permission inherited through a generic deep merge. <sup id="DMD-125">[DMD-125]</sup>

| Type | Required block | Agent-critical additions |
| :---- | :---- | :---- |
| **dao / organisation** | `governance: { proposal_service, voting_policy, quorum_policy, execution_policy, emergency_policy }` | who may draft/submit/vote/execute/veto; member & delegation rules; conflict-of-interest policy; treasury policy; private governance-room boundary <sup id="DMD-126">[DMD-126]</sup> |
| **project** | `protocols: [...]` \+ `pods` \+ `claims.collections` \+ `accounts` | lifecycle stage; protocol constraints; field/operator/verifier roles; claim & evidence flows; oracle services; payout/escrow/dispute paths <sup id="DMD-127">[DMD-127]</sup> |
| **asset** | `asset: { class, owner, custody_model, transfer_policy, valuation_policy }` | custody & ownership boundary; permitted transfers; provenance/linked claims; valuation evidence; issue/sell/retire/tokenize rights; compliance constraints <sup id="DMD-128">[DMD-128]</sup> |
| **deed** | `deed: { mode: request|offer|agreement|fulfillment, requester, provider, terms_resource, claim_collection, fulfillment_flow }` | what is requested/offered; acceptance criteria; instantiated claim collection; fulfillment evidence; settlement conditions; correction path <sup id="DMD-129">[DMD-129]</sup> |
| **protocol** | `protocol: { version, schemas, rubrics, compatible_domain_types, governance: { change_policy, deprecation_policy } }` | schema versioning; thresholds/disqualifiers; allowed outcomes; test fixtures; inheritance & migration rules <sup id="DMD-130">[DMD-130]</sup> |
| **investment / portfolio** | `investment: { thesis, instruments, investees, risk_policy, reporting_policy, disbursement_policy }` | allowed instruments; diligence resources; MNPI boundary; decision authority; milestone/disbursement claims; portfolio signals; reporting format <sup id="DMD-131">[DMD-131]</sup> |

Types without a profile row (`oracle`, `service`, `dataset`, `device`, `place`, `marketplace`, `pod`, `claim_collection`, `custom`) use only core blocks plus any documented `x-*` extension until a versioned profile is added. They **MUST NOT** borrow the required block or authority semantics of a superficially similar type. <sup id="DMD-132">[DMD-132]</sup> `dataset` and `device` retain the manifest mappings in §4.4 but have no extra authority-bearing top-level block in this version.

Each type also defines a **manifest** document (§4.4): `charter` for dao/organisation/project/pod, `dossier` for asset, `prospectus` for investment/portfolio, `terms` for deed, `specification` for protocol.

---

## 8\. Agent operating modes

`agent_default_mode.mode` sets a capability **ceiling**:

| Capability | `read_only` | `propose_only` | `bounded_evaluate` | `bounded_execute` |
| :---- | :---: | :---: | :---: | :---: |
| read / summarize | ✓ | ✓ | ✓ | ✓ <sup id="DMD-133">[DMD-133]</sup> |
| propose (draft, recommend, flag gaps, propose transition) | — | ✓ | ✓ | ✓ <sup id="DMD-134">[DMD-134]</sup> |
| evaluate (create Evaluation Claim) | — | — | ✓¹ | ✓¹ <sup id="DMD-135">[DMD-135]</sup> |
| execute transition | — | — | — | ✓² <sup id="DMD-136">[DMD-136]</sup> |
| move value / issue / mint / change rights / change rubrics | — | — | — | ✗³ <sup id="DMD-137">[DMD-137]</sup> |

¹ permitted claim types only • ² delegated, scoped, with capability ref \+ expiry \+ audit \+ revocation • ³ **never implied by mode** — always requires a specific `rights.entries` grant. <sup id="DMD-138">[DMD-138]</sup>

**Authorization resolution** (run per action):

```
allow(action) =
     canonical_action(action) is recognized
 AND mode_ceiling_allows(action)
 AND NOT overrides_disable(action)
 AND no matching, currently-valid deny grant exists
 AND (action ∉ rights.agent_baseline.require_explicit_grant_for
      OR a matching allow grant exists
         AND its capability proof and delegation chain verify
         AND it is not revoked
         AND not_before <= trusted_time < expiry
         AND subject, object, action, value denomination, Flow state, claim type,
             role, credential, and all custom conditions are satisfied)
 AND human review has a verifiable approval proof when required
```

<sup id="DMD-139">[DMD-139]</sup>

Authorization is default-deny. <sup id="DMD-140">[DMD-140]</sup> Deny grants override allow grants at equal or broader scope. <sup id="DMD-141">[DMD-141]</sup> Subjects and objects compare by canonical DID/URI/resource identifiers, not display strings. <sup id="DMD-142">[DMD-142]</sup> Value limits compare unsigned base-unit integers only when denominations match exactly; conversion and price-oracle logic require a separate governed policy. <sup id="DMD-143">[DMD-143]</sup> Time checks use a declared trusted clock and fail closed when clock confidence is insufficient. <sup id="DMD-144">[DMD-144]</sup> `overrides` MAY only lower the ceiling. <sup id="DMD-145">[DMD-145]</sup> Raising it is invalid (lint: `open-ended-agent-authority`). <sup id="DMD-146">[DMD-146]</sup>

**Agentic Oracles** are identity-bound, authority-scoped, evidence-grounded, protocol-governed, and audit-producing. They MAY normalize facts, apply rubrics, recommend, produce determinations, trigger *delegated* actions, and route ambiguity. <sup id="DMD-147">[DMD-147]</sup> They MUST NOT silently change rubrics, exceed delegated authority, treat private reasoning as canonical state, or be the sole final authority for material settlement, credentialing, or governance. <sup id="DMD-148">[DMD-148]</sup>

---

## 9\. Claims, evidence, rubrics, UDIDs

For every evaluable claim type, `domain.md` MUST specify: schema and version; admissible evidence types with freshness and sensitivity; fact-ledger schema; a pinned rubric resource and version with ordered rules, disqualifiers, and reason codes; allowed outcomes; rights for evaluation and determination; the required UDID schema and record authority; a structured human-review policy; and outcome-specific next transitions or settlement-policy references. <sup id="DMD-149">[DMD-149]</sup> Free-form policy prose is explanatory only and cannot authorize an action. <sup id="DMD-150">[DMD-150]</sup>

**Evaluate facts, not files.** Evidence is turned into typed facts, then those facts are scored against a governed rubric — an evaluator MUST NOT decide directly over raw files or free-form model text. <sup id="DMD-151">[DMD-151]</sup> When a flow reaches a determination point, a **UDID** binds decision, evidence, authority, rubric, and proof trail together; settlement references the UDID, not a chat outcome. <sup id="DMD-152">[DMD-152]</sup>

```
claim_types:
  - id: "service_delivery"
    schema: "service-delivery-claim-schema-v1"
    schema_version: "1.0.0"
    fact_schema: "service-delivery-fact-schema-v1"
    evidence_requirements:
      - { resource_id: "field-photo-schema-v1", required: true, max_age: "P30D", sensitivity: "restricted" }
      - { resource_id: "gps-attestation-schema-v1", required: true, max_age: "P30D", sensitivity: "restricted" }
    evaluation_kit: "evaluation-kit-service-delivery-v1"
    rubric:
      resource_id: "rubric-service-delivery-v1"
      version: "1.0.0"
      order: [ "identity", "location", "completion", "quality" ]
      disqualifiers: [ "identity_mismatch", "tampered_evidence" ]
      reason_codes: [ "complete", "insufficient_evidence", "manual_review" ]
    evaluator_right: "right:evidence-oracle:evaluate-service-claim"
    determiner_right: "right:verifier:determine-service-claim"
    udid: { required: true, schema: "resource:service-delivery-udid-v1", record_authority: "right:verifier:determine-service-claim" }
    allowed_outcomes: [ "approved", "rejected", "manual_review_required", "disputed" ]
    human_review_policy:
      required_for: [ "rejected", "disputed", "manual_review_required", "payment" ]
      reviewer_right: "right:verifier:determine-service-claim"
      approval_proof: "udid"
    next_actions:
      - { outcome: "approved", flow_id: "flow:service-delivery", transition: "determined_to_actioned", settlement_policy: "resource:field-service-settlement-v1" }
      - { outcome: "rejected", flow_id: "flow:service-delivery", transition: "determined_to_closed", settlement_policy: null }
```

---

## 10\. PODs, Flows, Matrix

A POD is a secure operating domain where people, agents, services, claims, evidence, credentials, workflows, and value cooperate around a shared purpose — distinguished from a chat/DB/DAO by combining shared state \+ human roles \+ scoped agent authority \+ flows \+ verifiable outcomes.

Each **Flow** MUST define a typed trigger, one initial state, a finite set of unique state identifiers, and explicit transitions. <sup id="DMD-153">[DMD-153]</sup> Every transition names its source and target states, required actor rights, evidence, checks, human-review gate, and bounded effects. <sup id="DMD-154">[DMD-154]</sup> Transition identifiers, state identifiers, POD identifiers, and right references MUST resolve uniquely. <sup id="DMD-155">[DMD-155]</sup> Effects never authorize themselves: payment, credential, mint, burn, or transfer effects still require the matching right, account policy, claim/UDID condition, and human approval. <sup id="DMD-156">[DMD-156]</sup> Agents propose transitions; `execute_transition` stays in `disabled_agent_actions` unless explicitly delegated. <sup id="DMD-157">[DMD-157]</sup>

**Matrix** is the encrypted communication and shared-state layer (rooms, verifiable history, access controls, SDK surfaces). Reference it for human/agent collaboration and evidence exchange; never publish room history or private payloads to protocol fields. <sup id="DMD-158">[DMD-158]</sup>

---

## 11\. Privacy & boundaries

Separate **public protocol metadata** from **private service-layer data**:

- **Protocol layer** MAY publish DIDs, controllers, service/resource/claim references, proofs, and state transitions. <sup id="DMD-159">[DMD-159]</sup> It MUST NOT publish evidence payloads, secrets, personal data, or unredacted traces. <sup id="DMD-160">[DMD-160]</sup>
- **Service layer** MUST encrypt private evidence, room history, personal data, commercial terms, and regulated data; only references, proofs, or hashes are eligible for public fields. <sup id="DMD-161">[DMD-161]</sup>
- Define who may retrieve private payloads, what redaction precedes any citation or summary, and how an unauthorized read fails (`unauthorized_read_behavior`).
- The index itself **MUST NOT** contain credentials, bearer tokens, private keys, seed phrases, raw evidence, personal data, private room history, or sensitive query parameters. <sup id="DMD-162">[DMD-162]</sup> Private locators SHOULD be opaque identifiers resolved only after authorization; public URIs MUST NOT reveal confidential path names or identifiers. <sup id="DMD-163">[DMD-163]</sup>

---

## 12\. Agent runtime contract

The hot path an agent runs for every task:

1. **Load** — parse safely; validate the declared conformance profile against the matching schema; verify `kind: domain.md`; verify `domain.id` and, for anchored/runtime profiles, `source_of_truth.iid_document`. <sup id="DMD-164">[DMD-164]</sup> Treat missing authority as denial. <sup id="DMD-165">[DMD-165]</sup>
2. **Resolve constitution** — require the tier-appropriate constitutional declaration; resolve the legal-form-independent subject types, archetypes, referenced subject facets, exact instrument bytes, effective/superseded status, norms, procedures, execution artifacts, and constitutional-AI profile. <sup id="DMD-166">[DMD-166]</sup> A missing or conflicting constitutional dependency fails closed. <sup id="DMD-167">[DMD-167]</sup>
3. **Resolve live authority** — resolve the current IID/DID and protocol state before stateful work; verify adoption, controllers, rights, capabilities, revocation, approvals, and enforcement-point authority. <sup id="DMD-168">[DMD-168]</sup> Use Blocksync only as a consistent read projection and Matrix only for permitted context. <sup id="DMD-169">[DMD-169]</sup>
4. **Constitutional evaluate** — evaluate the proposed action against applicable constitutive, prescriptive, and procedural norms. <sup id="DMD-170">[DMD-170]</sup> Bind every declared agentic twin and agent controller to the identified principles and procedures. <sup id="DMD-171">[DMD-171]</sup> Constitutional AI may supply context, critique/revision, or policy evaluation but may not authorize the action. <sup id="DMD-172">[DMD-172]</sup>
5. **Authorize** — run §8 authorization resolution and check Flow state before any claim, evaluation, payment, credential, or transition. <sup id="DMD-173">[DMD-173]</sup> Both constitutional conformance and live authorization must pass. <sup id="DMD-174">[DMD-174]</sup>
6. **Act** — cite evidence for every evidence-based output; emit Evaluation Claims where configured; refuse anything exceeding delegated authority. <sup id="DMD-175">[DMD-175]</sup>
7. **Record** — write determinations as UDIDs at determination points; log authority, principle IDs, inputs, evidence references, tool results, policy/rubric versions, reason codes, outcomes, and receipts. <sup id="DMD-176">[DMD-176]</sup> Never require, store, or expose private chain-of-thought; an audit trace contains decision-relevant facts and reproducible rationale only. <sup id="DMD-177">[DMD-177]</sup>
8. **Escalate or amend** — route to human/governance review whenever the action is gated, ambiguous, disputed, or high-value. <sup id="DMD-178">[DMD-178]</sup> Constitutional change follows the declared amendment procedure and produces a new instrument, document CID, index revision, and canonical approval evidence. <sup id="DMD-179">[DMD-179]</sup>

**Stop and escalate (never auto-proceed) when:** evidence is ambiguous; a claim is disputed; the action is high-value or irreversible; a credential, controller, rights, or rubric change is implied; value moves; or `domain.md` conflicts with resolved protocol/IID state. <sup id="DMD-180">[DMD-180]</sup>

**Unknown content:** `x-`\-prefixed keys are allowed; unknown sections are preserved; unknown unprefixed top-level keys warn; duplicate canonical sections error. <sup id="DMD-181">[DMD-181]</sup>

---

## 13\. Lint rules

The table below is generated from the rule registry (`spec/rules.ts`), the only source of lint rules. Every rule cites the statements it enforces, so a finding traces to the statements it reports against. A validator that reports a registry rule **MUST** use that rule's code, and **MUST NOT** use a registry code or legacy alias for a different condition. <sup id="DMD-222">[DMD-222]</sup>

Status `implemented` marks a rule that the bundled static validator emits. Status `runtime` marks a rule that only a runtime validator can decide, because it needs canonical resolution, capability or revocation state, trusted time, or fetched bytes. Status `planned` marks a static rule that no validator emits yet. A legacy alias is a `1.0.0-rc.3` code whose condition the listed rule now reports; a validator **SHOULD NOT** emit a legacy alias as a finding code. <sup id="DMD-223">[DMD-223]</sup>

For an `anchored` or `runtime` document, a static validator **MUST** list the runtime-layer statements that it leaves unverified; the bundled validator carries them on `runtime-external-checks-required`. <sup id="DMD-224">[DMD-224]</sup>

| Rule | Severity | Layer | Status | Check | Statements | Legacy aliases |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| `file-too-large` | error | static | implemented | Reject domain input that exceeds the configured byte limit before model construction. | [DMD-019](#DMD-019) [DMD-020](#DMD-020) [DMD-190](#DMD-190) | — |
| `encoding` | error | static | implemented | Require strict UTF-8 without a byte-order mark. | [DMD-002](#DMD-002) | — |
| `missing-frontmatter` | error | static | implemented | Require YAML frontmatter at the beginning of every domain.md. | [DMD-225](#DMD-225) | — |
| `frontmatter-fence` | error | static | implemented | Require exactly one valid frontmatter fence at the beginning of the document. | [DMD-225](#DMD-225) | — |
| `frontmatter-shape` | error | static | implemented | Require frontmatter to decode to a mapping. | — | — |
| `unsafe-yaml` | error | static | implemented | Reject duplicate keys, aliases, anchors, custom tags, merge keys, and unsafe YAML limits. | [DMD-002](#DMD-002) [DMD-019](#DMD-019) [DMD-020](#DMD-020) [DMD-191](#DMD-191) | — |
| `schema` | error | static | implemented | Require frontmatter to satisfy the matching domain.md JSON Schema. | [DMD-001](#DMD-001) [DMD-007](#DMD-007) [DMD-008](#DMD-008) [DMD-010](#DMD-010) [DMD-011](#DMD-011) [DMD-035](#DMD-035) [DMD-036](#DMD-036) [DMD-037](#DMD-037) [DMD-038](#DMD-038) [DMD-039](#DMD-039) [DMD-044](#DMD-044) [DMD-045](#DMD-045) [DMD-047](#DMD-047) [DMD-049](#DMD-049) [DMD-057](#DMD-057) [DMD-058](#DMD-058) [DMD-073](#DMD-073) [DMD-074](#DMD-074) [DMD-083](#DMD-083) [DMD-092](#DMD-092) [DMD-098](#DMD-098) [DMD-105](#DMD-105) [DMD-106](#DMD-106) [DMD-107](#DMD-107) [DMD-108](#DMD-108) [DMD-109](#DMD-109) [DMD-110](#DMD-110) [DMD-112](#DMD-112) [DMD-120](#DMD-120) [DMD-121](#DMD-121) [DMD-123](#DMD-123) [DMD-125](#DMD-125) [DMD-126](#DMD-126) [DMD-127](#DMD-127) [DMD-128](#DMD-128) [DMD-129](#DMD-129) [DMD-130](#DMD-130) [DMD-131](#DMD-131) [DMD-149](#DMD-149) [DMD-153](#DMD-153) [DMD-154](#DMD-154) [DMD-155](#DMD-155) [DMD-164](#DMD-164) [DMD-193](#DMD-193) | `account-without-policy`, `claim-without-schema`, `document-without-cid`, `invalid-class-binding`, `invalid-conformance-profile`, `invalid-kind`, `missing-domain-id`, `missing-rights-baseline`, `missing-source-of-truth`, `resource-without-sensitivity`, `service-without-auth-boundary` |
| `profile-mismatch` | error | static | implemented | Require an asserted profile to match the document profile. | [DMD-008](#DMD-008) | — |
| `template-placeholder` | error | static | implemented | Reject unresolved authoring or publication placeholders in conforming output. | [DMD-013](#DMD-013) | — |
| `secret-in-index` | error | static | implemented | Reject secret-bearing fields and private key material. | [DMD-162](#DMD-162) | — |
| `privacy-public-sensitive` | error | static | implemented | Reject public access for sensitive documents, resources, and services. | — | — |
| `duplicate-entry-id` | error | static | implemented | Require controller, right, resource, flow, and transition identifiers to be unique. | [DMD-042](#DMD-042) [DMD-155](#DMD-155) [DMD-194](#DMD-194) | — |
| `duplicate-section` | error | static | implemented | Reject duplicate canonical Markdown sections. | [DMD-018](#DMD-018) [DMD-181](#DMD-181) | — |
| `missing-required-section` | error | static | implemented | Require every section declared by validation.required_sections. | — | — |
| `section-order` | warning | static | implemented | Report canonical sections that appear out of order. | [DMD-017](#DMD-017) | — |
| `unknown-section` | info | static | implemented | Preserve and report unknown Markdown sections. | [DMD-018](#DMD-018) [DMD-181](#DMD-181) | — |
| `unknown-top-level-key` | warning | static | implemented | Report unknown non-extension frontmatter fields. | [DMD-033](#DMD-033) [DMD-181](#DMD-181) | — |
| `document-contract` | error | static | implemented | Enforce universal roles, manifest authority, disclosure, privacy, and profile identity rules. | [DMD-046](#DMD-046) [DMD-073](#DMD-073) [DMD-074](#DMD-074) [DMD-075](#DMD-075) [DMD-083](#DMD-083) | `duplicate-document-role` |
| `constitution-required` | error | static | implemented | Require governed and agentic domains to declare a complete constitutional package. | [DMD-048](#DMD-048) [DMD-052](#DMD-052) [DMD-062](#DMD-062) [DMD-063](#DMD-063) [DMD-194](#DMD-194) | — |
| `constitutional-subject-profile-unresolved` | error | static | implemented | Require every domain to classify its subject and resolve each declared constitutional facet. | [DMD-049](#DMD-049) [DMD-050](#DMD-050) [DMD-051](#DMD-051) [DMD-059](#DMD-059) [DMD-062](#DMD-062) | — |
| `constitution-not-applicable-invalid` | error | static | implemented | Permit not_applicable only for passive domains without agent or executable governance. | [DMD-063](#DMD-063) [DMD-064](#DMD-064) | — |
| `constitutional-instrument-unresolved` | error | static | implemented | Require every constitutional instrument to resolve to a unique domain document entry. | [DMD-053](#DMD-053) | — |
| `constitutional-authority-unverified` | error | static | implemented | Require jurisdiction and authority evidence before legal effect may be marked verified. | [DMD-065](#DMD-065) | — |
| `constitutional-execution-incomplete` | error | static | implemented | Require executable governance implementations, tests, enforcement points, and fail-closed policy. | [DMD-067](#DMD-067) | — |
| `constitutional-ai-incomplete` | error | static | implemented | Require agentic domains to bind principles, procedures, agents, conflict policy, and an audit record. | [DMD-070](#DMD-070) [DMD-072](#DMD-072) [DMD-171](#DMD-171) | — |
| `constitution-conflicts-canonical` | error | static | implemented | Reject inconsistent effective periods or simultaneously canonical superseded instruments. | [DMD-167](#DMD-167) | — |
| `constitutional-amendment-unapproved` | error | static | implemented | Require amending instruments to resolve an amendment procedure and constitutional authority source. | [DMD-179](#DMD-179) | — |
| `broken-local-reference` | error | static | implemented | Require locally scoped controller, right, resource, claim, flow, and transition references to resolve. | [DMD-034](#DMD-034) [DMD-155](#DMD-155) [DMD-194](#DMD-194) | — |
| `source-authority` | error | static | implemented | Require fact-scoped authority sources to appear in the conflict-resolution order. | [DMD-226](#DMD-226) | — |
| `incomplete-claim-contract` | error | static | implemented | Require claim evidence, rubric, determination, review, and next-action contracts. | [DMD-149](#DMD-149) | — |
| `invalid-flow` | error | static | implemented | Require valid, reachable, right-gated flow transitions and review for consequential effects. | [DMD-153](#DMD-153) [DMD-154](#DMD-154) [DMD-156](#DMD-156) [DMD-194](#DMD-194) | — |
| `template-contract` | error | static | implemented | Require a pinned protocol, derived type, allowlisted path, parameter schema, and verified file identity. | [DMD-205](#DMD-205) [DMD-206](#DMD-206) [DMD-207](#DMD-207) [DMD-208](#DMD-208) [DMD-209](#DMD-209) [DMD-210](#DMD-210) [DMD-211](#DMD-211) [DMD-213](#DMD-213) [DMD-214](#DMD-214) [DMD-215](#DMD-215) [DMD-216](#DMD-216) [DMD-217](#DMD-217) [DMD-218](#DMD-218) | — |
| `integrity-mismatch` | error | static | implemented | Reject bytes that do not match their declared SHA-256 digest or CID. | [DMD-205](#DMD-205) [DMD-209](#DMD-209) | — |
| `network-policy` | error | static | implemented | Reject unsafe HTTPS or IPFS retrieval, redirects, credentials, and private network targets. | [DMD-201](#DMD-201) [DMD-212](#DMD-212) | — |
| `runtime-external-checks-required` | info | static | implemented | Identify checks that static validation cannot prove for anchored and runtime profiles. | [DMD-224](#DMD-224) | — |
| `open-ended-agent-authority` | error | static | implemented | Reject agent_default_mode.overrides that raise the mode ceiling; a scoped right check for each consequential action remains a runtime check. | [DMD-054](#DMD-054) [DMD-145](#DMD-145) [DMD-146](#DMD-146) | — |
| `missing-controller` | error | static | implemented | Require a primary controller that resolves to a controller entry and a declared governance model. | [DMD-106](#DMD-106) | — |
| `missing-description-doc` | error | static | implemented | Require a documents entry with role description. | [DMD-073](#DMD-073) | — |
| `missing-changelog-doc` | error | static | implemented | Require a documents entry with role changelog. | [DMD-074](#DMD-074) | — |
| `missing-manifest` | warning | static | implemented | Report a domain type that defines a manifest when no manifest entry exists. | [DMD-075](#DMD-075) [DMD-083](#DMD-083) | — |
| `manifest-type-mismatch` | warning | static | implemented | Report a manifest whose manifest_type is not the type that domain.type defines. | [DMD-083](#DMD-083) [DMD-084](#DMD-084) [DMD-085](#DMD-085) [DMD-086](#DMD-086) [DMD-087](#DMD-087) [DMD-088](#DMD-088) [DMD-089](#DMD-089) [DMD-090](#DMD-090) | — |
| `operational-doc-expected` | warning | static | implemented | Report a governance, agents, data-policy, or operations surface with no matching operational document and no not_applicable entry. | [DMD-076](#DMD-076) [DMD-077](#DMD-077) [DMD-078](#DMD-078) [DMD-079](#DMD-079) [DMD-082](#DMD-082) | — |
| `document-pass-mismatch` | warning | static | implemented | Report a description, changelog, or manifest entry at a non-standard disclosure pass. | [DMD-073](#DMD-073) [DMD-074](#DMD-074) [DMD-075](#DMD-075) | — |
| `linked-entity-without-rel` | warning | static | implemented | Report a linked entity that declares no relationship. | [DMD-111](#DMD-111) | — |
| `claim-without-review-path` | warning | static | implemented | Report a claim type with no human-review trigger and no disputed or manual-review outcome. | [DMD-149](#DMD-149) | — |
| `stale-domain-index` | warning | static | implemented | Report last_updated older than validation.stale_after when the caller supplies a reference date. | — | — |
| `unscoped-authority-conflict` | error | runtime | runtime | Stop when conflicting facts have no applicable authority_scopes rule. | [DMD-114](#DMD-114) | — |
| `canonical-conflict` | error | runtime | runtime | Reject a domain.md that conflicts with resolved IID or protocol state. | [DMD-113](#DMD-113) [DMD-115](#DMD-115) [DMD-118](#DMD-118) [DMD-197](#DMD-197) | — |
| `document-unanchored` | error | runtime | runtime | Require verifiable anchoring evidence for anchored and runtime profiles (warning for drafts); the static anchoring shape is reported as schema. | [DMD-011](#DMD-011) [DMD-091](#DMD-091) [DMD-099](#DMD-099) [DMD-197](#DMD-197) | — |
| `invalid-cid` | error | runtime | runtime | Reject a CID that is unsupported or does not verify the exact fetched bytes; a malformed CID is reported statically as schema. | [DMD-032](#DMD-032) [DMD-093](#DMD-093) [DMD-094](#DMD-094) [DMD-195](#DMD-195) [DMD-202](#DMD-202) | — |
| `invalid-grant` | error | runtime | runtime | Reject an action whose grant matching, capability or delegation proof, revocation, time, denomination, or condition validation fails. | [DMD-055](#DMD-055) [DMD-056](#DMD-056) [DMD-133](#DMD-133) [DMD-134](#DMD-134) [DMD-135](#DMD-135) [DMD-136](#DMD-136) [DMD-137](#DMD-137) [DMD-138](#DMD-138) [DMD-139](#DMD-139) [DMD-140](#DMD-140) [DMD-141](#DMD-141) [DMD-142](#DMD-142) [DMD-143](#DMD-143) [DMD-144](#DMD-144) [DMD-173](#DMD-173) [DMD-198](#DMD-198) | — |
| `manifest-overrides-canonical` | error | runtime | runtime | Reject a manifest assertion that conflicts with canonical state. | [DMD-102](#DMD-102) | — |
| `runtime-prerequisite-failed` | error | runtime | runtime | Fail a runtime profile that cannot verify canonical state, a required capability, freshness, or review policy. | [DMD-012](#DMD-012) [DMD-016](#DMD-016) [DMD-066](#DMD-066) [DMD-100](#DMD-100) [DMD-119](#DMD-119) [DMD-166](#DMD-166) [DMD-167](#DMD-167) [DMD-168](#DMD-168) | — |
| `prose-conflicts-yaml` | warning | static | planned | Report Markdown that appears to contradict frontmatter, including a restated conflict-resolution order. | [DMD-040](#DMD-040) [DMD-117](#DMD-117) [DMD-194](#DMD-194) | — |
| `spec-artifact-conflict` | error | static | planned | Fail validation when normative prose and the matching JSON Schema disagree. | [DMD-005](#DMD-005) | — |
| `anchoring-self-cid` | error | static | planned | Require documents.anchoring.cid to remain null in the serialized domain.md. | [DMD-095](#DMD-095) | — |

---

### Active rule registry

| Code | Severity | Description |
| --- | --- | --- |
| `file-too-large` | error | Reject domain input that exceeds the configured byte limit before model construction. |
| `encoding` | error | Require strict UTF-8 without a byte-order mark. |
| `missing-frontmatter` | error | Require YAML frontmatter at the beginning of every domain.md. |
| `frontmatter-fence` | error | Require exactly one valid frontmatter fence at the beginning of the document. |
| `frontmatter-shape` | error | Require frontmatter to decode to a mapping. |
| `unsafe-yaml` | error | Reject duplicate keys, aliases, anchors, custom tags, merge keys, and unsafe YAML limits. |
| `schema` | error | Require frontmatter to satisfy the matching domain.md JSON Schema. |
| `profile-mismatch` | error | Require an asserted profile to match the document profile. |
| `template-placeholder` | error | Reject unresolved authoring or publication placeholders in conforming output. |
| `secret-in-index` | error | Reject secret-bearing fields and private key material. |
| `privacy-public-sensitive` | error | Reject public access for sensitive documents, resources, and services. |
| `duplicate-entry-id` | error | Require controller, right, resource, flow, and transition identifiers to be unique. |
| `duplicate-section` | error | Reject duplicate canonical Markdown sections. |
| `missing-required-section` | error | Require every section declared by validation.required_sections. |
| `section-order` | warning | Report canonical sections that appear out of order. |
| `unknown-section` | info | Preserve and report unknown Markdown sections. |
| `unknown-top-level-key` | warning | Report unknown non-extension frontmatter fields. |
| `document-contract` | error | Enforce universal roles, manifest authority, disclosure, privacy, and profile identity rules. |
| `constitution-required` | error | Require governed and agentic domains to declare a complete constitutional package. |
| `constitutional-subject-profile-unresolved` | error | Require every domain to classify its subject and resolve each declared constitutional facet. |
| `constitution-not-applicable-invalid` | error | Permit not_applicable only for passive domains without agent or executable governance. |
| `constitutional-instrument-unresolved` | error | Require every constitutional instrument to resolve to a unique domain document entry. |
| `constitutional-authority-unverified` | error | Require jurisdiction and authority evidence before legal effect may be marked verified. |
| `constitutional-execution-incomplete` | error | Require executable governance implementations, tests, enforcement points, and fail-closed policy. |
| `constitutional-ai-incomplete` | error | Require agentic domains to bind principles, procedures, agents, conflict policy, and an audit record. |
| `constitution-conflicts-canonical` | error | Reject inconsistent effective periods or simultaneously canonical superseded instruments. |
| `constitutional-amendment-unapproved` | error | Require amending instruments to resolve an amendment procedure and constitutional authority source. |
| `broken-local-reference` | error | Require locally scoped controller, right, resource, claim, flow, and transition references to resolve. |
| `source-authority` | error | Require fact-scoped authority sources to appear in the conflict-resolution order. |
| `incomplete-claim-contract` | error | Require claim evidence, rubric, determination, review, and next-action contracts. |
| `invalid-flow` | error | Require valid, reachable, right-gated flow transitions and review for consequential effects. |
| `template-contract` | error | Require a pinned protocol, derived type, allowlisted path, parameter schema, and verified file identity. |
| `integrity-mismatch` | error | Reject bytes that do not match their declared SHA-256 digest or CID. |
| `network-policy` | error | Reject unsafe HTTPS or IPFS retrieval, redirects, credentials, and private network targets. |
| `runtime-external-checks-required` | info | Identify checks that static validation cannot prove for anchored and runtime profiles. |
| `open-ended-agent-authority` | error | Reject agent_default_mode.overrides that raise the mode ceiling; a scoped right check for each consequential action remains a runtime check. |
| `missing-controller` | error | Require a primary controller that resolves to a controller entry and a declared governance model. |
| `missing-description-doc` | error | Require a documents entry with role description. |
| `missing-changelog-doc` | error | Require a documents entry with role changelog. |
| `missing-manifest` | warning | Report a domain type that defines a manifest when no manifest entry exists. |
| `manifest-type-mismatch` | warning | Report a manifest whose manifest_type is not the type that domain.type defines. |
| `operational-doc-expected` | warning | Report a governance, agents, data-policy, or operations surface with no matching operational document and no not_applicable entry. |
| `document-pass-mismatch` | warning | Report a description, changelog, or manifest entry at a non-standard disclosure pass. |
| `linked-entity-without-rel` | warning | Report a linked entity that declares no relationship. |
| `claim-without-review-path` | warning | Report a claim type with no human-review trigger and no disputed or manual-review outcome. |
| `stale-domain-index` | warning | Report last_updated older than validation.stale_after when the caller supplies a reference date. |
| `capsule-file-too-large` | error | Reject an Oracle Capsule JSON document above the frozen byte budget. |
| `capsule-encoding` | error | Require strict UTF-8 without a byte-order mark for capsule JSON. |
| `capsule-json-syntax` | error | Require unambiguous JSON syntax before validation or hashing. |
| `capsule-duplicate-key` | error | Reject duplicate JSON object names before model construction. |
| `capsule-unicode` | error | Reject lone Unicode surrogate data that is not I-JSON compatible. |
| `capsule-number` | error | Reject non-finite and non-interoperable unsafe integer values. |
| `capsule-limit` | error | Enforce capsule depth, node, scalar, file-count and byte budgets. |
| `capsule-schema` | error | Require the manifest and source lock to satisfy their frozen schemas. |
| `capsule-cid` | error | Require CIDv1 raw sha2-256 content addresses. |
| `capsule-integrity` | error | Reject disagreements among exact bytes, byte lengths, SHA-256 digests and CIDs. |
| `capsule-uri-policy` | error | Reject invalid, credential-bearing, query-bearing or mutable artifact URI forms. |
| `capsule-duplicate-id` | error | Require component, tool and capability request identifiers to be unique. |
| `capsule-reference` | error | Require component dependencies and requested tool references to resolve locally. |
| `capsule-dependency-cycle` | error | Reject cyclic component dependency graphs. |
| `capsule-lock` | error | Require complete, exact and component-bound source locks. |
| `capsule-duplicate-path` | error | Reject duplicate paths in source locks. |
| `capsule-path-collision` | error | Reject locked paths that collide on case-insensitive portable hosts. |
| `capsule-release-digest` | error | Require the declared release digest to match the RFC 8785 release projection. |
| `capsule-canonicalization` | error | Reject values that cannot be serialized by the frozen RFC 8785 contract. |

## 14\. Change control

A diff tool classifies changes by operational risk:

- **Security-sensitive — controller/governance review required:** `constitution`, `controllers`, `rights`, `accounts`, `privacy`, `source_of_truth`, `claims.collections.evaluation_kit`, `claims.collections.rubric`, `agents.permitted_outputs`, `agents.forbidden_outputs`, `agent_default_mode`, `critical_do_not`. <sup id="DMD-182">[DMD-182]</sup>
- **Operational — domain-operator review required:** `services`, `resources`, `linked_entities`, `pods`, `flows`, `claims.collections.evidence_requirements`, `graph_policy`. <sup id="DMD-183">[DMD-183]</sup>
- **Informational — maintainer review only:** `description`, Markdown Overview/Playbooks/Changelog, `x-*` fields. <sup id="DMD-184">[DMD-184]</sup>

`validation.review_required_for_changes_to` MUST stay consistent with the security-sensitive set above. <sup id="DMD-185">[DMD-185]</sup>

Document roles map onto the same tiers: a **manifest**, `governance`, `data-policy`, `compliance`, and `risk-register` — and any change to a security-sensitive document's `cid`, `update_authority`, `access_policy`, or `sensitivity` — are **security-sensitive**; `operations`, `agents`, and adding or removing operational docs are **operational**; `description` content, appending a `changelog` entry, document `freshness` updates, and `x-*` docs are **informational**. <sup id="DMD-186">[DMD-186]</sup>

**Changelog significance.** A `changelog` entry is **required** for every security-sensitive change, **recommended** for operational changes, and optional for informational ones. <sup id="DMD-187">[DMD-187]</sup> Each entry points to the canonical proof (UDID, governance proposal, rubric CID) and adds the semantic "what and why" the transaction log omits.

**Specification and migration control.** `version` and `conformance.spec_version` identify this specification, while `document_revision` identifies the domain artifact revision. Backward-compatible schema additions increment the specification minor version; incompatible field, authorization, canonicalization, or profile changes increment the major version. A domain may upgrade only through an explicit migration that records the source/target spec versions, deterministic transformation or manual steps, validation evidence, controller approval, and rollback/supersession policy. Runtime agents **MUST NOT** auto-migrate an authority-bearing document. <sup id="DMD-188">[DMD-188]</sup>

---

## 15\. Minimal compliant example

```
---
version: "1.0.0-rc.4"
kind: "domain.md"
conformance:
  spec_version: "1.0.0-rc.4"
  schema: "urn:ixo:domain-md:schema:1.0.0-rc.4"
  profile: "authoring_draft"
document_revision: "0.1.0"
name: "Verified Field Services POD"
description: "Operating index for agents coordinating verified field-service delivery, evidence review, and settlement."
last_updated: "2026-06-27"
domain:
  id: "urn:uuid:123e4567-e89b-42d3-a456-426614174000"
  iid: null
  type: "project"
  class: "did:ixo:entity:protocol:verified-services"
  class_binding: { resource: "ipfs://bafybeigdyrzt", cid: "bafybeigdyrzt", version: "1.0.0", merge_policy: "local_explicit_only" }
  network: { chain_id: "ixo-5", environment: "mainnet", resolver: "ixo-did-resolver", blocksync_endpoint: "https://example-blocksync", rpc_endpoint: null }
  status: "draft"
  purpose: "Coordinate buyers, providers, verifiers, agents, claims, evidence, and settlement for verified services."
  operating_boundary: "Service requests, evidence submission, claim review, outcome determination, and settlement."
source_of_truth:
  protocol_state: "ixo-protocol"
  iid_document: null
  graph_query_layer: "ixo-blocksync"
  private_collaboration: "ixo-matrix"
  claims_registry: "claim-collection:field-services"
  evidence_store: "resource:evidence-store"
  conflict_resolution_order: [ "protocol_state", "iid_document", "udid", "credential", "claim", "claim_collection_state", "blocksync", "matrix_state", "domain_md", "user_prompt", "agent_memory" ]
  authority_scopes:
    - { fact: "controller", sources: [ "protocol_state", "iid_document" ] }
    - { fact: "right", sources: [ "protocol_state", "iid_document" ] }
    - { fact: "claim_status", sources: [ "protocol_state", "udid", "claim", "claim_collection_state", "blocksync" ] }
    - { fact: "domain_intent", sources: [ "domain_md" ] }
documents:
  anchoring: { method: "none", reference: null, cid: null, verified_at: null }
  not_applicable: []
  entries:
    - { id: "description", role: "description", category: "universal", manifest_type: null, name: "Verified Field Services — Description", uri: null, cid: null, media_type: "text/markdown", version: "1.2.0", owner: "did:ixo:dao:marketplace-operators", update_authority: [ "did:ixo:dao:marketplace-operators" ], authority: "interpretive", disclosure_pass: 2, required_for_tasks: [ "onboarding", "read_domain_state" ], sensitivity: "public", access_policy: "public", agent_use: { read: true, cite: true, summarize: true }, freshness: { last_verified: null, max_age: "P180D" }, supersedes: null }
    - { id: "changelog", role: "changelog", category: "universal", manifest_type: null, name: "Verified Field Services — Changelog", uri: null, cid: null, media_type: "text/markdown", version: null, owner: "did:ixo:dao:marketplace-operators", update_authority: [ "did:ixo:dao:marketplace-operators" ], authority: "advisory", disclosure_pass: 2, required_for_tasks: [ "submit_or_evaluate_claim", "move_funds_or_settle" ], sensitivity: "internal", access_policy: "role_based", agent_use: { read: true, cite: true, summarize: true }, freshness: { last_verified: null, max_age: "P30D" }, supersedes: null }
    - { id: "domain-charter", role: "manifest", category: "manifest", manifest_type: "charter", name: "Marketplace Operators — Charter", uri: null, cid: null, media_type: "text/markdown", version: "2.0.0", owner: "did:ixo:dao:marketplace-operators", update_authority: [ "did:ixo:dao:marketplace-operators" ], authority: "defining", disclosure_pass: 3, required_for_tasks: [ "participate_in_governance", "diligence", "dispute" ], sensitivity: "public", access_policy: "public", agent_use: { read: true, cite: true, summarize: true }, freshness: { last_verified: null, max_age: "P365D" }, supersedes: null }
constitution:
  status: "draft"
  reason: null
  subject: "urn:uuid:123e4567-e89b-42d3-a456-426614174000"
  type: "con:ProjectConstitution"
  subject_profile:
    subject_types: [ "con:Project", "con:Work" ]
    archetypes: [ "con:Managed", "con:Governed", "con:Verified", "con:Settled" ]
    identity: [ "urn:uuid:123e4567-e89b-42d3-a456-426614174000" ]
    purposes: [ "resource:project-purpose-v1" ]
    interests: [ "resource:project-participant-interests-v1" ]
    values: [ "resource:constitutional-principles-v1" ]
    rights: [ "right:submit-service-claim", "right:evaluate-service-claim" ]
    obligations: [ "resource:project-obligations-v1" ]
    capabilities: [ "right:evaluate-service-claim" ]
    claims: [ "claim-collection:field-services" ]
    wallets: [ "did:ixo:wallet:field-services" ]
    authorities: [ "did:ixo:dao:marketplace-operators" ]
    memory: [ "resource:project-memory-policy-v1" ]
    evidence_policies: [ "resource:project-evidence-policy-v1" ]
    evaluation_policies: [ "resource:project-evaluation-policy-v1" ]
    decision_policies: [ "resource:project-decision-procedure-v1" ]
    settlement_policies: [ "resource:project-settlement-policy-v1" ]
    governance: [ "domain-charter" ]
    custodians: []
    stewards: [ "did:ixo:dao:marketplace-operators" ]
    owners: []
    beneficiaries: [ "did:ixo:entity:field-service-participants" ]
    oracles: [ "did:ixo:agent:evidence-review-oracle" ]
    agentic_twins: [ "did:ixo:agent:evidence-review-oracle" ]
  legal_effect: { status: "unknown", jurisdiction: null, authority_evidence: [] }
  norms: [ "resource:constitutional-principles-v1" ]
  instruments:
    - { document_ref: "domain-charter", type: "con:ProjectCharter", functions: [ "constitutive", "governing" ], canonical: true, effective_from: null, effective_until: null }
  governance:
    authority_sources: [ "domain-charter" ]
    decision_procedure: "resource:project-decision-procedure-v1"
    amendment_procedure: "resource:project-amendment-procedure-v1"
    interpretation_procedure: "resource:project-interpretation-procedure-v1"
    dispute_resolution_procedure: "resource:project-dispute-procedure-v1"
    suspension_procedure: "resource:project-suspension-procedure-v1"
    dissolution_procedure: "resource:project-dissolution-procedure-v1"
  execution:
    mode: "machine_assisted"
    implementations: [ "resource:project-constitutional-policy-v1" ]
    conformance_tests: [ "resource:project-constitutional-tests-v1" ]
    enforcement_points: [ "#matrix" ]
    failure_policy: "pause_and_escalate"
    human_review_required_for: [ "payment_release", "rights_change", "constitutional_amendment" ]
  constitutional_ai:
    mode: "critique_and_revise"
    applies_to_agents: [ "did:ixo:agent:evidence-review-oracle" ]
    principles: [ "resource:constitutional-principles-v1" ]
    critique_procedure: "resource:constitutional-critique-v1"
    revision_procedure: "resource:constitutional-revision-v1"
    decision_procedure: null
    model_profile: "resource:constitutional-model-profile-v1"
    conflict_policy: "canonical_authority_prevails"
    audit_record: "resource:constitutional-audit-schema-v1"
agent_default_mode:
  mode: "propose_only"
  overrides: { move_value: false, issue_credentials: false, change_rights: false, change_rubrics: false }
  human_review_required_for: [ "high_value_action", "ambiguous_evidence", "payment_release", "credential_issuance", "rights_change" ]
controllers:
  summary: { primary_controller: "did:ixo:dao:marketplace-operators", governance_model: "dao", agent_controllers_allowed: false }
  entries:
    - id: "did:ixo:dao:marketplace-operators"
      type: "dao"
      name: "Marketplace Operators DAO"
      role: "Primary project controller"
      verification_methods: []
      addresses: []
      authorities: [ "update_iid", "manage_services", "grant_rights", "revoke_rights", "manage_accounts" ]
      approval_policy: { threshold: "2/3", quorum: "50%", timelock: "24h", escalation: "governance-room" }
      limitations: [ "Cannot bypass claim-evaluation requirements for settlement." ]
      audit_requirements: { log_to: "protocol", signature_required: true }
services:
  entries:
    - id: "#matrix"
      type: "matrix"
      name: "Project coordination room"
      endpoint: "matrix:!field-services:ixo.world"
      service_did: null
      auth: { method: "matrix_access_token", required_scopes: [ "room.read" ] }
      allowed_agent_uses: [ "read", "notify" ]
      forbidden_agent_uses: [ "invite_without_controller_approval" ]
      data_classification: "confidential"
      canonical: false
      fallback_service: null
resources:
  entries:
    - id: "rubric-service-delivery-v1"
      type: "rubric"
      name: "Service Delivery Evidence Rubric v1"
      uri: "resource:rubric-service-delivery-v1"
      cid: null
      hash: null
      version: "1.0.0"
      owner: "did:ixo:dao:marketplace-operators"
      update_authority: [ "did:ixo:dao:marketplace-operators" ]
      access_policy: "role_based"
      sensitivity: "internal"
      agent_use: { read: true, cite: true, summarize: true, transform: false, write: false }
      freshness: { last_verified: null, max_age: "P90D" }
      canonical_for: [ "rubric" ]
rights:
  agent_baseline:
    require_explicit_grant_for: [ "write", "evaluate", "execute", "pay", "issue", "govern" ]
  entries:
    - id: "right:evidence-oracle:evaluate-service-claim"
      type: "evaluate_claim"
      effect: "allow"
      subject: "did:ixo:agent:evidence-review-oracle"
      object: "claim-collection:field-services"
      action: "create_evaluation_claim"
      capability: { format: "ucan", reference: "ucan://example" }
      conditions: { flow_state: "evaluating", claim_type: "service_delivery", max_value: null, not_before: "2026-06-27T00:00:00Z", expiry: "2026-12-31T23:59:59Z", role_required: "evidence_reviewer", credential_required: "vc:evidence-reviewer", human_review: true }
      revocation: { method: "ucan-revoke", authority: [ "did:ixo:dao:marketplace-operators" ] }
      audit: { record_as: "evaluation_claim", signature_required: true }
    - id: "right:verifier:determine-service-claim"
      type: "verify_claim"
      effect: "allow"
      subject: "did:ixo:dao:marketplace-operators"
      object: "claim-collection:field-services"
      action: "record_determination"
      capability: { format: "policy", reference: "resource:service-delivery-governance-v1" }
      conditions: { flow_state: "review_required", claim_type: "service_delivery", max_value: null, not_before: null, expiry: null, role_required: "verifier", credential_required: null, human_review: true }
      revocation: { method: "controller-policy", authority: [ "did:ixo:dao:marketplace-operators" ] }
      audit: { record_as: "udid", signature_required: true }
agents:
  entries:
    - id: "did:ixo:agent:evidence-review-oracle"
      name: "Evidence Review Oracle"
      type: "oracle"
      operator: "did:ixo:dao:marketplace-operators"
      service: "#matrix"
      p_functions: [ "evaluate_claim" ]
      permitted_context: { domains: [ "urn:uuid:123e4567-e89b-42d3-a456-426614174000" ], claims: [ "claim-collection:field-services" ], resources: [ "rubric-service-delivery-v1" ], rooms: [ "#matrix" ] }
      permitted_outputs: [ "evaluation_claim", "review_recommendation" ]
      forbidden_outputs: [ "payment_authorization", "rights_grant", "constitutional_amendment" ]
      logging: { must_cite_evidence: true, must_record_authority: true, must_emit_trace: true, trace_visibility: "controller_only" }
      escalation: { human_role: "verifier", matrix_room: "#matrix", timeout: "PT24H" }
claims:
  collections:
    - id: "claim-collection:field-services"
      name: "Field Service Delivery Claims"
      purpose: "Evaluate whether field service orders were completed with sufficient evidence."
      owner: "did:ixo:dao:marketplace-operators"
      claim_types:
        - id: "service_delivery"
          schema: "resource:service-delivery-claim-schema-v1"
          schema_version: "1.0.0"
          fact_schema: "resource:service-delivery-fact-schema-v1"
          evidence_requirements:
            - { resource_id: "resource:field-photo-schema-v1", required: true, max_age: "P30D", sensitivity: "restricted" }
            - { resource_id: "resource:gps-attestation-schema-v1", required: true, max_age: "P30D", sensitivity: "restricted" }
          evaluation_kit: "resource:evaluation-kit-service-delivery-v1"
          rubric: { resource_id: "rubric-service-delivery-v1", version: "1.0.0", order: [ "identity", "location", "completion", "quality" ], disqualifiers: [ "identity_mismatch", "tampered_evidence" ], reason_codes: [ "complete", "insufficient_evidence", "manual_review" ] }
          evaluator_right: "right:evidence-oracle:evaluate-service-claim"
          determiner_right: "right:verifier:determine-service-claim"
          udid: { required: true, schema: "resource:service-delivery-udid-v1", record_authority: "right:verifier:determine-service-claim" }
          allowed_outcomes: [ "approved", "rejected", "manual_review_required", "disputed" ]
          human_review_policy: { required_for: [ "rejected", "disputed", "manual_review_required", "payment" ], reviewer_right: "right:verifier:determine-service-claim", approval_proof: "udid" }
          next_actions:
            - { outcome: "approved", flow_id: "flow:service-delivery", transition: "determined_to_actioned", settlement_policy: "resource:field-service-settlement-v1" }
            - { outcome: "rejected", flow_id: "flow:service-delivery", transition: "determined_to_closed", settlement_policy: null }
protocols:
  - { id: "did:ixo:entity:protocol:verified-services", version: "1.0.0", constraints: [ "settlement_requires_approved_udid" ] }
pods:
  entries:
    - id: "pod:field-services"
      name: "Field Services POD"
      purpose: "Coordinate evidence review and settlement."
      matrix_room: null
      members: [ "did:ixo:dao:marketplace-operators", "did:ixo:agent:evidence-review-oracle" ]
      roles:
        - { id: "evidence_reviewer", responsibilities: [ "review evidence" ], rights: [ "right:evidence-oracle:evaluate-service-claim" ] }
      blueprints: []
      flows:
        - id: "flow:service-delivery"
          name: "Service delivery evaluation"
          trigger: { type: "claim", reference: "claim-collection:field-services" }
          initial_state: "submitted"
          states: [ "submitted", "evaluating", "review_required", "determined", "actioned", "closed" ]
          human_review_states: [ "review_required", "determined" ]
          allowed_agent_actions: [ "read_claim", "read_evidence", "read_rubric", "create_evaluation_claim", "propose_transition" ]
          disabled_agent_actions: [ "execute_transition" ]
          transitions:
            - { id: "submitted_to_evaluating", from: "submitted", to: "evaluating", actor_rights: [ "right:evidence-oracle:evaluate-service-claim" ], required_evidence: [ "resource:field-photo-schema-v1", "resource:gps-attestation-schema-v1" ], checks: [ "authority_verified", "evidence_present" ], human_review: false, effects: [ "none" ] }
            - { id: "evaluating_to_review_required", from: "evaluating", to: "review_required", actor_rights: [ "right:evidence-oracle:evaluate-service-claim" ], required_evidence: [ "resource:service-delivery-fact-schema-v1" ], checks: [ "evaluation_claim_recorded" ], human_review: false, effects: [ "message" ] }
            - { id: "review_required_to_determined", from: "review_required", to: "determined", actor_rights: [ "right:verifier:determine-service-claim" ], required_evidence: [ "resource:service-delivery-udid-v1" ], checks: [ "human_review_proof", "signed_udid" ], human_review: true, effects: [ "none" ] }
            - { id: "determined_to_actioned", from: "determined", to: "actioned", actor_rights: [ "right:verifier:determine-service-claim" ], required_evidence: [ "resource:service-delivery-udid-v1" ], checks: [ "approved_udid", "treasury_authorization" ], human_review: true, effects: [ "payment" ] }
            - { id: "determined_to_closed", from: "determined", to: "closed", actor_rights: [ "right:verifier:determine-service-claim" ], required_evidence: [ "resource:service-delivery-udid-v1" ], checks: [ "rejected_udid" ], human_review: true, effects: [ "none" ] }
      value_mechanisms: [ "payment", "settlement" ]
accounts:
  entries:
    - name: "payouts"
      address: "ixo1..."
      chain_id: "ixo-5"
      owner: "did:ixo:dao:marketplace-operators"
      purpose: "Provider settlement after verified service delivery."
      asset_types: [ "IXO", "stablecoin" ]
      controllers: [ "did:ixo:dao:marketplace-operators" ]
      authz_grants: []
      spending_policy: { max_single_transaction: { amount: "1000", denom: "uixo" }, daily_limit: { amount: "5000", denom: "uixo" }, allowed_recipients: [], requires_claim: true, requires_udid: true, requires_human_approval: true }
      settlement_triggers:
        - { claim_type: "service_delivery", outcome_required: "approved", flow_state_required: "determined", action: "pay" }
      audit: { record_as: "protocol_tx" }
privacy:
  default_policy: "private_by_default"
  protocol_layer:
    may_publish: [ "DID", "controller", "service_reference", "resource_reference", "claim_reference", "proof" ]
    must_not_publish: [ "private_evidence_payload", "personal_data", "unredacted_trace" ]
  unauthorized_read_behavior: "deny"
validation:
  lint_profile: "strict"
  max_document_bytes: 1048576
  max_linked_document_bytes: 2097152
  required_sections: [ "Overview", "Authority & Control", "Constitutional Governance", "Rights & Capabilities", "Privacy & Source-of-Truth Boundaries", "Do's and Don'ts" ]
  required_frontmatter: [ "version", "kind", "conformance", "document_revision", "domain.id", "source_of_truth", "constitution", "controllers.summary", "rights.agent_baseline", "privacy.default_policy", "agent_default_mode.mode" ]
  stale_after: "P30D"
  review_required_for_changes_to: [ "constitution", "controllers", "rights", "accounts", "privacy", "source_of_truth", "claims.collections.evaluation_kit", "claims.collections.rubric", "agents", "agent_default_mode" ]
critical_do_not:
  - "Do not release payment without an approved UDID and account authorization."
  - "Do not expose private evidence in public protocol metadata."
  - "Do not let an agent execute a Flow transition unless explicitly delegated."
---
# domain.md
## Overview
Coordinates verified field-service delivery between buyers, providers, verifiers, funders, and evidence-review agents. Full description: `documents[role=description]`; founding mandate and principles: `documents[role=manifest]` (charter).
## Authority & Control
The Marketplace Operators DAO controls domain settings, service configuration, account policy, and rights delegation. Mandate and non-negotiable commitments: `documents[role=manifest]` (charter).
## Constitutional Governance
The project constitution is embodied by `documents[id=domain-charter]`. Constitutional-AI critique may revise an agent proposal, but neither the model nor the charter self-authorizes action; current rights, capabilities, approvals, controller state, and protocol state prevail.
## Rights & Capabilities
Agents are default-denied. The Evidence Review Oracle may create an Evaluation Claim only under its scoped, unexpired right; a verifier with the determination right records the reviewed UDID.
## Claims, Evidence & Evaluation
The Evidence Review Oracle inspects permitted evidence and creates an Evaluation Claim. It does not approve payment or close the Flow.
## Privacy & Source-of-Truth Boundaries
Private evidence remains in the authorized evidence service. Public protocol state carries only references and proofs; canonical conflict resolution is fact-scoped.
## Do's and Don'ts
Cite evidence. Record authority. Escalate ambiguity. Never treat chat, private reasoning, or unreviewed model output as canonical state.
## Changelog
Most recent significant change: service-delivery rubric updated to v1. Full semantic history with proof pointers (governing proposal, rubric CID): `documents[role=changelog]`.
```

---

## 16\. Production processing and interoperability

A production implementation **MUST** execute these gates in order and emit a machine-readable conformance report: <sup id="DMD-189">[DMD-189]</sup>

1. **Acquire bytes** — enforce the declared byte limit before parsing; preserve the exact bytes for CID verification; reject compression bombs and ambiguous character encodings. <sup id="DMD-190">[DMD-190]</sup>
2. **Parse safely** — use YAML 1.2 core semantics with duplicate keys, aliases, anchors, merge keys, and custom tags disabled. <sup id="DMD-191">[DMD-191]</sup> YAML is data, never executable configuration. <sup id="DMD-192">[DMD-192]</sup>
3. **Validate structure** — select `domain-md.schema.json` by the exact declared spec version; reject unavailable or mismatched schema artifacts; apply profile-specific JSON Schema rules. <sup id="DMD-193">[DMD-193]</sup>
4. **Validate semantics** — run §13 lints, unique-ID and local-reference checks, constitutional tiering, class-binding checks, graph/Flow reachability, denomination-safe value checks, and prose/frontmatter consistency checks. <sup id="DMD-194">[DMD-194]</sup>
5. **Verify integrity** — verify each required CID, including constitutional instruments and executable implementations, over the exact returned bytes using supported multicodecs and hashes. <sup id="DMD-195">[DMD-195]</sup> Do not assume that two storage systems produce equivalent CIDs unless their codec, chunking, and hash contracts are explicitly compatible. <sup id="DMD-196">[DMD-196]</sup>
6. **Resolve runtime state** — for `anchored` and `runtime`, resolve constitutional adoption/effectiveness plus canonical IID/protocol state and anchoring evidence, then apply fact-scoped conflict resolution. <sup id="DMD-197">[DMD-197]</sup>
7. **Authorize per action** — require constitutional evaluation and independently verify mode ceiling, deny/allow grants, capability/delegation proofs, revocation, trusted time, conditions, Flow state, value denomination, account policy, and human-review proof. <sup id="DMD-198">[DMD-198]</sup>
8. **Report** — return spec version, profile, input digest/CID, schema identity, validator version, errors, warnings, resolved canonical references, capability evidence identifiers, and final state. <sup id="DMD-199">[DMD-199]</sup> Never include secrets or private evidence in the report. <sup id="DMD-200">[DMD-200]</sup>

External retrieval **MUST** use an allowlist of schemes and destinations, block loopback/link-local/private-network targets unless explicitly configured, cap redirects and response bytes, separate authenticated from public fetches, and avoid forwarding authorization headers across origins. <sup id="DMD-201">[DMD-201]</sup> Mutable HTTP responses are context only unless verified against an immutable CID or digest. <sup id="DMD-202">[DMD-202]</sup>

Conformance fixtures **MUST** include valid authoring, persisted, anchored, and runtime examples plus failures for unsafe YAML, duplicate IDs, invalid class binding, missing CIDs, CID mismatch, stale required documents, broken references, deny/allow conflicts, expired/revoked capabilities, denomination mismatch, incomplete claim contracts, invalid/unreachable Flow transitions, private-data leakage, and canonical-state conflict. <sup id="DMD-203">[DMD-203]</sup>

Promotion from `1.0.0-rc.4` to `1.0.0` requires passing the same fixture corpus in at least two independent validators and completing interoperability tests against the production IID resolver, linked-resource anchoring path, content-addressed storage, capability verifier, and one end-to-end claim → UDID → reviewed settlement loop.

---

## 17\. Adoption path

Start with one complete operating loop, then scale:

one domain → one POD → one Claim Collection → one claim type → one evidence schema → one rubric → one Flow → one scoped agent → one human-review path → one UDID determination → one settlement policy (if value moves).

Test the complete, incomplete, rejected, disputed, and edge-case submissions before adding a second loop.

---

## 18\. Verified protocol-template manifests

A protocol MAY publish a template manifest with `kind: domain.md/template-manifest` to offer deterministic
starting bundles for derived domains. <sup id="DMD-204">[DMD-204]</sup> The matching `template-manifest.schema.json` is normative. Package and
specification versions remain independent; a manifest's `version` selects this specification, while
`protocol_version` and each `bundle_version` identify independently governed protocol artifacts.

Each bundle declares one `derived_type` and an allowlisted set of files. Every file entry MUST declare a
recognized `role`, a relative `.tmpl` path under `templates/<type>/`, a recognized media type, `max_bytes`, a
required/optional flag, and at least one immutable SHA-256 or CID identity. <sup id="DMD-205">[DMD-205]</sup> A bundle MUST contain exactly one
required Markdown file with role `domain.md`. <sup id="DMD-206">[DMD-206]</sup> Bundle types and logical paths MUST be unique within their
respective scopes. <sup id="DMD-207">[DMD-207]</sup> Paths containing traversal, absolute paths, ambiguous separators, or symbolic links are
invalid. <sup id="DMD-208">[DMD-208]</sup>

Remote HTTPS manifests MUST be pinned by SHA-256 or CID before their bytes are parsed. <sup id="DMD-209">[DMD-209]</sup> An `ipfs://` root URI
is pinned by its CID; an IPFS URI below the root additionally requires a manifest SHA-256. <sup id="DMD-210">[DMD-210]</sup> IPFS resolution
requires an explicitly configured HTTPS gateway. <sup id="DMD-211">[DMD-211]</sup> HTTPS resolution MUST reject credentials in URLs,
non-HTTPS redirects, private/reserved/link-local/loopback destinations, DNS rebinding, excess redirects,
timeouts, oversized responses, and resolver results that cross from a remote manifest to a local file. <sup id="DMD-212">[DMD-212]</sup>
Native IXO VFS resolution is outside this release until a stable endpoint, authentication model, and
capability contract are normative.

A Markdown `domain.md.tmpl` MUST carry an `x-template` mapping that binds the exact protocol DID, derived
type, template version, and parameter declarations. <sup id="DMD-213">[DMD-213]</sup> Typed YAML substitutions use a whole-node
`{$param: name}` form only. <sup id="DMD-214">[DMD-214]</sup> Markdown prose substitutions use declared `{{name}}` markers only and are
escaped as Markdown text. <sup id="DMD-215">[DMD-215]</sup> Unknown parameters, unresolved parameters, type mismatches, unresolved markers,
and required declarations that are never used are errors. <sup id="DMD-216">[DMD-216]</sup> Conforming rendered output contains no
`x-template` metadata or template markers. <sup id="DMD-217">[DMD-217]</sup>

Initialization is a local authoring operation, not an authority-bearing action. A renderer MUST generate a
deterministic `urn:uuid` draft identity from the verified template and parameter inputs, set unresolved IID
and receipt/CID values to YAML `null`, produce a provenance record containing source identities and output
digests but not raw parameter values, and run full static `authoring_draft` validation. <sup id="DMD-218">[DMD-218]</sup> It MUST render into a
temporary sibling directory and atomically rename only after validation succeeds. <sup id="DMD-219">[DMD-219]</sup> It MUST NOT overwrite a
non-empty target, persist to VFS, anchor, publish, register an entity, execute a Flow, grant a right, or move
value. <sup id="DMD-220">[DMD-220]</sup>

---

## Grounding

Builds on IXO primitives: DID-anchored IID entity domains (controllers, services, resources, accorded rights, linked claims/entities, accounts); IXO Protocol state truth with Blocksync as an indexed read projection; IXO Matrix as the encrypted collaboration layer; PODs and Qi Flows for coordinated workflows; UDIDs for determination provenance; Agentic Oracles as authority-scoped, evidence-grounded, audit-producing agents; and the claim-evaluation protocol (typed facts → governed rubric → recorded decision). Structurally it follows the `DESIGN.md` pattern: normative YAML tokens first, ordered `##` prose second, explicit consumer behavior for unknown and duplicate content.

The constitutional terms and catalogue use the merged IXO vocabulary at
`https://w3id.org/ixo/vocab/v1/constitution#`, source commit
`697e443a69aa1adf23c240c6fc6bd56434d1a9eb`, including the legal-form-independent subject catalogue at
`https://w3id.org/ixo/vocab/v1/constitution/subjects`. Terms are specialized with RDFS/OWL and organized with SKOS;
provenance reuses DCTERMS and PROV-O, while permissions, prohibitions, and duties reuse ODRL.
