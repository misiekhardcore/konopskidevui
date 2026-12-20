import * as React from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { dynamicToolParts, toolParts } from '../../testing/ai-parts';
import { Tool } from './tool';

import type { ToolPart, ToolProps } from './tool';

import preview from '#.storybook/preview';

const stack = `TypeError: Cannot read properties of undefined (reading 'email')
    at loadProfile (/app/src/profile.ts:42:18)
    at async handler (/app/src/server.ts:18:4)
    at async node_modules/next/dist/server/request.js:120:9`;

const stackedErrorPart = {
  type: 'tool-getWeather',
  toolCallId: 'call_getWeather_stack',
  state: 'output-error',
  input: { location: 'Kraków' },
  errorText: stack,
} as unknown as ToolPart;

const meta = preview.meta({
  title: 'AI/Tool',
  component: Tool,
  tags: ['autodocs'],
  parameters: {
    // A transcript column, not a centred card: the row takes its width from the
    // container, so it must not be measured against a shrink-wrapped root.
    layout: 'padded',
    docs: {
      description: {
        component:
          'One tool call across its whole lifecycle, as a single collapsed row built on the trace disclosure: the tool name and the state’s one fact stay visible while arguments, output, errors and the approval body live inside. Approvals use the confirmation card with its actions below the content, and a failed call whose error text carries stack frames renders the stack trace body. An unanswered approval opens itself and holds the row open (ADR 0014).',
      },
    },
  },
  argTypes: {
    part: {
      control: false,
      description: 'The tool part, straight from the message.',
      table: { category: 'Data' },
    },
    labels: {
      control: 'object',
      description: 'Override any user-facing string the row and approval body show.',
      table: { category: 'Content' },
    },
    open: {
      control: 'boolean',
      description: 'Drive the disclosure; leave unset to let the row remember its own state.',
      table: { category: 'State' },
    },
    onOpenChange: {
      control: false,
      description: 'Called with the next expanded state.',
      table: { category: 'State' },
    },
    onApprove: {
      control: false,
      description: 'Called with `{ id }` when an approval is granted.',
      table: { category: 'Behaviour' },
    },
    onDeny: {
      control: false,
      description: 'Called with `{ id, reason? }` when an approval is denied.',
      table: { category: 'Behaviour' },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {
    part: toolParts['input-streaming'],
    onOpenChange: fn(),
    onApprove: fn(),
    onDeny: fn(),
  },
});

/**
 * The app owns the tool part, so this harness applies the decision the way the
 * AI SDK round-trip does: the recorded answer replaces the pending request.
 */
function ApprovalPlayground({ part: initialPart, onApprove, onDeny, ...args }: ToolProps) {
  const [part, setPart] = React.useState<ToolPart>(initialPart);

  return (
    <Tool
      {...args}
      part={part}
      onApprove={(approval) => {
        onApprove?.(approval);
        setPart({
          ...toolParts['approval-responded'],
          approval: { id: approval.id, approved: true },
        });
      }}
      onDeny={(denial) => {
        onDeny?.(denial);
        setPart({
          ...toolParts['output-denied'],
          approval: {
            id: denial.id,
            approved: false,
            reason: denial.reason ?? 'Denied in the story.',
          },
        });
      }}
    />
  );
}

/** While the input streams the row is already named, and the partial JSON is safe to open. */
export const Running = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /getWeather/ });

    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger);

    await expect(canvas.getByText('{"location":"Kra')).toBeInTheDocument();
    await expect(args.onOpenChange).toHaveBeenCalledWith(true);
  },
});

/** A call whose input is complete: the row carries the name, the arguments are one click away. */
export const Available = meta.story({
  args: { part: toolParts['input-available'] },
  // The row inside a shrink-wrapped message bubble, which is where its own
  // width is decided by its contents rather than by a column.
  render: (args) => (
    <div className="w-fit max-w-full">
      <Tool {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /getWeather/ });
    const nameLeft = trigger.getBoundingClientRect().left;

    await userEvent.click(trigger);

    const details = canvasElement.querySelector('[data-slot="trace-collapsible-content-inner"]');
    const detailsWidth = details?.getBoundingClientRect().width ?? 0;

    await expect(canvas.getByText('Input')).toBeInTheDocument();
    // The details need room of their own: a body held to the label's width
    // hides the arguments behind a horizontal scrollbar.
    await expect(detailsWidth).toBeGreaterThan(trigger.getBoundingClientRect().width);
    // The bubble grows to the right, so the name stays where it was.
    await expect(trigger.getBoundingClientRect().left).toBeCloseTo(nameLeft, 1);
  },
});

/** A pending approval is the one row that opens itself and will not collapse. */
export const AwaitingApproval = meta.story({
  args: { part: toolParts['approval-requested'] },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /getWeather/ });

    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(trigger);

    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('button', { name: 'Approve' })).toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: 'Approve' }));

    await expect(args.onApprove).toHaveBeenCalledWith({ id: 'approval_getWeather' });
  },
});

/** Approving and declining update the part in place, like the app answering the SDK. */
export const ReactiveApproval = meta.story({
  args: { part: toolParts['approval-requested'] },
  render: (args) => <ApprovalPlayground {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Approve' }));

    await expect(args.onApprove).toHaveBeenCalledWith({ id: 'approval_getWeather' });
    await expect(
      canvas.getByRole('button', { name: /getWeather was approved/ }),
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: /getWeather was approved/ }));
    await expect(canvas.getByRole('status')).toHaveTextContent('was approved');
    await expect(canvas.queryByRole('button', { name: 'Approve' })).toBeNull();
  },
});

/** Declining carries the typed reason and shows the recorded denial. */
export const ReactiveDenial = meta.story({
  args: { part: toolParts['approval-requested'] },
  render: (args) => <ApprovalPlayground {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.type(
      canvas.getByLabelText('Reason for declining (optional)'),
      'Not my location.',
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Decline' }));

    await expect(args.onDeny).toHaveBeenCalledWith({
      id: 'approval_getWeather',
      reason: 'Not my location.',
    });
    await userEvent.click(canvas.getByRole('button', { name: /getWeather was declined/ }));
    await expect(canvas.getByRole('status')).toHaveTextContent('was declined');
    await expect(canvas.getByText('Not my location.')).toBeInTheDocument();
  },
});

/** While the app's answer is unsettled the buttons stay disabled. */
export const Pending = meta.story({
  args: { part: toolParts['approval-requested'], onApprove: fn(() => new Promise<void>(() => {})) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Approve' }));

    await expect(canvas.getByRole('button', { name: 'Approve' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Decline' })).toBeDisabled();
  },
});

/** A recorded decision collapses again, and the summary says what was decided. */
export const Answered = meta.story({
  args: { part: toolParts['approval-responded'] },
});

/** A denial, read back with the reason the person gave. */
export const Declined = meta.story({
  args: { part: toolParts['output-denied'] },
});

/** A finished call: structured output reads as JSON in the code block chrome. */
export const Completed = meta.story({
  args: { part: toolParts['output-available'] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: /getWeather/ }));

    await expect(canvas.getByText(/"temperatureC": 21/)).toBeInTheDocument();
  },
});

/** A failed call keeps the tool's name and puts the error in the destructive body. */
export const Failed = meta.story({
  args: { part: toolParts['output-error'] },
});

/** A failed call with stack frames renders the StackTrace body. */
export const FailedWithStack = meta.story({
  args: { part: stackedErrorPart },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: /getWeather/ }));
    await expect(canvas.getByRole('button', { name: /Failed: TypeError/ })).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: /loadProfile/ })).toBeInTheDocument();
  },
});

/** A provider-executed call is marked apart from one the client ran. */
export const ProviderExecuted = meta.story({
  args: { part: dynamicToolParts['output-available'] },
});

/** A tool the app did not type is still named, by its runtime-provided name. */
export const DynamicTool = meta.story({
  args: { part: dynamicToolParts['input-available'] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: /lookup_order/ }));

    // A dynamic tool's arguments are as readable as a typed tool's.
    await expect(canvas.getByText(/"orderId"/)).toBeInTheDocument();
  },
});

/** A dynamic tool's approval is named by its runtime name too. */
export const DynamicApproval = meta.story({
  args: { part: dynamicToolParts['approval-requested'] },
});
