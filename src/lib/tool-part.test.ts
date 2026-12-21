import { describe, expect, it } from 'vitest';

import { isToolPart, toolNameOf } from './tool-part';

import type { ToolPart } from './tool-part';

const staticPart = {
  type: 'tool-weather',
  toolCallId: 'call-1',
  state: 'input-available',
  input: {},
} as unknown as ToolPart;

const dynamicPart = {
  type: 'dynamic-tool',
  toolName: 'web_search',
  toolCallId: 'call-2',
  state: 'input-available',
  input: {},
} as unknown as ToolPart;

describe('isToolPart', () => {
  it('accepts static tool parts and dynamic tool parts', () => {
    expect(isToolPart(staticPart)).toBe(true);
    expect(isToolPart(dynamicPart)).toBe(true);
  });

  it('rejects parts that are not tool calls', () => {
    expect(isToolPart({ type: 'text' })).toBe(false);
    expect(isToolPart({ type: 'source-url' })).toBe(false);
  });
});

describe('toolNameOf', () => {
  it('reads a static tool name from its type', () => {
    expect(toolNameOf(staticPart)).toBe('weather');
  });

  it('reads a dynamic tool name from its toolName', () => {
    expect(toolNameOf(dynamicPart)).toBe('web_search');
  });

  it('falls back when the name is missing', () => {
    const unnamedDynamic = { ...dynamicPart, toolName: '  ' } as unknown as ToolPart;
    const notATool = { ...staticPart, type: 'text' } as unknown as ToolPart;

    expect(toolNameOf(unnamedDynamic, 'Tool')).toBe('Tool');
    expect(toolNameOf(notATool, 'Tool')).toBe('Tool');
  });
});
