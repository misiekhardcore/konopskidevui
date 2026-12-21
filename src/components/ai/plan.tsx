import { RouteIcon } from 'lucide-react';
import * as React from 'react';

import { fill } from '../../lib/fill-template';
import { TraceStatusIcon } from '../../lib/trace-status';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '../ui/trace';

import type { TraceStatus } from '../../lib/trace-status';
import type { LineStatus } from './task';

export type PlanStepStatus = 'done' | 'running' | 'pending';

/** One step in the plan the agent is working through. */
export type PlanStep = {
  title: string;
  status: PlanStepStatus;
};

/** Every user-facing string, so the plan can be translated without a fork. */
export type PlanLabels = {
  /** `{done}` and `{total}` are where the two step counts go. */
  progress: string;
};

const DEFAULT_LABELS: PlanLabels = {
  progress: '{done} of {total} done',
};

export type PlanProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  title: string;
  steps: readonly PlanStep[];
  /** True while the plan still runs; the summary shimmers and its step follows. */
  streaming?: boolean;
  /** Open the plan on mount. */
  defaultOpen?: boolean;
  labels?: Partial<PlanLabels>;
};

const STEP_ICON: Record<PlanStepStatus, TraceStatus> = {
  done: 'done',
  running: 'active',
  pending: 'pending',
};

/**
 * The steps the agent plans to take, as a collapsible trace.
 *
 * Each step carries its own state: done steps show a check, the running step a
 * dot that shimmers while the plan streams, and pending steps stay quiet.
 */
function Plan({
  title,
  steps,
  streaming = false,
  defaultOpen = true,
  labels,
  className,
  ...props
}: PlanProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const done = steps.filter((step) => step.status === 'done').length;
  const running = streaming && done < steps.length;
  const status = running ? 'running' : undefined;

  return (
    <Trace data-slot="plan" className={className} {...props}>
      <TraceCollapsible defaultOpen={defaultOpen}>
        <TraceCollapsibleTrigger>
          <TraceLine status={status}>
            <TraceIcon>
              <RouteIcon />
            </TraceIcon>
            <TraceTitle>{title}</TraceTitle>
            <TraceDescription>
              {fill(text.progress, { done, total: steps.length })}
            </TraceDescription>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {steps.map((step, index) => {
              let status: LineStatus;
              if (step.status === 'pending') status = 'pending';
              else if (streaming && step.status === 'running') status = 'running';
              return (
                <TraceLine key={`${index}-${step.title}`} status={status}>
                  <TraceIcon>
                    <TraceStatusIcon status={STEP_ICON[step.status]} />
                  </TraceIcon>
                  <TraceTitle>{step.title}</TraceTitle>
                </TraceLine>
              );
            })}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

export { Plan };
