#!/usr/bin/env node
/**
 * Applies the konopskidev style contract to the fetched shadcn components.
 *
 * The registry ships its own visual language (rounded-xl surfaces, ring borders,
 * ring focus states, drop shadows). konopskidev's language is different and is
 * documented in `docs/style-contract.md`. This script performs the mechanical,
 * unambiguous half of the translation; anything that needs judgement (surface
 * composition, control heights, the konopskidev-only props) is hand-written.
 *
 * Both component families are covered: `components/ui` and `components/ai`, so
 * a pattern pulled from the shadcn AI Elements docs gets the same treatment as
 * a primitive from `shadcn add`.
 *
 * It is idempotent: running it twice changes nothing. Run it after every
 * `shadcn add` or AI Elements pull, then run `pnpm format`.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const FAMILIES = [
  { name: 'ui', dir: new URL('../src/components/ui/', import.meta.url).pathname },
  { name: 'ai', dir: new URL('../src/components/ai/', import.meta.url).pathname },
];

/** Ordered: directional radii first, so `rounded-t-xl` is not caught by `rounded-xl`. */
const RULES = [
  // 1. Radius: one step, everywhere. konopskidev has exactly one corner radius.
  { find: /rounded-(t|b|l|r|tl|tr|bl|br)-(xl|lg|md)/g, replace: 'rounded-$1-sm' },
  { find: /rounded-\[min\(var\(--radius-(?:md|lg|xl)\),[0-9]+px\)\]/g, replace: 'rounded-sm' },
  // The registry hard-codes small control radii; the house scale only has tokens.
  { find: /rounded-\[(?:2|4|6)px\]/g, replace: 'rounded-sm' },
  { find: /rounded-(xl|lg|md)/g, replace: 'rounded-sm' },

  // 2. Focus: an outline via the `focus-ring` utility, never a ring.
  {
    find: /focus-visible:border-ring focus-visible:ring-\d+ focus-visible:ring-ring\/\d+/g,
    replace: 'focus-ring',
  },
  {
    find: /focus-visible:ring-\d+ focus-visible:ring-ring\/\d+/g,
    replace: 'focus-ring',
  },
  {
    find: /focus-visible:ring-\[\d+px\] focus-visible:ring-ring\/\d+/g,
    replace: 'focus-ring',
  },
  { find: /focus-visible:ring-\d+ focus-visible:ring-ring/g, replace: 'focus-ring' },
  { find: /focus-visible:ring-destructive\/\d+/g, replace: 'focus-visible:outline-destructive' },
  { find: /focus-visible:border-ring/g, replace: '' },

  // 3. Depth: borders instead of shadows, one shadow for floating surfaces.
  { find: /\bshadow-(?:xs|sm|md)\b/g, replace: '' },
  { find: /\bshadow-xl\b/g, replace: 'shadow-lg' },

  // 4. Ring borders on surfaces become real borders.
  { find: /ring-1 ring-foreground\/\d+/g, replace: 'border border-border' },
  { find: /ring-1 ring-ring\/\d+/g, replace: 'border border-border' },

  // 5. Controls are 16px, not responsive 16→14px.
  { find: /\btext-base md:text-sm\b/g, replace: 'text-sm' },

  // 6. Heights stay hand-written: a blanket h-8 → h-10 rule would also hit
  //    SidebarMenuButton and the calendar grid. The scale is 24 / 32 / 40 / 48:
  //    single-line controls default to h-10 (h-8 at `sm`), Button is
  //    h-6 / h-8 / h-10 / h-12, and multi-line or grid cells keep their own.

  // 7. House rule: buttons are clickable, disabled controls are not.
  {
    find: /disabled:pointer-events-none disabled:opacity-50/g,
    replace: 'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
  },
];

/** Imports are rewritten relative to the family directory that owns the file. */
function rewriteImports(source, family) {
  const ui = family === 'ui' ? './$1' : '../ui/$1';
  const ai = family === 'ai' ? './$1' : '../ai/$1';

  return source
    .replace(/from "@\/components\/ui\/([a-z0-9-]+)"/g, `from "${ui}"`)
    .replace(/from "@\/components\/ai\/([a-z0-9-]+)"/g, `from "${ai}"`)
    .replace(/from "@\/hooks\/([a-z0-9-]+)"/g, 'from "../../hooks/$1"')
    .replace(/from "@\/lib\/([a-z0-9-]+)"/g, 'from "../../lib/$1"');
}

let changed = 0;
let total = 0;

for (const family of FAMILIES) {
  const files = readdirSync(family.dir).filter(
    (file) =>
      file.endsWith('.tsx') && !file.endsWith('.stories.tsx') && !file.endsWith('.test.tsx'),
  );

  total += files.length;

  for (const file of files) {
    const path = join(family.dir, file);
    const before = readFileSync(path, 'utf8');
    let after = rewriteImports(before, family.name);

    for (const rule of RULES) {
      after = after.replace(rule.find, rule.replace);
    }

    // Collapse the whitespace the removals leave behind, but only inside
    // single-line string literals — indentation must survive untouched.
    after = after.replace(/"([^"\n]*)"/g, (_match, inner) => {
      const tidy = inner.replace(/[ \t]{2,}/g, ' ').trim();
      return `"${tidy}"`;
    });

    if (after !== before) {
      writeFileSync(path, after);
      changed += 1;
    }
  }
}

console.log(`Applied the konopskidev style contract to ${changed}/${total} components.`);
