import { readFileSync } from 'node:fs';

import type { DomainRecord, RuleTrace, StatementCoverage, StatementLayer } from './types.js';

const assets = new URL('../assets/', import.meta.url);

function readAsset(name: string): string {
  return readFileSync(new URL(name, assets), 'utf8');
}

export function getSpecification(): string {
  return readAsset('spec.md');
}

export function getSchema(): DomainRecord {
  return JSON.parse(getSchemaSource()) as DomainRecord;
}

export function getSchemaSource(): string {
  return readAsset('domain-md.schema.json');
}

export function getTemplateManifestSchema(): DomainRecord {
  return JSON.parse(readAsset('template-manifest.schema.json')) as DomainRecord;
}

export function getOracleCapsuleSchema(): DomainRecord {
  return JSON.parse(readAsset('oracle-capsule.schema.json')) as DomainRecord;
}

export function getOracleCapsuleSourceLockSchema(): DomainRecord {
  return JSON.parse(readAsset('oracle-capsule-source-lock.schema.json')) as DomainRecord;
}

export function getOracleCapsuleContract(): string {
  return readAsset('oracle-capsule-manifest-contract.md');
}

export function getOracleCapsuleJcsVectors(): unknown {
  return JSON.parse(readAsset('oracle-capsule-jcs-vectors.json')) as unknown;
}

export interface RegisteredRule extends RuleTrace {
  code: string;
  severity: 'error' | 'warning' | 'info';
  /** Legacy `1.0.0-rc.3` §13 codes whose condition this rule reports. */
  aliases?: string[];
}

export function getRules(): { specVersion: string; rules: RegisteredRule[] } {
  return JSON.parse(readAsset('rules.json')) as ReturnType<typeof getRules>;
}

export interface SpecificationStatement {
  id: string;
  section: string;
  sectionTitle: string;
  kind: 'sentence' | 'table-row' | 'code-line' | 'code-block';
  /** Strongest RFC 2119 keyword in the statement, or `DECLARATIVE`. */
  keyword: string;
  keywords: string[];
  text: string;
  layer: StatementLayer;
  profiles?: Array<'persisted_draft' | 'anchored' | 'runtime'>;
  /** What the implemented rules that cite the statement leave unchecked. */
  partial?: string;
  /** Registry rule codes that cite the statement. */
  rules: string[];
  coverage: StatementCoverage;
  note?: string;
}

/** Every identified statement of the bundled specification, in document order. */
export function getStatements(): {
  specVersion: string;
  summary: {
    total: number;
    byLayer: Record<StatementLayer, number>;
    byCoverage: Record<StatementCoverage, number>;
    /** Implemented statements whose rules check only part of the statement. */
    partial: number;
  };
  statements: SpecificationStatement[];
} {
  return JSON.parse(readAsset('statements.json')) as ReturnType<typeof getStatements>;
}
