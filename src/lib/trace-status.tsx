import {
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDotIcon,
  CircleIcon,
  LoaderCircleIcon,
} from 'lucide-react';

/**
 * The states a trace line or step can show as an icon.
 *
 * `running` spins to show work still streaming; `active` is a step in progress
 * that does not spin; the rest are static marks.
 */
export type TraceStatus = 'done' | 'running' | 'active' | 'pending' | 'error';

/** The icon for one trace status, shared by the AI trace components. */
function TraceStatusIcon({ status }: { status?: TraceStatus }) {
  if (status === 'running') return <LoaderCircleIcon className="animate-spin" />;
  if (status === 'active') return <CircleDotIcon />;
  if (status === 'error') return <CircleAlertIcon />;
  if (status === 'pending') return <CircleIcon />;

  return <CircleCheckIcon />;
}

export { TraceStatusIcon };
