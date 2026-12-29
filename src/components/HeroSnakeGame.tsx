import { CSSProperties, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowDown, ArrowUpRight, Gamepad2, RefreshCw, X } from 'lucide-react';
import { playEatSound, playLevelUpSound } from '../utils/soundEffects';
import { usePortfolio } from '../context/PortfolioContext';
import { EmojiEditModal } from './EmojiEditModal';
import { mountSnake } from './portfolioSnake';
import './snake.css';

const SLOT_COUNT = 18;

interface Snack {
  id: string;
  emoji: string;
  title: string;
  note: string;
  image?: string;
  external?: string;
  easterEgg?: boolean;
}

interface HeroProps {
  onSelectProject: (id: string) => void;
  onScrollToAbout: () => void;
  entranceTrigger?: number;
}

function snackJitter(id: string, seed: number): CSSProperties {
  let h = Math.floor(seed * 1e6);
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const unit = (shift: number) => (((h >>> shift) & 0xff) / 255) * 2 - 1;
  return {
    '--dx': `${(unit(0) * 2.2).toFixed(2)}%`,
    '--dy': `${(unit(8) * 2.4).toFixed(2)}%`,
    '--dr': `${(unit(16) * 10).toFixed(1)}deg`,
  } as CSSProperties;
}

export function HeroSnakeGame({ onSelectProject, onScrollToAbout, entranceTrigger = 0 }: HeroProps) {
  const { projects, experiments, easterEggs, isAdminMode, setIsAdminMode } = usePortfolio();
  const [roundSeed, setRoundSeed] = useState(() => Math.random());
  const snacks = useMemo(() => {
    const all: Snack[] = [
      ...projects.map((p) => ({
        id: p.id,
        title: p.title,
        note: p.heroTitle || p.summary,
        emoji: p.emoji,
        image: p.coverImage,
      })),
      ...experiments.map((p) => ({
        id: p.id,
        title: p.title,
        note: p.description,
        emoji: p.emoji,
        image: p.coverImage,
        external: p.externalUrl,
      })),
      ...easterEggs.map((p) => ({ ...p, note: p.highlight, easterEgg: true })),
    ];
    let state = (Math.floor(roundSeed * 0xffffffff) || 1) >>> 0;
    for (let i = all.length - 1; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = state % (i + 1);
      [all[i], all[j]] = [all[j], all[i]];
    }
    return all;
  }, [projects, experiments, easterEggs, roundSeed]);
  const [editor, setEditor] = useState(false);
  const [eaten, setEaten] = useState<string[]>([]);
  const [cooldown, setCooldown] = useState(-1);
  const [linking, setLinking] = useState(false);
  const [last, setLast] = useState<Snack | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const game = useRef<ReturnType<typeof mountSnake> | null>(null);
  const linkTimer = useRef<number | null>(null);
  const prevTrigger = useRef(entranceTrigger);
  const remaining = snacks.filter((p) => !eaten.includes(p.id));
  const score = snacks.length - remaining.length;
  const finished = !remaining.length && score > 0;
  const linked = linking || finished;
  // Replay the bites in order. A live refresh can move previously eaten items into the queue.
  const slots: (Snack | undefined)[] = snacks.slice(0, SLOT_COUNT);
  let queued = slots.length;
  const consumed = new Set<string>();
  for (const id of eaten) {
    consumed.add(id);
    const spot = slots.findIndex((item) => item?.id === id);
    if (spot < 0) continue;
    while (queued < snacks.length && consumed.has(snacks[queued].id)) queued++;
    slots[spot] = snacks[queued++];
  }

  useEffect(() => {
    if (cooldown < 0) return;
    const timer = window.setTimeout(() => setCooldown(-1), 2200);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    return () => {
      if (linkTimer.current) window.clearTimeout(linkTimer.current);
    };
  }, []);

  const take = (id: string) => {
    const snack = remaining.find((entry) => entry.id === id);
    if (!snack) return;
    setEaten((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setCooldown(slots.findIndex((item) => item?.id === id));
    if (linkTimer.current) window.clearTimeout(linkTimer.current);
    setLinking(true);
    linkTimer.current = window.setTimeout(() => {
      setLinking(false);
      linkTimer.current = null;
    }, 540);
    setLast(snack);
    if (remaining.length === 1) {
      playLevelUpSound();
      confetti({
        particleCount: 105,
        spread: 85,
        origin: { y: 0.58 },
        colors: ['#8ace00', '#ffd040', '#ff675c'],
        disableForReducedMotion: true,
      });
    } else playEatSound();
  };
  const onEat = useRef(take);
  useLayoutEffect(() => {
    onEat.current = take;
  });
  useLayoutEffect(() => {
    const snake = mountSnake(stage.current!, back.current!, front.current!, (id) => onEat.current(id));
    game.current = snake;
    return snake.dispose;
  }, []);
  useLayoutEffect(() => {
    game.current?.setScore(score);
  }, [score]);
  useEffect(() => {
    if (entranceTrigger !== prevTrigger.current) {
      prevTrigger.current = entranceTrigger;
      game.current?.replayEntrance();
    }
  }, [entranceTrigger]);
  useEffect(() => {
    if (!last) return;
    const timer = window.setTimeout(() => setLast(null), 5200);
    return () => clearTimeout(timer);
  }, [last]);

  function reset() {
    setEaten([]);
    setCooldown(-1);
    if (linkTimer.current) {
      window.clearTimeout(linkTimer.current);
      linkTimer.current = null;
    }
    setLinking(false);
    setRoundSeed(Math.random());
    setLast(null);
    game.current?.reset();
  }
  return (
    <section className={'snake-hero' + (finished ? ' cleared' : '')} aria-label="林克檑的作品集">
      <div ref={stage} className={'snake-stage' + (linked ? ' is-linked' : '')}>
        <canvas ref={back} aria-hidden="true" />
        <h1 className="nameplate" aria-label="Lin Kelei">
          <span className="name-lin">LIN</span>{' '}
          <span className="name-k">K</span>
          <span className="name-end">ELEI</span>
        </h1>
        <canvas ref={front} aria-hidden="true" />
        <div className="hero-line">
          Linking Ideas,
          <br /> Feeding Curiosity.
        </div>
        <button className="hero-about" onClick={onScrollToAbout}>
          About me <ArrowUpRight />
        </button>
        {slots.map(
          (food, i) =>
            food &&
            cooldown !== i && (
              <button
                key={food.id}
                data-food={food.id}
                className={'snack slot-' + i}
                style={snackJitter(food.id, roundSeed)}
                title={food.title}
                aria-label={'吃掉' + food.emoji + '，探索' + food.title}
                onClick={(e) => {
                  game.current?.feed(e.currentTarget.offsetLeft, e.currentTarget.offsetTop);
                  take(food.id);
                }}
              >
                <span>{food.emoji}</span>
              </button>
            )
        )}
        {finished && !last && (
          <button className="new-round" onClick={reset}>
            To Be Continued... <RefreshCw size={18} />
          </button>
        )}
      </div>
      <div className="hero-tools">
        <button
          className="down-link"
          onClick={() =>
            document.getElementById('featured')?.scrollIntoView({
              behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            })
          }
        >
          <span>
            <ArrowDown />
          </span>
          精选作品
        </button>
        <div className="game-controls">
          <Gamepad2 size={22} aria-hidden="true" />
          <span className="snake-tip">试试拖动小蛇</span>
          <span className="score" aria-live="polite">
            {score} / {snacks.length}
          </span>
          <button title="重置小蛇与灵感" aria-label="重置小蛇与灵感" onClick={reset}>
            <RefreshCw size={17} />
          </button>
        </div>
      </div>
      {last && (
        <div className="snack-story" key={last.id} role="status">
          <button
            disabled={last.easterEgg}
            onClick={() => {
              if (last.external) window.open(last.external, '_blank', 'noopener,noreferrer');
              else onSelectProject(last.id);
              setLast(null);
            }}
          >
            {last.image ? <img src={last.image} alt="" /> : <span>{last.emoji}</span>}
            <span>
              <strong>{last.title}</strong>
              <small>{last.note}</small>
            </span>
            {!last.easterEgg && <ArrowUpRight size={20} />}
          </button>
          <button onClick={() => setLast(null)} aria-label="关闭预览">
            <X size={16} />
          </button>
        </div>
      )}
      {isAdminMode && (
        <div className="snake-admin">
          <button onClick={() => setEditor(true)}>管理 Emoji</button>
          <button onClick={() => setIsAdminMode(false)}>退出管理</button>
        </div>
      )}
      <EmojiEditModal isOpen={editor} onClose={() => setEditor(false)} />
    </section>
  );
}
