import { useState, useEffect, useRef } from "react";
import ArcadeProp from "./ArcadeProps";
import type { Config } from "./story";
const names = [
  "Catch the stars",
  "Balloon pop",
  "Picture puzzle",
  "Find the teddy",
  "Friendship quiz",
  "Claw machine",
];
export default function Arcade({ cfg }: { cfg: Config }) {
  const [game, G] = useState(-1),
    [score, S] = useState(0),
    [msg, M] = useState(""),
    [q, Q] = useState(0),
    [pieces, P] = useState([2, 0, 3, 1]),
    [picked, A] = useState(-1),
    [bear, B] = useState(2),
    [claw, C] = useState(50),
    [drop, H] = useState(0);
  const field = useRef<HTMLCanvasElement>(null),
    cursor = useRef(0.5);
  function launch(i: number) {
    G(i);
    S(0);
    M("");
    Q(0);
    P([2, 0, 3, 1]);
    A(-1);
    B(Math.floor(Math.random() * 6));
    H(0);
  }
  useEffect(() => {
    if (game !== 0 && game !== 1) return;
    let raf = 0,
      time = 0,
      last = 0,
      lastSpawn = -1;
    const c = field.current!,
      ctx = c.getContext("2d")!;
    let points = 0;
    const items: { x: number; y: number; h: number }[] = [];
    const pos = (e: PointerEvent) =>
      (e.clientX - c.getBoundingClientRect().left) / c.clientWidth;
    const move = (e: PointerEvent) => {
      cursor.current = Math.max(0, Math.min(1, pos(e)));
    };
    const down = (e: PointerEvent) => {
      move(e);
      if (game === 1) {
        const x = pos(e) * 600,
          y =
            ((e.clientY - c.getBoundingClientRect().top) * 240) /
            c.clientHeight;
        const i = items.findIndex((o) => Math.hypot(x - o.x, y - o.y) < 29);
        if (i >= 0) {
          items.splice(i, 1);
          S(++points);
          M("A birthday wish for you!");
        }
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft")
        cursor.current = Math.max(0, cursor.current - 0.08);
      if (e.key === "ArrowRight")
        cursor.current = Math.min(1, cursor.current + 0.08);
      if (game === 1 && e.key === " " && items.length) {
        items.shift();
        S(++points);
      }
    };
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerdown", down);
    c.addEventListener("keydown", key);
    function draw(now: number) {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      time += dt;
      if (time - lastSpawn > 0.65) {
        items.push({
          x: 28 + Math.random() * 544,
          y: game === 0 ? -15 : 262,
          h: Math.random() * 70 + 5,
        });
        lastSpawn = time;
      }
      ctx.clearRect(0, 0, 600, 240);
      for (let i = items.length - 1; i >= 0; i--) {
        const o = items[i];
        o.y += dt * (game === 0 ? 69 : -49);
        ctx.fillStyle = game === 0 ? "#f5ce88" : "hsl(" + o.h + " 65% 68%)";
        if (game === 0) {
          ctx.font = "26px Georgia";
          ctx.fillText("✦", o.x - 10, o.y);
          if (
            o.y > 200 &&
            o.y < 228 &&
            Math.abs(o.x - cursor.current * 600) < 48
          ) {
            items.splice(i, 1);
            S(++points);
            if (points % 3 === 0) M("You light up this little world.");
            continue;
          }
        } else {
          ctx.beginPath();
          ctx.ellipse(o.x, o.y, 17, 21, 0, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "#dbc4a6";
          ctx.beginPath();
          ctx.moveTo(o.x, o.y + 21);
          ctx.lineTo(o.x - 3, o.y + 40);
          ctx.stroke();
        }
        if (o.y > 290 || o.y < -40) items.splice(i, 1);
      }
      if (game === 0) {
        ctx.fillStyle = "#deb57b";
        ctx.fillRect(cursor.current * 600 - 38, 221, 76, 7);
      }
      raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("keydown", key);
    };
  }, [game]);
  if (game < 0)
    return (
      <div className="choices">
        {names.map((n, i) => (
          <button key={n} onClick={() => launch(i)}>
            {n}
          </button>
        ))}
      </div>
    );
  return (
    <>
      <h3>{names[game]}</h3>
      {game < 2 ? (
        <>
          <p>
            {game === 0
              ? "Move the basket with your pointer or arrow keys."
              : "Tap a balloon or focus the game and press Space."}{" "}
            · Score {score}
          </p>
          <canvas
            className="arcade"
            width={600}
            height={240}
            ref={field}
            tabIndex={0}
            aria-label={names[game]}
          />
        </>
      ) : game === 2 ? (
        <>
          <p>Choose two tiles to swap them.</p>
          <div className="puzzle">
            {pieces.map((n, i) => (
              <button
                aria-label={"Tile " + (n + 1)}
                key={i}
                className={picked === i ? "picked" : ""}
                style={{
                  backgroundImage:
                    "url(" +
                    (cfg.memories.find((m) => m.image)?.image ||
                      "/art/garden.webp") +
                    ")",
                  backgroundPosition:
                    (n % 2 ? 100 : 0) + "% " + (n > 1 ? 100 : 0) + "%",
                }}
                onClick={() => {
                  if (picked < 0) A(i);
                  else {
                    const a = [...pieces];
                    [a[picked], a[i]] = [a[i], a[picked]];
                    P(a);
                    A(-1);
                    if (a.every((v, j) => v === j)) M("Picture complete!");
                  }
                }}
              />
            ))}
          </div>
        </>
      ) : game === 3 ? (
        <>
          <p>A moon bear is hiding in the flower beds. Search a patch.</p>
          <ArcadeProp
            kind="teddy"
            position={0}
            drop={0}
            bear={bear}
            found={msg.startsWith("You found")}
            onPatch={(i) =>
              M(
                i === bear
                  ? "You found the moon bear!"
                  : "Only fireflies. Try another patch.",
              )
            }
            onPrize={() => {}}
          />
          <div className="choices">
            {Array.from({ length: 6 }, (_, i) => (
              <button
                key={i}
                onClick={() =>
                  M(
                    i === bear
                      ? "You found the moon bear!"
                      : "Only fireflies. Try another patch.",
                  )
                }
              >
                Flower bed {i + 1}
              </button>
            ))}
          </div>
        </>
      ) : game === 4 ? (
        <>
          <p>{cfg.quiz[q].question}</p>
          {cfg.quiz[q].answers.map((a, i) => (
            <button
              key={a}
              onClick={() => {
                if (i === cfg.quiz[q].correct) {
                  M("Exactly right!");
                  Q((q + 1) % cfg.quiz.length);
                } else M("Try another answer.");
              }}
            >
              {a}
            </button>
          ))}
        </>
      ) : (
        <>
          <p>Line up the claw with the plush star at 65%, then lower it.</p>
          <ArcadeProp
            kind="claw"
            position={claw}
            drop={drop}
            bear={0}
            found={false}
            onPatch={() => {}}
            onPrize={(won) =>
              M(
                won
                  ? "A plush star for your collection!"
                  : "A little closer to the star. Try again.",
              )
            }
          />
          <input
            aria-label="Claw position"
            type="range"
            value={claw}
            onChange={(e) => C(+e.target.value)}
          />
          <button onClick={() => H((n) => n + 1)}>Lower claw</button>
        </>
      )}
      <p role="status">{msg}</p>
      <button onClick={() => G(-1)}>Back to arcade</button>
    </>
  );
}
