/**
 * Fills `{name}` placeholders in a label template.
 *
 * Labels stay plain strings so they can be translated, and a placeholder with no
 * matching value is left as written rather than becoming "undefined".
 */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
