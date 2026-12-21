import type { DynamicToolUIPart, ToolUIPart } from 'ai';

/** Any tool part: a typed tool call or one the app only knows at runtime. */
export type ToolPart = ToolUIPart | DynamicToolUIPart;

/** Whether a message part is a tool call: typed (`tool-…`) or dynamic (`dynamic-tool`). */
export function isToolPart(part: { type: string }): part is ToolPart {
  return part.type === 'dynamic-tool' || part.type.startsWith('tool-');
}

/** A static tool's name comes from its type; a dynamic one names itself. */
export function toolNameOf(part: ToolPart, fallback = ''): string {
  if (part.type === 'dynamic-tool') return part.toolName.trim() || fallback;

  const name = part.type.startsWith('tool-') ? part.type.slice('tool-'.length).trim() : '';

  return name || fallback;
}
