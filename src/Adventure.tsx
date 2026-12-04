"use client";
import {activeChapters,chapterNumber} from "./story";
import { useEffect, useRef, useState } from "react";
import {
  Orbit,
  Volume2,
  VolumeX,
  BookOpen,
  ArrowRight,
  Gift,
  Keyboard,
  Compass,
  Map,
  X,
  Footprints,
  Stars,
  Music2,
  ChevronRight,
  Pause,
  Settings,
  Navigation,
  Moon,
  Gamepad2,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  Check,
} from "lucide-react";
import { chapters, defaults, read, save, type Config } from "./story";
import type { Engine } from "./engine";
import Activity from "./Activity";
import { normalizeConfig } from "./config";
import { Ambience } from "./ambience";
type Menu = "" | "journal" | "controls" | "settings";
export default function Adventure() {
  const [cfg, C] = useState<Config>(defaults),
    [started, B] = useState(false),
    [menu, M] = useState<Menu>(""),
    [id, I] = useState(0),
    [activity, A] = useState(-1),
    [near, N] = useState(0),
    [ready, R] = useState(false),
    [error, E] = useState(""),
    [toast, T] = useState(""),
    [mute, U] = useState(true),
    [vol, V] = useState(0.8),
    [music, Music] = useState(0.55),
    [fx, FX] = useState(0.7),
    [voice, Voice] = useState(0.9),
    [quality, Quality] = useState("Auto"),
    [motion, H] = useState(false),
    [gifts, G] = useState<number[]>([]),
    [seen, S] = useState<number[]>([]),
    [saved, F] = useState(false);
  const view = useRef<HTMLDivElement>(null),
    eng = useRef<Engine | null>(null),
    ambient = useRef<Ambience | null>(null),
    current = useRef(id),
    open = useRef(activity),
    settings = useRef({ quality, motion });
  current.current = id;
  open.current = activity;
  settings.current = { quality, motion };
  useEffect(() => {
    fetch("/universe.json")
      .then((r) => r.json())
      .then((d) => C(normalizeConfig(d)))
      .catch(() => {});
    const p = read("chapter", -1);
    if (Number.isInteger(p) && p >= 0 && p < 15) {
      I(activeChapters.includes(p)?p:4);
      F(true);
    }
    G(read("gifts", []));
    S(read("seen", []));
    V(read("volume", 0.8));
    Quality(read("quality", "Auto"));
    H(read("motion", matchMedia("(prefers-reduced-motion: reduce)").matches));
  }, []);
  useEffect(() => {
    if (!started || !view.current) return;
    let stop = false;
    let own: Engine | null = null;
    const el = view.current;
    R(false);
    E("");
    import("./engine")
      .then(async ({ createEngine }) => {
        if (stop) return;
        own = await createEngine(el, cfg, N, E, (kind, index) => {
          ambient.current?.cue();
          if (kind === "star") T("Starlight collected · " + index + " / 6");
          else {
            G((old) => {
              const g = Array.from(new Set([...old, index]));
              save("gifts", g);
              return g;
            });
            T(cfg.gifts[index]);
          }
        });
        if (stop) {
          own.dispose();
          return;
        }
        eng.current = own;
        own.visit(current.current);
        own.motion(settings.current.motion);
        own.quality(settings.current.quality);
        if (open.current >= 0) own.play(open.current);
        R(true);
      })
      .catch(() =>
        E(
          "3D rendering is unavailable. You can still use the chapter journal to enjoy the song and activities.",
        ),
      );
    return () => {
      stop = true;
      own?.dispose();
      eng.current = null;
    };
  }, [started, cfg]);
  useEffect(() => {
    eng.current?.setPaused(Boolean(menu));
  }, [menu, ready]);
  useEffect(() => {
    eng.current?.quality(quality);
    save("quality", quality);
  }, [quality]);
  useEffect(() => {
    eng.current?.motion(motion);
    save("motion", motion);
  }, [motion]);
  useEffect(() => {
    save("volume", vol);
    ambient.current?.levels(
      mute || activity === 3 ? 0 : vol * music,
      mute ? 0 : vol * fx,
    );
  }, [mute, vol, music, fx, activity]);
  useEffect(() => () => ambient.current?.dispose(), []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => T(""), 4200);
    return () => clearTimeout(t);
  }, [toast]);
  function sound(enable: boolean) {
    U(!enable);
    if (enable) {
      try {
        ambient.current ??= new Ambience();
        void ambient.current.context.resume();
      } catch {}
    }
  }
  function mark(i: number) {
    ambient.current?.cue();
    I(i);
    F(true);
    save("chapter", i);
    S((prev) => {
      const n = Array.from(new Set([...prev, i]));
      save("seen", n);
      return n;
    });
  }
  function visit(i: number, interact = false) {
    if (!activeChapters.includes(i)||cfg.disabledChapters.includes(i as never)) return;
    B(true);
    mark(i);
    N(i);
    M("");
    A(interact ? i : -1);
    if (interact) eng.current?.play(i);
    else eng.current?.visit(i);
  }
  function interact() {
    if (near >= 0) {
      visit(near, true);
    }
  }
  function close() {
    A(-1);
    eng.current?.end();
  }
  function next() {
    let i = activeChapters[(activeChapters.indexOf(id)+1)%activeChapters.length];
    for (let n = 0; n < 15 && cfg.disabledChapters.includes(i as never); n++)
      i = activeChapters[(activeChapters.indexOf(i)+1)%activeChapters.length];
    visit(i);
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).matches("input,textarea,select")) return;
      if (e.key === "Escape") {
        if (menu) M("");
        else if (activity >= 0) close();
        else if (started) M("settings");
      }
      if (e.key.toLowerCase() === "e" && started && !menu && activity < 0)
        interact();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [near, started, menu, activity]);
  return (
    <main className={(started ? "playing " : "") + (motion ? "reduced" : "")}>
      <div className="backdrop" />
      <div className="veil" />
      {started && <div ref={view} className="view" />}
      <header>
        <div className="brand">
          <span className="brandmark">
            <Orbit size={29} strokeWidth={1.15} />
          </span>
          <span>The Birthday Atlas</span>
        </div>
        <nav>
          <button className="sound" onClick={() => sound(mute)}>
            {mute ? <VolumeX /> : <Volume2 />}
            <span>Sound {mute ? "off" : "on"}</span>
          </button>
          <button className="journal" onClick={() => M("journal")}>
            <BookOpen />
            <span>Chapter journal</span>
          </button>
          {started && (
            <button
              className="icon"
              aria-label="Pause adventure"
              onClick={() => M("settings")}
            >
              <Pause />
            </button>
          )}
        </nav>
      </header>
      {!started ? (
        <>
          <article className="invitation">
            <div className="kicker">
              <span /> <span className="spark">✧</span> A BIRTHDAY ADVENTURE
            </div>
            <h1>
              A Little Universe
              <br />
              <em>For You</em>
              <span className="title-star" aria-hidden>
                ✧
              </span>
            </h1>
            <p>
              A moonlit garden, a song, and a few little surprises.
              <br className="wide" /> A world made just for you, my best friend.
            </p>
            <div className="entry">
              <button
                className="primary launch"
                onClick={() => {
                  sound(true);
                  visit(saved ? id : 0, !saved);
                }}
              >
                <Gift size={19} />
                {saved ? "Resume your adventure" : "Open Your Surprise"}
                <ArrowRight size={18} />
              </button>
              <button className="guide" onClick={() => M("controls")}>
                <Gamepad2 size={18} /> How to play
              </button>
            </div>
          </article>
          <footer className="landingFoot">
            <div className="chapterstamp">
              <Compass size={38} strokeWidth={1} />
              <span>
                <small>YOUR JOURNEY BEGINS IN</small>
                <strong>The Lantern Garden</strong>
              </span>
            </div>
            <button className="chapcount" onClick={() => M("journal")}>
              <BookOpen size={15} />
              7 chapters <ChevronRight size={14} />
            </button>
          </footer>
        </>
      ) : (
        <>
          {activity < 0 && !menu && (
            <>
              <div className="hud panel">
                <div className="eyebrow">
                  Chapter {String(chapterNumber(id)).padStart(2, "0")} / 7
                </div>
                <h2>{chapters[id][0]}</h2>
                <p>{chapters[id][2]}</p>
              </div>
              <div className="gamefoot">
                <button className="journal" onClick={() => M("journal")}>
                  <Map size={17} /> Travel journal
                </button>
                <button
                  className="primary"
                  onClick={near >= 0 ? interact : () => visit(id, true)}
                >
                  {near >= 0 ? chapters[near][1] : "Return to chapter"}{" "}
                  <span className="key">E</span>
                </button>
              </div>
              <div className="pad">
                {[
                  [0, -1],
                  [-1, 0],
                  [0, 1],
                  [1, 0],
                ].map(([x, z], i) => {
                  const Icon = [
                    ChevronUp,
                    ChevronLeft,
                    ChevronDown,
                    ChevronRight,
                  ][i];
                  return (
                    <button
                      key={i}
                      aria-label={["Forward", "Left", "Back", "Right"][i]}
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        eng.current?.move(x, z);
                      }}
                      onPointerUp={() => eng.current?.move(0, 0)}
                      onPointerCancel={() => eng.current?.move(0, 0)}
                    >
                      <Icon />
                    </button>
                  );
                })}
                <button
                  className="touchjump"
                  onClick={() => eng.current?.jump()}
                >
                  Jump
                </button>
                <button
                  className="touchrun"
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    eng.current?.setRun(true);
                  }}
                  onPointerUp={() => eng.current?.setRun(false)}
                  onPointerCancel={() => eng.current?.setRun(false)}
                >
                  Run
                </button>
              </div>
            </>
          )}
          {toast && (
            <div className="toaster" role="status">
              {toast}
            </div>
          )}
          {!ready && !error && (
            <div className="loading">Opening the garden…</div>
          )}
          {error && (
            <aside className="error">
              {error}
              <button onClick={() => E("")}>Dismiss</button>
            </aside>
          )}
          {activity >= 0 && !menu && (
            <Activity
              key={activity}
              id={activity}
              cfg={cfg}
              engine={eng.current}
              next={next}
              close={close}
              jump={(i) => visit(i, true)}
              muted={mute}
              volume={vol * voice}
              gifts={gifts}
              collect={(i) =>
                G((old) => {
                  const g = Array.from(new Set([...old, i]));
                  save("gifts", g);
                  return g;
                })
              }
            />
          )}
        </>
      )}
      {menu && (
        <div className="scrim" onClick={() => M("")}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label={menu}
            className="modal panel"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="icon close"
              autoFocus
              onClick={() => M("")}
              aria-label="Close"
            >
              <X />
            </button>
            <div className="eyebrow">The Birthday Atlas</div>
            <h2>
              {menu === "journal"
                ? "Chapter journal"
                : menu === "controls"
                  ? "How to play"
                  : "Adventure settings"}
            </h2>
            {menu === "journal" ? (
              <>
                <p>
                  Choose a chapter to travel there. {seen.filter(i=>activeChapters.includes(i)).length} of 7 visited.
                </p>
                <div className="chapters">
                  {chapters.map(
                    ([name], i) =>
                      activeChapters.includes(i) && !cfg.disabledChapters.includes(i as never) && (
                        <button key={name} onClick={() => visit(i)}>
                          <small>{String(chapterNumber(i)).padStart(2, "0")}</small>
                          {name}
                          {seen.includes(i) ? <Check /> : <ChevronRight />}
                        </button>
                      ),
                  )}
                </div>
              </>
            ) : menu === "controls" ? (
              <>
                <p>
                  Follow the lanterns, or travel directly to any stop from your
                  chapter journal.
                </p>
                {[
                  ["W A S D / ↑ ↓ ← →", "Walk through the garden"],
                  ["Shift / Space", "Run / Jump"],
                  ["C", "Change camera distance"],
                  ["Drag", "Look around"],
                  ["E", "Interact with a nearby stop"],
                  ["Esc", "Pause or close a chapter"],
                ].map(([k, v]) => (
                  <div className="controlrow" key={k}>
                    <kbd>{k}</kbd>
                    {v}
                  </div>
                ))}
                <p>
                  On touchscreens, use the direction pad and tap the chapter
                  prompt.
                </p>
                <button className="primary" onClick={() => M("")}>
                  Got it <ArrowRight size={16} />
                </button>
              </>
            ) : (
              <>
                <label>
                  Master volume{" "}
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step=".05"
                    value={vol}
                    onChange={(e) => V(+e.target.value)}
                  />
                </label>
                {(
                  [
                    [music, Music, "Garden music"],
                    [fx, FX, "Sound effects"],
                    [voice, Voice, "Voice and song"],
                  ] as const
                ).map(([value, change, label]) => (
                  <label key={label}>
                    {label}{" "}
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step=".05"
                      value={value}
                      onChange={(e) => change(+e.target.value)}
                    />
                  </label>
                ))}
                <label>
                  <input
                    type="checkbox"
                    checked={!mute}
                    onChange={() => sound(mute)}
                  />{" "}
                  Sound enabled
                </label>
                <label>
                  Graphics quality{" "}
                  <select
                    value={quality}
                    onChange={(e) => Quality(e.target.value)}
                  >
                    {["Auto", "Low", "Medium", "High"].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={motion}
                    onChange={(e) => H(e.target.checked)}
                  />{" "}
                  Reduced motion
                </label>
                <div className="choices">
                  <button onClick={() => M("controls")}>
                    <Keyboard /> Controls
                  </button>
                  <button onClick={() => visit(id)}>Restart chapter</button>
                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          "Erase this browser’s saved journey, gifts, stars and wish?",
                        )
                      ) {
                        for (const k of [
                          "chapter",
                          "seen",
                          "gifts",
                          "stars",
                          "wish",
                        ])
                          localStorage.removeItem("universe." + k);
                        G([]);
                        S([]);
                        I(0);
                        F(false);
                        A(-1);
                        B(false);
                        M("");
                        sound(false);
                      }
                    }}
                  >
                    Reset saved journey
                  </button>
                  <button
                    onClick={() => {
                      B(false);
                      A(-1);
                      M("");
                      sound(false);
                    }}
                  >
                    Title screen
                  </button>
                  <button className="primary" onClick={() => M("")}>
                    Resume adventure
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
