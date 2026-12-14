'use client';

import { Pause, Play, RotateCcw, MoveHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { drawMap } from '@/lib/globe';

const origin = 72;
export function Globe() {
  const base = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const drag = useRef<number | null>(null);
  const [center, setCenter] = useState(origin);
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
      motionLayer.current = drawMap(ctx, center);
      const layer = overlay.current?.getContext('2d');
      if (layer) {
        layer.setTransform(2, 0, 0, 2, 640, 540);
        motionLayer.current(layer, 0);
      }
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [center]);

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
    <figure className="earth" aria-label="Illustrative network routes from Kolkata">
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
            setCenter(Math.max(-180, Math.min(180, values[e.key])));
          }
        }}
      >
        <canvas ref={base} width="1280" height="1080" />
        <canvas ref={overlay} width="1280" height="1080" />
      </div>
      <figcaption>
        <button
          onClick={() => setCenter(origin)}
          title="Center on Kolkata"
          aria-label="Center on Kolkata"
        >
          <RotateCcw size={15} />
        </button>
        <span>
          <MoveHorizontal size={15} /> Drag to rotate
        </span>
        <button
          onClick={() => setPaused(!paused)}
          aria-label={paused ? 'Play animation' : 'Pause animation'}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </figcaption>
    </figure>
  );
}
