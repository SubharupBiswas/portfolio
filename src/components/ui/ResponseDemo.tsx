'use client';

import { useEffect, useRef, useState } from 'react';
import { Activity } from 'lucide-react';

const count = 5;
const format = (ms: number) => ms.toFixed(1) + ' ms';

export function ResponseDemo() {
  const active = useRef<AbortController | null>(null);
  const [samples, setSamples] = useState<number[]>([]);
  const [state, setState] = useState<'idle' | 'running' | 'done' | 'error' | 'cancelled'>('idle');
  useEffect(
    () => () => {
      active.current?.abort();
      active.current = null;
    },
    [],
  );

  async function run() {
    if (active.current) {
      active.current.abort();
      active.current = null;
      setState('cancelled');
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    setSamples([]);
    setState('running');
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      for (let i = 0; i < count; i++) {
        const start = performance.now();
        const response = await fetch('/probe.txt', {
          cache: 'no-store',
          credentials: 'omit',
          redirect: 'error',
          signal: controller.signal,
          referrerPolicy: 'no-referrer',
        });
        if (!response.ok || (await response.text()).trim() !== 'sb-ok') throw new Error();
        if (active.current !== controller) return;
        const elapsed = performance.now() - start;
        setSamples((current) => [...current, elapsed]);
      }
      setState('done');
    } catch {
      if (active.current === controller) setState('error');
    } finally {
      window.clearTimeout(timeout);
      if (active.current === controller) active.current = null;
    }
  }

  const maximum = Math.max(1, ...samples);
  const median = [...samples].sort((a, b) => a - b)[2];
  const running = state === 'running';
  return (
    <section
      id="timing"
      aria-labelledby="timing-heading"
      className="card-base p-6 sm:p-8 mb-12 grid md:grid-cols-2 gap-7 items-center"
    >
      <div>
        <h2 id="timing-heading" className="text-2xl font-bold">
          Measure response time
        </h2>
        <p className="text-(--text-sub) mt-2 text-sm leading-relaxed max-w-md">
          Time five small requests from your browser to this website. Each reading includes the full
          HTTP response. Results stay in your browser.
        </p>
        <button type="button" className="btn-primary mt-5" onClick={run}>
          <Activity size={18} aria-hidden />
          {running ? 'Cancel test' : state === 'idle' ? 'Run test' : 'Run again'}
        </button>
      </div>
      <div>
        <ol aria-label="Response times" className="space-y-2 text-sm font-mono">
          {Array.from({ length: count }, (_, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className="text-(--text-sub)">
                <span className="sr-only">Request </span>0{i + 1}
              </span>
              <div className="flex-1 h-2 bg-(--border-color) rounded-sm" aria-hidden>
                <div
                  className="h-full bg-(--accent-primary) rounded-sm"
                  style={{ width: ((samples[i] ?? 0) / maximum) * 100 + '%' }}
                />
              </div>
              <span className="min-w-20 text-right">
                {i < samples.length ? format(samples[i]) : '—'}
              </span>
            </li>
          ))}
        </ol>
        <p role="status" className="mt-4 text-sm text-(--text-sub)">
          {state === 'done' && (
            <>
              Median response time <strong className="accent">{format(median)}</strong>
            </>
          )}
          {state === 'running' && (
            <>
              Measuring request {Math.min(count, samples.length + 1)} of {count}…
            </>
          )}
          {state === 'idle' && 'Run the test to see the median response time.'}
          {state === 'error' && 'Test interrupted. Check your connection and try again.'}
          {state === 'cancelled' && 'Test cancelled.'}
        </p>
      </div>
    </section>
  );
}
