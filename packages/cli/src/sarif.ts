import { RULE_TRACE } from './statement-index.js';
import type { Finding, LintReport } from './types.js';

const SPECIFICATION_URI = 'https://github.com/ixoworld/domain.md/blob/main/docs/spec.md';

function level(finding: Finding): 'error' | 'warning' | 'note' {
  return finding.severity === 'info' ? 'note' : finding.severity;
}

function ruleMetadata(id: string, finding: Finding): Record<string, unknown> {
  const trace = RULE_TRACE[id];
  const first = trace?.statements[0];
  return {
    id,
    shortDescription: { text: finding.message },
    ...(trace
      ? {
          fullDescription: { text: trace.description },
          helpUri: first ? `${SPECIFICATION_URI}#${first}` : SPECIFICATION_URI,
          properties: {
            statements: trace.statements,
            layer: trace.layer,
            status: trace.status,
            scope: trace.scope,
          },
        }
      : {}),
  };
}

export function toSarif(report: LintReport): Record<string, unknown> {
  const ruleMap = new Map(report.findings.map((finding) => [finding.code, finding]));
  return {
    version: '2.1.0',
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    runs: [
      {
        tool: {
          driver: {
            name: report.tool,
            version: report.toolVersion,
            rules: [...ruleMap.entries()].map(([id, finding]) => ruleMetadata(id, finding)),
          },
        },
        results: report.findings.map((finding) => ({
          ruleId: finding.code,
          level: level(finding),
          message: { text: finding.message },
          ...(finding.statements && finding.statements.length > 0
            ? { properties: { statements: finding.statements } }
            : {}),
          locations: [
            {
              physicalLocation: {
                artifactLocation: { uri: report.sourceName },
                region: {
                  startLine: finding.location.line,
                  startColumn: finding.location.column,
                  ...(finding.location.endLine === undefined
                    ? {}
                    : { endLine: finding.location.endLine }),
                  ...(finding.location.endColumn === undefined
                    ? {}
                    : { endColumn: finding.location.endColumn }),
                },
              },
            },
          ],
        })),
      },
    ],
  };
}
