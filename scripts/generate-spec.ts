import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { format } from 'prettier';

import {
  CANONICAL_SECTIONS,
  CONSTITUTIONAL_ARCHETYPES,
  CONSTITUTIONAL_SUBJECT_TYPES,
  CONSTITUTION_AI_MODES,
  CONSTITUTION_EXECUTION_MODES,
  CONSTITUTION_INSTRUMENT_FUNCTIONS,
  CONSTITUTION_STATUSES,
  CONSTITUTION_TYPES,
  EXTERNAL_CHECKS,
  ORACLE_CAPSULE_CONTRACT,
  ORACLE_CAPSULE_EXTERNAL_CHECKS,
  ORACLE_CAPSULE_LIMITS,
  ORACLE_CAPSULE_MEDIA_TYPE,
  ORACLE_CAPSULE_SCHEMA_ID,
  ORACLE_CAPSULE_SOURCE_LOCK_MEDIA_TYPE,
  ORACLE_CAPSULE_SOURCE_LOCK_SCHEMA_ID,
  SCHEMA_ID,
  SPEC_VERSION,
  TEMPLATE_SCHEMA_ID,
} from '../spec/config.js';
import { RULES } from '../spec/rules.js';
import type { RuleDefinition } from '../spec/rules.js';
import {
  PLACEHOLDER_ID,
  STATEMENT_ID,
  assignStatementIds,
  locateStatements,
  renderStatementMarkers,
} from './statements.js';
import type { SourceStatement } from './statements.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const assign = process.argv.includes('--assign');

const paths = {
  // A check-only run MAY validate an alternative source; generation always reads spec/spec.mdx.
  source:
    check && process.env.DOMAIN_MD_SPEC_SOURCE
      ? resolve(process.env.DOMAIN_MD_SPEC_SOURCE)
      : resolve(root, 'spec/spec.mdx'),
  schema: resolve(root, 'spec/domain-md.schema.json'),
  templateSchema: resolve(root, 'spec/template-manifest.schema.json'),
  capsuleSchema: resolve(root, 'spec/oracle-capsule.schema.json'),
  capsuleLockSchema: resolve(root, 'spec/oracle-capsule-source-lock.schema.json'),
  capsuleContract: resolve(root, 'spec/oracle-capsule.mdx'),
  capsuleVectors: resolve(root, 'spec/oracle-capsule-jcs-vectors.json'),
  capsuleDocs: resolve(root, 'docs/experimental/x-oracle-capsule/manifest-contract.md'),
  docs: resolve(root, 'docs/spec.md'),
  register: resolve(root, 'spec/statement-register.json'),
  statements: resolve(root, 'spec/statements.json'),
  statementLock: resolve(root, 'spec/statements.lock.json'),
  coverageDocs: resolve(root, 'docs/statement-coverage.md'),
  coverageJson: resolve(root, 'docs/statement-coverage.json'),
  statementIndex: resolve(root, 'packages/cli/src/statement-index.ts'),
  cliSource: resolve(root, 'packages/cli/src'),
  templateErrors: resolve(root, 'packages/cli/src/templates/errors.ts'),
  packageAssets: resolve(root, 'packages/cli/assets'),
  runtimeConstants: resolve(root, 'packages/cli/src/constants.ts'),
  runtimeTypes: resolve(root, 'packages/cli/src/templates/types.ts'),
  packageManifest: resolve(root, 'packages/cli/package.json'),
  license: resolve(root, 'LICENSE'),
  notice: resolve(root, 'NOTICE'),
  packageLicense: resolve(root, 'packages/cli/LICENSE'),
  packageNotice: resolve(root, 'packages/cli/NOTICE'),
};

type StatementLayer = 'static' | 'runtime' | 'reading';
type StatementCoverage = 'implemented' | 'planned' | 'runtime' | 'reading' | 'uncovered';
type RuntimeProfile = 'persisted_draft' | 'anchored' | 'runtime';

interface RegisterEntry {
  layer: StatementLayer;
  profiles?: RuntimeProfile[];
  partial?: string;
  uncovered?: string;
}

interface RetiredStatement {
  id: string;
  retiredIn: string;
  text: string;
  reason: string;
}

interface StatementRegister {
  statements: Record<string, RegisterEntry>;
  untracedRules: Record<string, string>;
  retired: RetiredStatement[];
}

interface StatementRecord {
  id: string;
  section: string;
  sectionTitle: string;
  kind: SourceStatement['kind'];
  keyword: string;
  keywords: string[];
  text: string;
  layer: StatementLayer;
  profiles?: RuntimeProfile[];
  rules: string[];
  coverage: StatementCoverage;
  /** What the implemented rules that cite the statement leave unchecked. */
  partial?: string;
  note?: string;
}

interface LockEntry {
  status: 'active' | 'retired';
  issuedIn: string;
  textSha256: string;
}

interface StatementLock {
  $comment: string;
  issued: Record<string, LockEntry>;
}

const LINT_RULES_MARKER = '<!-- DOMAIN_MD_LINT_RULES -->';
const ACTIVE_RULES_MARKER = '<!-- DOMAIN_MD_ACTIVE_RULES -->';
const LAYERS: StatementLayer[] = ['static', 'runtime', 'reading'];
const COVERAGES: StatementCoverage[] = [
  'implemented',
  'planned',
  'runtime',
  'reading',
  'uncovered',
];

function sha256(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function cell(text: string): string {
  return text.replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' ');
}

function statementLinks(ids: string[], target = ''): string {
  return ids.length === 0 ? '—' : ids.map((id) => `[${id}](${target}#${id})`).join(' ');
}

/** §13: every rule for the domain.md and template-manifest contracts, whatever its status. */
function lintRulesTable(): string {
  return [
    '| Rule | Severity | Layer | Status | Check | Statements | Legacy aliases |',
    '| :---- | :---- | :---- | :---- | :---- | :---- | :---- |',
    ...RULES.filter((rule) => rule.scope !== 'x-oracle-capsule').map(
      (rule) =>
        `| \`${rule.code}\` | ${rule.severity} | ${rule.layer} | ${rule.status} | ${cell(rule.description)} | ${statementLinks(rule.statements)} | ${(rule.aliases ?? []).map((alias) => `\`${alias}\``).join(', ') || '—'} |`,
    ),
  ].join('\n');
}

/** The rules the bundled static validator emits, including the experimental capsule contract. */
function activeRulesTable(): string {
  return [
    '| Code | Severity | Description |',
    '| --- | --- | --- |',
    ...RULES.filter((rule) => rule.status === 'implemented').map(
      (rule) => `| \`${rule.code}\` | ${rule.severity} | ${rule.description} |`,
    ),
  ].join('\n');
}

async function sourceFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) return sourceFiles(path);
      return Promise.resolve(entry.name.endsWith('.ts') ? [path] : []);
    }),
  );
  return nested.flat().sort();
}

/** Every finding code the package can emit MUST be an implemented registry rule. */
async function assertEmittedCodes(): Promise<void> {
  const registered = new Map(RULES.map((rule) => [rule.code, rule]));
  if (registered.size !== RULES.length)
    throw new Error('spec/rules.ts contains duplicate rule codes');
  const emitted = new Set<string>();
  for (const path of await sourceFiles(paths.cliSource)) {
    const text = await readFile(path, 'utf8');
    for (const pattern of [
      /\bfinding\(\s*'([a-z][a-z0-9-]+)'/g,
      /\badd\(\s*findings,\s*'(?:error|warning|info)',\s*'([a-z][a-z0-9-]+)'/g,
      /'(capsule-[a-z0-9-]+)'/g,
    ]) {
      for (const match of text.matchAll(pattern)) if (match[1]) emitted.add(match[1]);
    }
  }
  const templateErrors = await readFile(paths.templateErrors, 'utf8');
  const templateCodes = /TEMPLATE_ERROR_CODES = \[([^\]]*)\]/.exec(templateErrors)?.[1];
  if (templateCodes === undefined)
    throw new Error('packages/cli/src/templates/errors.ts must declare TEMPLATE_ERROR_CODES');
  for (const match of templateCodes.matchAll(/'([a-z][a-z0-9-]+)'/g))
    if (match[1]) emitted.add(match[1]);
  const unregistered = [...emitted].filter((code) => !registered.has(code));
  if (unregistered.length > 0)
    throw new Error(`active finding codes missing from spec/rules.ts: ${unregistered.join(', ')}`);
  const notImplemented = [...emitted].filter(
    (code) => registered.get(code)?.status !== 'implemented',
  );
  if (notImplemented.length > 0)
    throw new Error(
      `emitted finding codes are not marked implemented in spec/rules.ts: ${notImplemented.join(', ')}`,
    );
  const neverEmitted = RULES.filter(
    (rule) => rule.status === 'implemented' && !emitted.has(rule.code),
  ).map((rule) => rule.code);
  if (neverEmitted.length > 0)
    throw new Error(
      `rules marked implemented are never emitted by packages/cli/src: ${neverEmitted.join(', ')}`,
    );
}

function buildStatements(
  source: string,
  register: StatementRegister,
  previousLock: StatementLock | null,
): { statements: StatementRecord[]; lock: StatementLock } {
  const located = locateStatements(source);
  const problems: string[] = [];
  for (const statement of located) {
    if (statement.id === null)
      problems.push(
        `line ${statement.line}: normative statement has no identifier: ${statement.text.slice(0, 96)}`,
      );
    else if (statement.id === PLACEHOLDER_ID || !STATEMENT_ID.test(statement.id))
      problems.push(`line ${statement.line}: unassigned or malformed identifier ${statement.id}`);
  }
  const seen = new Map<string, number>();
  for (const statement of located) {
    if (statement.id === null) continue;
    const first = seen.get(statement.id);
    if (first !== undefined)
      problems.push(
        `line ${statement.line}: identifier ${statement.id} already used on line ${first}`,
      );
    seen.set(statement.id, statement.line);
  }
  const retired = new Map(register.retired.map((entry) => [entry.id, entry]));
  for (const id of retired.keys()) {
    if (seen.has(id)) problems.push(`retired identifier ${id} is reused in spec/spec.mdx`);
    if (id in register.statements)
      problems.push(`retired identifier ${id} still has an active register entry`);
  }
  for (const id of seen.keys())
    if (!(id in register.statements))
      problems.push(`${id} has no entry in spec/statement-register.json`);
  for (const id of Object.keys(register.statements))
    if (!seen.has(id)) problems.push(`register entry ${id} has no statement in spec/spec.mdx`);
  let highestIssued = 0;
  for (const id of Object.keys(previousLock?.issued ?? {})) {
    highestIssued = Math.max(highestIssued, Number(id.slice(4)));
    if (!seen.has(id) && !retired.has(id))
      problems.push(
        `${id} was issued and has disappeared; restore it or record it under "retired" in spec/statement-register.json`,
      );
  }
  if (previousLock)
    for (const id of seen.keys())
      if (!(id in previousLock.issued) && Number(id.slice(4)) <= highestIssued)
        problems.push(`${id} is new but does not follow the highest issued identifier`);

  const aliases = new Map<string, string>();
  const codes = new Set(RULES.map((rule) => rule.code));
  const citing = new Map<string, RuleDefinition[]>();
  for (const rule of RULES) {
    for (const alias of rule.aliases ?? []) {
      if (codes.has(alias)) problems.push(`alias ${alias} of ${rule.code} is also a rule code`);
      if (aliases.has(alias))
        problems.push(`alias ${alias} is declared by ${aliases.get(alias)} and ${rule.code}`);
      aliases.set(alias, rule.code);
    }
    if (new Set(rule.statements).size !== rule.statements.length)
      problems.push(`rule ${rule.code} cites a statement more than once`);
    for (const id of rule.statements) {
      if (!seen.has(id)) problems.push(`rule ${rule.code} cites unknown statement ${id}`);
      citing.set(id, [...(citing.get(id) ?? []), rule]);
    }
    if ((rule.status === 'runtime') !== (rule.layer === 'runtime'))
      problems.push(`rule ${rule.code} must pair layer runtime with status runtime`);
    const untraced = rule.code in register.untracedRules;
    if (rule.scope === 'x-oracle-capsule') {
      if (rule.statements.length > 0)
        problems.push(`capsule rule ${rule.code} cannot cite domain.md statements`);
    } else if (rule.statements.length === 0 && !untraced)
      problems.push(`rule ${rule.code} cites no statement and is not listed under "untracedRules"`);
    else if (rule.statements.length > 0 && untraced)
      problems.push(`rule ${rule.code} cites statements but is listed under "untracedRules"`);
  }
  for (const code of Object.keys(register.untracedRules))
    if (!codes.has(code)) problems.push(`"untracedRules" names unknown rule ${code}`);

  const statements: StatementRecord[] = [];
  for (const statement of located) {
    const id = statement.id;
    const entry = id === null ? undefined : register.statements[id];
    if (id === null || entry === undefined) continue;
    const rules = citing.get(id) ?? [];
    const implemented = rules.some((rule) => rule.status === 'implemented');
    const coverage: StatementCoverage =
      entry.layer === 'reading'
        ? 'reading'
        : entry.layer === 'runtime'
          ? 'runtime'
          : implemented
            ? 'implemented'
            : rules.some((rule) => rule.status === 'planned')
              ? 'planned'
              : 'uncovered';
    if (entry.layer === 'runtime' && (entry.profiles ?? []).length === 0)
      problems.push(`${id} is a runtime statement without "profiles"`);
    if (entry.layer !== 'runtime' && entry.profiles !== undefined)
      problems.push(`${id} declares "profiles" but is not a runtime statement`);
    if (entry.layer === 'static' && rules.some((rule) => rule.status === 'runtime'))
      problems.push(`${id} is static but is cited by a runtime rule`);
    if (coverage === 'uncovered' && entry.uncovered === undefined)
      problems.push(`${id} is static, cited by no rule, and has no "uncovered" reason`);
    if (entry.partial !== undefined && !implemented)
      problems.push(`${id} records "partial" but no implemented rule cites it`);
    if (coverage !== 'uncovered' && entry.uncovered !== undefined)
      problems.push(`${id} has an "uncovered" reason but its coverage is ${coverage}`);
    statements.push({
      id,
      section: statement.section,
      sectionTitle: statement.sectionTitle,
      kind: statement.kind,
      keyword: statement.keywords[0] ?? 'DECLARATIVE',
      keywords: statement.keywords,
      text: statement.text,
      layer: entry.layer,
      ...(entry.profiles ? { profiles: entry.profiles } : {}),
      rules: rules.map((rule) => rule.code),
      coverage,
      ...(entry.partial ? { partial: entry.partial } : {}),
      ...(entry.uncovered ? { note: entry.uncovered } : {}),
    });
  }
  if (problems.length > 0)
    throw new Error(`statement traceability check failed:\n- ${problems.join('\n- ')}`);

  const issued: Record<string, LockEntry> = {};
  const ids = new Set([...Object.keys(previousLock?.issued ?? {}), ...seen.keys()]);
  for (const id of [...ids].sort((left, right) => Number(left.slice(4)) - Number(right.slice(4)))) {
    const previous = previousLock?.issued[id];
    const active = statements.find((statement) => statement.id === id);
    issued[id] = {
      status: active ? 'active' : 'retired',
      issuedIn: previous?.issuedIn ?? SPEC_VERSION,
      textSha256: active ? sha256(active.text) : sha256(retired.get(id)?.text ?? ''),
    };
  }
  return {
    statements,
    lock: {
      $comment:
        'Generated ledger of every statement identifier ever issued. Identifiers are never reused; npm run spec:check fails when an issued identifier disappears without a retirement record.',
      issued,
    },
  };
}

function coverageSummary(statements: StatementRecord[]): {
  total: number;
  byLayer: Record<StatementLayer, number>;
  byCoverage: Record<StatementCoverage, number>;
  partial: number;
} {
  return {
    total: statements.length,
    partial: statements.filter((item) => item.coverage === 'implemented' && item.partial).length,
    byLayer: Object.fromEntries(
      LAYERS.map((layer) => [layer, statements.filter((item) => item.layer === layer).length]),
    ) as Record<StatementLayer, number>,
    byCoverage: Object.fromEntries(
      COVERAGES.map((coverage) => [
        coverage,
        statements.filter((item) => item.coverage === coverage).length,
      ]),
    ) as Record<StatementCoverage, number>,
  };
}

function coverageMarkdown(statements: StatementRecord[], register: StatementRegister): string {
  const summary = coverageSummary(statements);
  const status = new Map(RULES.map((rule) => [rule.code, rule.status]));
  const spec = 'spec.md';
  const aliasRows = RULES.flatMap((rule) =>
    (rule.aliases ?? []).map((alias) => `| \`${alias}\` | \`${rule.code}\` | ${rule.status} |`),
  );
  const scoped = RULES.filter((rule) => rule.scope !== 'x-oracle-capsule');
  return [
    `<!-- Generated from spec/spec.mdx, spec/rules.ts and spec/statement-register.json | version: ${SPEC_VERSION} -->`,
    '<!-- Do not edit directly. Run npm run spec:generate. -->',
    '',
    '# domain.md statement coverage',
    '',
    `Specification \`${SPEC_VERSION}\` carries ${summary.total} identified statements. This map records, for each statement, the rules that cite it and whether the bundled static validator verifies it.`,
    '',
    '## Summary',
    '',
    '| Layer | Statements | Meaning |',
    '| :---- | ----: | :---- |',
    `| static | ${summary.byLayer.static} | decidable from the file |`,
    `| runtime | ${summary.byLayer.runtime} | needs canonical resolution, capability or revocation state, trusted time, or fetched bytes |`,
    `| reading | ${summary.byLayer.reading} | behavioural or definitional; no machine check |`,
    '',
    '| Coverage | Statements | Meaning |',
    '| :---- | ----: | :---- |',
    `| implemented | ${summary.byCoverage.implemented} | static statement cited by at least one implemented rule; ${summary.partial} of these are checked in part (see below) |`,
    `| planned | ${summary.byCoverage.planned} | static statement cited only by planned rules |`,
    `| uncovered | ${summary.byCoverage.uncovered} | static statement cited by no rule, with a recorded reason |`,
    `| runtime | ${summary.byCoverage.runtime} | left to a runtime validator; an implemented rule that cites it checks only its static portion |`,
    `| reading | ${summary.byCoverage.reading} | no machine check |`,
    '',
    `The static validator verifies ${summary.byCoverage.implemented} statements and leaves ${summary.total - summary.byCoverage.implemented} unchecked; \`domainmd spec --unchecked\` prints that list.`,
    '',
    '## Statements',
    '',
    '| Statement | Section | Keyword | Layer | Rules | Coverage | Text |',
    '| :---- | :---- | :---- | :---- | :---- | :---- | :---- |',
    ...statements.map(
      (item) =>
        `| [${item.id}](${spec}#${item.id}) | ${item.section} | ${item.keywords.join(', ') || '—'} | ${item.layer} | ${item.rules.map((code) => `\`${code}\` (${status.get(code)})`).join(', ') || '—'} | ${item.coverage} | ${cell(item.text)} |`,
    ),
    '',
    '## Rules',
    '',
    '| Rule | Scope | Severity | Layer | Status | Statements | Legacy aliases |',
    '| :---- | :---- | :---- | :---- | :---- | :---- | :---- |',
    ...RULES.map(
      (rule) =>
        `| \`${rule.code}\` | ${rule.scope} | ${rule.severity} | ${rule.layer} | ${rule.status} | ${statementLinks(rule.statements, spec)} | ${(rule.aliases ?? []).map((alias) => `\`${alias}\``).join(', ') || '—'} |`,
    ),
    '',
    `Rules by status (domain.md and template-manifest scope): ${(['implemented', 'runtime', 'planned'] as const).map((value) => `${value} ${scoped.filter((rule) => rule.status === value).length}`).join(', ')}. Oracle Capsule rules (${RULES.length - scoped.length}) are governed by the experimental \`x-oracle-capsule\` contract, which carries no \`DMD\` statements.`,
    '',
    '## Legacy alias codes',
    '',
    'A legacy alias is a `1.0.0-rc.3` §13 code that no validator emitted. The listed rule reports its condition.',
    '',
    '| Legacy code | Reported as | Status |',
    '| :---- | :---- | :---- |',
    ...aliasRows,
    '',
    '## Rules without a statement',
    '',
    '| Rule | Reason |',
    '| :---- | :---- |',
    ...Object.entries(register.untracedRules).map(
      ([code, reason]) => `| \`${code}\` | ${reason} |`,
    ),
    '',
    '## Statements checked in part',
    '',
    'An implemented rule cites each of these statements and a fixture proves the rule fails for a violation, but part of the statement is not checked.',
    '',
    '| Statement | Section | Layer | Not checked |',
    '| :---- | :---- | :---- | :---- |',
    ...statements
      .filter((item) => item.partial)
      .map(
        (item) =>
          `| [${item.id}](${spec}#${item.id}) | ${item.section} | ${item.layer} | ${item.partial ?? ''} |`,
      ),
    '',
    '## Static statements without a rule',
    '',
    '| Statement | Section | Reason |',
    '| :---- | :---- | :---- |',
    ...statements
      .filter((item) => item.coverage === 'uncovered')
      .map((item) => `| [${item.id}](${spec}#${item.id}) | ${item.section} | ${item.note ?? ''} |`),
    '',
    '## Retired statements',
    '',
    register.retired.length === 0
      ? 'None.'
      : [
          '| Statement | Retired in | Reason |',
          '| :---- | :---- | :---- |',
          ...register.retired.map(
            (entry) => `| ${entry.id} | ${entry.retiredIn} | ${entry.reason} |`,
          ),
        ].join('\n'),
    '',
  ].join('\n');
}

async function statementIndexSource(statements: StatementRecord[]): Promise<string> {
  const unchecked = statements
    .filter((item) => item.coverage !== 'implemented')
    .map((item) => ({
      id: item.id,
      section: item.section,
      layer: item.layer,
      coverage: item.coverage,
      ...(item.profiles ? { profiles: item.profiles } : {}),
    }));
  const rules = Object.fromEntries(
    RULES.map((rule) => [
      rule.code,
      {
        description: rule.description,
        scope: rule.scope,
        layer: rule.layer,
        status: rule.status,
        statements: rule.statements,
      },
    ]),
  );
  const source = [
    '// Generated by scripts/generate-spec.ts from spec/spec.mdx, spec/rules.ts and',
    '// spec/statement-register.json. Do not edit; run npm run spec:generate.',
    "import type { RuleTrace, UncheckedStatement } from './types.js';",
    '',
    '/** Statements the static validator cannot verify, in specification order. */',
    `export const UNCHECKED_STATEMENTS: readonly UncheckedStatement[] = ${JSON.stringify(unchecked)};`,
    '',
    '/** Registry metadata for every rule code, keyed by code. */',
    `export const RULE_TRACE: Readonly<Record<string, RuleTrace>> = ${JSON.stringify(rules)};`,
    '',
  ].join('\n');
  return format(source, {
    parser: 'typescript',
    printWidth: 100,
    singleQuote: true,
    trailingComma: 'all',
  });
}

async function assertInputs(): Promise<{
  source: string;
  schema: string;
  templateSchema: string;
  capsuleSchema: string;
  capsuleLockSchema: string;
  capsuleContract: string;
  capsuleVectors: string;
}> {
  const [
    source,
    schema,
    templateSchema,
    capsuleSchema,
    capsuleLockSchema,
    capsuleContract,
    capsuleVectors,
    runtimeConstants,
    runtimeTypes,
    packageManifest,
    license,
    notice,
  ] = await Promise.all([
    readFile(paths.source, 'utf8'),
    readFile(paths.schema, 'utf8'),
    readFile(paths.templateSchema, 'utf8'),
    readFile(paths.capsuleSchema, 'utf8'),
    readFile(paths.capsuleLockSchema, 'utf8'),
    readFile(paths.capsuleContract, 'utf8'),
    readFile(paths.capsuleVectors, 'utf8'),
    readFile(paths.runtimeConstants, 'utf8'),
    readFile(paths.runtimeTypes, 'utf8'),
    readFile(paths.packageManifest, 'utf8'),
    readFile(paths.license, 'utf8'),
    readFile(paths.notice, 'utf8'),
  ]);
  const schemaJson = JSON.parse(schema) as {
    $id?: string;
    properties?: { version?: { const?: string } };
  };
  const templateJson = JSON.parse(templateSchema) as {
    $id?: string;
    properties?: { version?: { const?: string } };
  };
  const capsuleJsonSchema = JSON.parse(capsuleSchema) as { $id?: string };
  const capsuleLockJsonSchema = JSON.parse(capsuleLockSchema) as { $id?: string };
  const capsuleVectorJson = JSON.parse(capsuleVectors) as {
    contract?: string;
    vectors?: unknown[];
  };
  if (schemaJson.$id !== SCHEMA_ID || schemaJson.properties?.version?.const !== SPEC_VERSION) {
    throw new Error('domain schema version or $id does not match spec/config.ts');
  }
  if (
    templateJson.$id !== TEMPLATE_SCHEMA_ID ||
    templateJson.properties?.version?.const !== SPEC_VERSION
  ) {
    throw new Error('template schema version or $id does not match spec/config.ts');
  }
  if (capsuleJsonSchema.$id !== ORACLE_CAPSULE_SCHEMA_ID)
    throw new Error('Oracle Capsule schema $id does not match spec/config.ts');
  if (capsuleLockJsonSchema.$id !== ORACLE_CAPSULE_SOURCE_LOCK_SCHEMA_ID)
    throw new Error('Oracle Capsule source-lock schema $id does not match spec/config.ts');
  if (
    capsuleVectorJson.contract !== 'urn:ixo:domain-md:x-oracle-capsule:jcs-vectors:0.1.0' ||
    !Array.isArray(capsuleVectorJson.vectors) ||
    capsuleVectorJson.vectors.length < 8
  ) {
    throw new Error('Oracle Capsule JCS vector identity or corpus is incomplete');
  }
  if (!source.includes(`Specification version** | \`${SPEC_VERSION}\``)) {
    throw new Error('specification source does not declare the configured version');
  }
  const packageJson = JSON.parse(packageManifest) as { version?: string };
  if (!packageJson.version || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(packageJson.version)) {
    throw new Error('packages/cli/package.json version is not a semantic version');
  }
  if (!runtimeConstants.includes("from '../package.json'")) {
    throw new Error('runtime PACKAGE_VERSION must be derived from packages/cli/package.json');
  }
  if (
    !runtimeConstants.includes(`SPEC_VERSION = '${SPEC_VERSION}'`) ||
    !runtimeTypes.includes(`version: '${SPEC_VERSION}'`)
  ) {
    throw new Error('runtime specification version constants do not match spec/config.ts');
  }
  for (const value of [
    ...CANONICAL_SECTIONS,
    ...EXTERNAL_CHECKS,
    ...CONSTITUTION_STATUSES,
    ...CONSTITUTION_TYPES,
    ...CONSTITUTIONAL_SUBJECT_TYPES,
    ...CONSTITUTIONAL_ARCHETYPES,
    ...CONSTITUTION_INSTRUMENT_FUNCTIONS,
    ...CONSTITUTION_EXECUTION_MODES,
    ...CONSTITUTION_AI_MODES,
  ]) {
    if (!runtimeConstants.includes(value)) {
      throw new Error(`runtime constants are missing canonical specification value ${value}`);
    }
  }
  for (const value of [
    ORACLE_CAPSULE_CONTRACT,
    ORACLE_CAPSULE_SCHEMA_ID,
    ORACLE_CAPSULE_SOURCE_LOCK_SCHEMA_ID,
    ORACLE_CAPSULE_MEDIA_TYPE,
    ORACLE_CAPSULE_SOURCE_LOCK_MEDIA_TYPE,
    ...ORACLE_CAPSULE_EXTERNAL_CHECKS,
    ...Object.values(ORACLE_CAPSULE_LIMITS),
  ]) {
    if (!runtimeConstants.replaceAll('_', '').includes(String(value)))
      throw new Error(`runtime constants are missing Oracle Capsule value ${value}`);
  }
  await assertEmittedCodes();
  await Promise.all([
    compareOrWrite(paths.packageLicense, license),
    compareOrWrite(paths.packageNotice, notice),
  ]);
  return {
    source,
    schema,
    templateSchema,
    capsuleSchema,
    capsuleLockSchema,
    capsuleContract,
    capsuleVectors,
  };
}

async function compareOrWrite(path: string, content: string): Promise<void> {
  if (check) {
    const existing = await readFile(path, 'utf8').catch(() => '');
    if (existing !== content) throw new Error(`${path} is out of date; run npm run spec:generate`);
    return;
  }
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content, 'utf8');
}

async function main(): Promise<void> {
  if (assign) {
    const original = await readFile(paths.source, 'utf8');
    const lock = await readFile(paths.statementLock, 'utf8')
      .then((text) => JSON.parse(text) as StatementLock)
      .catch(() => null);
    const assigned = assignStatementIds(original, Object.keys(lock?.issued ?? {}));
    if (assigned !== original) await writeFile(paths.source, assigned, 'utf8');
    console.log(
      assigned === original
        ? 'Every normative statement already carries an identifier.'
        : 'Assigned statement identifiers in spec/spec.mdx; classify them in spec/statement-register.json.',
    );
    return;
  }
  const {
    source,
    schema,
    templateSchema,
    capsuleSchema,
    capsuleLockSchema,
    capsuleContract,
    capsuleVectors,
  } = await assertInputs();
  for (const marker of [LINT_RULES_MARKER, ACTIVE_RULES_MARKER])
    if (!source.includes(marker)) throw new Error(`missing ${marker} in spec/spec.mdx`);
  const register = JSON.parse(await readFile(paths.register, 'utf8')) as StatementRegister;
  const previousLock = await readFile(paths.statementLock, 'utf8')
    .then((text) => JSON.parse(text) as StatementLock)
    .catch(() => null);
  const { statements, lock } = buildStatements(source, register, previousLock);
  const header = `<!-- Generated from spec/spec.mdx and spec/rules.ts | version: ${SPEC_VERSION} -->\n<!-- Do not edit directly. Run npm run spec:generate. -->\n\n`;
  const generated =
    header +
    renderStatementMarkers(source)
      .replace(LINT_RULES_MARKER, lintRulesTable())
      .replace(ACTIVE_RULES_MARKER, activeRulesTable());
  const statementsJson = `${JSON.stringify({ specVersion: SPEC_VERSION, summary: coverageSummary(statements), statements }, null, 2)}\n`;
  const coverageJson = `${JSON.stringify(
    {
      specVersion: SPEC_VERSION,
      summary: coverageSummary(statements),
      statements: statements.map((item) => ({
        id: item.id,
        section: item.section,
        layer: item.layer,
        coverage: item.coverage,
        ...(item.partial ? { partial: item.partial } : {}),
        rules: item.rules.map((code) => ({
          code,
          status: RULES.find((rule) => rule.code === code)?.status,
        })),
        ...(item.note ? { note: item.note } : {}),
      })),
      rules: RULES.map((rule) => ({
        code: rule.code,
        scope: rule.scope,
        layer: rule.layer,
        status: rule.status,
        statements: rule.statements,
        aliases: rule.aliases ?? [],
      })),
      untracedRules: register.untracedRules,
      retired: register.retired,
    },
    null,
    2,
  )}\n`;
  const capsuleGenerated =
    `<!-- Generated from spec/oracle-capsule.mdx | schema: ${ORACLE_CAPSULE_SCHEMA_ID} -->\n` +
    '<!-- Do not edit directly. Run npm run spec:generate. -->\n\n' +
    capsuleContract;
  const rules = `${JSON.stringify({ specVersion: SPEC_VERSION, rules: RULES }, null, 2)}\n`;

  await Promise.all([
    compareOrWrite(paths.docs, generated),
    compareOrWrite(resolve(paths.packageAssets, 'spec.md'), generated),
    compareOrWrite(resolve(paths.packageAssets, 'domain-md.schema.json'), schema),
    compareOrWrite(resolve(paths.packageAssets, 'template-manifest.schema.json'), templateSchema),
    compareOrWrite(paths.capsuleDocs, capsuleGenerated),
    compareOrWrite(resolve(paths.packageAssets, 'oracle-capsule.schema.json'), capsuleSchema),
    compareOrWrite(
      resolve(paths.packageAssets, 'oracle-capsule-source-lock.schema.json'),
      capsuleLockSchema,
    ),
    compareOrWrite(
      resolve(paths.packageAssets, 'oracle-capsule-manifest-contract.md'),
      capsuleGenerated,
    ),
    compareOrWrite(resolve(paths.packageAssets, 'oracle-capsule-jcs-vectors.json'), capsuleVectors),
    compareOrWrite(resolve(paths.packageAssets, 'rules.json'), rules),
    compareOrWrite(paths.statements, statementsJson),
    compareOrWrite(resolve(paths.packageAssets, 'statements.json'), statementsJson),
    compareOrWrite(paths.statementLock, `${JSON.stringify(lock, null, 2)}\n`),
    compareOrWrite(paths.coverageDocs, coverageMarkdown(statements, register)),
    compareOrWrite(
      resolve(paths.packageAssets, 'statement-coverage.md'),
      coverageMarkdown(statements, register),
    ),
    compareOrWrite(paths.coverageJson, coverageJson),
    compareOrWrite(paths.statementIndex, await statementIndexSource(statements)),
  ]);
  console.log(
    check ? 'Specification artifacts are current.' : 'Generated specification artifacts.',
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
