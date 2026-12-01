import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Heart,
  House,
  Pause,
  Play,
  Rabbit,
  RotateCcw,
  Trophy,
  Turtle,
  Volume2,
  VolumeX,
} from "lucide-react";
import { loadSprites } from "@/game/assets";
import { createEngine, type Engine, type Hud } from "@/game/engine";

const NAMES = ["Bé", "Na", "Bo", "An", "Mẹ", "Ú"];

const EMPTY: Hud = {
  phase: "menu",
  score: 0,
  best: 0,
  lives: 3,
  speedNorm: 0,
  gear: 1,
  time: 0,
  muted: false,
  name: "Bé",
  scores: [],
  record: false,
  ready: false,
  won: false,
  ending: false,
};

function formatScore(n: number) {
  return Math.floor(n).toLocaleString("vi-VN");
}

function formatTime(seconds: number) {
  const t = Math.max(0, Math.floor(seconds));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}

export function MomGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [hud, setHud] = useState<Hud>(EMPTY);
  const phase = hud.phase;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let dead = false;
    let engine: Engine | null = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      engine?.resize(rect.width, rect.height, Math.min(2, window.devicePixelRatio || 1));
    };

    void loadSprites().then((sprites) => {
      if (dead) return;
      engine = createEngine(canvas, sprites, setHud);
      engineRef.current = engine;
      resize();
    });

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("resize", resize);

    return () => {
      dead = true;
      ro.disconnect();
      window.removeEventListener("resize", resize);
      engine?.dispose();
      engineRef.current = null;
    };
  }, []);

  const onCanvasPointer = (type: "down" | "move" | "up") => (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (phase !== "playing") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (type === "down") e.currentTarget.setPointerCapture(e.pointerId);
    engineRef.current?.pointer(type, e.clientX - rect.left, e.clientY - rect.top);
  };

  return (
    <div className="game-root" data-phase={phase}>
      <div className="stage">
        <canvas
          ref={canvasRef}
          onPointerDown={onCanvasPointer("down")}
          onPointerMove={onCanvasPointer("move")}
          onPointerUp={onCanvasPointer("up")}
          onPointerCancel={onCanvasPointer("up")}
          onContextMenu={(e) => e.preventDefault()}
        />
        <HudBar hud={hud} onPause={() => engineRef.current?.pause()} showPause={phase === "playing"} />
        {phase === "menu" ? (
          <div className="overlay">
            <section className="panel">
              <p className="eyebrow">Vespa cam · áo dài đỏ</p>
              <h1>Mẹ đi làm</h1>
              <ul className="help">
                <li>
                  <ArrowUp />
                  Nhảy một lần qua ổ gà. Nhảy lần hai: xe và mẹ lộn một vòng, đèn kêu ting ting.
                </li>
                <li>
                  <ArrowDown />
                  Chim bay ngang đầu. Cúi để né — chỉ đụng đầu mới mất mạng.
                </li>
                <li>
                  <Rabbit />
                  Mới vào xe chạy vừa. Vuốt phải nhanh thêm một mức. Vuốt trái chậm đi một mức.
                </li>
              </ul>
              <p className="keys-hint">
                Túi tiền +40. Thưởng bay cao +80, chỉ lấy khi nhảy lần hai và lộn vòng. Đèn đỏ: nhanh thì vuốt trái 3 lần, vừa thì 2 lần, chậm thì 1 lần. Dừng đúng được 100 điểm. Vượt đèn mất 100 điểm. Chỉ cần vuốt trên màn hình.
              </p>
              <Names hud={hud} onPick={(name) => engineRef.current?.setName(name)} />
              <button type="button" className="btn btn-primary" onClick={() => engineRef.current?.start()}>
                <Play />
                Chơi nào
              </button>
              <Board hud={hud} />
              <button type="button" className="btn btn-secondary" onClick={() => engineRef.current?.toggleMute()}>
                {hud.muted ? <VolumeX /> : <Volume2 />}
                {hud.muted ? "Bật tiếng" : "Tắt tiếng"}
              </button>
            </section>
          </div>
        ) : null}
        {phase === "paused" ? (
          <div className="overlay center">
            <section className="panel">
              <h2>Tạm dừng</h2>
              <p className="keys-hint">Mẹ dừng xe một chút. Bấm chơi tiếp khi bé sẵn sàng.</p>
              <div className="btn-row">
                <button type="button" className="btn btn-primary" onClick={() => engineRef.current?.resume()}>
                  <Play />
                  Chơi tiếp
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => engineRef.current?.restart()}>
                  <RotateCcw />
                  Chơi lại
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => engineRef.current?.toggleMute()}>
                  {hud.muted ? <VolumeX /> : <Volume2 />}
                  {hud.muted ? "Bật tiếng" : "Tắt tiếng"}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => engineRef.current?.home()}>
                  <House />
                  Về nhà
                </button>
              </div>
            </section>
          </div>
        ) : null}
        {phase === "over" ? (
          <div className="overlay end">
            <section className="panel">
              <p className="eyebrow">{hud.won ? "Tới ngân hàng" : hud.record ? "Kỷ lục mới" : "Hết mạng rồi"}</p>
              <h2>{hud.won ? "Mẹ tới nơi rồi!" : hud.record ? "Giỏi quá!" : "Mẹ nghỉ một chút"}</h2>
              <p className="big-score">{formatScore(hud.score)}</p>
              <p className="keys-hint">
                {hud.won
                  ? `Mọi người vỗ tay. Mẹ đi ${formatTime(hud.time)}.`
                  : `Đi ${formatTime(hud.time)}. Kỷ lục ${formatScore(hud.best)}`}
              </p>
              <Names hud={hud} onPick={(name) => engineRef.current?.setName(name)} />
              <Board hud={hud} />
              <div className="btn-row">
                <button type="button" className="btn btn-primary" onClick={() => engineRef.current?.restart()}>
                  <RotateCcw />
                  Chơi lại
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => engineRef.current?.home()}>
                  <House />
                  Về nhà
                </button>
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function HudBar({ hud, onPause, showPause }: { hud: Hud; onPause: () => void; showPause: boolean }) {
  return (
    <div className="hud">
      <div className="pill" aria-label={`Còn ${hud.lives} mạng`}>
        <span className="hearts">
          {[0, 1, 2].map((i) => (
            <Heart key={i} className={i < hud.lives ? "heart on" : "heart off"} />
          ))}
        </span>
      </div>
      <div className="pill">
        <span className="score-block">
          <span className="score-label">Điểm</span>
          <span className="score-num">{formatScore(hud.score)}</span>
          <span className="score-label">{formatTime(hud.time)}</span>
        </span>
        <span className="speed-dots" aria-label={hud.gear === 2 ? "Nhanh" : hud.gear === 0 ? "Chậm" : "Vừa"}>
          <span className="score-label">{hud.gear === 2 ? "Nhanh" : hud.gear === 0 ? "Chậm" : "Vừa"}</span>
          {[0, 1, 2].map((i) => (
            <i key={i} className={i <= hud.gear ? "on" : ""} />
          ))}
        </span>
      </div>
      {showPause ? (
        <button type="button" className="icon-btn" aria-label="Tạm dừng" onClick={onPause}>
          <Pause />
        </button>
      ) : (
        <span className="icon-btn" aria-hidden="true" />
      )}
    </div>
  );
}

function Names({ hud, onPick }: { hud: Hud; onPick: (name: string) => void }) {
  return (
    <div className="chips" role="group" aria-label="Tên trên bảng điểm">
      {NAMES.map((name) => (
        <button
          key={name}
          type="button"
          className={hud.name === name ? "chip on" : "chip"}
          onClick={() => onPick(name)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

function Board({ hud }: { hud: Hud }) {
  return (
    <ol className="board">
      <li className="board-title">
        <Trophy className="size-4" />
        Bảng điểm cao
      </li>
      {hud.scores.length === 0 ? (
        <li className="empty">Chưa có điểm. Bé chơi ván đầu nhé.</li>
      ) : (
        hud.scores.map((row, i) => (
          <li key={row.id ?? `${row.name}-${i}`}>
            <span>
              {i + 1}. {row.name}
            </span>
            <span>{formatScore(row.score)}{row.time != null ? ` · ${formatTime(row.time)}` : ""}</span>
          </li>
        ))
      )}
    </ol>
  );
}
