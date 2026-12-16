export type Severity = 'error' | 'warning' | 'info';
export type ConformanceProfile = 'authoring_draft' | 'persisted_draft' | 'anchored' | 'runtime';
export type DomainMode = 'derived' | 'protocol' | 'standalone';
export type DomainRecord = Record<string, unknown>;

export interface SourceLocation {
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
}

export interface Finding {
  severity: Severity;
  code: string;
  message: string;
  path: string;
  location: SourceLocation;
  remediation?: string;
  /** Specification statements (`DMD-NNN`) the finding traces to. */
  statements?: string[];
}

export interface DomainSection {
  heading: string;
  content: string;
  location: SourceLocation;
}

export interface DomainDocument {
  frontmatter: DomainRecord;
  sections: DomainSection[];
  sourceName: string;
  raw: string;
}

export interface ParseOptions {
  sourceName?: string;
  maxBytes?: number;
}

export interface ParseResult {
  ok: boolean;
  document?: DomainDocument;
  findings: Finding[];
}

export interface LintOptions extends ParseOptions {
  expectedProfile?: ConformanceProfile;
  /**
   * Reference date (`YYYY-MM-DD` or an RFC 3339 date-time) for `stale-domain-index`. Static
   * validation reads no clock, so the rule is evaluated only when this is supplied.
   */
  asOf?: string;
  /** Attach every statement the static validator cannot verify for the document's profile. */
  unchecked?: boolean;
}

export type StatementLayer = 'static' | 'runtime' | 'reading';
export type StatementCoverage = 'implemented' | 'planned' | 'runtime' | 'reading' | 'uncovered';

/** A specification statement that static validation leaves unverified. */
export interface UncheckedStatement {
  id: string;
  section: string;
  layer: StatementLayer;
  coverage: StatementCoverage;
  /** Conformance profiles for which a runtime statement is reported as unverified. */
  profiles?: Array<'persisted_draft' | 'anchored' | 'runtime'>;
}

/** Registry metadata that links a rule code to the statements it enforces. */
export interface RuleTrace {
  description: string;
  scope: 'domain.md' | 'template-manifest' | 'x-oracle-capsule';
  layer: 'static' | 'runtime';
  status: 'implemented' | 'runtime' | 'planned';
  statements: string[];
}

export interface FindingSummary {
  errors: number;
  warnings: number;
  infos: number;
}

export interface ExternalCheck {
  code: string;
  category: 'integrity' | 'identity' | 'authorization' | 'time' | 'chain';
  reason: string;
}

export type ConstitutionStatus =
  'not_applicable' | 'draft' | 'adopted' | 'in_force' | 'suspended' | 'superseded';

export type ConstitutionalInstrumentFunction =
  'constitutive' | 'governing' | 'amending' | 'interpretive' | 'executable';

export interface LegalEffect {
  status: 'none' | 'claimed' | 'verified' | 'unknown';
  jurisdiction: string | null;
  authority_evidence: string[];
}

export interface ConstitutionalInstrument {
  document_ref: string;
  type: string;
  functions: ConstitutionalInstrumentFunction[];
  canonical: boolean;
  effective_from: string | null;
  effective_until: string | null;
}

export interface ConstitutionalGovernance {
  authority_sources: string[];
  decision_procedure: string | null;
  amendment_procedure: string | null;
  interpretation_procedure: string | null;
  dispute_resolution_procedure: string | null;
  suspension_procedure: string | null;
  dissolution_procedure: string | null;
}

export interface ConstitutionalExecution {
  mode: 'human_interpreted' | 'machine_assisted' | 'machine_executable' | 'hybrid';
  implementations: string[];
  conformance_tests: string[];
  enforcement_points: string[];
  failure_policy: 'deny' | 'pause_and_escalate';
  human_review_required_for: string[];
}

export interface ConstitutionalAI {
  mode: 'none' | 'context_only' | 'critique_and_revise' | 'policy_evaluate' | 'hybrid';
  applies_to_agents: string[];
  principles: string[];
  critique_procedure: string | null;
  revision_procedure: string | null;
  decision_procedure: string | null;
  model_profile: string | null;
  conflict_policy: 'canonical_authority_prevails';
  audit_record: string | null;
}

export interface ConstitutionalSubjectProfile {
  subject_types: string[];
  archetypes: string[];
  identity: string[];
  purposes: string[];
  interests: string[];
  values: string[];
  rights: string[];
  obligations: string[];
  capabilities: string[];
  claims: string[];
  wallets: string[];
  authorities: string[];
  memory: string[];
  evidence_policies: string[];
  evaluation_policies: string[];
  decision_policies: string[];
  settlement_policies: string[];
  governance: string[];
  custodians: string[];
  stewards: string[];
  owners: string[];
  beneficiaries: string[];
  oracles: string[];
  agentic_twins: string[];
}

export interface ConstitutionDeclaration {
  status: ConstitutionStatus;
  reason: string | null;
  subject: string;
  type: string;
  subject_profile: ConstitutionalSubjectProfile;
  legal_effect?: LegalEffect;
  norms?: string[];
  instruments?: ConstitutionalInstrument[];
  governance?: ConstitutionalGovernance;
  execution?: ConstitutionalExecution;
  constitutional_ai?: ConstitutionalAI;
}

export interface LintReport {
  tool: '@ixo/domain.md';
  toolVersion: string;
  specVersion: string;
  sourceName: string;
  mode: DomainMode | null;
  profile: ConformanceProfile | null;
  status: 'static-pass' | 'fail';
  ok: boolean;
  summary: FindingSummary;
  findings: Finding[];
  externalChecksRequired: ExternalCheck[];
  /** Present when `LintOptions.unchecked` is set. */
  uncheckedStatements?: UncheckedStatement[];
  document?: DomainDocument;
}

export type ChangeClassification = 'security-sensitive' | 'operational' | 'narrative';

export interface DomainChange {
  path: string;
  classification: ChangeClassification;
  before?: unknown;
  after?: unknown;
}

export interface DiffOptions {
  failOn?: 'regression' | 'review';
}

export interface DiffReport {
  before: FindingSummary;
  after: FindingSummary;
  changes: DomainChange[];
  conformanceRegression: boolean;
  requiresReview: boolean;
  regression: boolean;
}

export interface ExportOptions {
  format: 'json' | 'sarif';
  sourceName?: string;
}
