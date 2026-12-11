import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { repositoryRoot } from './helpers.js';

interface LocatedStatement {
  id: string | null;
  kind: string;
  section: string;
  text: string;
  keywords: string[];
}

interface StatementsModule {
  locateStatements(source: string): LocatedStatement[];
  assignStatementIds(source: string, issued: Iterable<string>): string;
  renderStatementMarkers(source: string): string;
}

const sourcePath = resolve(repositoryRoot, 'spec/spec.mdx');
let directory: string;
let source: string;
let statements: StatementsModule;

/** Run `spec:check` against an alternative specification source; nothing is written. */
async function check(
  mutate: (text: string) => string,
): Promise<{ status: number; output: string }> {
  const path = join(directory, `${Math.random().toString(36).slice(2)}.mdx`);
  await writeFile(path, mutate(source), 'utf8');
  const result = spawnSync(
    process.execPath,
    ['--import', 'tsx', 'scripts/generate-spec.ts', '--check'],
    {
      cwd: repositoryRoot,
      encoding: 'utf8',
      env: { ...process.env, DOMAIN_MD_SPEC_SOURCE: path },
    },
  );
  return { status: result.status ?? -1, output: `${result.stdout}${result.stderr}` };
}

beforeAll(async () => {
  directory = await mkdtemp(join(tmpdir(), 'domain-md-spec-'));
  source = await readFile(sourcePath, 'utf8');
  const module: unknown = await import(
    pathToFileURL(resolve(repositoryRoot, 'scripts/statements.ts')).href
  );
  statements = module as StatementsModule;
});

afterAll(async () => {
  await rm(directory, { recursive: true, force: true });
});

describe('spec:check statement gate', () => {
  it('passes for the committed specification source', async () => {
    const result = await check((text) => text);
    expect(result.output).toContain('Specification artifacts are current.');
    expect(result.status).toBe(0);
  }, 60_000);

  it('fails when a normative keyword sentence has no identifier', async () => {
    const result = await check((text) => text.replace(' [DMD-008]', ''));
    expect(result.status).toBe(1);
    expect(result.output).toContain('normative statement has no identifier');
  }, 60_000);

  it('fails when an identifier is duplicated or left as a placeholder', async () => {
    const duplicate = await check((text) => text.replace('[DMD-008]', '[DMD-007]'));
    expect(duplicate.status).toBe(1);
    expect(duplicate.output).toContain('identifier DMD-007 already used');
    const placeholder = await check((text) => text.replace('[DMD-224]', '[DMD-000]'));
    expect(placeholder.status).toBe(1);
    expect(placeholder.output).toContain('unassigned or malformed identifier DMD-000');
  }, 60_000);

  it('fails when an issued identifier disappears without a retirement record', async () => {
    const result = await check((text) =>
      text.replace('Passing static conformance never proves runtime authorization. [DMD-014]', ''),
    );
    expect(result.status).toBe(1);
    expect(result.output).toContain('DMD-014 was issued and has disappeared');
  }, 60_000);

  it('fails when the text of a statement changes without regenerating', async () => {
    const result = await check((text) =>
      text.replace('Authorization is default-deny.', 'Authorization is default-allow.'),
    );
    expect(result.status).toBe(1);
    expect(result.output).toContain('out of date');
  }, 60_000);
});

describe('statement markers', () => {
  it('tags every RFC 2119 keyword sentence of the specification source', () => {
    const located = statements.locateStatements(source);
    expect(located.every((statement) => statement.id !== null)).toBe(true);
    expect(new Set(located.map((statement) => statement.id)).size).toBe(located.length);
  });

  it('locates sentences, table rows, code lines and fenced blocks', () => {
    const sample = [
      '## 2\\. Sample',
      '',
      'Intro text. A processor **MUST** reject it (e.g. Like This). [DMD-001] It MAY warn.',
      '',
      '| Row | Value |',
      '| :-- | :-- |',
      '| a | SHOULD hold [DMD-002] |',
      '',
      '```',
      'key: value   # MUST NOT be empty [DMD-003]',
      '```',
      '',
      '```',
      'a ▸ b',
      '```',
      '',
      '[DMD-004]',
      '',
      '- A list item that MUST',
      '  continue on the next line.',
    ].join('\n');
    const located = statements.locateStatements(sample);
    expect(
      located.map((statement) => [statement.id, statement.kind, statement.keywords[0]]),
    ).toEqual([
      ['DMD-001', 'sentence', 'MUST'],
      [null, 'sentence', 'MAY'],
      ['DMD-002', 'table-row', 'SHOULD'],
      ['DMD-003', 'code-line', 'MUST NOT'],
      ['DMD-004', 'code-block', undefined],
      [null, 'sentence', 'MUST'],
    ]);
    expect(located[0]?.text).toBe('A processor **MUST** reject it (e.g. Like This).');
    expect(located[0]?.section).toBe('§2');
    expect(located[4]?.text).toBe('a ▸ b');
    expect(located[5]?.text).toBe('A list item that MUST continue on the next line.');
  });

  it('appends new identifiers after the highest issued one and never renumbers', () => {
    const sample =
      'First rule MUST hold. [DMD-002]\n\nSecond rule MUST hold.\n\n| a | MAY vary |\n';
    const assigned = statements.assignStatementIds(sample, ['DMD-001', 'DMD-002', 'DMD-007']);
    expect(assigned).toBe(
      'First rule MUST hold. [DMD-002]\n\nSecond rule MUST hold. [DMD-008]\n\n| a | MAY vary [DMD-009] |\n',
    );
    expect(statements.assignStatementIds(assigned, ['DMD-009'])).toBe(assigned);
  });

  it('renders markers as anchors and keeps fenced notation readable', () => {
    const rendered = statements.renderStatementMarkers(
      'It MUST hold. [DMD-001]\n\n```\nkey: 1 # MUST be 1 [DMD-002]\n```\n',
    );
    expect(rendered).toBe(
      'It MUST hold. <sup id="DMD-001">[DMD-001]</sup>\n\n<a id="DMD-002"></a>\n\n```\nkey: 1 # MUST be 1 [DMD-002]\n```\n',
    );
  });

  it('splits sentences in linear time on adversarial emphasis runs', () => {
    const started = performance.now();
    expect(statements.locateStatements(`!${'**'.repeat(5000)}x`)).toEqual([]);
    expect(statements.locateStatements(`It MUST hold.${'**'.repeat(5000)} x`)).toHaveLength(1);
    expect(statements.locateStatements(`It MUST hold.${'*'.repeat(20_000)}`)).toHaveLength(1);
    expect(performance.now() - started).toBeLessThan(5000);
  });

  it('rejects malformed marker placement', () => {
    expect(() => statements.locateStatements('It MUST [DMD-001] hold here.')).toThrow(
      'must close its sentence',
    );
    expect(() => statements.locateStatements('| a [DMD-001] | b [DMD-002] |')).toThrow(
      'more than one statement marker',
    );
    expect(() => statements.locateStatements('[DMD-001]\n')).toThrow(
      'does not follow a fenced block',
    );
    expect(() => statements.locateStatements('```\nopen')).toThrow('unterminated fenced block');
  });
});
