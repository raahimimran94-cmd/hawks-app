'use client';
import { useEffect, useRef } from 'react';

export default function Snowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let flakes = [];
    let frame = 0;

    function draw() {
      context.clearRect(0, 0, width, height);
      context.fillStyle = 'rgba(255,255,255,.82)';

      for (const flake of flakes) {
        context.beginPath();
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fill();
        flake.y += flake.speed;
        flake.phase += 0.012;
        flake.x += Math.sin(flake.phase) * 0.3;
        if (flake.y > height + 4) {
          flake.y = -4;
          flake.x = Math.random() * width;
        }
      }

      if (!reducedMotion) frame = requestAnimationFrame(draw);
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      flakes = Array.from({ length: Math.min(140, Math.round(width / 9) + 30) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.8 + Math.random() * 2.4,
        speed: 0.45 + Math.random() * 0.8,
        phase: Math.random() * 6,
      }));
      cancelAnimationFrame(frame);
      draw();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas.parentElement);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="hx-snow" aria-hidden="true"/>;
}
