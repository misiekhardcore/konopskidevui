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

/** One step in a chain of thought, usually a tool call the agent made. */
export type ChainOfThoughtStep = {
  key?: string;
  title: string;
  status?: 'running' | 'error';
  defaultOpen?: boolean;
  children?: React.ReactNode;
};

/** Every user-facing string, so the summary can be translated without a fork. */
export type ChainOfThoughtLabels = {
  researching: string;
  /** `{count}` is where the number of steps goes. */
  researched: string;
};

const DEFAULT_LABELS: ChainOfThoughtLabels = {
  researching: 'Researching',
  researched: 'Researched in {count} steps',
};

export type ChainOfThoughtProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** The steps, in the order the agent took them. */
  steps: readonly ChainOfThoughtStep[];
  /** True while the steps still stream; the summary opens and shimmers. */
  running?: boolean;
  /** Drive the disclosure; leave unset to follow `running` until the reader opens it. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<ChainOfThoughtLabels>;
};

function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

function StatusIcon({ status }: { status?: 'running' | 'error' }) {
  if (status === 'running') return <LoaderCircleIcon className="animate-spin" />;

  return status === 'error' ? <CircleAlertIcon /> : <CircleCheckIcon />;
}

function Step({ step }: { step: ChainOfThoughtStep }) {
  const line = (
    <TraceLine status={step.status}>
      <TraceIcon>
        <StatusIcon status={step.status} />
      </TraceIcon>
      <TraceTitle>{step.title}</TraceTitle>
    </TraceLine>
  );

  if (!step.children) return line;

  return (
    <TraceCollapsible defaultOpen={step.defaultOpen}>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent>{step.children}</TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/**
 * A summary that expands into the steps the agent took.
 *
 * The summary opens while the steps run and folds when they finish, unless the
 * reader opens or closes it first. Each step can expand further, for example
 * into the output of a tool call.
 */
function ChainOfThought({
  steps,
  running = false,
  open,
  onOpenChange,
  labels,
  className,
  ...props
}: ChainOfThoughtProps) {
  const [uncontrolled, setUncontrolled] = React.useState(undefined as boolean | undefined);
  const text = { ...DEFAULT_LABELS, ...labels };
  const failed = steps.filter((step) => step.status === 'error').length;
  const expanded = open ?? uncontrolled ?? running;
  const status = running ? 'running' : failed > 0 ? 'error' : undefined;

  function handleOpenChange(next: boolean) {
    if (open === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  }

  return (
    <Trace data-slot="chain-of-thought" className={className} {...props}>
      <TraceCollapsible open={expanded} onOpenChange={handleOpenChange}>
        <TraceCollapsibleTrigger>
          <TraceLine status={status}>
            <TraceTitle>
              {running ? text.researching : fill(text.researched, { count: steps.length })}
            </TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {steps.map((step, index) => (
              <Step key={step.key ?? `${index}-${step.title}`} step={step} />
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

export { ChainOfThought };
