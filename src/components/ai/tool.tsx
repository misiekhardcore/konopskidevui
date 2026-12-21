'use client';

import { getToolName } from 'ai';
import { WrenchIcon } from 'lucide-react';
import * as React from 'react';

import { useControllableOpen } from '../../hooks/use-controllable-open';
import { formatPayload, jsonText } from '../../lib/format-payload';
import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from '../ui/code-block';
import { Input } from '../ui/input';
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
import { Confirmation } from './confirmation';
import { StackTrace } from './stack-trace';

import type { LineStatus } from './task';
import type { DynamicToolUIPart, ToolUIPart } from 'ai';

export type ToolPart = ToolUIPart | DynamicToolUIPart;

/** An answer to a request, carrying the id the app hands back to the SDK. */
export type ToolApprovalResponse = { id: string };

/** A denial, which may also carry the reason the person typed. */
export type ToolApprovalDenial = { id: string; reason?: string };

/** Every user-facing string, so the row can be translated without a fork. */
export type ToolLabels = {
  running: string;
  awaitingApproval: string;
  approved: string;
  declined: string;
  failed: string;
  providerExecuted: string;
  unnamedTool: string;
  partialInput: string;
  input: string;
  output: string;
  error: string;
  approve: string;
  decline: string;
  reason: string;
  reasonPlaceholder: string;
  submitting: string;
};

const DEFAULT_LABELS: ToolLabels = {
  running: 'is running',
  awaitingApproval: 'is waiting for your approval',
  approved: 'was approved',
  declined: 'was declined',
  failed: 'failed',
  providerExecuted: 'provider-executed',
  unnamedTool: 'Tool',
  partialInput: 'Partial input',
  input: 'Input',
  output: 'Output',
  error: 'Error',
  approve: 'Approve',
  decline: 'Decline',
  reason: 'Reason for declining (optional)',
  reasonPlaceholder: 'Why are you declining this call?',
  submitting: 'is recording your decision',
};

// `part` is also a DOM attribute, so it has to leave the forwarded props or the
// element's `part?: string` would be intersected into the tool part.
export type ToolProps = Omit<React.ComponentProps<'div'>, 'children' | 'part'> & {
  part: ToolPart;
  /** Override the strings shown, one at a time. */
  labels?: Partial<ToolLabels>;
  /** Drive the disclosure instead of letting the row remember its own state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called with the approval id; the app forwards it to `addToolApprovalResponse`. */
  onApprove?: (approval: ToolApprovalResponse) => void | Promise<void>;
  /** Called with the approval id and the typed reason, when one was given. */
  onDeny?: (denial: ToolApprovalDenial) => void | Promise<void>;
  /**
   * Why the person viewing the transcript cannot answer a pending approval,
   * such as lost access. The request then renders read-only, with no actions.
   */
  approvalUnavailable?: React.ReactNode;
};

/** The partial JSON a still-streaming call has produced, as text and never parsed. */
function partialInputOf(part: ToolPart): string | null {
  if (part.state === 'input-streaming' && part.rawInput) return part.rawInput;

  return jsonText(part.input);
}

/** An opaque descriptor is shown as-is and never interpreted. */
function formatDescriptor(descriptor: unknown): string | null {
  if (descriptor === undefined || descriptor === null) return null;

  return typeof descriptor === 'string' ? descriptor : (formatPayload(descriptor) ?? null);
}

/** Stack frames in an error text: an `at ...` line after the message. */
function hasStackFrames(text: string): boolean {
  return text.split('\n').some((line) => /^\s+at\s/.test(line));
}

/** The one fact a state has to offer, before the details are opened. */
function stateFactOf(part: ToolPart, text: ToolLabels): string | null {
  switch (part.state) {
    case 'input-streaming':
      return text.running;
    case 'approval-requested':
      return text.awaitingApproval;
    case 'approval-responded':
      return part.approval?.approved ? text.approved : text.declined;
    case 'input-available':
    case 'output-available':
      return null;
    case 'output-error':
      return text.failed;
    case 'output-denied':
      return text.declined;
    default:
      return null;
  }
}

function ToolSection({
  label,
  children,
  variant,
}: {
  label: string;
  children: React.ReactNode;
  variant?: 'default' | 'destructive';
}) {
  return (
    <CodeBlock size="sm" variant={variant}>
      <CodeBlockHeader>
        <CodeBlockTitle>{label}</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent wrap className="max-h-64">
        {children}
      </CodeBlockContent>
    </CodeBlock>
  );
}

/**
 * One tool call, in every state the SDK can deliver it in.
 *
 * Each call is one collapsed row built on the trace disclosure primitives, so
 * the transcript stays scannable and the details stay one click away (ADR 0014).
 * The row is a plain line while the call runs and opens into a collapsible
 * code block once it has output, an error or an approval. An unanswered
 * approval opens the row by itself and holds it open; the approval body is the
 * merged AI Elements confirmation, with its actions below the content. An
 * `output-error` whose error text carries stack frames on top of the error
 * renders the `StackTrace` display. Outputs and errors are data in, events
 * out — the app owns the conversation.
 */
function Tool({
  part,
  labels,
  open,
  onOpenChange,
  onApprove,
  onDeny,
  approvalUnavailable,
  className,
  ...props
}: ToolProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const requested = part.state === 'approval-requested';
  const unavailable = requested && Boolean(approvalUnavailable);
  const [rememberedOpen, requestOpenChange] = useControllableOpen({ open, onOpenChange });
  const expanded = requested || rememberedOpen;
  const name = getToolName(part).trim() || text.unnamedTool;
  const fact = stateFactOf(part, text);
  const providerExecuted = part.providerExecuted === true;
  const approval = part.approval;
  const [pending, setPending] = React.useState(false);
  const [reason, setReason] = React.useState('');
  const reasonId = React.useId();

  function handleOpenChange(next: boolean) {
    // A pending approval is the one row that refuses to close: the decision is
    // the point, and collapsing it would hide the arguments being judged.
    if (requested && !next) return;

    requestOpenChange(next);
  }

  const partialInput = partialInputOf(part);
  const inputText = part.state === 'input-streaming' ? null : jsonText(part.input);
  const output = part.state === 'output-available' ? part.output : undefined;
  let outputText;
  if (typeof output === 'string') outputText = output;
  else if (output === undefined) outputText = null;
  else outputText = jsonText(output);

  const errorText = part.state === 'output-error' ? part.errorText : undefined;

  let lineStatus: LineStatus;
  if (part.state === 'input-streaming') lineStatus = 'running';
  else if (part.state === 'output-error') lineStatus = 'error';

  let approvalStatus: React.ReactNode = text.declined;
  if (pending) approvalStatus = text.submitting;
  else if (unavailable) approvalStatus = approvalUnavailable;
  else if (requested) approvalStatus = text.awaitingApproval;
  else if (approval?.approved) approvalStatus = text.approved;

  async function respond(decision: 'approve' | 'deny') {
    if (!approval || unavailable) return;

    setPending(true);

    try {
      if (decision === 'approve') {
        await onApprove?.({ id: approval.id });
        return;
      }

      const typed = reason.trim();

      await onDeny?.(typed ? { id: approval.id, reason: typed } : { id: approval.id });
    } finally {
      setPending(false);
    }
  }

  const outputTextComp =
    typeof output === 'string' ? (
      <span className="wrap-break-word whitespace-pre-wrap">{outputText}</span>
    ) : (
      outputText
    );
  const onConfirmCallback = requested && !unavailable ? () => respond('approve') : undefined;
  const onCancelCallback = requested && !unavailable ? () => respond('deny') : undefined;
  return (
    <Trace className={className} {...props} data-slot="tool" data-state={part.state}>
      <TraceCollapsible open={expanded} onOpenChange={handleOpenChange}>
        <TraceCollapsibleTrigger>
          <TraceLine status={lineStatus}>
            <TraceIcon>
              <WrenchIcon />
            </TraceIcon>
            <TraceTitle>{name}</TraceTitle>
            {!!fact && <TraceDescription>{fact}</TraceDescription>}
            {!!providerExecuted && (
              <TraceDescription data-slot="tool-provider">{text.providerExecuted}</TraceDescription>
            )}
          </TraceLine>
        </TraceCollapsibleTrigger>

        {/*
          The details keep their own intrinsic width so the arguments and output
          stay readable. `min-w-0` lets them shrink to the container instead of
          overflowing a narrow column.
        */}
        <TraceCollapsibleContent className="flex min-w-0 flex-col gap-3">
          {part.state === 'input-streaming' && !!partialInput && (
            <ToolSection label={text.partialInput}>{partialInput}</ToolSection>
          )}

          {!!inputText && !approval && <ToolSection label={text.input}>{inputText}</ToolSection>}

          {!!outputText && <ToolSection label={text.output}>{outputTextComp}</ToolSection>}

          {!!errorText &&
            (hasStackFrames(errorText) ? (
              <StackTrace stack={errorText} />
            ) : (
              <ToolSection label={text.error} variant="destructive">
                {errorText}
              </ToolSection>
            ))}

          {!!approval && (
            <Confirmation
              data-slot="tool-approval"
              data-state={part.state}
              data-unavailable={unavailable || undefined}
              title={name}
              icon={<WrenchIcon />}
              status={approvalStatus}
              labels={{ confirm: text.approve, cancel: text.decline }}
              pending={pending}
              onConfirm={onConfirmCallback}
              onCancel={onCancelCallback}
            >
              {!!inputText && (
                <CodeBlock size="sm">
                  <CodeBlockContent>{inputText}</CodeBlockContent>
                </CodeBlock>
              )}

              {formatDescriptor(approval.descriptor) && (
                <p data-slot="tool-approval-descriptor" className="text-xs text-muted-foreground">
                  {formatDescriptor(approval.descriptor)}
                </p>
              )}

              {!!requested && !!approval.requestReason && (
                <p
                  data-slot="tool-approval-request-reason"
                  className="text-xs text-muted-foreground"
                >
                  {approval.requestReason}
                </p>
              )}

              {!requested && !!approval.reason && (
                <p data-slot="tool-approval-reason" className="text-xs text-muted-foreground">
                  {approval.reason}
                </p>
              )}

              {!!requested && !unavailable && (
                <div data-slot="tool-approval-actions" className="flex flex-col gap-1.5">
                  <label htmlFor={reasonId} className="text-xs font-medium text-muted-foreground">
                    {text.reason}
                  </label>
                  <Input
                    id={reasonId}
                    value={reason}
                    placeholder={text.reasonPlaceholder}
                    disabled={pending}
                    onChange={(event) => setReason(event.target.value)}
                  />
                </div>
              )}
            </Confirmation>
          )}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

export { Tool };
