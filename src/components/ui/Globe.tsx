'use client';

import { Pause, Play, RotateCcw, MoveHorizontal, Route, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { destinations, drawMap, routeEstimate } from '@/lib/globe';

const origin = 72;
export function Globe() {
  const base = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const drag = useRef<number | null>(null);
  const [center, setCenter] = useState(origin);
  const [destination, setDestination] = useState(0);
  const estimate = destination ? routeEstimate(destination) : null;
  function selectRoute(next: number) {
    setDestination(next);
    setCenter(next ? routeEstimate(next).center : origin);
  }
  const [paused, setPaused] = useState(true);
  const motionLayer = useRef<ReturnType<typeof drawMap> | null>(null);

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPaused(motion.matches);
    update();
    motion.addEventListener('change', update);
    return () => motion.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const canvas = base.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 640, 540);
    const observer = new ResizeObserver(() => {
      motionLayer.current = drawMap(ctx, center, destination);
      const layer = overlay.current?.getContext('2d');
      if (layer) {
        layer.setTransform(2, 0, 0, 2, 640, 540);
        motionLayer.current(layer, 0);
      }
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [center, destination]);

  useEffect(() => {
    const canvas = overlay.current!;
    const layer = canvas.getContext('2d');
    if (!layer || paused) return;
    let frame = 0;
    let last = 0;
    function animate(time: number) {
      if (time - last >= 32) {
        motionLayer.current?.(layer!, time);
        last = time;
      }
      frame = requestAnimationFrame(animate);
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(animate);
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [paused]);

  return (
    <figure className="earth" id="routes" aria-label="Illustrative network routes from Kolkata">
      <div
        className="planet"
        role="slider"
        aria-label="Rotate network globe"
        tabIndex={0}
        aria-valuemin={-180}
        aria-valuemax={180}
        aria-valuenow={Math.round(center)}
        aria-valuetext={Math.abs(Math.round(center)) + '° ' + (center < 0 ? 'west' : 'east')}
        onPointerDown={(e) => {
          drag.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current === null) return;
          const change = ((drag.current - e.clientX) * 205) / e.currentTarget.clientWidth;
          if (change) setDestination(0);
          drag.current = e.clientX;
          setCenter((value) => ((value + change + 540) % 360) - 180);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onKeyDown={(e) => {
          const values: Record<string, number> = {
            ArrowLeft: center - 12,
            ArrowRight: center + 12,
            ArrowUp: center + 12,
            ArrowDown: center - 12,
            Home: -180,
            End: 180,
          };
          if (Object.hasOwn(values, e.key)) {
            e.preventDefault();
            setDestination(0);
            setCenter(Math.max(-180, Math.min(180, values[e.key])));
          }
        }}
      >
        <canvas ref={base} width="1280" height="1080" />
        <canvas ref={overlay} width="1280" height="1080" />
      </div>
      <figcaption>
        <div className="map-controls">
          <button
            onClick={() => selectRoute(0)}
            title="Center on Kolkata"
            aria-label="Center on Kolkata"
          >
            <RotateCcw size={15} />
          </button>
          <span className="rotate-hint">
            <MoveHorizontal size={15} /> Drag to rotate
          </span>
          <label className="route-picker">
            <Route size={16} aria-hidden />
            <select
              aria-label="Explore routes from Kolkata"
              value={destination}
              onChange={(e) => selectRoute(Number(e.target.value))}
            >
              <option value={0}>Explore routes</option>
              {destinations.map((city, i) => (
                <option value={i + 1} key={city}>
                  {city}
                </option>
              ))}
            </select>
            <ChevronDown size={14} aria-hidden />
          </label>
          <button
            onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Play animation' : 'Pause animation'}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
        <div>
          {estimate && (
            <div className="route-result">
              <div role="status">
                <strong>Kolkata to {destinations[destination - 1]}</strong>
                <p>
                  {estimate.distance.toLocaleString('en-US')} km · {estimate.roundTrip} ms estimated
                  round trip
                </p>
              </div>
              <details>
                <summary>How the estimate works</summary>
                <p>
                  We double the great-circle distance and assume light travels 200 km per
                  millisecond in fiber. Real cables take detours and switches add time.
                </p>
              </details>
              <Link href="/projects/pulseping#timing" prefetch={false}>
                Measure this site’s response time
              </Link>
            </div>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
