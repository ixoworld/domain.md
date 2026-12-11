/*
 * Fixtures edit the parsed YAML model of an example, which is untyped by nature.
 */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';
import { parse, stringify } from 'yaml';

import {
  RULE_TRACE,
  TEMPLATE_ERROR_CODES,
  TemplatePolicyError,
  TemplateValidationError,
  UNCHECKED_STATEMENTS,
  canonicalizeCapsuleJson,
  exportDomain,
  getRules,
  getSpecification,
  getStatements,
  lint,
  parseCapsuleJson,
  parseDomain,
  renderTemplateBundle,
  uncheckedStatementsFor,
  validateOracleCapsule,
} from '../src/index.js';
import { validateHttpsTarget } from '../src/templates/index.js';
import {
  example,
  packageRoot,
  protocolManifestUri,
  protocolParameters,
  repositoryRoot,
} from './helpers.js';

type Model = Record<string, any>;

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n/;

/** Apply a structural change to the project example and return the resulting document text. */
async function mutated(
  change: (model: Model) => void,
  body?: (text: string) => string,
): Promise<string> {
  const source = await example();
  const match = FRONTMATTER.exec(source);
  if (!match?.[1]) throw new Error('example has no frontmatter');
  const model = parse(match[1]) as Model;
  change(model);
  const rest = source.slice(match[0].length);
  return `---\n${stringify(model, { lineWidth: 0, aliasDuplicateObjects: false })}---\n${body ? body(rest) : rest}`;
}

async function codes(
  change: (model: Model) => void,
  body?: (text: string) => string,
): Promise<string[]> {
  return lint(await mutated(change, body)).findings.map((finding) => finding.code);
}

async function capsule(name: string): Promise<string> {
  return readFile(resolve(repositoryRoot, 'examples/oracle-capsule', name), 'utf8');
}

async function capsuleCodes(
  change: (manifest: Model) => void,
  lock?: (lock: Model) => void,
  lockedFiles?: Record<string, string>,
): Promise<string[]> {
  const manifest = JSON.parse(await capsule('minimal.manifest.json')) as Model;
  change(manifest);
  const sourceLock = JSON.parse(await capsule('master.source-lock.json')) as Model;
  lock?.(sourceLock);
  return validateOracleCapsule(JSON.stringify(manifest), {
    ...(lock || lockedFiles ? { sourceLock: JSON.stringify(sourceLock) } : {}),
    ...(lockedFiles ? { lockedFiles } : {}),
  }).findings.map((finding) => finding.code);
}

async function thrownCode(action: () => unknown): Promise<string[]> {
  try {
    await action();
  } catch (error) {
    if (error instanceof TemplateValidationError || error instanceof TemplatePolicyError)
      return [error.code];
    if (typeof (error as { code?: unknown }).code === 'string')
      return [(error as { code: string }).code];
    throw error;
  }
  return [];
}

const none = (): void => undefined;
const claimType = (model: Model): Model => model.claims.collections[0].claim_types[0] as Model;
const documents = (model: Model): Model[] => model.documents.entries as Model[];
const dropRole =
  (role: string) =>
  (model: Model): void => {
    model.documents.entries = documents(model).filter((entry) => entry.role !== role);
  };

/** One fixture per implemented rule: each returns the finding codes the fixture produces. */
const FIXTURES: Record<string, () => Promise<string[]> | string[]> = {
  'file-too-large': () =>
    parseDomain('---\na: 1\n---\n', { maxBytes: 4 }).findings.map((f) => f.code),
  encoding: async () =>
    lint(`${String.fromCharCode(0xfeff)}${await example()}`).findings.map((f) => f.code),
  'missing-frontmatter': () => lint('# No frontmatter\n').findings.map((f) => f.code),
  'frontmatter-fence': async () =>
    lint(`${await example()}\n---\nextra: true\n---\n`).findings.map((f) => f.code),
  'frontmatter-shape': () => lint('---\n- item\n---\n# domain.md\n').findings.map((f) => f.code),
  'unsafe-yaml': () => lint('---\na: &anchor 1\nb: *anchor\n---\n').findings.map((f) => f.code),
  schema: () => codes((model) => void (model.kind = 'other')),
  'profile-mismatch': async () =>
    lint(await example(), { expectedProfile: 'runtime' }).findings.map((f) => f.code),
  'template-placeholder': () => codes((model) => void (model.name = '{{name}}')),
  'secret-in-index': () => codes((model) => void (model.api_key = 'not-a-real-key')),
  'privacy-public-sensitive': () =>
    codes((model) => void (model.resources.entries[0].access_policy = 'public')),
  'duplicate-entry-id': () =>
    codes((model) => void model.rights.entries.push(structuredClone(model.rights.entries[0]))),
  'duplicate-section': () => codes(none, (text) => `${text}\n## Overview\n\nAgain.\n`),
  'missing-required-section': () =>
    codes((model) => void model.validation.required_sections.push('Playbooks')),
  'section-order': () => codes(none, (text) => `${text}\n## Authority & Control\n\nLate.\n`),
  'unknown-section': () => codes(none, (text) => `${text}\n## Extension Section\n\nKept.\n`),
  'unknown-top-level-key': () => codes((model) => void (model.unregistered = true)),
  'document-contract': () =>
    codes((model) => {
      for (const entry of documents(model))
        if (entry.role === 'manifest') entry.authority = 'advisory';
    }),
  'constitution-required': () =>
    codes(
      (model) =>
        void (model.constitution.subject = 'urn:uuid:123e4567-e89b-42d3-a456-426614174999'),
    ),
  'constitutional-subject-profile-unresolved': () =>
    codes((model) => void model.constitution.subject_profile.rights.push('undeclared-right')),
  'constitution-not-applicable-invalid': () =>
    codes((model) => void (model.constitution.status = 'not_applicable')),
  'constitutional-instrument-unresolved': () =>
    codes((model) => void (model.constitution.instruments[0].document_ref = 'not-a-document')),
  'constitutional-authority-unverified': () =>
    codes((model) => void (model.constitution.legal_effect.status = 'verified')),
  'constitutional-execution-incomplete': () =>
    codes((model) => {
      model.constitution.execution.mode = 'machine_executable';
      model.constitution.execution.implementations = [];
    }),
  'constitutional-ai-incomplete': () =>
    codes((model) => void (model.constitution.constitutional_ai.principles = [])),
  'constitution-conflicts-canonical': () =>
    codes((model) => void (model.constitution.status = 'superseded')),
  'constitutional-amendment-unapproved': () =>
    codes((model) => {
      model.constitution.instruments[0].functions.push('amending');
      model.constitution.governance.amendment_procedure = null;
    }),
  'broken-local-reference': () =>
    codes((model) => void (claimType(model).evaluator_right = 'right:not-declared')),
  'source-authority': () =>
    codes((model) => void model.source_of_truth.authority_scopes[0].sources.push('agent_memory_x')),
  'incomplete-claim-contract': () =>
    codes((model) => void (claimType(model).next_actions[0].outcome = 'partial_success')),
  'invalid-flow': () =>
    codes((model) => void (model.pods.entries[0].flows[0].initial_state = 'undeclared')),
  'template-contract': async () =>
    thrownCode(async () =>
      renderTemplateBundle({
        manifestUri: protocolManifestUri(),
        expectedProtocol: 'did:ixo:entity:protocol:verified-services',
        derivedType: 'asset',
        parameters: await protocolParameters(),
      }),
    ),
  'integrity-mismatch': async () =>
    thrownCode(async () =>
      renderTemplateBundle({
        manifestUri: protocolManifestUri(),
        expectedProtocol: 'did:ixo:entity:protocol:verified-services',
        derivedType: 'project',
        parameters: await protocolParameters(),
        manifestSha256: '0'.repeat(64),
      }),
    ),
  'network-policy': () => thrownCode(() => validateHttpsTarget(new URL('http://example.com/'))),
  'runtime-external-checks-required': () =>
    codes((model) => void (model.conformance.profile = 'runtime')),
  'open-ended-agent-authority': () =>
    codes((model) => void (model.agent_default_mode.overrides.release_escrow = true)),
  'missing-controller': () =>
    codes((model) => void (model.controllers.summary.primary_controller = 'did:ixo:not-declared')),
  'missing-description-doc': () => codes(dropRole('description')),
  'missing-changelog-doc': () => codes(dropRole('changelog')),
  'missing-manifest': () => codes(dropRole('manifest')),
  'operational-doc-expected': () => codes(none),
  'document-pass-mismatch': () =>
    codes((model) => {
      for (const entry of documents(model))
        if (entry.role === 'description') entry.disclosure_pass = 3;
    }),
  'linked-entity-without-rel': () =>
    codes(
      (model) =>
        void (model.linked_entities = {
          entries: [{ id: 'did:ixo:entity:related', type: 'project' }],
        }),
    ),
  'claim-without-review-path': () =>
    codes((model) => {
      claimType(model).human_review_policy.required_for = [];
      claimType(model).allowed_outcomes = ['approved', 'rejected'];
    }),
  'stale-domain-index': async () =>
    lint(await example(), { asOf: '2099-01-01' }).findings.map((f) => f.code),
  'capsule-file-too-large': () =>
    parseCapsuleJson('{}', { maxBytes: 1 }).findings.map((f) => f.code),
  'capsule-encoding': () => parseCapsuleJson(Uint8Array.from([0xff])).findings.map((f) => f.code),
  'capsule-json-syntax': () => parseCapsuleJson('{unquoted:1}').findings.map((f) => f.code),
  'capsule-duplicate-key': () => parseCapsuleJson('{"a":1,"a":2}').findings.map((f) => f.code),
  'capsule-unicode': () => parseCapsuleJson(`"${'\ud800'}"`).findings.map((f) => f.code),
  'capsule-number': () => parseCapsuleJson('1e999').findings.map((f) => f.code),
  'capsule-limit': () => parseCapsuleJson('[1,2]', { maxNodes: 2 }).findings.map((f) => f.code),
  'capsule-schema': () => capsuleCodes((manifest) => void (manifest.authorized = true)),
  'capsule-cid': () =>
    capsuleCodes(
      (manifest) =>
        void (manifest.components[0].artifact.cid =
          'bafybeifqfy2hr2675fssl7lt75pu76ucdjygbcvidhnd6srfiuw2p2vx6i'),
    ),
  'capsule-integrity': () =>
    capsuleCodes((manifest) => void (manifest.components[0].artifact.sha256 = '0'.repeat(64))),
  'capsule-uri-policy': () =>
    capsuleCodes(
      (manifest) =>
        void (manifest.components[0].artifact.uri = 'https://user:secret@example.com/release'),
    ),
  'capsule-duplicate-id': () =>
    capsuleCodes(
      (manifest) =>
        void manifest.components.push({ ...manifest.components[0], kind: 'specialist_skill' }),
    ),
  'capsule-reference': () =>
    capsuleCodes(
      (manifest) =>
        void (manifest.requestedCapabilities = [
          { id: 'bad-request', action: 'read', object: 'evidence', tool: 'not-declared' },
        ]),
    ),
  'capsule-dependency-cycle': () =>
    capsuleCodes(
      (manifest) =>
        void manifest.components.push({
          ...manifest.components[0],
          id: 'cycle',
          kind: 'specialist_skill',
          dependencies: ['cycle'],
        }),
    ),
  'capsule-lock': () => capsuleCodes(none, (lock) => void (lock.component = 'unknown-component')),
  'capsule-duplicate-path': () =>
    capsuleCodes(none, (lock) => void lock.files.push({ ...lock.files[0] }), {}),
  'capsule-path-collision': () =>
    capsuleCodes(
      none,
      (lock) =>
        void lock.files.push({
          path: 'skill.md',
          bytes: 100,
          sha256: '9'.repeat(64),
          mode: 'file',
        }),
    ),
  'capsule-release-digest': () =>
    capsuleCodes((manifest) => void (manifest.metadata.release_digest = '0'.repeat(64))),
  'capsule-canonicalization': () =>
    thrownCode(() => canonicalizeCapsuleJson(Number.POSITIVE_INFINITY)),
};

/** A legacy alias is honoured when the covering rule fires for the alias's rc.3 condition. */
const ALIAS_FIXTURES: Record<string, (model: Model) => void> = {
  'account-without-policy': (model) => void delete model.accounts.entries[0].spending_policy,
  'claim-without-schema': (model) => void delete claimType(model).schema,
  'document-without-cid': (model) => void (model.conformance.profile = 'persisted_draft'),
  'invalid-class-binding': (model) => void delete model.domain.class_binding,
  'invalid-conformance-profile': (model) => void (model.conformance.profile = 'published'),
  'invalid-kind': (model) => void (model.kind = 'domain'),
  'missing-domain-id': (model) => void delete model.domain.id,
  'missing-rights-baseline': (model) => void delete model.rights.agent_baseline,
  'missing-source-of-truth': (model) => void delete model.source_of_truth,
  'resource-without-sensitivity': (model) => void delete model.resources.entries[0].sensitivity,
  'service-without-auth-boundary': (model) => void delete model.services.entries[0].auth,
  'duplicate-document-role': (model) =>
    void documents(model).push({ ...documents(model)[0], id: 'description-copy' }),
};

async function emittedCodes(): Promise<Set<string>> {
  const emitted = new Set<string>(TEMPLATE_ERROR_CODES);
  const walk = async (directory: string): Promise<void> => {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) await walk(path);
      else if (entry.name.endsWith('.ts')) {
        const text = await readFile(path, 'utf8');
        for (const pattern of [
          /\bfinding\(\s*'([a-z][a-z0-9-]+)'/g,
          /\badd\(\s*findings,\s*'(?:error|warning|info)',\s*'([a-z][a-z0-9-]+)'/g,
          /'(capsule-[a-z0-9-]+)'/g,
        ])
          for (const match of text.matchAll(pattern)) if (match[1]) emitted.add(match[1]);
      }
    }
  };
  await walk(resolve(packageRoot, 'src'));
  return emitted;
}

describe('rule registry', () => {
  const { rules } = getRules();
  const byCode = new Map(rules.map((rule) => [rule.code, rule]));

  it('round-trips the example through the structural fixture helper', async () => {
    expect(lint(await mutated(none)).ok).toBe(true);
  });

  it('registers every finding code emitted by the package', async () => {
    const emitted = await emittedCodes();
    expect(emitted.size).toBeGreaterThan(50);
    for (const code of emitted) {
      expect(byCode.has(code), `${code} is emitted but not registered`).toBe(true);
      expect(byCode.get(code)?.status, `${code} is emitted`).toBe('implemented');
    }
    for (const rule of rules)
      if (rule.status === 'implemented')
        expect(emitted.has(rule.code), `${rule.code} is never emitted`).toBe(true);
  });

  it('exercises every implemented rule with at least one fixture', async () => {
    const implemented = rules.filter((rule) => rule.status === 'implemented');
    expect(Object.keys(FIXTURES).sort()).toEqual(implemented.map((rule) => rule.code).sort());
    for (const rule of implemented) {
      const observed = await FIXTURES[rule.code]?.();
      expect(observed, `fixture for ${rule.code}`).toContain(rule.code);
    }
  });

  it('never emits a runtime or planned rule from static validation', async () => {
    const emitted = await emittedCodes();
    for (const rule of rules)
      if (rule.status !== 'implemented') expect(emitted.has(rule.code), rule.code).toBe(false);
    expect(rules.filter((rule) => rule.status === 'runtime').map((rule) => rule.code)).toEqual([
      'unscoped-authority-conflict',
      'canonical-conflict',
      'document-unanchored',
      'invalid-cid',
      'invalid-grant',
      'manifest-overrides-canonical',
      'runtime-prerequisite-failed',
    ]);
    for (const rule of rules) expect(rule.layer === 'runtime').toBe(rule.status === 'runtime');
  });

  it('reports each legacy alias condition under its covering rule', async () => {
    const aliases = rules.flatMap((rule) =>
      (rule.aliases ?? []).map((alias) => [alias, rule.code] as const),
    );
    expect(aliases.map(([alias]) => alias).sort()).toEqual(Object.keys(ALIAS_FIXTURES).sort());
    const emitted = await emittedCodes();
    for (const [alias, covering] of aliases) {
      expect(byCode.has(alias), `${alias} is both an alias and a rule`).toBe(false);
      expect(emitted.has(alias), `${alias} is an alias and must not be emitted`).toBe(false);
      const change = ALIAS_FIXTURES[alias];
      if (!change) throw new Error(`no fixture for alias ${alias}`);
      expect(await codes(change), `${alias} → ${covering}`).toContain(covering);
    }
  });

  it('accounts for every 1.0.0-rc.3 section 13 code as a rule or an alias', () => {
    const rc3 = [
      'missing-frontmatter',
      'unsafe-yaml',
      'spec-artifact-conflict',
      'invalid-conformance-profile',
      'template-placeholder',
      'invalid-kind',
      'missing-domain-id',
      'missing-source-of-truth',
      'missing-controller',
      'missing-rights-baseline',
      'open-ended-agent-authority',
      'account-without-policy',
      'claim-without-schema',
      'privacy-public-sensitive',
      'broken-local-reference',
      'duplicate-entry-id',
      'invalid-class-binding',
      'invalid-cid',
      'unscoped-authority-conflict',
      'invalid-grant',
      'duplicate-section',
      'canonical-conflict',
      'claim-without-review-path',
      'resource-without-sensitivity',
      'service-without-auth-boundary',
      'linked-entity-without-rel',
      'stale-domain-index',
      'section-order',
      'prose-conflicts-yaml',
      'unknown-top-level-key',
      'missing-description-doc',
      'missing-changelog-doc',
      'constitution-required',
      'constitutional-subject-profile-unresolved',
      'constitution-not-applicable-invalid',
      'constitutional-instrument-unresolved',
      'constitutional-authority-unverified',
      'constitutional-execution-incomplete',
      'constitutional-ai-incomplete',
      'constitution-conflicts-canonical',
      'constitutional-amendment-unapproved',
      'document-without-cid',
      'duplicate-document-role',
      'manifest-overrides-canonical',
      'missing-manifest',
      'operational-doc-expected',
      'document-unanchored',
      'document-pass-mismatch',
      'incomplete-claim-contract',
      'invalid-flow',
      'runtime-prerequisite-failed',
    ];
    expect(rc3).toHaveLength(51);
    const aliases = new Set(rules.flatMap((rule) => rule.aliases ?? []));
    for (const code of rc3)
      expect(byCode.has(code) || aliases.has(code), `${code} is unaccounted for`).toBe(true);
  });

  it('keeps the generated trace index in step with the packaged registry', () => {
    expect(Object.keys(RULE_TRACE).sort()).toEqual(rules.map((rule) => rule.code).sort());
    for (const rule of rules) expect(RULE_TRACE[rule.code]?.statements).toEqual(rule.statements);
  });
});

describe('statement identifiers', () => {
  const { rules } = getRules();
  const { statements, summary, specVersion } = getStatements();
  const byId = new Map(statements.map((statement) => [statement.id, statement]));

  it('issues unique, well-formed identifiers and anchors each one in the specification', () => {
    expect(specVersion).toBe('1.0.0-rc.4');
    expect(byId.size).toBe(statements.length);
    expect(summary.total).toBe(statements.length);
    const specification = getSpecification();
    for (const statement of statements) {
      expect(statement.id).toMatch(/^DMD-\d{3,}$/);
      expect(specification, statement.id).toContain(`id="${statement.id}"`);
      expect(statement.text.length).toBeGreaterThan(0);
      expect(['static', 'runtime', 'reading']).toContain(statement.layer);
    }
  });

  it('leaves no RFC 2119 keyword sentence of the specification without an identifier', () => {
    const tagged = statements.filter((statement) => statement.keywords.length > 0);
    expect(tagged.length).toBeGreaterThanOrEqual(64);
    for (const statement of statements)
      expect(statement.keyword).toBe(statement.keywords[0] ?? 'DECLARATIVE');
  });

  it('resolves every statement a rule cites', () => {
    for (const rule of rules) {
      for (const id of rule.statements) expect(byId.has(id), `${rule.code} cites ${id}`).toBe(true);
      if (rule.scope === 'x-oracle-capsule') expect(rule.statements).toEqual([]);
    }
  });

  it('cites every statement from a rule or marks it reading, runtime, or uncovered', () => {
    const cited = new Set(rules.flatMap((rule) => rule.statements));
    const unchecked = new Set(UNCHECKED_STATEMENTS.map((statement) => statement.id));
    for (const statement of statements) {
      expect(statement.rules.length > 0).toBe(cited.has(statement.id));
      if (statement.coverage === 'implemented') {
        expect(statement.layer).toBe('static');
        expect(unchecked.has(statement.id), statement.id).toBe(false);
        continue;
      }
      // Everything the static validator does not verify is enumerated by `--unchecked`.
      expect(unchecked.has(statement.id), statement.id).toBe(true);
      if (cited.has(statement.id)) continue;
      expect(['reading', 'runtime', 'uncovered'], statement.id).toContain(statement.coverage);
      if (statement.coverage === 'uncovered') expect(statement.note, statement.id).toBeTruthy();
    }
    expect(summary.byCoverage.implemented + UNCHECKED_STATEMENTS.length).toBe(summary.total);
  });

  it('records every issued identifier in the lock ledger', async () => {
    const lock = JSON.parse(
      await readFile(resolve(repositoryRoot, 'spec/statements.lock.json'), 'utf8'),
    ) as { issued: Record<string, { status: string; issuedIn: string }> };
    expect(Object.keys(lock.issued)).toEqual(statements.map((statement) => statement.id).sort());
    for (const entry of Object.values(lock.issued)) expect(entry.status).toBe('active');
  });
});

describe('unchecked statements', () => {
  it('lists the runtime statements an anchored or runtime document leaves unverified', async () => {
    const reports = await Promise.all(
      (['anchored', 'runtime'] as const).map(async (profile) =>
        lint(await mutated((model) => void (model.conformance.profile = profile))),
      ),
    );
    const [anchored, runtime] = reports.map((report) =>
      report.findings.find((finding) => finding.code === 'runtime-external-checks-required'),
    );
    expect(anchored?.statements?.length).toBeGreaterThan(0);
    expect(runtime?.statements?.length).toBeGreaterThan(anchored?.statements?.length ?? 0);
    for (const id of anchored?.statements ?? []) {
      expect(runtime?.statements).toContain(id);
      expect(anchored?.message).toContain(id);
    }
    const layers = new Map(getStatements().statements.map((item) => [item.id, item.layer]));
    for (const id of runtime?.statements ?? []) expect(layers.get(id)).toBe('runtime');
    expect(runtime?.message).toMatch(
      /^Static validation cannot prove all anchored or runtime checks\. \d+ runtime-layer statements/,
    );
    expect(runtime?.statements).toEqual(
      uncheckedStatementsFor('runtime')
        .filter((statement) => statement.layer === 'runtime')
        .map((statement) => statement.id),
    );
  });

  it('filters runtime statements by profile and returns everything without one', async () => {
    expect(uncheckedStatementsFor()).toHaveLength(UNCHECKED_STATEMENTS.length);
    expect(uncheckedStatementsFor(null)).toHaveLength(UNCHECKED_STATEMENTS.length);
    const draft = uncheckedStatementsFor('authoring_draft');
    expect(draft.some((statement) => statement.layer === 'runtime')).toBe(false);
    expect(draft.some((statement) => statement.layer === 'reading')).toBe(true);
    expect(uncheckedStatementsFor('anchored').length).toBeLessThan(
      uncheckedStatementsFor('runtime').length,
    );
    const report = lint(await example(), { unchecked: true });
    expect(report.uncheckedStatements).toEqual(draft);
    expect(lint(await example()).uncheckedStatements).toBeUndefined();
  });

  it('traces findings and SARIF rule metadata to statements', async () => {
    const source = await mutated(
      (model) => void (model.agent_default_mode.overrides.custom = true),
    );
    const finding = lint(source).findings.find(
      (item) => item.code === 'open-ended-agent-authority',
    );
    expect(finding?.statements).toEqual(RULE_TRACE['open-ended-agent-authority']?.statements);
    const sarif = JSON.parse(exportDomain(source, { format: 'sarif' })) as {
      runs: Array<{
        tool: { driver: { rules: Array<Record<string, any>> } };
        results: Array<Record<string, any>>;
      }>;
    };
    const rule = sarif.runs[0]?.tool.driver.rules.find(
      (item) => item.id === 'open-ended-agent-authority',
    );
    expect(rule?.properties).toMatchObject({
      statements: finding?.statements,
      layer: 'static',
      status: 'implemented',
    });
    expect(rule?.helpUri).toBe(
      `https://github.com/ixoworld/domain.md/blob/main/docs/spec.md#${finding?.statements?.[0]}`,
    );
    expect(rule?.fullDescription.text).toBe(RULE_TRACE['open-ended-agent-authority']?.description);
    const result = sarif.runs[0]?.results.find(
      (item) => item.ruleId === 'open-ended-agent-authority',
    );
    expect(result?.properties.statements).toEqual(finding?.statements);
  });
});

describe('rules reconciled from the rc.3 lint table', () => {
  it('co-reports the specific and the consolidated code for one defect', async () => {
    const missing = await codes(dropRole('changelog'));
    expect(missing).toEqual(expect.arrayContaining(['document-contract', 'missing-changelog-doc']));
    expect(missing).not.toContain('missing-description-doc');
    const controller = await codes(
      (model) => void (model.controllers.summary.primary_controller = 'did:ixo:not-declared'),
    );
    expect(controller).toEqual(
      expect.arrayContaining(['broken-local-reference', 'missing-controller']),
    );
    expect(
      await codes((model) => void delete model.controllers.summary.governance_model),
    ).toContain('missing-controller');
  });

  it('accepts overrides that lower the ceiling and rejects any that raise it', async () => {
    expect(await codes(none)).not.toContain('open-ended-agent-authority');
    expect(
      await codes((model) => void (model.agent_default_mode.overrides.custom = false)),
    ).not.toContain('open-ended-agent-authority');
    expect(await codes((model) => void delete model.agent_default_mode.overrides)).not.toContain(
      'open-ended-agent-authority',
    );
    const raised = lint(
      await mutated((model) => void (model.agent_default_mode.overrides.move_value = true)),
    );
    expect(raised.ok).toBe(false);
    expect(raised.findings.map((finding) => finding.code)).toContain('open-ended-agent-authority');
  });

  it('reports document warnings without failing static conformance', async () => {
    const report = lint(
      await mutated((model) => {
        for (const entry of documents(model)) {
          if (entry.role === 'changelog') entry.disclosure_pass = 1;
          if (entry.role === 'manifest') entry.disclosure_pass = 2;
        }
      }),
    );
    const mismatches = report.findings.filter(
      (finding) => finding.code === 'document-pass-mismatch',
    );
    expect(mismatches).toHaveLength(2);
    expect(mismatches.every((finding) => finding.severity === 'warning')).toBe(true);
    const passive = lint(await example('passive-dataset'));
    expect(passive.ok).toBe(true);
    expect(passive.findings.map((finding) => finding.code)).toContain('missing-manifest');
    expect(await codes((model) => void (model.domain.type = 'custom'))).not.toContain(
      'missing-manifest',
    );
  });

  it('expects an operational document for each surface unless it is declared not applicable', async () => {
    const expected = lint(await example()).findings.filter(
      (finding) => finding.code === 'operational-doc-expected',
    );
    expect(expected.map((finding) => /role "([a-z-]+)"/.exec(finding.message)?.[1]).sort()).toEqual(
      ['agents', 'data-policy', 'governance', 'operations'],
    );
    expect(
      await codes(
        (model) =>
          void (model.documents.not_applicable = [
            'governance',
            'data-policy',
            'agents',
            'operations',
          ]),
      ),
    ).not.toContain('operational-doc-expected');
    const supplied = await codes((model) => {
      for (const role of ['governance', 'data-policy', 'agents', 'operations'])
        documents(model).push({ ...documents(model)[0], id: role, role, category: 'operational' });
    });
    expect(supplied).not.toContain('operational-doc-expected');
    expect(
      lint(await example('passive-dataset')).findings.map((finding) => finding.code),
    ).not.toContain('operational-doc-expected');
  });

  it('reports linked entities and claims that lack a relationship or review path', async () => {
    expect(
      await codes(
        (model) =>
          void (model.linked_entities = {
            entries: [{ id: 'did:ixo:entity:related', relationship: 'depends_on' }],
          }),
      ),
    ).not.toContain('linked-entity-without-rel');
    expect(
      await codes(
        (model) =>
          void (model.linked_entities = {
            entries: [{ id: 'did:ixo:entity:related', relationship: ' ' }],
          }),
      ),
    ).toContain('linked-entity-without-rel');
    expect(await codes(none)).not.toContain('claim-without-review-path');
    expect(
      await codes((model) => {
        delete claimType(model).human_review_policy;
        claimType(model).allowed_outcomes = ['approved', 'rejected', 'disputed'];
      }),
    ).not.toContain('claim-without-review-path');
  });

  it('evaluates index staleness only against a supplied reference date', async () => {
    const source = await example();
    const stale = (asOf?: string): boolean =>
      lint(source, asOf === undefined ? {} : { asOf }).findings.some(
        (finding) => finding.code === 'stale-domain-index',
      );
    expect(stale()).toBe(false);
    expect(stale('2026-06-28')).toBe(false);
    expect(stale('2026-07-28')).toBe(true);
    expect(stale('2026-07-28T12:00:00Z')).toBe(true);
    expect(stale('not-a-date')).toBe(false);
    const withDuration = async (
      duration: unknown,
      updated: unknown = '2026-06-27',
    ): Promise<boolean> =>
      lint(
        await mutated((model) => {
          model.validation.stale_after = duration;
          model.last_updated = updated;
        }),
        { asOf: '2027-06-27' },
      ).findings.some((finding) => finding.code === 'stale-domain-index');
    expect(await withDuration('P1Y1M1W1DT1H1M1S')).toBe(false);
    expect(await withDuration('PT36H')).toBe(true);
    expect(await withDuration('P')).toBe(false);
    expect(await withDuration('P2Q')).toBe(false);
    expect(await withDuration(30)).toBe(false);
    expect(await withDuration('P30D', 'yesterday')).toBe(false);
  });
});
