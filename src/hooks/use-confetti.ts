import { useCallback, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

const COLORS = ['#5B5BD6', '#17A67F', '#D68B00', '#E5484D', '#7E7EDB'];

export function useConfetti() {
  const reducedMotion = useRef(false);

  useEffect(() => {
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  return useCallback(() => {
    if (reducedMotion.current) return;
    const end = Date.now() + 900;

    const frame = () => {
      confetti({ particleCount: 3, angle: 60, spread: 70, origin: { x: 0, y: 0.75 }, colors: COLORS });
      confetti({ particleCount: 3, angle: 120, spread: 70, origin: { x: 1, y: 0.75 }, colors: COLORS });
      if (Date.now() < end) requestAnimationFrame(frame);
    };

    confetti({ particleCount: 90, spread: 100, origin: { y: 0.6 }, colors: COLORS, scalar: 0.9 });
    frame();
  }, []);
}
