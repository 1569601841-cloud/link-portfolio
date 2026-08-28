import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';
import { vesselFallSketch } from './vesselFallSketch';

interface VesselFallDemoProps {
  onClose: () => void;
}

export const VesselFallDemo: React.FC<VesselFallDemoProps> = ({ onClose }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<any>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let cancelled = false;
    let instance: any = null;

    (async () => {
      try {
        const p5Module: any = await import('p5');
        const P5 = p5Module.default || p5Module;
        if (cancelled || !hostRef.current) return;
        instance = new P5(vesselFallSketch, hostRef.current);
        instanceRef.current = instance;
        setStatus('ready');
      } catch (err) {
        if (!cancelled) setStatus('error');
      }
    })();

    return () => {
      cancelled = true;
      if (instance) {
        try {
          instance.remove();
        } catch (err) {
          /* ignore */
        }
        instance = null;
      }
    };
  }, []);

  const handleClose = useCallback(() => {
    playClickSound();
    onClose();
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleClose]);

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#1A1A1A]/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      onClick={handleClose}
    >
      <style>{`
        .vessel-fall-host canvas {
          display: block;
          max-width: min(450px, 92vw);
          height: auto;
          border-radius: 6px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
        }
      `}</style>

      <div className="relative flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={handleClose}
          title="关闭 (Esc)"
          className="absolute -top-12 right-0 w-10 h-10 bg-white hover:bg-[#8ACE00] text-[#111111] rounded-full flex items-center justify-center transition-all text-base font-mono font-bold shadow-lg cursor-pointer hover:scale-105 z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {status === 'loading' && (
          <span className="mb-3 text-xs font-mono font-bold text-white/90 bg-black/55 px-3 py-1.5 rounded-full animate-pulse">
            加载中…
          </span>
        )}
        {status === 'error' && (
          <span className="mb-3 text-xs font-mono font-bold text-white bg-red-600 px-4 py-1.5 rounded-full">
            加载失败，请刷新重试
          </span>
        )}

        <div ref={hostRef} className="vessel-fall-host" />
      </div>
    </div>
  );
};
