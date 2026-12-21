import * as React from 'react';

import { Button } from '../ui/button';
import { Marker, MarkerContent } from '../ui/marker';

/** Every user-facing string, so the checkpoint can be translated without a fork. */
export type CheckpointLabels = {
  restore: string;
};

const DEFAULT_LABELS: CheckpointLabels = {
  restore: 'Restore',
};

export type CheckpointProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** The note shown on the divider, such as what changed at this point. */
  label: React.ReactNode;
  /** Called when the reader asks to return to this point. No action without it. */
  onRestore?: () => void | Promise<void>;
  labels?: Partial<CheckpointLabels>;
};

/**
 * A divider between turns that marks a point the conversation can return to.
 *
 * The restore button only appears when the app wires it, so a checkpoint that
 * cannot be restored is still a readable note.
 */
function Checkpoint({ label, onRestore, labels, className, ...props }: CheckpointProps) {
  const text = { ...DEFAULT_LABELS, ...labels };

  return (
    <Marker variant="separator" data-slot="checkpoint" className={className} {...props}>
      <MarkerContent data-slot="checkpoint-content" className="inline-flex items-center gap-2">
        <span data-slot="checkpoint-label" className="wrap-break-word">
          {label}
        </span>
        {onRestore ? (
          <Button
            type="button"
            size="xs"
            variant="outline"
            aria-label={text.restore}
            onClick={() => void onRestore()}
          >
            {text.restore}
          </Button>
        ) : null}
      </MarkerContent>
    </Marker>
  );
}

export { Checkpoint };
