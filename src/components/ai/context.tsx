import { cn } from 'cn';

import { fill } from '../../lib/fill-template';
import { Button } from '../ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../ui/hover-card';
import { Progress } from '../ui/progress';

/** Token usage for one turn, as the AI SDK reports it in message metadata. */
export type ContextUsage = {
  /** `LanguageModelUsage.inputTokens` from the finish part of the stream. */
  inputTokens?: number | null;
  /** `LanguageModelUsage.outputTokens`, which includes reasoning tokens. */
  outputTokens?: number | null;
  /** A flat reasoning count for streams that report it without details. */
  reasoningTokens?: number | null;
  /** `LanguageModelUsage.outputTokenDetails`, where the SDK nests the reasoning count. */
  outputTokenDetails?: { reasoningTokens?: number | null } | null;
  /** The model's context window, in tokens. */
  limit: number;
};

/** Every user-facing string, so the meter can be translated without a fork. */
export type ContextLabels = {
  /** `{percent}` is where the rounded percentage goes. */
  label: string;
  context: string;
  /** `{used}` and `{limit}` are where the two token figures go. */
  used: string;
  input: string;
  output: string;
  reasoning: string;
  progress: string;
};

const DEFAULT_LABELS: ContextLabels = {
  label: '{percent}% context',
  context: 'Context',
  used: '{used} / {limit}',
  input: 'Input',
  output: 'Output',
  reasoning: 'Reasoning',
  progress: 'Context used',
};

export type ContextProps = {
  usage: ContextUsage;
  labels?: Partial<ContextLabels>;
  className?: string;
};

/** Tokens in the short form a reader expects: `8420` stays, `128000` becomes `128k`. */
function formatTokens(value: number) {
  if (value < 1000) return String(value);

  return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`;
}

/**
 * How much of the model's context window the turn used.
 *
 * The trigger shows the percentage and the preview breaks it down by input,
 * output and reasoning tokens. The fields follow the AI SDK's
 * `LanguageModelUsage` (`inputTokens`, `outputTokens`, and the reasoning count
 * under `outputTokenDetails`), so a turn's metadata can be passed straight in
 * with the model's window size added as `limit`. The SDK does not send the
 * window size, so the app supplies it. As in the SDK, output tokens already
 * include reasoning tokens, so the used total is input plus output.
 */
function Context({ usage, labels, className }: ContextProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const input = usage.inputTokens ?? 0;
  const output = usage.outputTokens ?? 0;
  const reasoningTokens =
    usage.reasoningTokens ?? usage.outputTokenDetails?.reasoningTokens ?? undefined;
  const used = input + output;
  const percent = usage.limit > 0 ? Math.min(100, Math.round((used / usage.limit) * 100)) : 0;
  const rows = [
    { label: text.input, value: input },
    { label: text.output, value: output },
    ...(reasoningTokens === undefined ? [] : [{ label: text.reasoning, value: reasoningTokens }]),
  ];

  return (
    <HoverCard openDelay={10} closeDelay={100}>
      <HoverCardTrigger asChild>
        <Button variant="outline" size="sm" data-slot="context-trigger">
          {fill(text.label, { percent })}
        </Button>
      </HoverCardTrigger>
      <HoverCardContent data-slot="context" className={cn('flex w-64 flex-col gap-3', className)}>
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium">{text.context}</span>
          <span className="text-muted-foreground">
            {fill(text.used, { used: formatTokens(used), limit: formatTokens(usage.limit) })}
          </span>
        </div>
        <Progress value={percent} aria-label={text.progress} />
        <div className="flex flex-col gap-1 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-3">
              <span className="text-muted-foreground">{row.label}</span>
              <span>{formatTokens(row.value)}</span>
            </div>
          ))}
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

export { Context };
