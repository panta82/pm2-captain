import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useId,
  useState,
} from 'react';

import { cn } from '@/lib/utils';

import { Button } from './ui';

/** How long the button must be held before it acts. */
export const HOLD_MS = 1_000;

/** How long the hint stays after a press that was too short. */
const HINT_LINGER_MS = 2_000;

const isPressKey = (event: KeyboardEvent) => event.key === 'Enter' || event.key === ' ';

/**
 * A button for actions that a stray click must not run. It fills up while a
 * pointer, Enter or Space holds it, and acts when full. Its label never changes,
 * so nothing around it moves.
 */
export function HoldButton({
  hint,
  onHold,
  className,
  disabled = false,
  title,
  children,
}: Pick<ComponentProps<typeof Button>, 'className' | 'disabled' | 'title'> & {
  /** Says that the button must be held. Shown from the press until a while after a short one. */
  hint: string;
  onHold: () => void;
  children: ReactNode;
}) {
  const hintId = useId();
  const [phase, setPhase] = useState<'idle' | 'holding' | 'released'>('idle');
  const isHolding = phase === 'holding';
  const finishHold = useEffectEvent(onHold);

  useEffect(() => {
    if (phase === 'idle') {
      return;
    }
    const timer = window.setTimeout(
      () => {
        setPhase('idle');
        if (phase === 'holding') {
          finishHold();
        }
      },
      phase === 'holding' ? HOLD_MS : HINT_LINGER_MS
    );
    return () => window.clearTimeout(timer);
  }, [phase]);

  // A disabled button may never hear about the release.
  useEffect(() => {
    if (disabled) {
      setPhase('idle');
    }
  }, [disabled]);

  const release = () => setPhase(current => (current === 'holding' ? 'released' : current));

  return (
    <span data-component="HoldButton" className="relative inline-flex">
      <Button
        className={cn(
          // A long touch must neither scroll the page nor select the label.
          'relative isolate touch-none select-none',
          className,
          isHolding && 'text-white'
        )}
        disabled={disabled}
        title={title}
        aria-describedby={hintId}
        onPointerDown={event => {
          if (event.button === 0) {
            setPhase('holding');
          }
        }}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onContextMenu={event => {
          // A long touch asks for the context menu, which would end the hold.
          if (isHolding) {
            event.preventDefault();
          }
        }}
        onKeyDown={event => {
          // A held key repeats. Only its first press starts a hold.
          if (isPressKey(event) && !event.repeat) {
            setPhase('holding');
          }
        }}
        onKeyUp={event => {
          if (isPressKey(event)) {
            release();
          }
        }}
        onBlur={release}
      >
        <span aria-hidden className="absolute -inset-px -z-10 overflow-hidden rounded-[inherit]">
          {/* Moved, not clipped: the browser keeps a transform going while the page is busy. */}
          <span
            className={cn(
              'block size-full bg-danger/60 transition-transform',
              isHolding ? 'translate-x-0 ease-linear' : '-translate-x-full ease-out'
            )}
            style={{ transitionDuration: `${isHolding ? HOLD_MS : 200}ms` }}
          />
        </span>
        {children}
      </Button>
      <span
        id={hintId}
        role="tooltip"
        className={cn(
          'pointer-events-none absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2 rounded-lg border border-line bg-surface-plane px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-white shadow-xl transition-[opacity,visibility] duration-150',
          phase === 'idle' && 'invisible opacity-0'
        )}
      >
        {hint}
      </span>
    </span>
  );
}
