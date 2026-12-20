import { CircleAlertIcon, CircleCheckIcon, LoaderCircleIcon } from 'lucide-react';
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

export type SubagentStatus = 'running' | 'done' | 'error';

export type SubagentProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** The line that names the subagent and what it was asked to do. */
  title: React.ReactNode;
  status?: SubagentStatus;
  /** Nested steps, usually a `Trace` of the subagent's tool lines. */
  children?: React.ReactNode;
  /** The subagent's report, shown under its steps. */
  report?: React.ReactNode;
  /** Open the details on mount. */
  defaultOpen?: boolean;
};

function StatusIcon({ status }: { status: SubagentStatus }) {
  if (status === 'running') return <LoaderCircleIcon className="animate-spin" />;
  if (status === 'error') return <CircleAlertIcon />;

  return <CircleCheckIcon />;
}

/**
 * One subagent run, with its tool calls and its report.
 *
 * It reads as one trace line while it has nothing to show, and opens into its
 * nested steps and report once there is something to read.
 */
function Subagent({
  title,
  status = 'done',
  children,
  report,
  defaultOpen = true,
  className,
  ...props
}: SubagentProps) {
  const line = (
    <TraceLine status={status === 'running' ? 'running' : status === 'error' ? 'error' : undefined}>
      <TraceIcon>
        <StatusIcon status={status} />
      </TraceIcon>
      <TraceTitle>{title}</TraceTitle>
    </TraceLine>
  );
  const hasReport = typeof report === 'string' ? report.trim().length > 0 : report != null;
  const hasBody = Boolean(children) || hasReport;

  return (
    <Trace data-slot="subagent" data-status={status} className={className} {...props}>
      {hasBody ? (
        <TraceCollapsible defaultOpen={defaultOpen}>
          <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
          <TraceCollapsibleContent className="flex flex-col gap-3">
            {children}
            {hasReport ? (
              <p data-slot="subagent-report" className="whitespace-pre-wrap">
                {report}
              </p>
            ) : null}
          </TraceCollapsibleContent>
        </TraceCollapsible>
      ) : (
        line
      )}
    </Trace>
  );
}

export { Subagent };
