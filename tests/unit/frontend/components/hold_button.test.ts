// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HOLD_MS, HoldButton } from '../../../../src/frontend/components/hold_button';

const onHold = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  onHold.mockClear();
  vi.useRealTimers();
});

const element = (disabled = false) =>
  createElement(HoldButton, { hint: 'Hold to stop', onHold, disabled, children: 'Stop' });
const button = () => screen.getByRole('button', { name: 'Stop' });
const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('HoldButton', () => {
  it('acts once when held long enough, and not again on release', () => {
    render(element());
    fireEvent.pointerDown(button(), { button: 0 });
    pass(HOLD_MS - 1);
    expect(onHold).not.toHaveBeenCalled();
    pass(1);
    expect(onHold).toHaveBeenCalledOnce();

    pass(HOLD_MS * 3);
    fireEvent.pointerUp(button());
    pass(HOLD_MS * 3);
    expect(onHold).toHaveBeenCalledOnce();
  });

  it.each([
    ['released', () => fireEvent.pointerUp(button())],
    ['left', () => fireEvent.pointerLeave(button())],
    ['blurred', () => fireEvent.blur(button())],
  ])('does not act when %s early, and starts over on the next press', (_name, interrupt) => {
    render(element());
    fireEvent.pointerDown(button(), { button: 0 });
    pass(HOLD_MS - 1);
    interrupt();
    pass(HOLD_MS);
    expect(onHold).not.toHaveBeenCalled();

    fireEvent.pointerDown(button(), { button: 0 });
    pass(HOLD_MS - 1);
    expect(onHold).not.toHaveBeenCalled();
    pass(1);
    expect(onHold).toHaveBeenCalledOnce();
  });

  it('ignores the other mouse buttons', () => {
    render(element());
    fireEvent.pointerDown(button(), { button: 2 });
    pass(HOLD_MS);
    expect(onHold).not.toHaveBeenCalled();
  });

  it('is held with the keyboard, and a key kept down does not act twice', () => {
    render(element());
    fireEvent.keyDown(button(), { key: 'Enter' });
    pass(HOLD_MS / 2);
    fireEvent.keyDown(button(), { key: 'Enter', repeat: true });
    pass(HOLD_MS / 2);
    expect(onHold).toHaveBeenCalledOnce();

    fireEvent.keyDown(button(), { key: 'Enter', repeat: true });
    pass(HOLD_MS);
    expect(onHold).toHaveBeenCalledOnce();
  });

  it('drops the hold when it gets disabled, also after it is enabled again', () => {
    const view = render(element());
    fireEvent.pointerDown(button(), { button: 0 });
    pass(HOLD_MS / 2);
    view.rerender(element(true));
    view.rerender(element());
    pass(HOLD_MS);
    expect(onHold).not.toHaveBeenCalled();
  });
});
