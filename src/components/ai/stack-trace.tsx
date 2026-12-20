import { FileCodeIcon, LayersIcon, TerminalIcon } from 'lucide-react';
import * as React from 'react';

import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '../ui/trace';

/** Every user-facing string, so the trace can be translated without a fork. */
export type StackTraceLabels = {
  /** `{error}` is where the error's first line goes. */
  failed: string;
  /** `{count}` is where the number of framework frames goes. */
  frameworkFrames: string;
};

const DEFAULT_LABELS: StackTraceLabels = {
  failed: 'Failed: {error}',
  frameworkFrames: '{count} framework frames',
};

export type StackTraceProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** The stack text, with the error message on its first line. */
  stack: string;
  /** Open the trace on mount. */
  defaultOpen?: boolean;
  labels?: Partial<StackTraceLabels>;
};

type StackFrame = {
  line: string;
  name?: string;
  file?: string;
  lineNumber?: string;
  internal: boolean;
};

function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

function parseFrame(line: string): StackFrame {
  const named = /^at (.+) \((.+):(\d+):(\d+)\)$/.exec(line);
  const bare = named ? null : /^at (.+):(\d+):(\d+)$/.exec(line);

  return {
    line,
    name: named?.[1],
    file: named?.[2] ?? bare?.[1],
    lineNumber: named?.[3] ?? bare?.[2],
    internal: line.includes('node_modules') || line.includes('node:'),
  };
}

/**
 * A failed tool call and its stack frames.
 *
 * The app's own frames stay in view with a link to the file; framework frames
 * fold into one line so they do not bury the frame that caused the failure.
 */
function StackTrace({ stack, defaultOpen = true, labels, className, ...props }: StackTraceProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const [error = '', ...lines] = stack
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (!error) return null;

  const frames = lines.map(parseFrame);
  const appFrames = frames.filter((frame) => !frame.internal);
  const internalFrames = frames.filter((frame) => frame.internal);

  return (
    <Trace data-slot="stack-trace" className={className} {...props}>
      <TraceCollapsible defaultOpen={defaultOpen}>
        <TraceCollapsibleTrigger>
          <TraceLine status="error">
            <TraceIcon>
              <TerminalIcon />
            </TraceIcon>
            <TraceTitle>{fill(text.failed, { error })}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="flex flex-col gap-2">
          <p data-slot="stack-trace-error" className="font-mono text-xs text-destructive">
            {error}
          </p>
          {appFrames.length > 0 || internalFrames.length > 0 ? (
            <Trace>
              {appFrames.map((frame) => (
                <a
                  key={frame.line}
                  href={
                    frame.file && frame.lineNumber
                      ? `#${frame.file}:${frame.lineNumber}`
                      : undefined
                  }
                >
                  <TraceLine>
                    <TraceIcon>
                      <FileCodeIcon />
                    </TraceIcon>
                    <TraceTitle>
                      {frame.name && frame.file && frame.lineNumber
                        ? `${frame.name} in ${frame.file}:${frame.lineNumber}`
                        : frame.line}
                    </TraceTitle>
                  </TraceLine>
                </a>
              ))}
              {internalFrames.length > 0 ? (
                <TraceCollapsible>
                  <TraceCollapsibleTrigger>
                    <TraceLine>
                      <TraceIcon>
                        <LayersIcon />
                      </TraceIcon>
                      <TraceTitle>
                        {fill(text.frameworkFrames, { count: internalFrames.length })}
                      </TraceTitle>
                    </TraceLine>
                  </TraceCollapsibleTrigger>
                  <TraceCollapsibleContent>
                    <ol
                      data-slot="stack-trace-frames"
                      className="flex flex-col gap-1 overflow-x-auto rounded-sm bg-muted p-3 font-mono text-xs"
                    >
                      {internalFrames.map((frame) => (
                        <li key={frame.line} className="whitespace-nowrap">
                          {frame.line}
                        </li>
                      ))}
                    </ol>
                  </TraceCollapsibleContent>
                </TraceCollapsible>
              ) : null}
            </Trace>
          ) : null}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

export { StackTrace };
