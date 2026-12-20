import React, { useEffect, useState, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { playEatSound, playLevelUpSound, playClickSound } from '../utils/soundEffects';
import { ChevronRight, ArrowRight, ArrowUpRight, RefreshCw, Trophy, Sparkles, LogOut } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { EmojiEditModal } from './EmojiEditModal';

interface FoodItem {
  id: string;
  emoji: string;
  name: string;
  category: string;
  gridX: number;
  gridY: number;
  projectId: string;
  highlight: string;
}

interface ForbiddenZone {
  // For each row index, the maximum blocked column (right edge tapers down)
  topRow: number;
  bottomRow: number;
  // Returns the max blocked column for a given row. Higher rows = wider block.
  getMaxCol: (row: number) => number;
}

interface EatPopup {
  id: number;
  gridX: number;
  gridY: number;
  emoji: string;
}

const generateRandomFoodPositions = (
  cols: number,
  rows: number,
  projectsList: any[],
  experimentsList: any[],
  easterEggsList: any[] = [],
  forbiddenZone?: ForbiddenZone | null
): FoodItem[] => {
  const allItems = [
    ...easterEggsList.map((egg) => ({
      id: egg.id,
      emoji: egg.emoji,
      title: egg.title,
      category: egg.category || 'EASTER EGG',
      highlight: egg.highlight
    })),
    ...projectsList.map((p) => ({
      id: p.id,
      emoji: p.emoji,
      title: p.heroTitle || p.title,
      category: p.category,
      highlight: p.heroHighlight || p.summary
    })),
    ...experimentsList.filter((e) => !e.hideFromHome).map((e) => ({
      id: e.id,
      emoji: e.emoji,
      title: e.heroTitle || e.title,
      category: 'AIGC实验',
      highlight: e.heroHighlight || e.subtitle
    }))
  ];

  const minX = 1;
  const maxX = Math.max(minX + 2, cols - 2);
  const minY = 1;
  const maxY = Math.max(minY + 2, rows - 2);

  // Trapezoid forbidden zone: text is wider at top, narrower at bottom.
  const isBlockedByUI = (gx: number, gy: number): boolean => {
    if (!forbiddenZone) return false;
    if (gy < forbiddenZone.topRow || gy > forbiddenZone.bottomRow) return false;
    const maxCol = forbiddenZone.getMaxCol(gy);
    return gx >= 1 && gx <= maxCol;
  };

  const placed: { x: number; y: number }[] = [];
  const results: FoodItem[] = [];

  const colCount: Record<number, number> = {};
  const rowCount: Record<number, number> = {};

  for (let i = 0; i < allItems.length; i++) {
    const item = allItems[i];
    let bestX = -1;
    let bestY = -1;
    let found = false;

    for (let attempt = 0; attempt < 300; attempt++) {
      const gx = Math.floor(Math.random() * (maxX - minX + 1)) + minX;
      const gy = Math.floor(Math.random() * (maxY - minY + 1)) + minY;

      if (isBlockedByUI(gx, gy)) continue;

      let minDistance = 999;
      let tooClose = false;

      for (const p of placed) {
        const dx = Math.abs(gx - p.x);
        const dy = Math.abs(gy - p.y);
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDistance) minDistance = dist;
        if (dx <= 1 && dy <= 1) { tooClose = true; break; }
      }

      if (tooClose) continue;

      if (attempt < 200) {
        if ((colCount[gx] || 0) >= 2 || (rowCount[gy] || 0) >= 2) continue;
      }

      const requiredDist = attempt < 100 ? 2.8 : attempt < 200 ? 2.0 : 1.4;
      if (placed.length === 0 || minDistance >= requiredDist) {
        bestX = gx; bestY = gy; found = true; break;
      }
    }

    if (!found) {
      for (let gx = minX; gx <= maxX; gx++) {
        for (let gy = minY; gy <= maxY; gy++) {
          if (isBlockedByUI(gx, gy)) continue;
          if (!placed.some((p) => p.x === gx && p.y === gy)) {
            bestX = gx; bestY = gy; found = true; break;
          }
        }
        if (found) break;
      }
    }

    if (bestX !== -1 && bestY !== -1) {
      placed.push({ x: bestX, y: bestY });
      colCount[bestX] = (colCount[bestX] || 0) + 1;
      rowCount[bestY] = (rowCount[bestY] || 0) + 1;
      results.push({
        id: `food-${item.id}`,
        emoji: item.emoji,
        name: item.title,
        category: item.category,
        gridX: bestX,
        gridY: bestY,
        projectId: item.id,
        highlight: item.highlight
      });
    }
  }

  return results;
};

interface HeroSnakeGameProps {
  onSelectProject: (id: string) => void;
  creativeEnergy: number;
  setCreativeEnergy: React.Dispatch<React.SetStateAction<number>>;
  onScrollToAbout: () => void;
  onGoPlay: () => void;
}

export const HeroSnakeGame: React.FC<HeroSnakeGameProps> = ({
  onSelectProject,
  setCreativeEnergy,
  onScrollToAbout,
  onGoPlay
}) => {
  const { projects, experiments, easterEggs, isAdminMode, setIsAdminMode } = usePortfolio();
  const containerRef = useRef<HTMLDivElement>(null);
  const textBlockRef = useRef<HTMLDivElement>(null);
  const forbiddenZoneRef = useRef<ForbiddenZone | null>(null);
  const [emojiModalOpen, setEmojiModalOpen] = useState(false);
  const [gridState, setGridState] = useState({ cols: 28, rows: 18, cellSize: 36 });
  const [snake, setSnake] = useState<{ x: number; y: number }[]>([
    { x: 18, y: 10 }, { x: 18, y: 11 }, { x: 18, y: 12 },
  ]);
  const [targetPos, setTargetPos] = useState<{ x: number; y: number }>({ x: 18, y: 9 });
  const [activeFoods, setActiveFoods] = useState<FoodItem[]>([]);
  const [lastEatenFood, setLastEatenFood] = useState<FoodItem | null>(null);
  const [magnetKey, setMagnetKey] = useState(0);

  const activeFoodsRef = useRef(activeFoods);
  activeFoodsRef.current = activeFoods;
  const targetPosRef = useRef(targetPos);
  targetPosRef.current = targetPos;
  const gridStateRef = useRef(gridState);
  gridStateRef.current = gridState;
  const snakeRef = useRef(snake);
  snakeRef.current = snake;
  const foodsInitializedRef = useRef(false);

  useEffect(() => {
    if (!lastEatenFood) return;
    const timer = setTimeout(() => setLastEatenFood(null), 2200);
    return () => clearTimeout(timer);
  }, [lastEatenFood]);

  useEffect(() => {
    if (!containerRef.current) return;

    const updateGrid = () => {
      if (!containerRef.current) return;
      const { width, height } = containerRef.current.getBoundingClientRect();
      if (width === 0 || height === 0) return;

      const desiredCell = width < 640 ? 28 : 36;
      const cols = Math.max(12, Math.floor(width / desiredCell));
      const exactSquareCellSize = width / cols;
      const rows = Math.max(10, Math.floor(height / exactSquareCellSize));
      const oldCols = gridStateRef.current.cols;
      const oldRows = gridStateRef.current.rows;

      setGridState({ cols, rows, cellSize: exactSquareCellSize });
      gridStateRef.current = { cols, rows, cellSize: exactSquareCellSize };

      // Trapezoid forbidden zone: text is like an inverted pyramid — wide at top (name row),
      // narrowing through slogan to the compact button row.
      const topRow = Math.floor(rows * 0.12);
      const bottomRow = Math.floor(rows * (rows > 25 ? 0.50 : rows > 18 ? 0.53 : 0.56));
      const topMaxCol = Math.floor(cols * (cols > 40 ? 0.50 : cols > 28 ? 0.52 : 0.56));
      const bottomMaxCol = Math.floor(cols * (cols > 40 ? 0.30 : cols > 28 ? 0.32 : 0.35));
      forbiddenZoneRef.current = {
        topRow,
        bottomRow,
        getMaxCol: (row: number) => {
          // Linear interpolation: top rows get wide block, bottom rows get narrow block
          const progress = Math.max(0, Math.min(1, (row - topRow) / (bottomRow - topRow || 1)));
          return Math.round(topMaxCol - (topMaxCol - bottomMaxCol) * progress);
        },
      };

      const hasData = projects.length > 0 || experiments.length > 0;
      if (!foodsInitializedRef.current && hasData) {
        foodsInitializedRef.current = true;
        setActiveFoods(generateRandomFoodPositions(cols, rows, projects, experiments, easterEggs, forbiddenZoneRef.current));
      } else if (foodsInitializedRef.current && activeFoodsRef.current.length === 0 && hasData) {
        // Data arrived after initial load — regenerate foods
        setActiveFoods(generateRandomFoodPositions(cols, rows, projects, experiments, easterEggs, forbiddenZoneRef.current));
      } else if (oldCols !== cols || oldRows !== rows) {
        setActiveFoods((prev) =>
          prev.map((f) => {
            const scaleX = cols / oldCols;
            const scaleY = rows / oldRows;
            return {
              ...f,
              gridX: Math.min(cols - 2, Math.max(1, Math.round(f.gridX * scaleX))),
              gridY: Math.min(rows - 2, Math.max(1, Math.round(f.gridY * scaleY))),
            };
          })
        );
      }
    };

    updateGrid();
    const ro = new ResizeObserver(updateGrid);
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // Regenerate foods when data arrives after initial mount
  useEffect(() => {
    const hasItems = projects.length > 0 || experiments.length > 0;
    if (hasItems && activeFoods.length === 0 && gridStateRef.current.cols > 0) {
      foodsInitializedRef.current = true;
      const gs = gridStateRef.current;
      setActiveFoods(generateRandomFoodPositions(gs.cols, gs.rows, projects, experiments, easterEggs, forbiddenZoneRef.current));
    }
  }, [projects.length, experiments.length]);

  const handlePointerMove = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const { cols, rows } = gridStateRef.current;
    setTargetPos({ x: Math.floor(relX * cols), y: Math.floor(relY * rows) });
  }, []);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => handlePointerMove(e.clientX, e.clientY);
  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length > 0) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      const currentFoods = activeFoodsRef.current;
      const target = targetPosRef.current;
      const { cols, rows } = gridStateRef.current;
      const currentSnake = snakeRef.current;
      const head = currentSnake[0];
      if (!head) return;

      const diffX = target.x - head.x;
      const diffY = target.y - head.y;
      let newX = head.x, newY = head.y;

      if (diffX !== 0 || diffY !== 0) {
        let stepX = 0, stepY = 0;
        if (Math.abs(diffX) >= Math.abs(diffY)) stepX = diffX > 0 ? 1 : -1;
        else stepY = diffY > 0 ? 1 : -1;
        newX = Math.max(0, Math.min(cols - 1, head.x + stepX));
        newY = Math.max(0, Math.min(rows - 1, head.y + stepY));
      }

      const newHead = { x: newX, y: newY };
      const eatenFood = currentFoods.find(
        (f) =>
          (f.gridX === newX && f.gridY === newY) ||
          (f.gridX === target.x && f.gridY === target.y && Math.abs(head.x - target.x) <= 1 && Math.abs(head.y - target.y) <= 1)
      );

      if (eatenFood) {
        playEatSound();
        setMagnetKey((prev) => prev + 1);
        const nextSnake = [newHead, ...currentSnake];
        setSnake(nextSnake); snakeRef.current = nextSnake;
        const remainingFoods = currentFoods.filter((f) => f.id !== eatenFood.id);
        setActiveFoods(remainingFoods); activeFoodsRef.current = remainingFoods;
        setLastEatenFood(eatenFood);
        setCreativeEnergy((prev) => Math.min(100, prev + 10));
        if (remainingFoods.length === 0) {
          setTimeout(() => { playLevelUpSound(); confetti({ particleCount: 140, spread: 90, origin: { y: 0.5 }, colors: ['#8ACE00', '#7BB800', '#FFFFFF'] }); }, 200);
        }
      } else if (diffX !== 0 || diffY !== 0) {
        const nextSnake = [newHead, ...currentSnake.slice(0, -1)];
        setSnake(nextSnake); snakeRef.current = nextSnake;
      }
    }, 100);
    return () => clearInterval(timer);
  }, [setCreativeEnergy]);

  const resetGame = () => {
    playClickSound();
    const { cols, rows } = gridStateRef.current;
    const centerX = Math.floor(cols * 0.6), centerY = Math.floor(rows * 0.5);
    setSnake([{ x: centerX, y: centerY }, { x: centerX, y: centerY + 1 }, { x: centerX, y: centerY + 2 }]);
    setTargetPos({ x: centerX, y: centerY - 1 });
    setActiveFoods(generateRandomFoodPositions(cols, rows, projects, experiments, easterEggs, forbiddenZoneRef.current));
    setCreativeEnergy(0);
    setLastEatenFood(null);
    setMagnetKey(0);
  };

  const { cols, rows, cellSize } = gridState;
  const hasData = projects.length > 0 || experiments.length > 0;
  const isAllEaten = hasData && activeFoods.length === 0;

  return (
    <section
      ref={containerRef}
      onMouseMove={onMouseMove} onTouchMove={onTouchMove}
      className={`relative w-full min-h-[calc(100vh-4rem)] transition-colors duration-500 overflow-hidden flex flex-col justify-start pt-6 sm:pt-10 lg:pt-12 px-10 sm:px-16 lg:px-24 cursor-crosshair select-none ${
        isAllEaten ? 'bg-[#111111] text-white' : 'bg-[#F8F8F5] text-[#111111]'
      }`}
    >
      {/* Grid + Snake + Foods */}
      <div
        className="absolute inset-0 w-full h-full z-10 pointer-events-auto"
        style={{
          backgroundImage: isAllEaten
            ? 'linear-gradient(to right, #222222 1px, transparent 1px), linear-gradient(to bottom, #222222 1px, transparent 1px)'
            : 'linear-gradient(to right, #EEEEEE 1px, transparent 1px), linear-gradient(to bottom, #EEEEEE 1px, transparent 1px)',
          backgroundSize: `${cellSize}px ${cellSize}px`,
          backgroundPosition: '0 0'
        }}
      >
        {activeFoods.map((food) => (
          <div key={food.id} style={{ left: food.gridX * cellSize, top: food.gridY * cellSize, width: cellSize, height: cellSize }} className="absolute flex items-center justify-center pointer-events-none z-20" title={food.name}>
            <span className="text-xl sm:text-2xl select-none filter drop-shadow-xs">{food.emoji}</span>
          </div>
        ))}
        {snake.map((segment, idx) => (
          <div key={idx} style={{ left: segment.x * cellSize, top: segment.y * cellSize, width: cellSize, height: cellSize, zIndex: idx === 0 ? 25 : 20 - idx }} className="absolute p-[3px] transition-all duration-75 pointer-events-none">
            <div className={`w-full h-full rounded-full transition-all ${idx === 0 ? 'bg-[#8ACE00] ring-4 ring-[#8ACE00]/40 shadow-md scale-110' : 'bg-[#8ACE00]/80'}`} />
          </div>
        ))}
      </div>

      {/* Foreground Text Block - scales as a whole unit */}
      <div ref={textBlockRef} className="relative z-30 mx-auto w-full pointer-events-none" style={{ maxWidth: '90vw' }}>
        <div className="space-y-4 sm:space-y-6 mt-10 sm:mt-16 lg:mt-20">
          {/* Name */}
          <div className="space-y-2 sm:space-y-3">
            <h1 className="text-[clamp(2rem,8vw,7rem)] font-black tracking-tight leading-none uppercase italic flex items-center">
              <span key={`lin-${magnetKey}`} className={`text-[#8ACE00] inline-block relative ${magnetKey > 0 ? 'animate-magnet-left z-10' : ''}`}>LIN</span>
              <span key={`gap-${magnetKey}`} className={`inline-block overflow-hidden align-middle text-transparent select-none ${magnetKey > 0 ? 'animate-magnet-gap' : 'w-[0.35em]'}`}>&nbsp;</span>
              <span key={`kelei-${magnetKey}`} className={`inline-block ${magnetKey > 0 ? 'animate-magnet-right' : ''}`}>
                <span className="text-[#8ACE00]">K</span>
                <span className={isAllEaten ? 'text-white transition-colors duration-500' : 'text-[#111111] transition-colors duration-500'}>ELEI</span>
              </span>
            </h1>
          </div>

          {/* Slogan */}
          <div className={`py-2.5 px-4 border-y border-r border-[#E5E5E0] border-l-4 border-l-[#8ACE00] w-fit backdrop-blur-md rounded-r-md transition-all shadow-xs ${isAllEaten ? 'bg-white/10 text-white border-white/20 border-l-[#8ACE00]' : 'bg-white/40 text-[#111111]'}`}>
            <h2 className="text-[clamp(0.7rem,2vw,1.5rem)] font-mono font-bold leading-none whitespace-nowrap">Linking Ideas, Feeding Curiosity.</h2>
          </div>

          {/* Buttons */}
          <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4 pointer-events-auto">
            <button onClick={onScrollToAbout} className={`px-6 sm:px-7 py-3 sm:py-3.5 text-[clamp(0.6rem,1.2vw,0.8rem)] font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-2 rounded-sm shadow-md ${isAllEaten ? 'bg-[#8ACE00] text-[#111111] hover:bg-white hover:text-[#111111]' : 'bg-[#111111] text-white hover:bg-[#8ACE00] hover:text-[#111111]'}`}>
              <span>About me</span><ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => { playClickSound(); onGoPlay(); }} className={`px-6 sm:px-7 py-3 sm:py-3.5 text-[clamp(0.6rem,1.2vw,0.8rem)] font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-2 rounded-sm border ${isAllEaten ? 'bg-white/10 text-white border-white/20 hover:bg-white hover:text-[#111111]' : 'bg-white/70 text-[#111111] border-[#E5E5E0] hover:bg-[#8ACE00] hover:border-[#8ACE00]'}`}>
              <span>Play 最近在玩</span><ArrowUpRight className="w-4 h-4" />
            </button>
            <button onClick={resetGame} data-cursor="refresh" className={`p-3 sm:p-3.5 border backdrop-blur-md rounded-sm shadow-xs transition-all flex items-center justify-center ${isAllEaten ? 'bg-white/10 border-white/20 text-white' : 'bg-white/60 border-[#E5E5E0] text-[#111111]'}`} title="重置小蛇与灵感">
              <RefreshCw className={`w-4 h-4 ${isAllEaten ? 'animate-spin text-[#8ACE00]' : ''}`} />
            </button>
            {isAdminMode && (
              <>
                <button onClick={() => { playClickSound(); setEmojiModalOpen(true); }} className="px-4 py-3 sm:py-3.5 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-bold text-xs rounded-sm shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer font-mono" title="管理者模式">
                  <Sparkles className="w-4 h-4" /><span>管理 Emoji</span>
                </button>
                <button onClick={() => { playClickSound(); setIsAdminMode(false); }} className="px-4 py-3 sm:py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-sm shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer font-mono" title="退出">
                  <LogOut className="w-4 h-4" /><span>退出管理</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* To Be Continued watermark */}
      {isAllEaten && (
        <div className="absolute bottom-6 right-6 sm:bottom-10 sm:right-12 z-30 pointer-events-none flex flex-col items-end opacity-90 animate-fade-in">
          <span className="font-serif italic text-xl sm:text-3xl text-[#8ACE00] tracking-wider font-bold">To Be Continued...</span>
        </div>
      )}

      {/* Eaten food popup */}
      {lastEatenFood && (() => {
        const posX = lastEatenFood.gridX * cellSize;
        const posY = lastEatenFood.gridY * cellSize;
        const isNearRight = lastEatenFood.gridX > cols * 0.6;
        const isNearBottom = lastEatenFood.gridY > rows * 0.6;
        return (
          <div
            onClick={() => { if (!lastEatenFood.projectId.startsWith('easter-egg')) { onSelectProject(lastEatenFood.projectId); setLastEatenFood(null); } }}
            style={{
              left: isNearRight ? 'auto' : Math.max(12, posX),
              right: isNearRight ? Math.max(12, (cols - 1 - lastEatenFood.gridX) * cellSize) : 'auto',
              top: isNearBottom ? 'auto' : Math.max(12, posY + cellSize + 6),
              bottom: isNearBottom ? Math.max(12, (rows - lastEatenFood.gridY) * cellSize + 6) : 'auto',
            }}
            className={`absolute z-50 min-w-[220px] max-w-xs backdrop-blur-xl p-4 shadow-2xl animate-scale-up rounded-2xl border pointer-events-auto overflow-hidden transition-all duration-200 hover:scale-105 ${!lastEatenFood.projectId.startsWith('easter-egg') ? 'cursor-pointer' : ''} ${isAllEaten ? 'bg-black/85 text-white border-white/20' : 'bg-white/95 text-[#111111] border-[#E5E5E0]'}`}
          >
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 flex items-center justify-center text-2xl shrink-0 rounded-xl border ${isAllEaten ? 'bg-white/10 border-white/20' : 'bg-[#F5F5F0] border-[#E5E5E0]'}`}>{lastEatenFood.emoji}</div>
              <div className="flex-1 min-w-0 pr-4 relative">
                <button onClick={(e) => { e.stopPropagation(); setLastEatenFood(null); }} className={`absolute top-0 right-0 text-xs font-bold transition-colors cursor-pointer ${isAllEaten ? 'text-gray-300 hover:text-white' : 'text-gray-400 hover:text-[#111111]'}`} title="关闭">✕</button>
                <h4 className={`text-xs font-bold truncate ${isAllEaten ? 'text-white' : 'text-[#111111]'}`}>{lastEatenFood.name}</h4>
                <p className={`mt-1 text-[11px] leading-snug truncate ${isAllEaten ? 'text-gray-300' : 'text-gray-600'}`}>{lastEatenFood.highlight}</p>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 h-1 bg-[#8ACE00] w-full animate-[shrink_2.2s_linear_forwards]" />
          </div>
        );
      })()}

      <EmojiEditModal isOpen={emojiModalOpen} onClose={() => setEmojiModalOpen(false)} />
    </section>
  );
};
