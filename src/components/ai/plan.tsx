import { CircleCheckIcon, CircleDotIcon, CircleIcon, RouteIcon } from 'lucide-react';
import * as React from 'react';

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

function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

function StepIcon({ status }: { status: PlanStepStatus }) {
  if (status === 'done') return <CircleCheckIcon />;
  if (status === 'running') return <CircleDotIcon />;

  return <CircleIcon />;
}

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

  return (
    <Trace data-slot="plan" className={className} {...props}>
      <TraceCollapsible defaultOpen={defaultOpen}>
        <TraceCollapsibleTrigger>
          <TraceLine status={running ? 'running' : undefined}>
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
            {steps.map((step, index) => (
              <TraceLine
                key={`${index}-${step.title}`}
                status={
                  step.status === 'pending'
                    ? 'pending'
                    : streaming && step.status === 'running'
                      ? 'running'
                      : undefined
                }
              >
                <TraceIcon>
                  <StepIcon status={step.status} />
                </TraceIcon>
                <TraceTitle>{step.title}</TraceTitle>
              </TraceLine>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

export { Plan };
