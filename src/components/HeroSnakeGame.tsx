import React, { useEffect, useState, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { playEatSound, playLevelUpSound, playClickSound } from '../utils/soundEffects';
import { ChevronRight, ArrowRight, RefreshCw, Trophy, Sparkles, LogOut } from 'lucide-react';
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

interface EatPopup {
  id: number;
  gridX: number;
  gridY: number;
  emoji: string;
}

// Generate randomized food positions across grid:
// - Uniform & organic Poisson-like distribution (no clustering, no straight line alignment)
// - Avoids hero text overlay area (top-left block)
// - Keeps 1-cell border margin
const generateRandomFoodPositions = (
  cols: number,
  rows: number,
  projectsList: any[],
  experimentsList: any[],
  easterEggsList: any[] = []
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
    ...experimentsList.map((e) => ({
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

  // Precision check: Avoid spawning food emojis directly over Heading, Slogan, or Action Buttons.
  // Emojis CAN appear in top rows above "LIN KELEI" (gy < textStartRow), to the right, or below.
  const isBlockedByUI = (gx: number, gy: number): boolean => {
    const textStartRow = Math.max(2, Math.floor(rows * 0.15));
    const textEndRow = Math.min(rows - 2, Math.ceil(rows * 0.58));
    const textMaxCol = Math.ceil(cols * 0.52);

    const inTextRegion = gy >= textStartRow && gy <= textEndRow && gx <= textMaxCol;
    return inTextRegion;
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

    // Up to 300 attempts per food item to find well-spaced position
    for (let attempt = 0; attempt < 300; attempt++) {
      const gx = Math.floor(Math.random() * (maxX - minX + 1)) + minX;
      const gy = Math.floor(Math.random() * (maxY - minY + 1)) + minY;

      // Skip ONLY cells directly under UI elements
      if (isBlockedByUI(gx, gy)) {
        continue;
      }

      let minDistance = 999;
      let tooClose = false;

      for (const p of placed) {
        const dx = Math.abs(gx - p.x);
        const dy = Math.abs(gy - p.y);
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < minDistance) {
          minDistance = dist;
        }

        // Prevent adjacent/touching cell clustering
        if (dx <= 1 && dy <= 1) {
          tooClose = true;
          break;
        }
      }

      if (tooClose) continue;

      // Prevent more than 2 items in same column/row to avoid straight vertical/horizontal lines
      if (attempt < 200) {
        if ((colCount[gx] || 0) >= 2 || (rowCount[gy] || 0) >= 2) {
          continue;
        }
      }

      const requiredDist = attempt < 100 ? 2.8 : attempt < 200 ? 2.0 : 1.4;
      if (placed.length === 0 || minDistance >= requiredDist) {
        bestX = gx;
        bestY = gy;
        found = true;
        break;
      }
    }

    // Fallback placement if tight grid
    if (!found) {
      for (let gx = minX; gx <= maxX; gx++) {
        for (let gy = minY; gy <= maxY; gy++) {
          if (isBlockedByUI(gx, gy)) continue;
          if (!placed.some((p) => p.x === gx && p.y === gy)) {
            bestX = gx;
            bestY = gy;
            found = true;
            break;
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
}

export const HeroSnakeGame: React.FC<HeroSnakeGameProps> = ({
  onSelectProject,
  setCreativeEnergy,
  onScrollToAbout
}) => {
  const { projects, experiments, easterEggs, isAdminMode, setIsAdminMode } = usePortfolio();
  const containerRef = useRef<HTMLDivElement>(null);
  const [emojiModalOpen, setEmojiModalOpen] = useState(false);

  // Dynamic grid state guaranteeing 1:1 PERFECT SQUARE CELLS on all screens
  const [gridState, setGridState] = useState({ cols: 28, rows: 18, cellSize: 36 });

  // Snake body segments (starts with 3 segments)
  const [snake, setSnake] = useState<{ x: number; y: number }[]>([
    { x: 18, y: 10 },
    { x: 18, y: 11 },
    { x: 18, y: 12 },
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

  // Auto-dismiss eaten food toast popup after 2.2s
  useEffect(() => {
    if (!lastEatenFood) return;
    const timer = setTimeout(() => {
      setLastEatenFood(null);
    }, 2200);
    return () => clearTimeout(timer);
  }, [lastEatenFood]);

  // Responsive Square Grid Calculator & Proportional Food Rescaling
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

      if (!foodsInitializedRef.current) {
        foodsInitializedRef.current = true;
        setActiveFoods(generateRandomFoodPositions(cols, rows, projects, experiments, easterEggs));
      } else if (oldCols !== cols || oldRows !== rows) {
        // Smoothly scale remaining active food positions when screen dimension changes
        setActiveFoods((prev) =>
          prev.map((f) => {
            const scaleX = cols / oldCols;
            const scaleY = rows / oldRows;
            const newX = Math.min(cols - 2, Math.max(1, Math.round(f.gridX * scaleX)));
            const newY = Math.min(rows - 2, Math.max(1, Math.round(f.gridY * scaleY)));
            return {
              ...f,
              gridX: newX,
              gridY: newY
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

  // Handle Mouse / Touch Pointer Movement over full hero stage
  const handlePointerMove = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

    const { cols, rows } = gridStateRef.current;
    const gridX = Math.floor(relX * cols);
    const gridY = Math.floor(relY * rows);

    setTargetPos({ x: gridX, y: gridY });
  }, []);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    handlePointerMove(e.clientX, e.clientY);
  };

  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length > 0) {
      handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  // Snake movement tick: snake follows cursor, eats emoji upon collision (which disappears), grows +1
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

      let newX = head.x;
      let newY = head.y;

      if (diffX !== 0 || diffY !== 0) {
        let stepX = 0;
        let stepY = 0;

        if (Math.abs(diffX) >= Math.abs(diffY)) {
          stepX = diffX > 0 ? 1 : -1;
        } else {
          stepY = diffY > 0 ? 1 : -1;
        }

        newX = Math.max(0, Math.min(cols - 1, head.x + stepX));
        newY = Math.max(0, Math.min(rows - 1, head.y + stepY));
      }

      const newHead = { x: newX, y: newY };

      // Check food collision with snake head (or mouse cursor cell if snake is adjacent/at target)
      const eatenFood = currentFoods.find(
        (f) =>
          (f.gridX === newX && f.gridY === newY) ||
          (f.gridX === target.x && f.gridY === target.y && Math.abs(head.x - target.x) <= 1 && Math.abs(head.y - target.y) <= 1)
      );

      if (eatenFood) {
        playEatSound();

        // Trigger smooth magnetic snap & recoil animation on "LIN KELEI" space
        setMagnetKey((prev) => prev + 1);

        // 1. Grow snake
        const nextSnake = [newHead, ...currentSnake];
        setSnake(nextSnake);
        snakeRef.current = nextSnake;

        // 2. Remove eaten food permanently from activeFoods
        const remainingFoods = currentFoods.filter((f) => f.id !== eatenFood.id);
        setActiveFoods(remainingFoods);
        activeFoodsRef.current = remainingFoods;

        setLastEatenFood(eatenFood);
        setCreativeEnergy((prev) => Math.min(100, prev + 10));

        if (remainingFoods.length === 0) {
          setTimeout(() => {
            playLevelUpSound();
            confetti({
              particleCount: 140,
              spread: 90,
              origin: { y: 0.5 },
              colors: ['#8ACE00', '#7BB800', '#FFFFFF']
            });
          }, 200);
        }
      } else if (diffX !== 0 || diffY !== 0) {
        // Standard movement step without eating
        const nextSnake = [newHead, ...currentSnake.slice(0, -1)];
        setSnake(nextSnake);
        snakeRef.current = nextSnake;
      }
    }, 100);

    return () => clearInterval(timer);
  }, [setCreativeEnergy]);

  const resetGame = () => {
    playClickSound();
    const { cols, rows } = gridStateRef.current;
    const centerX = Math.floor(cols * 0.6);
    const centerY = Math.floor(rows * 0.5);

    setSnake([
      { x: centerX, y: centerY },
      { x: centerX, y: centerY + 1 },
      { x: centerX, y: centerY + 2 },
    ]);
    setTargetPos({ x: centerX, y: centerY - 1 });
    setActiveFoods(generateRandomFoodPositions(cols, rows, projects, experiments, easterEggs));
    setCreativeEnergy(0);
    setLastEatenFood(null);
    setMagnetKey(0);
  };

  const { cols, rows, cellSize } = gridState;
  const isAllEaten = activeFoods.length === 0;

  return (
    <section 
      ref={containerRef}
      onMouseMove={onMouseMove}
      onTouchMove={onTouchMove}
      className={`relative w-full min-h-[calc(100vh-4rem)] transition-colors duration-500 overflow-hidden flex flex-col justify-start pt-6 sm:pt-10 lg:pt-12 px-10 sm:px-16 lg:px-24 cursor-crosshair select-none ${
        isAllEaten ? 'bg-[#111111] text-white' : 'bg-[#F8F8F5] text-[#111111]'
      }`}
    >
      {/* 1. Background Layer: Square Grid + Snake + Foods (z-10) */}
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
        {/* Render Active Food Emojis (Snake eats on collision, causing emoji to disappear) */}
        {activeFoods.map((food) => {
          const posX = Math.min(cols - 1, food.gridX) * cellSize;
          const posY = Math.min(rows - 1, food.gridY) * cellSize;

          return (
            <div
              key={food.id}
              style={{
                left: `${posX}px`,
                top: `${posY}px`,
                width: `${cellSize}px`,
                height: `${cellSize}px`,
              }}
              className="absolute flex items-center justify-center pointer-events-none z-20"
              title={food.name}
            >
              <span className="text-xl sm:text-2xl select-none filter drop-shadow-xs">
                {food.emoji}
              </span>
            </div>
          );
        })}

        {/* Snake Segments (Brat Green #8ACE00 Nodes) */}
        {snake.map((segment, idx) => {
          const isHead = idx === 0;
          const posX = segment.x * cellSize;
          const posY = segment.y * cellSize;

          return (
            <div
              key={idx}
              style={{
                left: `${posX}px`,
                top: `${posY}px`,
                width: `${cellSize}px`,
                height: `${cellSize}px`,
                zIndex: isHead ? 25 : 20 - idx,
              }}
              className="absolute p-[3px] transition-all duration-75 pointer-events-none"
            >
              <div
                className={`w-full h-full rounded-full transition-all ${
                  isHead
                    ? 'bg-[#8ACE00] ring-4 ring-[#8ACE00]/40 shadow-md scale-110'
                    : 'bg-[#8ACE00]/80'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* 2. Foreground Layer: Top Text Content (z-30, Shifted lower for spacious breathing room) */}
      <div className="relative z-30 max-w-7xl mx-auto w-full flex flex-col justify-start space-y-4 sm:space-y-6 pointer-events-none mt-10 sm:mt-16 lg:mt-20">
        
        {/* Greeting & Name Header */}
        <div className="space-y-2 sm:space-y-3">
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight leading-none uppercase italic flex items-center">
            <span
              key={`lin-${magnetKey}`}
              className={`text-[#8ACE00] inline-block ${magnetKey > 0 ? 'animate-magnet-left' : ''}`}
            >
              LIN
            </span>
            <span
              key={`gap-${magnetKey}`}
              className={`inline-block overflow-hidden align-middle text-transparent select-none ${
                magnetKey > 0 ? 'animate-magnet-gap' : 'w-[0.35em]'
              }`}
            >
              &nbsp;
            </span>
            <span
              key={`kelei-${magnetKey}`}
              className={`inline-block ${magnetKey > 0 ? 'animate-magnet-right' : ''}`}
            >
              <span className="text-[#8ACE00]">K</span>
              <span className={isAllEaten ? 'text-white transition-colors duration-500' : 'text-[#111111] transition-colors duration-500'}>
                ELEI
              </span>
            </span>
          </h1>
        </div>

        {/* Central Slogan (STRICTLY ONE LINE ALWAYS) */}
        <div className={`py-2.5 px-4 border-y border-r border-[#E5E5E0] border-l-4 border-l-[#8ACE00] max-w-none w-fit backdrop-blur-md rounded-r-md transition-all shadow-xs ${
          isAllEaten ? 'bg-white/10 text-white border-white/20 border-l-[#8ACE00]' : 'bg-white/40 text-[#111111]'
        }`}>
          <h2 className="text-xs sm:text-base md:text-xl lg:text-2xl font-serif italic font-bold leading-none whitespace-nowrap">
            Linking Ideas, Feeding Curiosity.
          </h2>
        </div>

        {/* Action CTAs */}
        <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4 pointer-events-auto">
          <button
            onClick={onScrollToAbout}
            className={`px-7 py-3.5 text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-2 rounded-sm shadow-md ${
              isAllEaten
                ? 'bg-[#8ACE00] text-[#111111] hover:bg-white hover:text-[#111111]'
                : 'bg-[#111111] text-white hover:bg-[#8ACE00] hover:text-[#111111]'
            }`}
          >
            <span>About me</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={resetGame}
            data-cursor="refresh"
            className={`p-3.5 border backdrop-blur-md rounded-sm shadow-xs transition-all flex items-center justify-center ${
              isAllEaten
                ? 'bg-white/10 border-white/20 text-white'
                : 'bg-white/60 border-[#E5E5E0] text-[#111111]'
            }`}
            title="重置小蛇与灵感"
          >
            <RefreshCw className={`w-4 h-4 ${isAllEaten ? 'animate-spin text-[#8ACE00]' : ''}`} />
          </button>

          {isAdminMode && (
            <>
              <button
                onClick={() => {
                  playClickSound();
                  setEmojiModalOpen(true);
                }}
                className="px-4 py-3.5 bg-[#8ACE00] hover:bg-[#7BB800] text-[#111111] font-bold text-xs rounded-sm shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer font-mono"
                title="管理者模式：编辑添加删除 Emoji"
              >
                <Sparkles className="w-4 h-4" />
                <span>管理 Emoji</span>
              </button>

              <button
                onClick={() => {
                  playClickSound();
                  setIsAdminMode(false);
                }}
                className="px-4 py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-sm shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer font-mono"
                title="退出管理者模式"
              >
                <LogOut className="w-4 h-4" />
                <span>退出管理</span>
              </button>
            </>
          )}
        </div>

      </div>

      {/* English "To Be Continued..." watermark in bottom right when all foods eaten (z-30) */}
      {isAllEaten && (
        <div className="absolute bottom-6 right-6 sm:bottom-10 sm:right-12 z-30 pointer-events-none flex flex-col items-end opacity-90 animate-fade-in">
          <span className="font-serif italic text-xl sm:text-3xl text-[#8ACE00] tracking-wider font-bold">
            To Be Continued...
          </span>
        </div>
      )}

      {/* Unlocked Toast Popup Card - Positioned directly at the eaten emoji location (z-50) */}
      {lastEatenFood && (() => {
        const { cols, rows, cellSize } = gridState;
        const posX = Math.min(cols - 1, lastEatenFood.gridX) * cellSize;
        const posY = Math.min(rows - 1, lastEatenFood.gridY) * cellSize;

        const isNearRight = lastEatenFood.gridX > cols * 0.6;
        const isNearBottom = lastEatenFood.gridY > rows * 0.6;

        return (
          <div
            onClick={() => {
              if (!lastEatenFood.projectId.startsWith('easter-egg')) {
                onSelectProject(lastEatenFood.projectId);
                setLastEatenFood(null);
              }
            }}
            style={{
              left: isNearRight ? 'auto' : `${Math.max(12, posX)}px`,
              right: isNearRight ? `${Math.max(12, (cols - 1 - lastEatenFood.gridX) * cellSize)}px` : 'auto',
              top: isNearBottom ? 'auto' : `${Math.max(12, posY + cellSize + 6)}px`,
              bottom: isNearBottom ? `${Math.max(12, (rows - lastEatenFood.gridY) * cellSize + 6)}px` : 'auto',
            }}
            className={`absolute z-50 min-w-[220px] max-w-xs backdrop-blur-xl p-4 shadow-2xl animate-scale-up rounded-2xl border pointer-events-auto overflow-hidden transition-all duration-200 hover:scale-105 ${
              !lastEatenFood.projectId.startsWith('easter-egg') ? 'cursor-pointer' : ''
            } ${
              isAllEaten
                ? 'bg-black/85 text-white border-white/20'
                : 'bg-white/95 text-[#111111] border-[#E5E5E0]'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 flex items-center justify-center text-2xl shrink-0 rounded-xl border ${
                isAllEaten ? 'bg-white/10 border-white/20' : 'bg-[#F5F5F0] border-[#E5E5E0]'
              }`}>
                {lastEatenFood.emoji}
              </div>
              <div className="flex-1 min-w-0 pr-4 relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLastEatenFood(null);
                  }}
                  className={`absolute top-0 right-0 text-xs font-bold transition-colors cursor-pointer ${
                    isAllEaten ? 'text-gray-300 hover:text-white' : 'text-gray-400 hover:text-[#111111]'
                  }`}
                  title="关闭"
                >
                  ✕
                </button>
                <h4 className={`text-xs font-bold truncate ${isAllEaten ? 'text-white' : 'text-[#111111]'}`}>
                  {lastEatenFood.name}
                </h4>
                <p className={`mt-1 text-[11px] leading-snug truncate ${isAllEaten ? 'text-gray-300' : 'text-gray-600'}`}>
                  {lastEatenFood.highlight}
                </p>
              </div>
            </div>
            {/* 2.2-second countdown progress bar */}
            <div className="absolute bottom-0 left-0 h-1 bg-[#8ACE00] w-full animate-[shrink_2.2s_linear_forwards]" />
          </div>
        );
      })()}

      {/* Admin Emoji Edit Modal */}
      <EmojiEditModal
        isOpen={emojiModalOpen}
        onClose={() => setEmojiModalOpen(false)}
      />
    </section>
  );
};
