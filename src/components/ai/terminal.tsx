import { TerminalIcon } from 'lucide-react';
import * as React from 'react';

import { fill } from '../../lib/fill-template';
import { CodeBlock, CodeBlockContent } from '../ui/code-block';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '../ui/trace';

import type { LineStatus } from './task';

/** One command the agent ran and the output it produced. */
export type TerminalEntry = {
  id?: string;
  command: string;
  output?: string;
  error?: string;
  /** True while the command still runs. */
  running?: boolean;
  /** Open the output on mount. */
  defaultOpen?: boolean;
  pending?: boolean;
};

/** Every user-facing string, so the terminal can be translated without a fork. */
export type TerminalLabels = {
  /** `{command}` is where the command text goes. */
  running: string;
  ran: string;
  failed: string;
};

const DEFAULT_LABELS: TerminalLabels = {
  running: 'Running {command}',
  ran: 'Ran {command}',
  failed: 'Failed to run {command}',
};

export type TerminalProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** The commands, in the order the agent ran them. */
  commands: readonly TerminalEntry[];
  labels?: Partial<TerminalLabels>;
};

function CommandRow({ entry, labels }: { entry: TerminalEntry; labels: TerminalLabels }) {
  const running = entry.running === true;
  const failed = !running && entry.error !== undefined;
  const output = entry.error ?? entry.output;

  let status: LineStatus | undefined = undefined;
  if (running) status = 'running';
  else if (entry.pending) status = 'pending';
  else if (failed) status = 'error';

  let label = labels.ran;
  if (running) label = labels.running;
  else if (failed) label = labels.failed;

  const line = (
    <TraceLine status={status}>
      <TraceIcon>
        <TerminalIcon />
      </TraceIcon>
      <TraceTitle>{fill(label, { command: entry.command })}</TraceTitle>
    </TraceLine>
  );

  if (output === undefined || output === '') return line;

  return (
    <TraceCollapsible defaultOpen={entry.defaultOpen}>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock size="sm" variant={failed ? 'destructive' : 'default'}>
          <CodeBlockContent wrap className="max-h-64">
            {output}
          </CodeBlockContent>
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/**
 * The commands the agent ran, with their output as it streams.
 *
 * A running command is a single shimmering line; once output arrives the row
 * opens to show it in the code block chrome. An error is shown in the
 * destructive colour and its own line.
 */
function Terminal({ commands, labels, className, ...props }: TerminalProps) {
  const text = { ...DEFAULT_LABELS, ...labels };

  return (
    <Trace data-slot="terminal" className={className} {...props}>
      {commands.map((entry, index) => (
        <CommandRow key={entry.id ?? `${index}-${entry.command}`} entry={entry} labels={text} />
      ))}
    </Trace>
  );
}

export { Terminal };
