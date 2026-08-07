import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

export const CustomCursor: React.FC = () => {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isHovered, setIsHovered] = useState(false);
  const [isRefreshHovered, setIsRefreshHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Only enable custom cursor on non-touch devices
    if (window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const onMouseMove = (e: MouseEvent) => {
      const newX = e.clientX;
      const newY = e.clientY;

      setPos({ x: newX, y: newY });
      if (!isVisible) setIsVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) {
        setIsHovered(false);
        setIsRefreshHovered(false);
        return;
      }

      const refreshElem = target.closest('[data-cursor="refresh"]');
      if (refreshElem) {
        setIsRefreshHovered(true);
        setIsHovered(true);
        return;
      } else {
        setIsRefreshHovered(false);
      }

      if (
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.closest('button') ||
        target.closest('a') ||
        target.getAttribute('role') === 'button' ||
        target.classList.contains('interactive-hover')
      ) {
        setIsHovered(true);
      } else {
        setIsHovered(false);
      }
    };

    const onMouseLeave = () => setIsVisible(false);

    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden hidden md:block">
      {/* Primary Clean Cursor */}
      <div
        className="absolute transition-transform duration-75 ease-out"
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          transform: `translate(-50%, -50%) scale(${isRefreshHovered ? 1.5 : isHovered ? 1.4 : 1})`,
        }}
      >
        {isRefreshHovered ? (
          <div className="w-7 h-7 rounded-full bg-[#8ACE00] text-white flex items-center justify-center shadow-md border border-white/30">
            <RefreshCw className="w-4 h-4 animate-spin text-white stroke-[2.5]" />
          </div>
        ) : (
          <div
            className={`rounded-full transition-all duration-200 ${
              isHovered
                ? 'w-6 h-6 bg-[#8ACE00]'
                : 'w-4 h-4 bg-[#8ACE00]/90'
            }`}
          />
        )}
      </div>
    </div>
  );
};



