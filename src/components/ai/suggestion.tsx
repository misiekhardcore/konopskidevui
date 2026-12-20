import { cn } from 'cn';
import * as React from 'react';

import { Button } from '../ui/button';

/** Every user-facing string, so the suggestions can be translated without a fork. */
export type SuggestionLabels = {
  suggestions: string;
};

const DEFAULT_LABELS: SuggestionLabels = {
  suggestions: 'Suggestions',
};

export type SuggestionProps = Omit<React.ComponentProps<'div'>, 'children' | 'onSelect'> & {
  /** The prompts offered as one-click buttons, in the order they show. */
  suggestions: readonly string[];
  onSelect: (suggestion: string) => void;
  /** Disable every suggestion, e.g. while the composer cannot send. */
  disabled?: boolean;
  labels?: Partial<SuggestionLabels>;
};

/**
 * Short prompts the reader can send with one click.
 *
 * The row scrolls sideways when it runs out of room, and it shows nothing when
 * there are no suggestions, so it can sit above a composer unconditionally.
 */
function Suggestion({
  suggestions,
  onSelect,
  disabled = false,
  labels,
  className,
  ...props
}: SuggestionProps) {
  if (suggestions.length === 0) return null;

  const text = { ...DEFAULT_LABELS, ...labels };

  return (
    <div
      role="group"
      aria-label={text.suggestions}
      data-slot="suggestion"
      className={cn(
        'flex scroll-fade-x scrollbar-none gap-2 overflow-x-auto overscroll-x-contain',
        className,
      )}
      {...props}
    >
      {suggestions.map((suggestion, index) => (
        <Button
          key={`${index}-${suggestion}`}
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0"
          disabled={disabled}
          onClick={() => onSelect(suggestion)}
        >
          {suggestion}
        </Button>
      ))}
    </div>
  );
}

export { Suggestion };
