import { LoaderCircle, type LucideIcon, Play, RotateCw, Square } from 'lucide-react';

import { useBulkAction } from '@/lib/bulk_action';
import { useShortcutAria } from '@/lib/keyboard_shortcuts';
import { bulkActionTargets, selectionKey } from '@/lib/process_selection';
import { cn } from '@/lib/utils';

import type { IProcessAction, IProcessSummary } from '@shared/contracts';

import { HoldButton } from './hold_button';
import { ShortcutHint } from './shortcut_hint';
import { Button } from './ui';

/** Start, Restart and Stop for a selection. Each button counts the processes it will act on. */
export function BulkProcessActions({
  processes,
  compact = false,
  daemonAvailable = true,
}: {
  processes: IProcessSummary[];
  compact?: boolean;
  daemonAvailable?: boolean;
}) {
  const bulkAction = useBulkAction();
  const restartShortcut = useShortcutAria('process.restart');
  const startCount = bulkActionTargets('start', processes).length;
  const restartCount = bulkActionTargets('restart', processes).length;
  const stopTargets = bulkActionTargets('stop', processes);
  const stopCount = stopTargets.length;
  const stopTitle =
    restartCount > stopCount ? 'Captain is skipped: it cannot stop itself' : undefined;
  const iconClass = compact ? 'size-3.5' : 'size-4';
  const sizeClass = cn('whitespace-nowrap', compact && 'h-8 gap-1.5 px-2.5 text-xs');

  // One digit always has its place, so the buttons keep their size as counts change.
  const countLabel = (count: number) => (
    <span className="min-w-[1ch] font-mono font-medium tabular-nums">{count || null}</span>
  );

  const actionButton = (
    action: IProcessAction,
    label: string,
    Icon: LucideIcon,
    count: number,
    variant: 'primary' | 'secondary',
    title?: string
  ) => (
    <Button
      variant={variant}
      className={cn(sizeClass, action === 'restart' && 'relative')}
      disabled={!daemonAvailable || !count || bulkAction.runningAction !== null}
      title={!daemonAvailable ? 'Daemon is not connected' : title}
      onClick={() => bulkAction.run(action, processes)}
      data-shortcut={action === 'restart' ? 'process.restart' : undefined}
      aria-keyshortcuts={action === 'restart' ? restartShortcut : undefined}
    >
      {bulkAction.runningAction === action ? (
        <LoaderCircle className={cn(iconClass, 'animate-spin')} />
      ) : (
        <Icon className={iconClass} />
      )}
      {label}
      {countLabel(count)}
      {action === 'restart' ? (
        <ShortcutHint action="process.restart" className="-top-2.5 -right-2" />
      ) : null}
    </Button>
  );

  return (
    <div data-component="BulkProcessActions" className="flex items-center gap-2 font-sans">
      {actionButton('start', 'Start', Play, startCount, restartCount ? 'secondary' : 'primary')}
      {actionButton('restart', 'Restart', RotateCw, restartCount, 'primary')}
      {stopCount > 1 ? (
        <HoldButton
          // A hold is for the processes it started on. A changed selection, or a
          // process that stopped meanwhile, takes a new one.
          key={selectionKey(stopTargets)}
          className={sizeClass}
          disabled={!daemonAvailable || bulkAction.runningAction !== null}
          title={!daemonAvailable ? 'Daemon is not connected' : stopTitle}
          hint="Hold to stop"
          onHold={() => bulkAction.run('stop', processes)}
        >
          <Square className={iconClass} />
          Stop
          {countLabel(stopCount)}
        </HoldButton>
      ) : (
        actionButton('stop', 'Stop', Square, stopCount, 'secondary', stopTitle)
      )}
    </div>
  );
}
