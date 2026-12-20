'use client';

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

export type TaskStepStatus = 'done' | 'running' | 'pending';

/** One step in a task the agent is carrying out. */
export type TaskStep = {
  title: string;
  status: TaskStepStatus;
};

export type TaskProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  title: string;
  steps: readonly TaskStep[];
  /** True while the chat streams; a running step outside a stream reads as stopped. */
  streaming?: boolean;
  /** Drive the disclosure; leave unset to follow the running state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

type LineStatus = 'running' | 'error' | undefined;

function stepStatus(status: TaskStepStatus, streaming: boolean): LineStatus {
  if (status === 'done') return undefined;

  return status === 'running' && streaming ? 'running' : 'error';
}

function StatusIcon({ status }: { status?: LineStatus }) {
  if (status === 'running') return <LoaderCircleIcon className="animate-spin" />;

  return status === 'error' ? <CircleAlertIcon /> : <CircleCheckIcon />;
}

/**
 * The steps the agent takes, as it takes them.
 *
 * The summary opens while a step runs and folds when all steps are done. A
 * step that stopped before it finished reads as an error rather than as ongoing
 * work.
 */
function Task({
  title,
  steps,
  streaming = false,
  open,
  onOpenChange,
  className,
  ...props
}: TaskProps) {
  const [uncontrolled, setUncontrolled] = React.useState(undefined as boolean | undefined);
  const mapped = steps.map((step) => ({
    title: step.title,
    status: stepStatus(step.status, streaming),
  }));
  const status: LineStatus = mapped.some((step) => step.status === 'error')
    ? 'error'
    : mapped.some((step) => step.status === 'running')
      ? 'running'
      : undefined;
  const expanded = open ?? uncontrolled ?? status === 'running';

  function handleOpenChange(next: boolean) {
    if (open === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  }

  return (
    <Trace data-slot="task" data-status={status ?? 'done'} className={className} {...props}>
      <TraceCollapsible open={expanded} onOpenChange={handleOpenChange}>
        <TraceCollapsibleTrigger>
          <TraceLine status={status}>
            <TraceIcon>
              <StatusIcon status={status} />
            </TraceIcon>
            <TraceTitle>{title}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {mapped.map((step, index) => (
              <TraceLine key={`${index}-${step.title}`} status={step.status}>
                <TraceTitle>{step.title}</TraceTitle>
              </TraceLine>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

export { Task };
