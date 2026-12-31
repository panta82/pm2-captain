import type { IDaemonSummary, IProcessSummary } from '@shared/contracts';

const ACTIVITY_FILTERS = ['all', 'active', 'inactive'] as const;

/** Which processes are listed, by whether PM2 is meant to keep them running. */
export type IActivityFilter = (typeof ACTIVITY_FILTERS)[number];

/**
 * Only a stopped process is inactive. One that crashed, or is just starting, is
 * meant to run, so hiding the inactive ones never hides a failure.
 */
function isInactive(process: IProcessSummary): boolean {
  return process.status === 'stopped';
}

/** Whether a process passes the permanent activity filter on its own. */
export function matchesActivityFilter(
  process: IProcessSummary,
  activity: IActivityFilter
): boolean {
  return activity === 'all' || isInactive(process) === (activity === 'inactive');
}

/**
 * Takes out the processes the filter hides, as if the daemons did not have them.
 * The selected ones stay: they are what the open page acts on. A daemon goes too
 * once all its processes are hidden, unless it has a connection problem to show.
 */
export function applyActivityFilter({
  daemons,
  processes,
  activity,
  selection,
}: {
  daemons: IDaemonSummary[];
  processes: IProcessSummary[];
  activity: IActivityFilter;
  selection: { daemonId: string; pmIds: number[] } | null;
}): { daemons: IDaemonSummary[]; processes: IProcessSummary[] } {
  if (activity === 'all') {
    return { daemons, processes };
  }
  const kept = processes.filter(
    process =>
      matchesActivityFilter(process, activity) ||
      (selection?.daemonId === process.daemonId && selection.pmIds.includes(process.pmId))
  );
  const idsWithProcesses = new Set(processes.map(process => process.daemonId));
  const idsWithKept = new Set(kept.map(process => process.daemonId));
  return {
    daemons: daemons.filter(
      ({ daemonId, status }) =>
        status !== 'online' || !idsWithProcesses.has(daemonId) || idsWithKept.has(daemonId)
    ),
    processes: kept,
  };
}

export function parseActivityFilter(value: string | null): IActivityFilter {
  return ACTIVITY_FILTERS.find(filter => filter === value) ?? 'all';
}
