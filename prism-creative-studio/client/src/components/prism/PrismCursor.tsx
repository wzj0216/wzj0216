import { useEffect, useRef, useState } from 'react';

const PrismCursor = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;
    setEnabled(true);
    document.body.classList.add('prism-cursor-active');

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;
    let frame = 0;

    const handleMove = (event: MouseEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX - 2.5}px, ${targetY - 2.5}px, 0)`;
      }
    };

    const handleOver = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      setHovering(Boolean(target.closest('a, button, [role="button"], input, textarea, select, label')));
    };

    const loop = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX - 16}px, ${ringY - 16}px, 0)`;
      }
      frame = window.requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mouseover', handleOver, { passive: true });
    frame = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseover', handleOver);
      document.body.classList.remove('prism-cursor-active');
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100] hidden md:block">
      <div
        ref={ringRef}
        className={`absolute left-0 top-0 h-8 w-8 rounded-full border border-prism-cyan/40 transition-[opacity,background-color,border-color] duration-200 ${
          hovering ? 'border-prism-magenta/70 bg-prism-magenta/10' : 'bg-transparent'
        }`}
      />
      <div
        ref={dotRef}
        className="prism-cursor-dot absolute left-0 top-0 h-[5px] w-[5px] rounded-full bg-prism-cyan shadow-[0_0_12px_hsl(188_94%_62%/0.9)]"
      />
    </div>
  );
};

export default PrismCursor;
