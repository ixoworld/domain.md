/**
 * Statement identifiers for the domain.md specification.
 *
 * Every normative statement in spec/spec.mdx carries an opaque marker of the form `[DMD-NNN]`.
 * This module locates statements, reports normative-keyword sentences without a marker, and
 * renders markers into the generated Markdown.
 */

export const STATEMENT_ID = /^DMD-\d{3,}$/;
export const PLACEHOLDER_ID = 'DMD-000';
const MARKER = /\[(DMD-\d{3,})\]/g;
const KEYWORDS = /\b(MUST NOT|MUST|SHOULD NOT|SHOULD|MAY)\b/g;
const KEYWORD_STRENGTH = ['MUST NOT', 'MUST', 'SHOULD NOT', 'SHOULD', 'MAY'] as const;
const NO_BREAK_BEFORE = /(?:\be\.g|\bi\.e|\bvs|\besp|\betc|\bcf)$/;

export type StatementKind = 'sentence' | 'table-row' | 'code-line' | 'code-block';

export interface SourceStatement {
  /** Marker identifier, or null when the candidate carries no marker. */
  id: string | null;
  kind: StatementKind;
  /** Section reference such as `§4.4`, or a heading title for unnumbered sections. */
  section: string;
  sectionTitle: string;
  line: number;
  /** Verbatim source text with the marker removed and whitespace collapsed. */
  text: string;
  /** RFC 2119 keywords found in capitals; empty for declarative statements. */
  keywords: string[];
  /** Offset in the source at which a marker belongs when none is present. */
  insertAt: number;
  /** Text to insert at `insertAt` in front of the marker. */
  insertPrefix: string;
}

interface Line {
  text: string;
  start: number;
  number: number;
}

function splitLines(source: string): Line[] {
  const lines: Line[] = [];
  let start = 0;
  let number = 1;
  for (const text of source.split('\n')) {
    lines.push({ text, start, number });
    start += text.length + 1;
    number += 1;
  }
  return lines;
}

function keywordsOf(text: string): string[] {
  const found = new Set<string>();
  for (const match of text.replaceAll('**', '').matchAll(KEYWORDS)) found.add(match[1] ?? '');
  return KEYWORD_STRENGTH.filter((keyword) => found.has(keyword));
}

function clean(text: string): string {
  return text.replace(MARKER, '').replace(/\s+/g, ' ').trim();
}

function markersIn(text: string): string[] {
  return [...text.matchAll(MARKER)].map((match) => match[1] ?? '');
}

function isTableLine(text: string): boolean {
  return text.trimStart().startsWith('|');
}

function isTableSeparator(text: string): boolean {
  return /^\s*\|(?:\s*:?-{2,}:?\s*\|)+\s*$/.test(text);
}

function listPrefixLength(text: string): number {
  return /^\s*(?:[-*+]|\d+\.)\s+/.exec(text)?.[0].length ?? 0;
}

/** Split a prose unit into sentences; offsets are relative to `raw`. */
function sentences(raw: string): Array<{ start: number; end: number }> {
  const result: Array<{ start: number; end: number }> = [];
  const boundary =
    /[.!?](?:\*\*|[)"”’*_`])*(?:\s+\[DMD-\d{3,}\])?(\s+)(?=(?:\*\*|[“"'(`])*[A-Z§`])/g;
  let start = 0;
  for (const match of raw.matchAll(boundary)) {
    const index = match.index;
    if (NO_BREAK_BEFORE.test(raw.slice(0, index))) continue;
    const end = index + match[0].length - (match[1]?.length ?? 0);
    result.push({ start, end });
    start = index + match[0].length;
  }
  if (raw.slice(start).trim().length > 0) result.push({ start, end: raw.trimEnd().length });
  return result;
}

function sectionOf(heading: string, parent: string): { ref: string; title: string } {
  const title = heading
    .replace(/^#+\s*/, '')
    .replaceAll('\\', '')
    .trim();
  const numbered = /^(\d+(?:\.\d+)*)\.?\s+(.*)$/.exec(title);
  if (numbered) return { ref: `§${numbered[1]}`, title: numbered[2] ?? title };
  return { ref: heading.startsWith('## ') ? title : parent, title };
}

/** Locate every marked statement and every unmarked normative-keyword candidate. */
export function locateStatements(source: string): SourceStatement[] {
  const statements: SourceStatement[] = [];
  const lines = splitLines(source);
  let section = { ref: 'Preamble', title: 'Preamble' };
  let fence: { lines: Line[] } | null = null;
  let lastFence: Line[] = [];
  let index = 0;

  const push = (
    kind: StatementKind,
    line: Line,
    raw: string,
    insertAt: number,
    insertPrefix = ' ',
    textOverride?: string,
  ): void => {
    const ids = markersIn(raw);
    if (ids.length > 1)
      throw new Error(`line ${line.number}: more than one statement marker in one statement`);
    const text = textOverride ?? clean(raw);
    const keywords = keywordsOf(text);
    if (ids.length === 0 && keywords.length === 0) return;
    statements.push({
      id: ids[0] ?? null,
      kind,
      section: section.ref,
      sectionTitle: section.title,
      line: line.number,
      text,
      keywords,
      insertAt,
      insertPrefix,
    });
  };

  while (index < lines.length) {
    const line = lines[index] as Line;
    if (line.text.startsWith('```')) {
      if (fence) {
        lastFence = fence.lines;
        fence = null;
      } else fence = { lines: [] };
      index += 1;
      continue;
    }
    if (fence) {
      fence.lines.push(line);
      push('code-line', line, line.text, line.start + line.text.trimEnd().length);
      index += 1;
      continue;
    }
    if (/^#{1,6}\s/.test(line.text)) {
      section = sectionOf(line.text, section.ref);
      index += 1;
      continue;
    }
    if (line.text.trim() === '' || /^-{3,}\s*$/.test(line.text) || line.text.startsWith('<!--')) {
      index += 1;
      continue;
    }
    if (isTableLine(line.text)) {
      const header = isTableSeparator(lines[index + 1]?.text ?? '');
      if (!header && !isTableSeparator(line.text)) {
        const close = line.text.lastIndexOf('|');
        const cellEnd = line.text.slice(0, close).trimEnd().length;
        push('table-row', line, line.text, line.start + cellEnd);
      }
      index += 1;
      continue;
    }
    const blockMarker = /^\s*\[(DMD-\d{3,})\]\s*$/.exec(line.text);
    if (blockMarker) {
      if (lastFence.length === 0)
        throw new Error(`line ${line.number}: block marker does not follow a fenced block`);
      push(
        'code-block',
        line,
        line.text,
        line.start,
        '',
        lastFence
          .map((item) => item.text.trimEnd())
          .join('\n')
          .trim(),
      );
      index += 1;
      continue;
    }
    // A prose unit: one paragraph or one list item with its continuation lines.
    const first = line;
    let last = index;
    while (last + 1 < lines.length) {
      const next = (lines[last + 1] as Line).text;
      if (
        next.trim() === '' ||
        next.startsWith('```') ||
        /^#{1,6}\s/.test(next) ||
        isTableLine(next) ||
        listPrefixLength(next) > 0 ||
        /^-{3,}\s*$/.test(next) ||
        /^\s*\[DMD-\d{3,}\]\s*$/.test(next)
      )
        break;
      last += 1;
    }
    const final = lines[last] as Line;
    const prefix = listPrefixLength(first.text);
    const unitStart = first.start + prefix;
    const raw = source.slice(unitStart, final.start + final.text.length);
    for (const sentence of sentences(raw)) {
      const sentenceRaw = raw.slice(sentence.start, sentence.end);
      const withoutMarker = sentenceRaw.replace(/\s+\[DMD-\d{3,}\]\s*$/, '');
      if (markersIn(withoutMarker).length > 0)
        throw new Error(
          `line ${first.number}: a statement marker must close its sentence: ${clean(sentenceRaw)}`,
        );
      const lineNumber =
        first.number + source.slice(unitStart, unitStart + sentence.start).split('\n').length - 1;
      push(
        'sentence',
        { ...first, number: lineNumber },
        sentenceRaw,
        unitStart + sentence.start + withoutMarker.trimEnd().length,
      );
    }
    index = last + 1;
  }
  if (fence) throw new Error('unterminated fenced block in specification source');
  return statements;
}

/** Insert placeholder markers for unmarked candidates and number every placeholder. */
export function assignStatementIds(source: string, issued: Iterable<string>): string {
  const missing = locateStatements(source)
    .filter((statement) => statement.id === null)
    .sort((left, right) => right.insertAt - left.insertAt);
  let next = source;
  for (const statement of missing) {
    next =
      next.slice(0, statement.insertAt) +
      `${statement.insertPrefix}[${PLACEHOLDER_ID}]` +
      next.slice(statement.insertAt);
  }
  let highest = 0;
  for (const id of [...issued, ...markersIn(next)])
    highest = Math.max(highest, Number(id.slice('DMD-'.length)));
  return next.replaceAll(`[${PLACEHOLDER_ID}]`, () => {
    highest += 1;
    return `[DMD-${String(highest).padStart(3, '0')}]`;
  });
}

/** Render statement markers as addressable anchors in generated Markdown. */
export function renderStatementMarkers(source: string): string {
  const output: string[] = [];
  let fenceStart = -1;
  for (const line of source.split('\n')) {
    if (line.startsWith('```')) {
      if (fenceStart >= 0) {
        const anchors = output
          .slice(fenceStart)
          .flatMap((item) => markersIn(item))
          .map((id) => `<a id="${id}"></a>`);
        if (anchors.length > 0) output.splice(fenceStart, 0, anchors.join(''), '');
        fenceStart = -1;
      } else fenceStart = output.length;
      output.push(line);
      continue;
    }
    output.push(
      fenceStart >= 0
        ? line
        : line.replace(MARKER, (_match, id: string) => `<sup id="${id}">[${id}]</sup>`),
    );
  }
  return output.join('\n');
}
