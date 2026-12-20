import { CheckIcon, CircleDashedIcon, FileCodeIcon, FlaskConicalIcon, XIcon } from 'lucide-react';
import * as React from 'react';

import { CodeBlock, CodeBlockContent } from '../ui/code-block';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '../ui/trace';

export type TestCaseStatus = 'passed' | 'failed' | 'skipped';

/** One test in a suite. */
export type TestCase = {
  name: string;
  status: TestCaseStatus;
  /** The failure output, for a failed test. */
  error?: string;
};

/** One suite of tests, such as a test file. */
export type TestSuite = {
  name: string;
  tests: readonly TestCase[];
};

/** Every user-facing string, so the results can be translated without a fork. */
export type TestResultsLabels = {
  /** `{count}` is where the number of tests goes. */
  tests: string;
  /** `{count}` is where the number of failures goes. */
  failed: string;
  /** `{count}` is where the number of skipped tests goes. */
  skipped: string;
  /** `{command}` is where the command goes. */
  running: string;
  /** `{counts}` is where the summary goes. */
  ran: string;
  /** `{command}` is where the command goes. */
  failedToRun: string;
  /** `{name}` is where the test name goes. */
  skippedTest: string;
};

const DEFAULT_LABELS: TestResultsLabels = {
  tests: '{count} tests',
  failed: '{count} failed',
  skipped: '{count} skipped',
  running: 'Running {command}',
  ran: 'Ran {counts}',
  failedToRun: 'Failed to run {command}',
  skippedTest: 'Skipped {name}',
};

export type TestResultsProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** The suites the run reported. */
  suites: readonly TestSuite[];
  /** The command that ran, shown while it runs or when it stops early. */
  command?: string;
  running?: boolean;
  /** The run-level error, when the command itself failed. */
  error?: string;
  labels?: Partial<TestResultsLabels>;
};

function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

function countsOf(tests: readonly TestCase[]) {
  return {
    total: tests.length,
    failed: tests.filter((test) => test.status === 'failed').length,
    skipped: tests.filter((test) => test.status === 'skipped').length,
  };
}

function countsText(counts: ReturnType<typeof countsOf>, labels: TestResultsLabels) {
  return [
    fill(labels.tests, { count: counts.total }),
    counts.failed > 0 ? fill(labels.failed, { count: counts.failed }) : null,
    counts.skipped > 0 ? fill(labels.skipped, { count: counts.skipped }) : null,
  ]
    .filter(Boolean)
    .join(', ');
}

function TestRow({ test, labels }: { test: TestCase; labels: TestResultsLabels }) {
  if (test.status === 'failed') {
    return (
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine status="error">
            <TraceIcon>
              <XIcon />
            </TraceIcon>
            <TraceTitle>{test.name}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm" variant="destructive">
            <CodeBlockContent wrap className="max-h-64">
              {test.error ?? ''}
            </CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    );
  }

  const skipped = test.status === 'skipped';

  return (
    <TraceLine>
      <TraceIcon>{skipped ? <CircleDashedIcon /> : <CheckIcon />}</TraceIcon>
      <TraceTitle>{skipped ? fill(labels.skippedTest, { name: test.name }) : test.name}</TraceTitle>
    </TraceLine>
  );
}

/**
 * A test run the agent made, with its suites and failures.
 *
 * Failures open by themselves and show their output in the code block chrome.
 * Passed and skipped tests stay one quiet line each, so a large run reads as a
 * summary rather than a wall of output.
 */
function TestResults({
  suites,
  command = '',
  running = false,
  error,
  labels,
  className,
  ...props
}: TestResultsProps) {
  const text = { ...DEFAULT_LABELS, ...labels };

  if (running) {
    return (
      <Trace data-slot="test-results" data-state="running" className={className} {...props}>
        <TraceLine status="running">
          <TraceIcon>
            <FlaskConicalIcon />
          </TraceIcon>
          <TraceTitle>{fill(text.running, { command })}</TraceTitle>
        </TraceLine>
      </Trace>
    );
  }

  if (error !== undefined) {
    return (
      <Trace data-slot="test-results" data-state="error" className={className} {...props}>
        <TraceLine status="error">
          <TraceIcon>
            <FlaskConicalIcon />
          </TraceIcon>
          <TraceTitle>{fill(text.failedToRun, { command })}</TraceTitle>
        </TraceLine>
      </Trace>
    );
  }

  const summary = countsOf(suites.flatMap((suite) => [...suite.tests]));

  return (
    <Trace data-slot="test-results" data-state="done" className={className} {...props}>
      <TraceCollapsible defaultOpen={summary.failed > 0}>
        <TraceCollapsibleTrigger>
          <TraceLine status={summary.failed > 0 ? 'error' : undefined}>
            <TraceIcon>
              <FlaskConicalIcon />
            </TraceIcon>
            <TraceTitle>{fill(text.ran, { counts: countsText(summary, text) })}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {suites.map((suite) => {
              const counts = countsOf(suite.tests);

              return (
                <TraceCollapsible key={suite.name} defaultOpen={counts.failed > 0}>
                  <TraceCollapsibleTrigger>
                    <TraceLine status={counts.failed > 0 ? 'error' : undefined}>
                      <TraceIcon>
                        <FileCodeIcon />
                      </TraceIcon>
                      <TraceTitle>
                        {suite.name}, {countsText(counts, text)}
                      </TraceTitle>
                    </TraceLine>
                  </TraceCollapsibleTrigger>
                  <TraceCollapsibleContent>
                    <Trace>
                      {suite.tests.map((test) => (
                        <TestRow key={test.name} test={test} labels={text} />
                      ))}
                    </Trace>
                  </TraceCollapsibleContent>
                </TraceCollapsible>
              );
            })}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

export { TestResults };
