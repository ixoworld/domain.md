/** Registry rule codes a template operation can fail with. */
export const TEMPLATE_ERROR_CODES = [
  'template-contract',
  'integrity-mismatch',
  'network-policy',
] as const;
export type TemplateErrorCode = (typeof TEMPLATE_ERROR_CODES)[number];

/** A template, manifest, or parameter set that violates the template contract. */
export class TemplateValidationError extends Error {
  override readonly name = 'TemplateValidationError';
  readonly code: TemplateErrorCode;

  constructor(message: string, code: TemplateErrorCode = 'template-contract') {
    super(message);
    this.code = code;
  }
}

/** A manifest, pinning, or retrieval condition refused before template content is trusted. */
export class TemplatePolicyError extends Error {
  override readonly name = 'TemplatePolicyError';
  readonly code: TemplateErrorCode;

  constructor(message: string, code: TemplateErrorCode) {
    super(message);
    this.code = code;
  }
}
