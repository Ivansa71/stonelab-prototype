import { useEffect, useRef, useState } from 'react';
import type { Dispatch } from 'react';
import type { Action } from '../types';

export function useAutoplay(steps: readonly (readonly Action[])[], act: Dispatch<Action>) {
  const [run, setRun] = useState<number | null>(null);
  const isPlaying = useRef(false);
  const end = run === steps.length;
  const running = run !== null && !end;

  function stop() {
    if (!isPlaying.current) return;
    isPlaying.current = false;
    setRun(null);
  }

  function start() {
    isPlaying.current = true;
    setRun(0);
  }

  function clear() {
    stop();
    setRun(null);
  }

  useEffect(() => {
    if (run === null || end) return;
    const timer = window.setTimeout(() => {
      if (!isPlaying.current) return;
      steps[run].forEach(act);
      if (run === steps.length - 1) isPlaying.current = false;
      setRun(run + 1);
    }, run === 0 ? 180 : 1900);
    return () => window.clearTimeout(timer);
  }, [act, end, run, steps]);

  return { run, running, end, start, stop, clear };
}
