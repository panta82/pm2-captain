import { Triangle } from 'lucide-react';

import { cn } from '@/lib/utils';

/** The direction of the current sort. Whatever it is in names the direction for a screen reader. */
export function SortArrow({
  isDescending,
  className,
}: {
  isDescending: boolean;
  className?: string;
}) {
  return (
    <Triangle
      data-component="SortArrow"
      aria-hidden
      className={cn('size-2 shrink-0 fill-current', isDescending && 'rotate-180', className)}
    />
  );
}
