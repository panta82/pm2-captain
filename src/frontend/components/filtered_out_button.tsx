import { useProcessTree } from '@/lib/process_tree';
import { cn } from '@/lib/utils';

/** How many processes the permanent filter hides, after the last one listed. A click shows them all. */
export function FilteredOutButton({
  className,
  onClick,
}: {
  className?: string;
  /** After the permanent filter is cleared, which removes this button. */
  onClick?: () => void;
}) {
  const { filteredOutCount, clearActivityFilter } = useProcessTree();
  if (!filteredOutCount) {
    return null;
  }
  return (
    <button
      data-component="FilteredOutButton"
      type="button"
      title="Show all processes"
      className={cn(
        'group/filtered flex h-10 shrink-0 items-center justify-between gap-3 px-5 font-mono text-xs text-muted tabular-nums hover:bg-panel hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan',
        className
      )}
      onClick={() => {
        clearActivityFilter();
        onClick?.();
      }}
    >
      <span className="truncate">{filteredOutCount} filtered out</span>
      <span className="shrink-0 text-cyan group-hover/filtered:underline">Show all</span>
    </button>
  );
}
