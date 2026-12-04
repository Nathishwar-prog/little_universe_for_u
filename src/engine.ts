import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createLandmarks } from "./landmarks";
import { read, save } from "./story";
import { makeKeepsakes } from "./keepsakes";
import { buildWorld } from "./world";
import type { Config } from "./story";

export async function createEngine(
  host: HTMLElement,
  cfg: Config,
  onNear: (i: number) => void,
  onError: (s: string) => void,
  onLoot: (kind: string, index: number) => void,
) {
  const renderer = new T.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
    alpha: false,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  host.append(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(53, 1, 0.1, 240);
  const world = buildWorld(scene),
    player = new T.Group(),
    friend = new T.Group();
  scene.add(player, friend);
  const keepsakes = makeKeepsakes(scene, player, friend);
  const textureLoader = new T.TextureLoader();
  const addPicture = (
    url: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) => {
    if (!url) return;
    const material = new T.MeshBasicMaterial({ color: 0xffffff });
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), material);
    panel.position.set(x, y, z);
    panel.visible = false;
    scene.add(panel);
    textureLoader.load(
      url,
      (texture) => {
        if (closed) {
          texture.dispose();
          return;
        }
        texture.colorSpace = T.SRGBColorSpace;
        material.map = texture;
        material.needsUpdate = true;
        panel.visible = true;
      },
      undefined,
      () => {},
    );
  };
  cfg.memories
    .slice(0, 3)
    .forEach((m, i) =>
      addPicture(m.image, -33.2 + i * 2.2, 1.7, -12.93, 1.16, 1.4),
    );
  addPicture(
    cfg.memories.find((m) => m.image)?.image || "/art/garden.webp",
    6,
    2.65,
    -27.66,
    6.96,
    4.03,
  );

  const landmarks = createLandmarks(scene, world.stations, cfg.recipient);
  read<number[]>("gifts", []).forEach(landmarks.collectGift);
  const collectedStars = read<number[]>("stars", []);
  collectedStars.forEach(landmarks.collectStar);
  const load = new GLTFLoader(),
    mixers: T.AnimationMixer[] = [],
    actions: Record<string, T.AnimationAction>[] = [{}, {}],
    last = ["", ""];
  const lips: { mesh: T.Mesh; index: number; code: string }[] = [];
  let closed = false;
  async function character(url: string, root: T.Group, idx: number) {
    try {
      const gltf = await load.loadAsync(url);
      if (closed) return;
      const model = gltf.scene;
      const box = new T.Box3().setFromObject(model),
        s = (idx ? 1.82 : 1.68) / Math.max(0.01, box.max.y - box.min.y);
      model.scale.multiplyScalar(s);
      model.position.y -= box.min.y * s;
      root.add(model);
      const mixer = new T.AnimationMixer(model);
      mixers[idx] = mixer;
      gltf.animations.forEach(
        (a) => (actions[idx][a.name.toLowerCase()] = mixer.clipAction(a)),
      );
      model.traverse((o) => {
        const m = o as T.Mesh;
        if (idx && m.morphTargetDictionary) {
          for (const [k, index] of Object.entries(m.morphTargetDictionary)) {
            const code = /10_aa|jawopen|mouthopen|viseme_aa/i.test(k)
              ? "D"
              : /13_O/i.test(k)
                ? "F"
                : /12_I/i.test(k)
                  ? "C"
                  : /01_PP/i.test(k)
                    ? "A"
                    : "";
            if (code) lips.push({ mesh: m, index, code });
          }
        }
      });
    } catch {
      onError(
        "A character model could not load. The chapter journal still works.",
      );
    }
  }
  void character(cfg.girl, player, 0);
  void character(cfg.boy, friend, 1);
  function animate(i: number, name: string) {
    const a = actions[i][name] || actions[i].idle;
    if (!a || last[i] === name) return;
    actions[i][last[i]]?.fadeOut(0.22);
    a.reset().fadeIn(0.22).play();
    last[i] = name;
  }
  let vertical = 0,
    run = false,
    far = false;
  const velocity = new T.Vector3();
  let chapter = 0,
    active = false,
    paused = false,
    near = -1,
    t = 0,
    seq = 0,
    yaw = 0,
    pitch = 0,
    mouth = 0,
    mouthCode = "D",
    singing = false,
    finishedSong = false,
    pose = "wave",
    lowMotion = false,
    drag = false,
    lastX = 0,
    lastY = 0,
    touchX = 0,
    touchZ = 0;
  const keys = new Set<string>(),
    dest = new T.Vector3(),
    look = new T.Vector3(),
    dir = new T.Vector3();
  let prev = performance.now();
  const canvas = renderer.domElement;
  const contextLost = (e: Event) => {
    e.preventDefault();
    onError(
      "3D graphics paused. The journal and birthday activities remain available.",
    );
  };
  canvas.addEventListener("webglcontextlost", contextLost);
  function key(e: KeyboardEvent, down: boolean) {
    if (
      (e.target as HTMLElement)?.matches(
        "input,textarea,select,button,audio,video",
      ) ||
      paused ||
      active
    )
      return;
    if (
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)
    )
      e.preventDefault();
    if (
      down &&
      !e.repeat &&
      !active &&
      e.code === "Space" &&
      player.position.y <= 0.01
    )
      vertical = 5.8;
    if (down && !e.repeat && e.key.toLowerCase() === "c") far = !far;
    if (down) keys.add(e.key.toLowerCase());
    else keys.delete(e.key.toLowerCase());
  }
  const kd = (e: KeyboardEvent) => key(e, true),
    ku = (e: KeyboardEvent) => key(e, false),
    blur = () => {
      keys.clear();
      touchX = touchZ = 0;
    };
  window.addEventListener("keydown", kd);
  window.addEventListener("keyup", ku);
  window.addEventListener("blur", blur);
  canvas.onpointerdown = (e) => {
    drag = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag) {
      yaw -= (e.clientX - lastX) * 0.006;
      pitch = T.MathUtils.clamp(pitch + (e.clientY - lastY) * 0.009, -1.3, 3);
      lastX = e.clientX;
      lastY = e.clientY;
    }
  };
  canvas.onpointerup = canvas.onpointercancel = () => {
    drag = false;
  };
  const resize = new ResizeObserver(() => {
    renderer.setSize(host.clientWidth, host.clientHeight);
    camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
    camera.updateProjectionMatrix();
  });
  resize.observe(host);
  function visit(i: number) {
    keepsakes.bouquet(false);
    keepsakes.accessory("");
    keepsakes.backdrop("Garden");
    chapter = i;
    singing = false;
    finishedSong = false;
    mouth = 0;
    active = false;
    vertical = 0;
    velocity.set(0, 0, 0);
    seq = 0;
    yaw = 0;
    pitch = 0;
    player.position.copy(world.stations[i]);
    friend.position.copy(player.position).add(new T.Vector3(1.4, 0, -0.5));
    player.rotation.y = friend.rotation.y = Math.PI;
    camera.position.copy(player.position).add(new T.Vector3(0, 3.2, 6));
    near = i;
    onNear(i);
  }
  visit(0);
  const lantern = new T.Mesh(
    new T.CylinderGeometry(0.33, 0.26, 0.66, 8),
    new T.MeshBasicMaterial({ color: 0xffcf72 }),
  );
  scene.add(lantern);
  lantern.visible = false;
  function frame(now: number) {
    if (closed) return;
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    if (paused) return;
    t += dt;
    seq += dt;
    world.update(lowMotion ? t * 0.25 : t, active ? chapter : -1);
    landmarks.update(t, active ? chapter : -1);
    const p = player.position,
      f = friend.position;
    let walking = false;
    if (!active) {
      dir.set(
        Number(keys.has("d") || keys.has("arrowright")) -
          Number(keys.has("a") || keys.has("arrowleft")) +
          touchX,
        0,
        Number(keys.has("s") || keys.has("arrowdown")) -
          Number(keys.has("w") || keys.has("arrowup")) +
          touchZ,
      );
      walking = dir.lengthSq() > 0.02;
      dir.normalize().applyAxisAngle(new T.Vector3(0, 1, 0), yaw);
      velocity.lerp(
        dir.multiplyScalar(keys.has("shift") || run ? 7 : 4.2),
        1 - Math.exp(-12 * dt),
      );
      const canStand = (x: number, z: number) =>
        !world.walls.some(
          (w) => Math.abs(x - w.x) < w.rx && Math.abs(z - w.z) < w.rz,
        ) && ((x - 20) / 6.3) ** 2 + ((z + 23) / 4.05) ** 2 >= 1;
      const x = T.MathUtils.clamp(p.x + velocity.x * dt, -44, 44),
        z = T.MathUtils.clamp(p.z + velocity.z * dt, -34, 34);
      if (canStand(x, p.z)) p.x = x;
      if (canStand(p.x, z)) p.z = z;
      vertical -= 16 * dt;
      p.y = Math.max(0, p.y + vertical * dt);
      if (p.y === 0) vertical = 0;
      if (walking) player.rotation.y = Math.atan2(dir.x, dir.z);
      const star = landmarks.nearestStar(p);
      if (star >= 0) {
        landmarks.collectStar(star);
        collectedStars.push(star);
        save("stars", collectedStars);
        onLoot("star", collectedStars.length);
      }
      const gift = landmarks.nearestGift(p);
      if (gift >= 0) {
        landmarks.collectGift(gift);
        onLoot("gift", gift);
      }
      const target = dest.copy(p).add(new T.Vector3(1.45, 0, 1));
      if (f.distanceTo(target) > 0.8) {
        dir.subVectors(target, f);
        friend.rotation.y = Math.atan2(dir.x, dir.z);
        f.lerp(target, 1 - Math.exp(-3 * dt));
      }
      let nearest = -1,
        d = 3.8;
      world.stations.forEach((v, i) => {
        const dist = v.distanceTo(p);
        if (dist < d) {
          nearest = i;
          d = dist;
        }
      });
      if (nearest !== near) {
        near = nearest;
        onNear(near);
      }
    } else if (chapter === 3 || chapter === 12) {
      friend.rotation.y = player.rotation.y = 0;
    }
    animate(
      0,
      active && chapter === 12
        ? pose
        : p.y > 0.08 && !active
          ? "jump"
          : walking
            ? keys.has("shift") || run
              ? "run"
              : "walk"
            : active && (chapter === 11 || chapter === 14)
              ? "sit"
              : "idle",
    );
    animate(
      1,
      active && chapter === 3
        ? finishedSong
          ? "gift"
          : singing
            ? "sing"
            : "idle"
        : active && chapter === 12
          ? pose
          : walking
            ? "walk"
            : active && (chapter === 11 || chapter === 14)
              ? "sit"
              : "idle",
    );
    mixers.forEach((m) => m.update(dt));
    lips.forEach(({ mesh, index, code }) => {
      if (mesh.morphTargetInfluences)
        mesh.morphTargetInfluences[index] = code === mouthCode ? mouth : 0;
    });
    look.copy(p);
    look.y += 1.2;
    dest
      .copy(p)
      .add(
        new T.Vector3(
          Math.sin(yaw) * (far ? 8.4 : 5.2),
          2.75 + pitch,
          Math.cos(yaw) * (far ? 8.4 : 5.2),
        ),
      );
    if (active) {
      const s = world.stations[chapter];
      if (chapter === 3 || chapter === 12) {
        look.copy(chapter === 3 ? f : p);
        look.y += 1.15;
        if (chapter === 12) look.x += 0.7;
        if (
          chapter === 3 &&
          !lowMotion &&
          singing &&
          Math.floor(seq / 9) % 3 === 2
        ) {
          look.copy(player.position);
          look.y += 1.1;
          player.rotation.y = 3.14;
        }
        dest
          .copy(look)
          .add(
            new T.Vector3(
              lowMotion ? 0 : Math.sin(seq * 0.22) * 1.1,
              0.35,
              chapter === 12
                ? 4
                : singing && Math.floor(seq / 9) % 3 === 1
                  ? 4.9
                  : 3.1,
            ),
          );
      } else if (chapter === 11) {
        const cabin = scene.getObjectByName("ride-cabin");
        if (cabin) {
          cabin.getWorldPosition(look);
          p.copy(look);
          p.y -= 0.88;
          f.copy(p);
          f.x += 0.65;
          dest.copy(look).add(new T.Vector3(0, 2, 4));
          look.z -= 4;
        } else {
          dest.y += 6 + 5 * Math.sin(seq * 0.3);
          look.z -= 5;
        }
      } else {
        look.copy(s);
        look.z -= 3.2;
        look.y += chapter === 14 ? 5 : 1.3;
        dest.copy(s).add(new T.Vector3(1, chapter === 14 ? 3 : 2.5, 3.2));
      }
    }
    if (lantern.visible) {
      lantern.position.y += dt * 0.65;
      lantern.position.z -= dt * 0.4;
    }
    if (!active) {
      for (const w of world.walls) {
        if (
          Math.abs(dest.x - w.x) < w.rx + 0.15 &&
          Math.abs(dest.z - w.z) < w.rz + 0.15
        ) {
          dest.lerp(look, 0.55);
          dest.y += 1.25;
        }
      }
    }
    camera.position.lerp(dest, 1 - Math.exp(-6 * dt));
    camera.lookAt(look);
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frame);
  return {
    visit,
    play(i: number) {
      visit(i);
      active = true;
      seq = 0;
      if (i === 3) friend.position.set(-7, 0.32, -7.94);
      if (i === 14) {
        player.position.set(10.55, 0.0, 19.7);
        friend.position.set(11.55, 0, 19.7);
      }
    },
    end() {
      visit(chapter);
    },
    setPaused(v: boolean) {
      paused = v;
      blur();
    },
    move(x: number, z: number) {
      touchX = x;
      touchZ = z;
    },
    performance(playing: boolean, finished = false) {
      keepsakes.bouquet(finished);
      singing = playing;
      finishedSong = finished;
    },
    setMouth(v: number, cue = "D") {
      mouthCode =
        cue === "F" || cue === "E"
          ? "F"
          : cue === "B" || cue === "C"
            ? "C"
            : cue === "A"
              ? "A"
              : "D";
      mouth = v;
    },
    setPose(v: string) {
      pose = v;
    },
    accessory: keepsakes.accessory,
    backdrop: keepsakes.backdrop,
    giftHints: landmarks.giftHints,
    candles(v: boolean) {
      world.flames.visible = v;
    },
    setRun(v: boolean) {
      run = v;
    },
    jump() {
      if (!active && player.position.y <= 0.01) vertical = 5.8;
    },
    quality(preset: string) {
      const limits: Record<string, number> = {
        Low: 0.75,
        Medium: 1,
        High: 2,
        Auto: matchMedia("(pointer: coarse)").matches ? 1 : 1.5,
      };
      renderer.setPixelRatio(Math.min(devicePixelRatio, limits[preset] || 1));
    },
    motion(v: boolean) {
      lowMotion = v;
    },
    wish() {
      lantern.position.copy(player.position);
      lantern.position.y += 1.4;
      lantern.visible = true;
    },
    photo() {
      renderer.render(scene, camera);
      return canvas.toDataURL("image/png");
    },
    dispose() {
      closed = true;
      resize.disconnect();
      window.removeEventListener("blur", blur);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      renderer.setAnimationLoop(null);
      scene.traverse((o) => {
        const m = o as T.Mesh;
        m.geometry?.dispose();
        if (m.material) {
          for (const a of Array.isArray(m.material)
            ? m.material
            : [m.material]) {
            for (const v of Object.values(a)) {
              if (v instanceof T.Texture) v.dispose();
            }
            a.dispose();
          }
        }
      });
      renderer.dispose();
      canvas.removeEventListener("webglcontextlost", contextLost);
      canvas.remove();
    },
  };
}
export type Engine = Awaited<ReturnType<typeof createEngine>>;
