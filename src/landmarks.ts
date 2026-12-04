import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const giftStops = [
  {
    station: 5,
    x: 1.25,
    z: 0.55,
    color: "#a56483",
    hint: "Look beside the rose arch in the gift garden.",
  },
  {
    station: 1,
    x: -2.05,
    z: 0.3,
    color: "#799991",
    hint: "A mint parcel waits beside the lantern path.",
  },
  {
    station: 4,
    x: 1.75,
    z: -0.25,
    color: "#d48b8a",
    hint: "Search the edge of the cake terrace.",
  },
  {
    station: 7,
    x: -1.6,
    z: -0.8,
    color: "#8883ae",
    hint: "Follow the hanging notes to the happiness tree.",
  },
  {
    station: 9,
    x: 2.4,
    z: 0.65,
    color: "#bc9b75",
    hint: "Look beside the last row at the outdoor cinema.",
  },
  {
    station: 10,
    x: 2.1,
    z: -0.45,
    color: "#668ca3",
    hint: "A blue ribbon glints on the near shore of the wishing lake.",
  },
  {
    station: 13,
    x: -1.8,
    z: -0.2,
    color: "#9d7894",
    hint: "Search the garden outside the friendship room.",
  },
];
const starStops = [
  [0, 1.65, -1.9],
  [2, -1.6, 0.4],
  [6, 1.6, 0.35],
  [8, -1.8, -0.2],
  [11, 1.8, 0.55],
  [14, -1.35, -1.5],
];

function birthdayBanner(name: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const ink = ctx.createLinearGradient(0, 0, 0, 256);
  ink.addColorStop(0, "#394357");
  ink.addColorStop(1, "#6d516d");
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(1024, 0);
  ctx.lineTo(1024, 190);
  ctx.quadraticCurveTo(512, 290, 0, 190);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#d8b87c";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(10, 12);
  ctx.lineTo(1014, 12);
  ctx.lineTo(1014, 181);
  ctx.quadraticCurveTo(512, 276, 10, 181);
  ctx.closePath();
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe2ac";
  ctx.font = "italic 40px Georgia";
  ctx.fillText("Happy Birthday", 512, 71);
  ctx.font = "64px Georgia";
  ctx.fillStyle = "#fff1d8";
  ctx.fillText(name.trim() || "my best friend", 512, 158, 840);
  for (const x of [72, 952]) {
    ctx.beginPath();
    ctx.moveTo(x, 82);
    ctx.lineTo(x + 5, 96);
    ctx.lineTo(x + 16, 100);
    ctx.lineTo(x + 5, 104);
    ctx.lineTo(x, 118);
    ctx.lineTo(x - 5, 104);
    ctx.lineTo(x - 16, 100);
    ctx.lineTo(x - 5, 96);
    ctx.closePath();
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const geometry = new THREE.PlaneGeometry(5.85, 1.48, 24, 2);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    positions.setY(
      i,
      positions.getY(i) - 0.19 * Math.cos((x * Math.PI) / 5.85),
    );
    positions.setZ(i, 0.06 * Math.sin(x * 4));
  }
  geometry.computeVertexNormals();
  const banner = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      side: THREE.DoubleSide,
      alphaTest: 0.12,
    }),
  );
  return banner;
}

function parcelPart(color: string, lid: boolean) {
  const pieces: THREE.BufferGeometry[] = [];
  const ribbon = "#f1ca82";
  function piece(
    geometry: THREE.BufferGeometry,
    shade: string,
    x: number,
    y: number,
    z: number,
    scale: THREE.Vector3,
    rotation = 0,
  ) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    if (g !== geometry) geometry.dispose();
    g.scale(scale.x, scale.y, scale.z);
    g.rotateZ(rotation);
    g.translate(x, y, z);
    const colors = new Float32Array(g.attributes.position.count * 3),
      c = new THREE.Color(shade);
    for (let i = 0; i < colors.length; i += 3) c.toArray(colors, i);
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    pieces.push(g);
  }
  function box(
    shade: string,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
  ) {
    piece(new THREE.BoxGeometry(), shade, x, y, z, new THREE.Vector3(a, b, c));
  }
  if (lid) {
    box(color, 0, 0.07, 0, 0.95, 0.15, 0.8);
    box(ribbon, 0, 0.07, 0, 0.14, 0.157, 0.81);
    box(ribbon, 0, 0.07, 0, 0.96, 0.158, 0.13);
    for (const s of [-1, 1])
      piece(
        new THREE.TorusGeometry(0.17, 0.025, 5, 16),
        ribbon,
        s * 0.125,
        0.235,
        0,
        new THREE.Vector3(1.03, 0.54, 0.8),
        s * 0.46,
      );
  } else {
    box(color, 0, 0.29, 0, 0.9, 0.58, 0.76);
    box(ribbon, 0, 0.29, 0, 0.135, 0.585, 0.767);
    box(ribbon, 0, 0.29, 0, 0.906, 0.586, 0.13);
  }
  const result = mergeGeometries(pieces)!;
  for (const p of pieces) p.dispose();
  return result;
}

export function createLandmarks(
  scene: THREE.Scene,
  stations: THREE.Vector3[],
  recipient: string,
) {
  const root = new THREE.Group();
  root.name = "Garden discoveries";
  scene.add(root);
  const paper = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.58,
    metalness: 0.1,
  });
  const gifts = giftStops.map(({ station, x, z, color }, i) => {
    const group = new THREE.Group();
    group.position.copy(stations[station]).add(new THREE.Vector3(x, 0.06, z));
    group.rotation.y = i * 0.57;
    group.add(new THREE.Mesh(parcelPart(color, false), paper));
    const lid = new THREE.Mesh(parcelPart(color, true), paper);
    lid.position.y = 0.58;
    group.add(lid);
    root.add(group);
    return { group, lid, opened: false, animationStart: -1 };
  });
  const silhouette = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5,
      r = i % 2 ? 0.15 : 0.33,
      x = r * Math.cos(a),
      y = r * Math.sin(a);
    if (!i) silhouette.moveTo(x, y);
    else silhouette.lineTo(x, y);
  }
  silhouette.closePath();
  const starGeometry = new THREE.ExtrudeGeometry(silhouette, {
    depth: 0.07,
    bevelSize: 0.024,
    bevelThickness: 0.018,
    bevelSegments: 1,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: "#fee7a7",
    emissive: "#df9826",
    emissiveIntensity: 0.79,
    metalness: 0.22,
    roughness: 0.33,
  });
  const stars = starStops.map(([station, x, z]) => {
    const star = new THREE.Mesh(starGeometry, gold);
    star.position.copy(stations[station]).add(new THREE.Vector3(x, 1.2, z));
    root.add(star);
    return star;
  });
  const banner = birthdayBanner(recipient);
  banner.position.copy(stations[2]).add(new THREE.Vector3(0, 3.09, -7.65));
  root.add(banner);
  const confetti = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.09, 0.045),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    96,
  );
  const colors = ["#ffd795", "#f0b1cd", "#b4addf", "#a8d7c6"];
  confetti.frustumCulled = false;
  const strips = Array.from({ length: confetti.count }, (_, i) => {
    confetti.setColorAt(i, new THREE.Color(colors[i % 4]));
    const a = i * 2.399963;
    return {
      x: Math.cos(a) * (0.6 + (i % 8) * 0.31),
      z: Math.sin(a) * (0.65 + (i % 5) * 0.33),
      delay: (i % 17) * 0.07,
      up: 3 + (i % 9) * 0.26,
    };
  });
  confetti.visible = false;
  root.add(confetti);
  const dummy = new THREE.Object3D(),
    giftHints = giftStops.map((g) => g.hint);
  let previousChapter = -1,
    revealStart = -100,
    time = 0;
  function nearest(
    position: THREE.Vector3,
    objects: THREE.Object3D[],
    eligible: (i: number) => boolean,
    range: number,
  ) {
    let closest = -1,
      dist = range * range;
    objects.forEach((object, i) => {
      const p = object.position,
        d = (position.x - p.x) ** 2 + (position.z - p.z) ** 2;
      if (d < dist && eligible(i)) {
        closest = i;
        dist = d;
      }
    });
    return closest;
  }
  const giftObjects = gifts.map((g) => g.group);
  function collectGift(i: number) {
    const g = gifts[i];
    if (!g || g.opened) return;
    g.opened = true;
    g.animationStart = time;
  }
  function collectStar(i: number) {
    if (stars[i]) stars[i].visible = false;
  }
  function update(t: number, chapter: number) {
    time = t;
    gifts.forEach(({ group, lid, opened, animationStart }) => {
      if (!opened || !group.visible) return;
      const progress = Math.min(1, Math.max(0, (t - animationStart) / 0.85));
      lid.position.y = 0.58 + Math.sin(progress * Math.PI * 0.8) * 0.7;
      lid.rotation.z = progress * 0.72;
      if (progress > 0.58)
        group.scale.setScalar(Math.max(0.01, (1 - progress) / 0.42));
      if (progress === 1) group.visible = false;
    });
    stars.forEach((star, i) => {
      if (star.visible) {
        star.rotation.y = t * 1.2 + i;
        star.position.y = 1.23 + 0.17 * Math.sin(t * 2 + i * 0.83);
      }
    });
    if (chapter === 2 && previousChapter !== 2) revealStart = t;
    previousChapter = chapter;
    const elapsed = t - revealStart;
    confetti.visible = chapter === 2 && elapsed >= 0 && elapsed < 4.2;
    if (confetti.visible) {
      strips.forEach((strip, i) => {
        const p = Math.max(0, elapsed - strip.delay),
          y = 1.8 + strip.up * p - 2.2 * p * p;
        dummy.position.set(
          stations[2].x + strip.x * p,
          y,
          stations[2].z - 2.4 + strip.z * p,
        );
        dummy.rotation.set(p * 3 + i, p * 2 + i * 0.14, p * 4);
        dummy.scale.setScalar(p > 0 && y > 0 ? 1 : 0.001);
        dummy.updateMatrix();
        confetti.setMatrixAt(i, dummy.matrix);
      });
      confetti.instanceMatrix.needsUpdate = true;
    }
  }
  return {
    update,
    giftHints,
    collectGift,
    collectStar,
    nearestGift: (player: THREE.Vector3) =>
      nearest(player, giftObjects, (i) => !gifts[i].opened, 2.25),
    nearestStar: (player: THREE.Vector3) =>
      nearest(player, stars, (i) => stars[i].visible, 2.05),
  };
}
