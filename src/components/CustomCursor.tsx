import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';

export function CustomCursor() {
  const cursor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = cursor.current!;
    if (
      !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
        .matches
    )
      return;
    function move(e: PointerEvent) {
      const cover = (e.target as Element).closest('[data-cover-id]');
      element.hidden = !cover || !!cover.closest('.snake-home') || e.pointerType !== 'mouse';
      if (element.hidden) return;
      element.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
    }
    const hide = () => {
      element.hidden = true;
    };
    document.documentElement.classList.add('has-cover-cursor');
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerleave', hide);
    document.addEventListener('scroll', hide, true);
    document.addEventListener('click', hide);
    return () => {
      document.documentElement.classList.remove('has-cover-cursor');
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', hide);
      document.removeEventListener('scroll', hide, true);
      document.removeEventListener('click', hide);
    };
  }, []);

  return (
    <div className="cover-cursor" hidden aria-hidden="true" ref={cursor}>
      <ArrowUpRight size={28} />
    </div>
  );
}
