"use client";
import { useEffect, useRef, useState } from "react";
import * as T from "three";

type Props = {
  kind: "claw" | "teddy";
  position: number;
  drop: number;
  bear: number;
  found: boolean;
  onPatch: (index: number) => void;
  onPrize: (won: boolean) => void;
};

function painter() {
  const materials = new Map<number, T.MeshStandardMaterial>();
  const geometries = new Set<T.BufferGeometry>();
  const ball = new T.SphereGeometry(1, 16, 12);
  const box = new T.BoxGeometry(1, 1, 1);
  function form(
    parent: T.Object3D,
    geometry: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    w = 1,
    h = 1,
    d = 1,
  ) {
    geometries.add(geometry);
    let material = materials.get(color);
    if (!material) {
      material = new T.MeshStandardMaterial({
        color,
        roughness: 0.65,
        metalness: color === 0xe4b869 ? 0.48 : 0.04,
      });
      materials.set(color, material);
    }
    const mesh = new T.Mesh(geometry, material);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function bear(parent: T.Object3D, coat: number) {
    const teddy = new T.Group();
    parent.add(teddy);
    form(teddy, ball, coat, 0, 0.33, 0, 0.25, 0.31, 0.19);
    form(teddy, ball, coat, 0, 0.71, 0, 0.29, 0.26, 0.24);
    for (const side of [-1, 1]) {
      form(teddy, ball, coat, side * 0.23, 0.9, -0.015, 0.11, 0.115, 0.09);
      form(
        teddy,
        ball,
        0xe4bc92,
        side * 0.23,
        0.91,
        0.045,
        0.072,
        0.071,
        0.045,
      );
      form(
        teddy,
        ball,
        0x241d23,
        side * 0.112,
        0.745,
        0.207,
        0.029,
        0.038,
        0.023,
      );
      form(
        teddy,
        ball,
        coat,
        side * 0.22,
        0.41,
        0.015,
        0.11,
        0.18,
        0.11,
      ).rotation.z = side * 0.35;
      form(teddy, ball, coat, side * 0.15, 0.13, 0.11, 0.125, 0.125, 0.145);
    }
    form(teddy, ball, 0xf1d7ae, 0, 0.63, 0.19, 0.125, 0.097, 0.087);
    form(teddy, ball, 0x413033, 0, 0.665, 0.27, 0.045, 0.033, 0.022);
    form(teddy, ball, 0xb86355, 0, 0.48, 0.12, 0.22, 0.047, 0.095);
    return teddy;
  }
  return {
    form,
    ball,
    box,
    bear,
    dispose() {
      ball.dispose();
      box.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

function makeClaw(scene: T.Scene, paint: ReturnType<typeof painter>) {
  const { form, box, ball } = paint;
  const green = 0x285356,
    gilt = 0xe4b869,
    plum = 0x654458;
  form(scene, box, green, 0, 0.26, 0, 3.62, 0.52, 1.75);
  form(scene, box, gilt, 0, 0.5, 0, 3.69, 0.055, 1.83);
  form(scene, box, plum, 0, 0.59, 0, 3.51, 0.16, 1.65);
  form(scene, box, 0x23414a, 0, 1.6, -0.8, 3.52, 2.15, 0.07);
  for (const x of [-1.72, 1.72])
    for (const z of [-0.78, 0.78]) {
      form(scene, box, gilt, x, 1.65, z, 0.055, 2.12, 0.055);
      form(scene, ball, gilt, x, 2.84, z, 0.09, 0.14, 0.09);
    }
  form(scene, box, green, 0, 2.76, 0, 3.69, 0.25, 1.8);
  form(scene, box, gilt, 0, 2.9, 0, 3.76, 0.055, 1.87);
  for (let i = 0; i < 19; i++)
    form(
      scene,
      ball,
      0xffe0a0,
      (i - 9) * 0.18,
      2.76,
      0.925,
      0.037,
      0.037,
      0.025,
    );
  form(scene, box, 0x8c7272, 0, 2.61, 0, 3.23, 0.06, 0.08);
  for (const [x, c] of [
    [-1.1, 0xbf876a],
    [-0.35, 0x9690b8],
    [1.15, 0xd6ac86],
  ]) {
    const bear = paint.bear(scene, c);
    bear.position.set(x, 0.63, -0.07);
    bear.scale.setScalar(0.7);
    bear.rotation.z = x * 0.12;
  }
  const starShape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5,
      r = i % 2 ? 0.17 : 0.345;
    if (i === 0) starShape.moveTo(r * Math.cos(a), r * Math.sin(a));
    else starShape.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  starShape.closePath();
  const star = new T.Group();
  scene.add(star);
  form(
    star,
    new T.ExtrudeGeometry(starShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.047,
      bevelSize: 0.033,
      bevelSegments: 3,
    }),
    0xf4bd59,
    0,
    0,
    0,
  );
  for (const x of [-0.074, 0.074])
    form(star, ball, 0x503b38, x, 0.018, 0.121, 0.021, 0.027, 0.014);
  const starX = 0.45;
  star.position.set(starX, 0.99, 0.22);
  const head = new T.Group();
  scene.add(head);
  const cable = form(scene, box, 0xb7ae9a, 0, 2.4, 0.21, 0.022, 1, 0.022);
  form(head, ball, gilt, 0, 0, 0, 0.112, 0.09, 0.1);
  const jaws: T.Group[] = [];
  for (const side of [-1, 1]) {
    const jaw = new T.Group();
    jaw.scale.x = side;
    head.add(jaw);
    const points = [
      new T.Vector3(0.04, -0.02, 0),
      new T.Vector3(0.18, -0.18, 0),
      new T.Vector3(0.19, -0.31, 0),
      new T.Vector3(0.105, -0.37, 0),
    ];
    form(
      jaw,
      new T.TubeGeometry(new T.CatmullRomCurve3(points), 14, 0.025, 8, false),
      gilt,
      0,
      0,
      0,
    );
    jaws.push(jaw);
  }
  let run: { start: number; x: number; won: boolean } | null = null;
  return {
    start(now: number, position: number) {
      if (run) return;
      const x = (T.MathUtils.clamp(position, 0, 100) - 50) * 0.03;
      run = { start: now, x, won: Math.abs(x - starX) <= 0.24 };
    },
    frame(now: number, position: number, onPrize: Props["onPrize"]) {
      const progress = run ? Math.min(1, (now - run.start) / 1900) : 0;
      const depth =
        progress < 0.48
          ? T.MathUtils.smoothstep(progress, 0, 0.48)
          : 1 - T.MathUtils.smoothstep(progress, 0.59, 1);
      const x = run?.x ?? (T.MathUtils.clamp(position, 0, 100) - 50) * 0.03;
      head.position.set(x, 2.38 - depth * 1.09, 0.22);
      cable.position.set(x, (2.62 + head.position.y) / 2, 0.22);
      cable.scale.y = 2.62 - head.position.y;
      jaws.forEach(
        (jaw, i) =>
          (jaw.rotation.z =
            (i === 0 ? -1 : 1) *
            T.MathUtils.smoothstep(progress, 0.43, 0.58) *
            -0.26),
      );
      star.position.set(
        starX,
        run?.won && progress > 0.52
          ? Math.max(0.99, head.position.y - 0.3)
          : 0.99,
        0.22,
      );
      if (run && progress === 1) {
        const won = run.won;
        run = null;
        onPrize(won);
      }
    },
  };
}
function makeGarden(scene: T.Scene, paint: ReturnType<typeof painter>) {
  const { form, ball, box } = paint;
  const plots: T.Group[] = [];
  const hits: T.Object3D[] = [];
  const leaves: T.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const plot = new T.Group();
    plot.position.set(((i % 3) - 1) * 1.35, 0, i < 3 ? -0.8 : 0.75);
    plots.push(plot);
    scene.add(plot);
    form(plot, box, 0x715143, 0, 0.09, 0, 1.22, 0.18, 1.1);
    form(plot, box, 0x4a4838, 0, 0.23, 0, 1.16, 0.1, 1.04);
    for (let j = 0; j < 11; j++) {
      const angle = j * 2.39996,
        r = 0.43 * Math.sqrt(j / 11);
      const leaf = form(
        plot,
        ball,
        [0x347161, 0x42816b, 0x2a6159][j % 3],
        Math.cos(angle) * r,
        0.38 + (j % 3) * 0.065,
        Math.sin(angle) * r,
        0.22,
        0.25,
        0.19,
      );
      leaves.push(leaf);
      if (j % 2 === 0)
        form(
          plot,
          ball,
          [0xf4ae9a, 0xf0cc70, 0xc7a4c5][(i + j) % 3],
          leaf.position.x,
          0.62 + (j % 3) * 0.065,
          leaf.position.z,
          0.065,
          0.052,
          0.065,
        );
    }
    plot.traverse((o) => {
      o.userData.index = i;
      if (o instanceof T.Mesh) hits.push(o);
    });
  }
  const teddy = paint.bear(scene, 0xb98966);
  return {
    hits,
    frame(now: number, bear: number, found: boolean) {
      const plot = plots[bear] ?? plots[0];
      teddy.visible = found;
      teddy.position.set(
        plot.position.x,
        0.41 + Math.sin(now * 0.002) * 0.025,
        plot.position.z + 0.11,
      );
      leaves.forEach((leaf, i) => {
        leaf.rotation.z = Math.sin(now * 0.0014 + i) * 0.075;
      });
    },
  };
}
export default function ArcadeProp(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  const [unavailable, setUnavailable] = useState(false);
  latest.current = props;
  useEffect(() => {
    const el = host.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
      setUnavailable(false);
    } catch {
      setUnavailable(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0x173239, 1);
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;";
    el.append(renderer.domElement);
    const scene = new T.Scene(),
      cam = new T.PerspectiveCamera(33, 1, 0.1, 25);
    scene.add(new T.HemisphereLight(0xffebca, 0x8198ae, 1.8));
    const key = new T.DirectionalLight(0xffd8aa, 2.7);
    key.position.set(2.4, 4, 3.6);
    scene.add(key);
    const fill = new T.DirectionalLight(0xa8c9dd, 1.3);
    fill.position.set(-3, 2, -1);
    scene.add(fill);
    const paint = painter(),
      claw = props.kind === "claw" ? makeClaw(scene, paint) : null;
    const garden = props.kind === "teddy" ? makeGarden(scene, paint) : null;
    const target = new T.Vector3(0, claw ? 1.45 : 0.38, 0);
    const direction = new T.Vector3(
      claw ? 0.16 : 0.015,
      claw ? 0.21 : 0.8,
      1,
    ).normalize();
    const resize = () => {
      const w = Math.max(1, el.clientWidth),
        h = Math.max(1, el.clientHeight);
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      const halfHeight = Math.max(claw ? 1.78 : 1.55, 2.33 / cam.aspect);
      cam.position
        .copy(target)
        .addScaledVector(
          direction,
          halfHeight / Math.tan(T.MathUtils.degToRad(cam.fov / 2)),
        );
      cam.lookAt(target);
      cam.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    const ray = new T.Raycaster();
    const tap = (e: PointerEvent) => {
      if (!garden) return;
      const rect = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          1 - ((e.clientY - rect.top) / rect.height) * 2,
        ),
        cam,
      );
      const hit = ray.intersectObjects(garden.hits, false)[0];
      if (hit) latest.current.onPatch(hit.object.userData.index);
    };
    renderer.domElement.addEventListener("pointerup", tap);
    let raf = 0,
      lastDrop = latest.current.drop;
    const draw = (now: number) => {
      const { position, drop, bear, found, onPrize } = latest.current;
      if (claw && drop !== lastDrop) {
        lastDrop = drop;
        claw.start(now, position);
      }
      claw?.frame(now, position, onPrize);
      garden?.frame(now, bear, found);
      renderer.render(scene, cam);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerup", tap);
      paint.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [props.kind]);
  const lastFallback = useRef(props.drop);
  useEffect(() => {
    if (
      unavailable &&
      props.kind === "claw" &&
      lastFallback.current !== props.drop
    )
      props.onPrize(Math.abs(props.position - 65) <= 8);
    lastFallback.current = props.drop;
  }, [props.drop, props.position, props.kind, props.onPrize, unavailable]);
  return (
    <>
      <div
        ref={host}
        aria-label={
          props.kind === "claw"
            ? "Plush star claw machine"
            : "Six moonlit flower beds"
        }
        style={{
          width: "100%",
          height: "clamp(160px,27vh,250px)",
          borderRadius: 12,
          overflow: "hidden",
          display: unavailable ? "none" : "block",
        }}
      />
      {unavailable && (
        <p>
          {props.kind === "claw"
            ? "The prize sits at 65% along the rail."
            : "Choose a flower bed to look for the moon bear."}
        </p>
      )}
    </>
  );
}
