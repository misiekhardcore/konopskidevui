import {
  CircleCheckIcon,
  CircleDotIcon,
  CircleIcon,
  ListChecksIcon,
  ListTodoIcon,
} from 'lucide-react';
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

export type QueueTodoStatus = 'pending' | 'in_progress' | 'completed';

/** One task the agent is tracking. */
export type QueueTodo = {
  content: string;
  status: QueueTodoStatus;
};

/** Every user-facing string, so the queue can be translated without a fork. */
export type QueueLabels = {
  /** `{count}` is where the number of open tasks goes. */
  todo: string;
  /** `{count}` is where the number of finished tasks goes. */
  completed: string;
};

const DEFAULT_LABELS: QueueLabels = {
  todo: '{count} to do',
  completed: '{count} completed',
};

export type QueueProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** The task list, in the order the agent wrote it. */
  todos: readonly QueueTodo[];
  /** True while the chat streams; only then does the task in progress shimmer. */
  streaming?: boolean;
  labels?: Partial<QueueLabels>;
};

function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

function TodoIcon({ status }: { status: QueueTodoStatus }) {
  if (status === 'completed') return <CircleCheckIcon />;
  if (status === 'in_progress') return <CircleDotIcon />;

  return <CircleIcon />;
}

function TodoLine({ todo, streaming }: { todo: QueueTodo; streaming: boolean }) {
  return (
    <TraceLine status={streaming && todo.status === 'in_progress' ? 'running' : undefined}>
      <TraceIcon>
        <TodoIcon status={todo.status} />
      </TraceIcon>
      <TraceTitle>{todo.content}</TraceTitle>
    </TraceLine>
  );
}

/**
 * The agent's task list, split into open and completed sections.
 *
 * The list opens to show its items. Only the task in progress shimmers, and
 * only while the chat streams, so it stops when the agent stops.
 */
function Queue({ todos, streaming = false, labels, className, ...props }: QueueProps) {
  const text = { ...DEFAULT_LABELS, ...labels };

  if (todos.length === 0) return null;

  const pending = todos.filter((todo) => todo.status !== 'completed');
  const completed = todos.filter((todo) => todo.status === 'completed');

  return (
    <Trace data-slot="queue" className={className} {...props}>
      {pending.length > 0 ? (
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>
                <ListTodoIcon />
              </TraceIcon>
              <TraceTitle>{fill(text.todo, { count: pending.length })}</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <Trace>
              {pending.map((todo) => (
                <TodoLine key={todo.content} todo={todo} streaming={streaming} />
              ))}
            </Trace>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      ) : null}

      {completed.length > 0 ? (
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>
                <ListChecksIcon />
              </TraceIcon>
              <TraceTitle>{fill(text.completed, { count: completed.length })}</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <Trace>
              {completed.map((todo) => (
                <TodoLine key={todo.content} todo={todo} streaming={streaming} />
              ))}
            </Trace>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      ) : null}
    </Trace>
  );
}

export { Queue };
