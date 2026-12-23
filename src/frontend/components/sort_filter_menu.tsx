import { Check, SlidersHorizontal } from 'lucide-react';
import { type KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { IActivityFilter } from '@/lib/activity_filter';
import { type IProcessSortKey, chooseProcessSort } from '@/lib/process_sort';
import { useProcessTree } from '@/lib/process_tree';
import { cn } from '@/lib/utils';

import { STATS_COLUMNS } from './process_stats';
import { SortArrow } from './sort_arrow';
import { Button } from './ui';

const VIEWPORT_MARGIN = 12;

const SORT_ITEMS: Array<{ key: IProcessSortKey | null; name: string }> = [
  { key: null, name: 'PM2 order' },
  { key: 'name', name: 'Name' },
  { key: 'status', name: 'Status' },
  ...STATS_COLUMNS.filter(column => column.key !== 'id').map(({ key, name }) => ({ key, name })),
  { key: 'id', name: 'PM2 ID' },
];

/** Each check box lists one kind. `without` is what is left once it is cleared. */
const ACTIVITY_ITEMS: Array<{
  kind: IActivityFilter;
  name: string;
  without: IActivityFilter;
}> = [
  { kind: 'active', name: 'Active', without: 'inactive' },
  { kind: 'inactive', name: 'Inactive', without: 'active' },
];

const ITEM_CLASS =
  'flex h-7 w-full items-center gap-2 rounded-md px-2 text-left hover:bg-panel hover:text-white focus-visible:bg-panel focus-visible:text-white focus-visible:outline-none disabled:cursor-default disabled:hover:bg-transparent';

/**
 * How the tree's processes are ordered, and which of them are listed. Every choice
 * applies at once, so the panel stays open. Its button counts the choices that
 * differ from the defaults.
 */
export function SortFilterMenu() {
  const { sort, setSort, activity, setActivity } = useProcessTree();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const sortName = SORT_ITEMS.find(item => item.key === sort?.key)?.name;
  const direction = sort?.isDescending ? 'descending' : 'ascending';
  const changes = [
    sort && `${sortName} ${direction}`,
    activity !== 'all' && (activity === 'active' ? 'inactive hidden' : 'active hidden'),
  ].filter(Boolean);
  const label = ['Sort and filter', changes.join(', ')].filter(Boolean).join(': ');

  // The panel is fixed so the overflow of the tree's column cannot cut it off.
  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!isOpen || !trigger || !panel) {
      return;
    }
    const rect = trigger.getBoundingClientRect();
    const top = rect.bottom + 4;
    panel.style.top = `${top}px`;
    panel.style.left = `${Math.max(VIEWPORT_MARGIN, rect.right - panel.offsetWidth)}px`;
    panel.style.maxHeight = `${window.innerHeight - top - VIEWPORT_MARGIN}px`;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    panelRef.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    const close = () => setIsOpen(false);
    // Tab goes on past the last control. The backdrop takes the clicks outside.
    const closeOutside = (event: FocusEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        close();
      }
    };
    document.addEventListener('focusin', closeOutside);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('focusin', closeOutside);
      window.removeEventListener('resize', close);
    };
  }, [isOpen]);

  const closeAndRestoreFocus = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const reset = () => {
    setSort(null);
    setActivity('all');
    // The button that was pressed is disabled now, and would drop the focus.
    panelRef.current?.querySelector<HTMLElement>('[role="radio"]')?.focus();
  };

  /** Tab goes between the groups, and the arrow keys move inside one. */
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      // Escape must not reach page-level handlers that leave the process view.
      event.stopPropagation();
      closeAndRestoreFocus();
      return;
    }
    const group = (event.target as Element).closest('[data-menu-group]');
    const items = Array.from(group?.querySelectorAll<HTMLElement>('button:not(:disabled)') ?? []);
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    let nextIndex: number;
    if (event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % items.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + items.length) % items.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = items.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    items[nextIndex]?.focus();
  };

  return (
    <div data-component="SortFilterMenu" ref={rootRef} className="shrink-0">
      {isOpen ? (
        // Lighter than a dialog's, as the list behind it shows each choice at once.
        <div
          data-menu-backdrop
          className="fixed inset-0 z-40 bg-black/50"
          onClick={closeAndRestoreFocus}
        />
      ) : null}
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={label}
        title={label}
        className={cn(
          // The same size with and without the count, which is one digit at most.
          'flex size-9 items-center justify-center gap-1 rounded-lg border border-line font-mono text-xs font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan',
          changes.length
            ? 'bg-key-pressed text-key-pressed-ink shadow-[inset_0_2px_4px_rgb(0_0_0_/_0.42)] hover:bg-key'
            : 'bg-key text-control-muted shadow-[0_2px_0_var(--color-key-edge),inset_0_1px_0_rgb(255_255_255_/_0.06)] hover:bg-key-hover hover:text-white',
          isOpen && 'relative z-50'
        )}
        onClick={() => setIsOpen(current => !current)}
      >
        <SlidersHorizontal className="size-3.5" aria-hidden />
        {changes.length || null}
      </button>
      {isOpen ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Sort and filter"
          // A click between the controls keeps the focus here, and so Escape.
          tabIndex={-1}
          className="fixed z-50 w-74 overflow-y-auto rounded-lg border border-line bg-surface-plane text-[13px] text-control-muted shadow-2xl outline-none"
          onKeyDown={handleKeyDown}
        >
          <div className="grid grid-cols-2 divide-x divide-line">
            <div data-menu-group role="radiogroup" aria-label="Sort by" className="p-1.5">
              <h2 className="px-2 pt-1 pb-1.5 text-[11px] font-semibold text-muted">Sort by</h2>
              {SORT_ITEMS.map(({ key, name }) => {
                const isCurrent = key === (sort?.key ?? null);
                return (
                  <button
                    key={name}
                    type="button"
                    role="radio"
                    aria-checked={isCurrent}
                    aria-label={isCurrent && sort ? `${name}, ${direction}` : undefined}
                    tabIndex={isCurrent ? 0 : -1}
                    title={isCurrent && sort ? 'Click to reverse' : undefined}
                    className={cn(ITEM_CLASS, isCurrent && 'text-white')}
                    onClick={() => setSort(key && chooseProcessSort(sort, key))}
                  >
                    <i
                      className={cn(
                        'grid size-3.5 shrink-0 place-items-center rounded-full border',
                        isCurrent
                          ? 'border-cyan after:size-1.5 after:rounded-full after:bg-cyan'
                          : 'border-muted/60'
                      )}
                    />
                    <span className="min-w-0 flex-1 truncate">{name}</span>
                    {isCurrent && sort ? (
                      <SortArrow isDescending={sort.isDescending} className="text-cyan" />
                    ) : null}
                  </button>
                );
              })}
            </div>
            <div data-menu-group role="group" aria-label="Show" className="p-1.5">
              <h2 className="px-2 pt-1 pb-1.5 text-[11px] font-semibold text-muted">Show</h2>
              {ACTIVITY_ITEMS.map(({ kind, name, without }) => {
                const isChecked = activity === 'all' || activity === kind;
                return (
                  <button
                    key={kind}
                    type="button"
                    role="checkbox"
                    aria-checked={isChecked}
                    // Clearing the last one would leave an empty list.
                    disabled={activity === kind}
                    className={cn(ITEM_CLASS, isChecked && 'text-white')}
                    onClick={() => setActivity(isChecked ? without : 'all')}
                  >
                    <i
                      className={cn(
                        'grid size-3.5 shrink-0 place-items-center rounded-[4px] border',
                        isChecked ? 'border-cyan text-cyan' : 'border-muted/60',
                        activity === kind && 'opacity-50'
                      )}
                    >
                      {isChecked ? <Check className="size-2.5" strokeWidth={3} /> : null}
                    </i>
                    {name}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex justify-end border-t border-line p-1.5">
            <Button
              variant="ghost"
              className="h-7 px-2.5 text-[13px]"
              disabled={!changes.length}
              onClick={reset}
            >
              Reset
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
