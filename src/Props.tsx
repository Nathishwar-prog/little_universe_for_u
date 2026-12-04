import { useEffect, useRef } from "react";
import * as T from "three";
export default function Prop({
  kind,
  step,
  decoration = "gold",
}: {
  kind: "cake" | "gift";
  step: number;
  decoration?: string;
}) {
  const host = useRef<HTMLDivElement>(null),
    state = useRef(step);
  state.current = step;
  useEffect(() => {
    let r: T.WebGLRenderer;
    try {
      r = new T.WebGLRenderer({
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      return;
    }
    const el = host.current!;
    el.append(r.domElement);
    r.setSize(320, 180);
    const s = new T.Scene(),
      group = new T.Group(),
      lid = new T.Group(),
      fire = new T.Group(),
      slice = new T.Group();
    s.add(group);
    group.add(lid, fire, slice);
    const cam = new T.PerspectiveCamera(37, 320 / 180, 0.1, 30);
    cam.position.set(3, 2.7, 5.5);
    cam.lookAt(0, 0.65, 0);
    function mesh(
      geo: T.BufferGeometry,
      color: number,
      x: number,
      y: number,
      z: number,
      g: T.Object3D = group,
    ) {
      const m = new T.Mesh(
        geo,
        new T.MeshStandardMaterial({ color, roughness: 0.43 }),
      );
      m.position.set(x, y, z);
      g.add(m);
      return m;
    }
    const knife = new T.Group();
    group.add(knife);
    knife.visible = false;
    if (kind === "cake") {
      mesh(new T.BoxGeometry(0.055, 0.21, 0.8), 0xb5bdbe, 0, 0, 0, knife);
      mesh(new T.BoxGeometry(0.09, 0.1, 0.4), 0x895f45, 0, 0.035, -0.56, knife);
      knife.position.set(0.18, 1.4, 0.59);
    }
    if (kind === "gift") {
      mesh(new T.BoxGeometry(1.5, 1.15, 1.5), 0x397469, 0, 0.5, 0);
      mesh(new T.BoxGeometry(1.62, 0.22, 1.62), 0x458678, 0, 1.13, 0, lid);
      mesh(new T.BoxGeometry(0.23, 1.16, 1.53), 0xe8be68, 0, 0.5, 0);
      mesh(new T.BoxGeometry(0.26, 0.24, 1.65), 0xffcd73, 0, 1.14, 0, lid);
      for (const side of [-1, 1]) {
        const loop = mesh(
          new T.TorusGeometry(0.24, 0.065, 12, 30),
          0xf8cc78,
          side * 0.23,
          1.4,
          0,
          lid,
        );
        loop.scale.y = 0.65;
        loop.rotation.z = side * 0.35;
      }
    } else {
      mesh(new T.CylinderGeometry(1.26, 1.17, 0.09, 64), 0xb98e56, 0, 0.02, 0);
      for (const [radius, height, y, color] of [
        [1.07, 0.38, 0.25, 0xefb4af],
        [0.81, 0.33, 0.6, 0xffe4d1],
        [0.57, 0.29, 0.91, 0xf4c5b8],
      ]) {
        mesh(
          new T.CylinderGeometry(
            radius,
            radius,
            height,
            60,
            1,
            false,
            0.68,
            Math.PI * 2 - 0.68,
          ),
          color,
          0,
          y,
          0,
        );
        mesh(
          new T.CylinderGeometry(radius, radius, height, 12, 1, false, 0, 0.68),
          color,
          0,
          y,
          0,
          slice,
        );
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * 6.28;
          mesh(
            new T.SphereGeometry(0.075, 8, 6),
            decoration === "rose"
              ? 0xee9ea9
              : decoration === "sage"
                ? 0xa4c4a3
                : 0xffe7b0,
            Math.cos(a) * radius,
            y + height * 0.44,
            Math.sin(a) * radius,
          );
        }
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.28,
          x = 0.34 * Math.cos(a),
          z = 0.34 * Math.sin(a);
        mesh(
          new T.CylinderGeometry(0.032, 0.032, 0.38, 10),
          0xe5ad75,
          x,
          1.24,
          z,
        );
        const flame = mesh(
          new T.SphereGeometry(0.055, 8, 8),
          0xffc14e,
          x,
          1.48,
          z,
          fire,
        );
        flame.scale.y = 1.75;
      }
    }
    s.add(new T.HemisphereLight(0xfff2d7, 0xc5a3b3, 2));
    const light = new T.DirectionalLight(0xffe4b5, 3);
    light.position.set(2, 5, 3);
    s.add(light);
    let id = 0;
    const draw = (now: number) => {
      group.rotation.y = Math.sin(now * 0.00035) * 0.42;
      knife.visible = kind === "cake" && state.current === 3;
      if (knife.visible)
        knife.position.y = T.MathUtils.lerp(knife.position.y, 0.18, 0.035);
      fire.visible = state.current === 1;
      slice.position.z = T.MathUtils.lerp(
        slice.position.z,
        state.current > 2 ? 0.44 : 0,
        0.06,
      );
      lid.position.y = T.MathUtils.lerp(
        lid.position.y,
        state.current > 0 ? 0.7 : 0,
        0.06,
      );
      r.render(s, cam);
      id = requestAnimationFrame(draw);
    };
    id = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(id);
      s.traverse((o) => {
        const m = o as T.Mesh;
        m.geometry?.dispose();
        (m.material as T.Material)?.dispose();
      });
      r.dispose();
      r.domElement.remove();
    };
  }, [kind, decoration]);
  return <div className="prop" ref={host} />;
}
