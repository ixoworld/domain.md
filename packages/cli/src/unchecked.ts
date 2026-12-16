import { UNCHECKED_STATEMENTS } from './statement-index.js';
import type { ConformanceProfile, UncheckedStatement } from './types.js';

/**
 * Statements that static validation leaves unverified for a conformance profile.
 *
 * A runtime-layer statement is listed only for the profiles it applies to: integrity statements
 * from `persisted_draft`, canonical-state statements from `anchored`, and per-action statements
 * for `runtime`. An `authoring_draft` has no runtime statements. Static statements without an implemented rule and
 * reading-layer statements are listed for every profile. With no profile, every unchecked
 * statement is returned.
 */
export function uncheckedStatementsFor(profile?: ConformanceProfile | null): UncheckedStatement[] {
  if (profile === undefined || profile === null) return [...UNCHECKED_STATEMENTS];
  return UNCHECKED_STATEMENTS.filter(
    (statement) =>
      statement.layer !== 'runtime' ||
      (statement.profiles ?? []).some((candidate) => candidate === profile),
  );
}

/** Runtime-layer statement identifiers that apply to an `anchored` or `runtime` document. */
export function runtimeStatementIds(profile: ConformanceProfile | null): string[] {
  return uncheckedStatementsFor(profile)
    .filter((statement) => statement.layer === 'runtime')
    .map((statement) => statement.id);
}
