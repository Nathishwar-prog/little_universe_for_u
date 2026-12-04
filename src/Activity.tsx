import {activeChapters,chapterNumber} from "./story";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Gift, Download, X } from "lucide-react";
import type { Engine } from "./engine";
import { chapters, read, save, type Config } from "./story";
import Arcade from "./Arcade";
import Prop from "./Props";
export function download(url: string, name: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
}
type Props = {
  id: number;
  cfg: Config;
  engine: Engine | null;
  next: () => void;
  close: () => void;
  jump: (i: number) => void;
  volume: number;
  muted: boolean;
  gifts: number[];
  collect: (i: number) => void;
};
function Performance({
  cfg,
  engine,
  volume,
  muted,
}: {
  cfg: Config;
  engine: Engine | null;
  volume: number;
  muted: boolean;
}) {
  const ref = useRef<HTMLAudioElement>(null),
    ctx = useRef<AudioContext | null>(null),
    timer = useRef(0),
    cues = useRef<{ start: number; end: number; value: string }[]>([]);
  const [error, E] = useState(""),
    [ended, Finished] = useState(false),
    [subtitle, Caption] = useState("");
  useEffect(() => {
    if (cfg.lipSync)
      fetch(cfg.lipSync)
        .then((r) => r.json())
        .then((d) => (cues.current = d.mouthCues || []))
        .catch(() => {});
    return () => {
      cancelAnimationFrame(timer.current);
      void ctx.current?.close();
      engine?.setMouth(0);
    };
  }, [engine, cfg.lipSync]);
  useEffect(() => {
    if (ref.current) {
      ref.current.volume = volume;
      ref.current.muted = muted;
    }
  }, [volume, muted]);
  function start() {
    engine?.performance(true);
    Finished(false);
    if (ctx.current) {
      void ctx.current.resume();
      return;
    }
    const audio = ref.current!;
    try {
      const ac = new AudioContext();
      ctx.current = ac;
      const source = ac.createMediaElementSource(audio),
        an = ac.createAnalyser();
      an.fftSize = 512;
      source.connect(an);
      an.connect(ac.destination);
      const data = new Uint8Array(an.fftSize);
      const tick = () => {
        engine?.sync(audio.currentTime);
        an.getByteTimeDomainData(data);
        let power = 0;
        for (const b of data) power += ((b - 128) / 128) ** 2;
        const cue = cues.current.find(
          (c) => audio.currentTime >= c.start && audio.currentTime < c.end,
        );
        engine?.setMouth(
          audio.paused
            ? 0
            : cue
              ? cue.value === "X"
                ? 0
                : 0.7
              : Math.min(0.95, Math.sqrt(power / data.length) * 3.5),
          cue?.value,
        );
        timer.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      E("Playing with standard audio controls.");
    }
  }
  return (
    <>
      <p>
        {cfg.songTitle} · {cfg.creator}
      </p>
      <audio
        controls
        preload="metadata"
        ref={ref}
        src={cfg.song}
        onPlay={start}
        onPause={() => engine?.performance(false)}
        onEnded={() => {
          Finished(true);
          engine?.performance(false, true);
        }}
        onError={() =>
          E("The recording could not load. You can continue the adventure.")
        }
      >
        {cfg.captions && (
          <track
            kind="captions"
            src={cfg.captions}
            srcLang="en"
            label="Lyrics"
            default
            onLoad={(e) => {
              const track = e.currentTarget.track;
              track.mode = "hidden";
              track.oncuechange = () =>
                Caption((track.activeCues?.[0] as VTTCue)?.text || "");
            }}
          />
        )}
      </audio>
      {subtitle && <p>{subtitle}</p>}
      <small>
        {error ||
          (ended
            ? "A song, a little bow, and a birthday wish."
            : "Press play to start the performance.")}
      </small>
    </>
  );
}
export default function Activity({
  id,
  cfg,
  engine,
  next,
  close,
  jump,
  volume,
  muted,
  gifts,
  collect,
}: Props) {
  const [step, S] = useState(0),
    [pick, P] = useState(-1),
    [notice, N] = useState(""),
    [wish, W] = useState(() => read("wish", "")),
    [photo, F] = useState(""),
    [pose, A] = useState("wave"),
    [count, D] = useState(0),
    [decor, J] = useState("gold");
  const stream = useRef<MediaStream | null>(null),
    ac = useRef<AudioContext | null>(null),
    micTimer = useRef(0),
    alive = useRef(true);
  function stopMic() {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    if (ac.current) {
      void ac.current.close();
      ac.current = null;
    }
    cancelAnimationFrame(micTimer.current);
  }
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      stopMic();
    };
  }, []);
  useEffect(() => {
    if (id === 2 && step < 3) {
      const t = setTimeout(() => S(step + 1), 850);
      return () => clearTimeout(t);
    }
    if (id === 9 && !cfg.video) {
      const t = setInterval(() => S((s) => s + 1), 4300);
      return () => clearInterval(t);
    }
  }, [id, step, cfg.video]);
  useEffect(() => {
    if (!count) return;
    const t = setTimeout(() => {
      if (count === 1) {
        const img = engine?.photo();
        if (img) F(img);
        else N("3D capture needs WebGL.");
      }
      D(count - 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [count, engine]);
  async function mic() {
    stopMic();
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = media;
      const c = new AudioContext();
      ac.current = c;
      const analyser = c.createAnalyser();
      c.createMediaStreamSource(media).connect(analyser);
      const b = new Uint8Array(analyser.fftSize);
      const start = performance.now();
      N("Listening locally. Blow gently toward your microphone.");
      const sample = () => {
        analyser.getByteTimeDomainData(b);
        if (Math.max(...b) > 165) {
          stopMic();
          S(2);
          N("Your wish is on its way.");
        } else if (performance.now() - start > 10000) {
          stopMic();
          N("Try again or use the blow-out button.");
        } else micTimer.current = requestAnimationFrame(sample);
      };
      sample();
    } catch {
      N("Use the blow-out button to continue.");
    }
  }
  useEffect(() => {
    if (id === 4) engine?.candles(step === 1);
  }, [engine, id, step]);
  const memory = cfg.memories[Math.max(0, pick) % cfg.memories.length],
    slide = cfg.memories[step % cfg.memories.length];
  return (
    <section className={"activity panel a" + id} aria-label={chapters[id][0]}>
      <button
        className="icon close"
        aria-label="Return to exploration"
        onClick={close}
      >
        <X size={18} />
      </button>
      <div className="eyebrow">
        Chapter {String(chapterNumber(id)).padStart(2, "0")} / 7
      </div>
      <h2>{chapters[id][0]}</h2>
      {id === 0 ? (
        <>
          <Prop kind="gift" step={step} />
          <p>
            {step
              ? "Happy birthday, " + cfg.recipient + "!"
              : "Somewhere in this universe… there is someone who deserves a little extra happiness today. So I created a little world. Just for you."}
          </p>
          {!step && <button onClick={() => S(1)}>Untie the ribbon</button>}
        </>
      ) : id === 1 ? (
        <p>“Follow the lights. Someone is waiting for you.”</p>
      ) : id === 2 ? (
        <h3 className="reveal">
          {step < 3 ? 3 - step : "Happy birthday, " + cfg.recipient + "!"}
        </h3>
      ) : id === 3 ? (
        <Performance {...{ cfg, engine, volume, muted }} />
      ) : id === 4 ? (
        <>
          <Prop kind="cake" step={step} decoration={decor} />
          <label>
            Frosting flowers{" "}
            <select value={decor} onChange={(e) => J(e.target.value)}>
              {["gold", "rose", "sage"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <p>
            {
              [
                "It’s time to make a wish.",
                "Close your eyes and make a wish.",
                "The candles are out. Ready for a slice?",
                "The first slice is yours.",
              ][step]
            }
          </p>
          {step < 3 && (
            <button
              onClick={() => {
                stopMic();
                S(step + 1);
              }}
            >
              {["Light the candles", "Blow out candles", "Cut the cake"][step]}
            </button>
          )}
          {step === 1 && <button onClick={mic}>Use microphone</button>}
          {step === 3 && (
            <button
              onClick={() => {
                const src =
                  document.querySelector<HTMLCanvasElement>(".prop canvas");
                if (!src) {
                  N("3D capture needs WebGL.");
                  return;
                }
                const c = document.createElement("canvas");
                c.width = 640;
                c.height = 420;
                const g = c.getContext("2d")!;
                g.fillStyle = "#19352f";
                g.fillRect(0, 0, 640, 420);
                g.drawImage(src, 0, 0, 640, 360);
                g.textAlign = "center";
                g.fillStyle = "#efd4a3";
                g.font = "25px Georgia";
                g.fillText(
                  "Happy birthday, " + cfg.recipient + "!",
                  320,
                  384,
                  580,
                );
                download(c.toDataURL(), "Birthday cake.png");
              }}
            >
              Save cake keepsake
            </button>
          )}
        </>
      ) : id === 5 ? (
        <>
          <p>
            Walk up to ribboned parcels around the garden. Select a ribbon for a
            clue or to revisit a reward.
          </p>
          <p>Surprises discovered · {gifts.length} / 7</p>
          <div className="choices">
            {["Amber", "Lilac", "Sage", "Rose", "Pearl", "Azure", "Gold"].map(
              (s, i) => (
                <button
                  key={s}
                  onClick={() => {
                    if (!gifts.includes(i) && engine) {
                      N(engine.giftHints[i]);
                      P(-1);
                    } else {
                      collect(i);
                      P(i);
                    }
                  }}
                >
                  <Gift size={15} /> {s} {gifts.includes(i) ? "✓" : ""}
                </button>
              ),
            )}
          </div>
          {pick >= 0 && (
            <blockquote>
              {cfg.gifts[pick]}
              {pick === 4 && (
                <img
                  src={
                    cfg.memories.find((m) => m.image)?.image ||
                    "/art/garden.webp"
                  }
                  alt="Garden keepsake"
                />
              )}
              {pick === 5 && cfg.voice && <audio src={cfg.voice} controls />}
            </blockquote>
          )}
          {gifts.length === 7 && <p>{cfg.chest}</p>}
        </>
      ) : id === 6 ? (
        <>
          <div className="choices">
            {cfg.memories.map((m, i) => (
              <button key={i} onClick={() => P(i)}>
                {m.title}
              </button>
            ))}
          </div>
          {pick >= 0 && (
            <>
              {memory.image && (
                <img
                  src={memory.image}
                  onError={(e) => {
                    e.currentTarget.src = "/art/garden.webp";
                  }}
                  alt={memory.title}
                />
              )}
              <p>{memory.description}</p>
              {memory.audio && <audio controls src={memory.audio} />}
            </>
          )}
        </>
      ) : id === 7 ? (
        <>
          <p>Choose a letter hanging from the tree.</p>
          {cfg.letters.map((_, i) => (
            <button key={i} onClick={() => P(i)}>
              Letter {i + 1}
            </button>
          ))}
          {pick >= 0 && (
            <>
              <blockquote>{cfg.letters[pick]}</blockquote>
              <button
                onClick={() =>
                  download(
                    "data:text/plain;charset=utf-8," +
                      encodeURIComponent(cfg.letters[pick]),
                    "A letter for you.txt",
                  )
                }
              >
                <Download size={15} /> Save letter
              </button>
            </>
          )}
        </>
      ) : id === 8 ? (
        <Arcade cfg={cfg} />
      ) : id === 9 ? (
        <>
          {cfg.video ? (
            <video controls src={cfg.video} />
          ) : (
            <>
              <img src={slide.image || "/art/garden.webp"} alt={slide.title} />
              <p>{slide.description}</p>
              <button onClick={() => S(step + 1)}>Next frame</button>
            </>
          )}
        </>
      ) : id === 10 ? (
        <>
          <label htmlFor="wish">Your birthday wish</label>
          <textarea
            id="wish"
            maxLength={800}
            value={wish}
            onChange={(e) => W(e.target.value)}
            placeholder="This year, I wish…"
          />
          <small>Your wish stays in this browser.</small>
          <button
            disabled={!wish.trim()}
            onClick={() => {
              save("wish", wish);
              engine?.wish();
              N("Your lantern is rising.");
            }}
          >
            Release lantern
          </button>
          <button
            onClick={() => {
              save("wish", "");
              W("");
              N("Wish deleted.");
            }}
          >
            Delete wish
          </button>
        </>
      ) : id === 11 ? (
        <p>
          Look out over the lanterns, {cfg.recipient}. This whole night is
          yours.
        </p>
      ) : id === 12 ? (
        <>
          <label>
            Choose your pose{" "}
            <select
              value={pose}
              onChange={(e) => {
                A(e.target.value);
                engine?.setPose(e.target.value);
              }}
            >
              {["wave", "dance", "idle", "clap"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            Background{" "}
            <select
              defaultValue="Garden"
              onChange={(e) => engine?.backdrop(e.target.value)}
            >
              {["Garden", "Midnight stars", "Sage stars"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Accessories{" "}
            <select
              defaultValue="None"
              onChange={(e) => engine?.accessory(e.target.value)}
            >
              {["None", "Birthday hats", "Sunglasses"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Portrait frame{" "}
            <select value={decor} onChange={(e) => J(e.target.value)}>
              <option>gold</option>
              <option>rose</option>
              <option>sage</option>
            </select>
          </label>
          <button
            onClick={() => {
              F("");
              D(3);
            }}
            disabled={!!count}
          >
            {count || "Take portrait"}
          </button>
          {photo && (
            <>
              <img src={photo} alt="Your garden portrait" />
              <button
                onClick={() => {
                  const im = new Image();
                  im.onload = () => {
                    const c = document.createElement("canvas");
                    c.width = im.width;
                    c.height = im.height;
                    const g = c.getContext("2d")!;
                    g.drawImage(im, 0, 0);
                    g.strokeStyle =
                      { gold: "#dbbd80", rose: "#dea6a9", sage: "#9db9a4" }[
                        decor
                      ] || "#dbbd80";
                    g.lineWidth = 22;
                    g.strokeRect(0, 0, c.width, c.height);
                    download(c.toDataURL(), "Garden portrait.png");
                  };
                  im.src = photo;
                }}
              >
                Save portrait
              </button>
            </>
          )}
        </>
      ) : id === 13 ? (
        <>
          {step ? (
            <blockquote>
              {cfg.letters[0]}
              {cfg.voice && <audio controls src={cfg.voice} />}
            </blockquote>
          ) : (
            <>
              <p>{cfg.quiz[0].question}</p>
              {cfg.quiz[0].answers.map((answer, i) => (
                <button
                  key={i}
                  onClick={() =>
                    i === cfg.quiz[0].correct
                      ? S(1)
                      : N("Hint: " + cfg.quiz[0].answers[cfg.quiz[0].correct])
                  }
                >
                  {answer}
                </button>
              ))}
            </>
          )}
        </>
      ) : (
        <>
          <blockquote>{cfg.finalLetter}</blockquote>
          <p>
            Starring {cfg.recipient} · Created by {cfg.creator}
          </p>
          <small>
            This little universe will always be here whenever you want to visit.
          </small>
          <button onClick={() => jump(3)}>Replay birthday song</button>
          
        </>
      )}
      {notice && <p role="status">{notice}</p>}
      <footer>
        <button className="primary" onClick={next}>
          {id === 14 ? "Explore again" : "Continue the journey"}{" "}
          <ArrowRight size={16} />
        </button>
      </footer>
    </section>
  );
}
