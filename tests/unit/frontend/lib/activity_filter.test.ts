import { describe, expect, it } from 'vitest';

import {
  type IActivityFilter,
  applyActivityFilter,
  matchesActivityFilter,
  parseActivityFilter,
} from '../../../../src/frontend/lib/activity_filter';
import type {
  IDaemonStatus,
  IDaemonSummary,
  IProcessStatus,
  IProcessSummary,
} from '../../../../src/shared/contracts';

const daemon = (daemonId: string, status: IDaemonStatus = 'online') =>
  ({ daemonId, status }) as IDaemonSummary;
const process = (daemonId: string, pmId: number, status: IProcessStatus) =>
  ({ daemonId, pmId, status }) as IProcessSummary;

const apply = (
  activity: IActivityFilter,
  daemons: IDaemonSummary[],
  processes: IProcessSummary[],
  selection: { daemonId: string; pmIds: number[] } | null = null
) => {
  const shown = applyActivityFilter({ daemons, processes, activity, selection });
  return {
    daemons: shown.daemons.map(item => item.daemonId),
    processes: shown.processes.map(item => `${item.daemonId}:${item.pmId}`),
  };
};

describe('applyActivityFilter', () => {
  it('hides only stopped processes as inactive, and never a failed one', () => {
    const statuses: IProcessStatus[] = ['online', 'stopped', 'errored', 'launching', 'stopping'];
    const processes = statuses.map((status, index) => process('alpha', index, status));
    expect(apply('active', [daemon('alpha')], processes).processes).toEqual([
      'alpha:0',
      'alpha:2',
      'alpha:3',
      'alpha:4',
    ]);
    expect(apply('inactive', [daemon('alpha')], processes).processes).toEqual(['alpha:1']);
    expect(apply('all', [daemon('alpha')], processes).processes).toHaveLength(5);
  });

  it('drops a daemon once all its processes are hidden', () => {
    const shown = apply(
      'active',
      [daemon('alpha'), daemon('beta')],
      [process('alpha', 0, 'stopped'), process('beta', 0, 'online')]
    );
    expect(shown.daemons).toEqual(['beta']);
  });

  it('keeps a daemon that has no processes, or that cannot be reached', () => {
    const shown = apply(
      'active',
      [daemon('empty'), daemon('lost', 'offline')],
      [process('lost', 0, 'stopped')]
    );
    expect(shown).toEqual({ daemons: ['empty', 'lost'], processes: [] });
  });

  it('keeps the selected processes, and not the same PM2 ID of another daemon', () => {
    const shown = apply(
      'active',
      [daemon('alpha'), daemon('beta')],
      [process('alpha', 0, 'stopped'), process('beta', 0, 'stopped')],
      { daemonId: 'beta', pmIds: [0] }
    );
    expect(shown).toEqual({ daemons: ['beta'], processes: ['beta:0'] });
  });
});

describe('matchesActivityFilter', () => {
  it('matches active, inactive, and all processes independently of selection', () => {
    const online = process('alpha', 0, 'online');
    const errored = process('alpha', 1, 'errored');
    const stopped = process('alpha', 2, 'stopped');
    expect(matchesActivityFilter(online, 'all')).toBe(true);
    expect(matchesActivityFilter(stopped, 'all')).toBe(true);
    expect(matchesActivityFilter(online, 'active')).toBe(true);
    expect(matchesActivityFilter(errored, 'active')).toBe(true);
    expect(matchesActivityFilter(stopped, 'active')).toBe(false);
    expect(matchesActivityFilter(online, 'inactive')).toBe(false);
    expect(matchesActivityFilter(stopped, 'inactive')).toBe(true);
  });
});

describe('parseActivityFilter', () => {
  it('lists everything for a value it does not know', () => {
    expect(parseActivityFilter('active')).toBe('active');
    expect(parseActivityFilter('sleeping')).toBe('all');
    expect(parseActivityFilter(null)).toBe('all');
  });
});
