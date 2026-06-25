/**
 * Which model fields use the rich-text editor vs standard form controls.
 * Plain CharField → ManageTextInput; short text → ManageTextarea; numbers → ManageNumberInput, etc.
 */
export const manageRichTextFields = {
  blog: ["body"] as const,
  product: ["detailed_description"] as const,
  course: ["description"] as const,
  tutorial: [] as const,
  category: [] as const,
} as const;

export type ManageEntityKey = keyof typeof manageRichTextFields;

export function isRichTextField(entity: ManageEntityKey, field: string): boolean {
  return (manageRichTextFields[entity] as readonly string[]).includes(field);
}
