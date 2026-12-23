/** On 2026-12-22 Minecraft's world went out in the middle of a match and never came back: the browser had taken the canvas's drawing away. */
import { act, fireEvent, render } from '@testing-library/react';
import { useEffect, useRef } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { useCanvasKey } from './canvas';

afterEach(() => vi.useRealTimers());

it('a canvas whose drawing the browser takes away is replaced, and painted again', () => {
  vi.useFakeTimers();
  const painted: HTMLCanvasElement[] = [];
  function World() {
    const canvas = useRef<HTMLCanvasElement>(null), key = useCanvasKey(canvas);
    useEffect(() => { painted.push(canvas.current!); }, [key]);
    return <canvas key={key} ref={canvas} />;
  }
  const { container } = render(<World />), shown = () => container.querySelector('canvas')!;
  for (const lost of [1, 2]) {
    fireEvent(shown(), new Event('webglcontextlost'));
    act(() => { vi.runAllTimers(); });
    expect(painted).toHaveLength(lost + 1);
    expect(painted[lost]).toBe(shown());
  }
  expect(new Set(painted).size).toBe(3);
});
