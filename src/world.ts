import * as THREE from "three";

/** All coordinates are metres. Station positions are on the accessible path. */
export function buildWorld(scene: THREE.Scene) {
  let seed = 19376;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const between = (a: number, b: number) => a + random() * (b - a);
  const tau = Math.PI * 2;
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const stations = [
    [0, 22],
    [0, 12],
    [0, 1],
    [-7, -5],
    [-16, -3],
    [-25, 4],
    [-31, -8],
    [-22, -18],
    [-8, -22],
    [6, -23],
    [20, -18],
    [31, -10],
    [29, 2],
    [20, 12],
    [11, 22],
  ].map(([x, z]) => v(x, 0, z));
  const walls: { x: number; z: number; rx: number; rz: number }[] = [];
  const root = new THREE.Group();
  root.name = "The lantern gardens";
  scene.add(root);
  const materials = new Map<string, THREE.Material>();
  const geometries = new Map<string, THREE.BufferGeometry>();
  const batches = new Map<
    string,
    {
      geo: THREE.BufferGeometry;
      mat: THREE.Material;
      transforms: THREE.Matrix4[];
    }
  >();
  const dummy = new THREE.Object3D();
  function material(color: string) {
    let mat = materials.get(color);
    if (!mat) {
      mat = color.startsWith("!")
        ? new THREE.MeshBasicMaterial({ color: color.slice(1) })
        : new THREE.MeshStandardMaterial({
            color,
            roughness: 0.83,
            flatShading: false,
          });
      materials.set(color, mat);
    }
    return mat;
  }
  geometries.set("box", new THREE.BoxGeometry());
  geometries.set("gem", new THREE.IcosahedronGeometry(0.5, 0));
  geometries.set("leaf", new THREE.IcosahedronGeometry(0.5, 1));
  geometries.set("orb", new THREE.SphereGeometry(0.5, 12, 8));
  geometries.set("cyl", new THREE.CylinderGeometry(0.5, 0.5, 1, 16));
  geometries.set("column", new THREE.CylinderGeometry(0.4, 0.55, 1, 8));
  geometries.set("cone", new THREE.ConeGeometry(0.5, 1, 16));
  geometries.set("roof", new THREE.ConeGeometry(0.5, 1, 4));
  geometries.set("bell", new THREE.CylinderGeometry(0.23, 0.5, 1, 8));
  geometries.set("ring", new THREE.TorusGeometry(0.5, 0.025, 6, 64));
  function batch(key: string, color: string, matrix: THREE.Matrix4) {
    const id = key + color;
    if (!batches.has(id))
      batches.set(id, {
        geo: geometries.get(key)!,
        mat: material(color),
        transforms: [],
      });
    batches.get(id)!.transforms.push(matrix.clone());
  }
  function shape(
    key: string,
    color: string,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy = sx,
    sz = sx,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    dummy.position.set(x, y, z);
    dummy.scale.set(sx, sy, sz);
    dummy.rotation.set(rx, ry, rz);
    dummy.updateMatrix();
    batch(key, color, dummy.matrix);
  }
  function beam(
    a: THREE.Vector3,
    b: THREE.Vector3,
    width: number,
    color: string,
    key = "cyl",
  ) {
    dummy.position.copy(a).lerp(b, 0.5);
    dummy.scale.set(width, a.distanceTo(b), width);
    dummy.quaternion.setFromUnitVectors(
      v(0, 1, 0),
      b.clone().sub(a).normalize(),
    );
    dummy.updateMatrix();
    batch(key, color, dummy.matrix);
  }
  const brass = "#b89257",
    wood = "#634340",
    stone = "#958e9a",
    dark = "#394057",
    glow = "!#ffe7a1";
  const uv = document.createElement("canvas");
  uv.width = uv.height = 128;
  const cx = uv.getContext("2d")!;
  const gradient = cx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,244,195,1)");
  gradient.addColorStop(0.12, "rgba(255,210,132,.8)");
  gradient.addColorStop(0.4, "rgba(255,180,101,.17)");
  gradient.addColorStop(1, "rgba(240,149,65,0)");
  cx.fillStyle = gradient;
  cx.fillRect(0, 0, 128, 128);
  const glowTex = new THREE.CanvasTexture(uv);
  const lights: number[] = [];
  function lantern(x: number, y: number, z: number, s = 0.65) {
    shape("bell", brass, x, y + s * 0.43, z, s * 0.79, s * 0.29, s * 0.79);
    shape("bell", brass, x, y - s * 0.43, z, s * 0.72, s * 0.18, s * 0.72);
    shape("orb", glow, x, y, z, s * 0.52, s * 0.85, s * 0.52);
    for (let j = 0; j < 4; j++) {
      const a = (j * tau) / 4 + 0.785;
      beam(
        v(x + Math.cos(a) * s * 0.27, y - s * 0.36, z + Math.sin(a) * s * 0.27),
        v(x + Math.cos(a) * s * 0.29, y + s * 0.36, z + Math.sin(a) * s * 0.29),
        s * 0.045,
        brass,
      );
    }
    lights.push(x, y, z);
  }
  function lamp(x: number, z: number, h = 2.4) {
    shape("cyl", stone, x, 0.09, z, 0.5, 0.18, 0.5);
    shape("column", dark, x, h * 0.5, z, 0.13, h, 0.13);
    beam(v(x, h - 0.14, z), v(x + 0.28, h + 0.14, z), 0.07, brass);
    beam(v(x + 0.28, h + 0.14, z), v(x + 0.52, h + 0.08, z), 0.055, brass);
    lantern(x + 0.5, h - 0.25, z, 0.65);
  }
  function strand(a: THREE.Vector3, b: THREE.Vector3, n: number, sag = 0.55) {
    let previous = a;
    for (let j = 1; j <= n; j++) {
      const t = j / n,
        p = a.clone().lerp(b, t);
      p.y -= Math.sin(t * Math.PI) * sag;
      beam(previous, p, 0.035, dark);
      if (j < n) {
        shape("orb", glow, p.x, p.y - 0.045, p.z, 0.1, 0.14, 0.1);
        lights.push(p.x, p.y - 0.045, p.z);
      }
      previous = p;
    }
  }
  const petals = ["#e6a9c4", "#dd8a9c", "#beb4f1", "#edc59c"];
  function flowers(x: number, z: number, n: number, r: number) {
    for (let k = 0; k < n; k++) {
      const a = random() * tau,
        d = Math.sqrt(random()) * r,
        fx = x + Math.cos(a) * d,
        fz = z + Math.sin(a) * d,
        h = between(0.25, 0.65);
      beam(v(fx, 0, fz), v(fx + 0.04, h, fz), 0.029, "#628568");
      shape(
        "leaf",
        "#518473",
        fx - 0.05,
        0.15,
        fz,
        0.095,
        0.28,
        0.085,
        0,
        0,
        0.65,
      );
      const color = petals[Math.floor(random() * 4)];
      for (let j = 0; j < 4; j++) {
        const angle = (j * tau) / 4;
        shape(
          "gem",
          color,
          fx + 0.04 + Math.cos(angle) * 0.057,
          h,
          fz + Math.sin(angle) * 0.057,
          0.13,
          0.085,
          0.13,
        );
      }
      shape("orb", "!#ffdb95", fx + 0.04, h + 0.024, fz, 0.06);
    }
  }
  function tree(x: number, z: number, size: number, pink = false) {
    const h = size;
    shape("column", wood, x, h * 0.34, z, 0.12 * h, h * 0.69, 0.12 * h);
    for (let j = 0; j < 7; j++) {
      const angle = (tau * (j + random() * 0.45)) / 7,
        rad = h * between(0.16, 0.32);
      const ex = x + Math.cos(angle) * rad,
        ez = z + Math.sin(angle) * rad,
        ey = h * between(0.7, 0.99);
      beam(v(x, h * 0.43, z), v(ex, ey, ez), h * 0.06, wood, "column");
      const colors = pink
        ? ["#cc91a9", "#b886ab", "#eca7b7"]
        : ["#406957", "#427468", "#486558"];
      for (let k = 0; k < 3; k++) {
        const a = random() * tau,
          r = k ? h * 0.13 : 0;
        shape(
          "leaf",
          colors[(j + k) % 3],
          ex + r * Math.cos(a),
          ey + between(-0.12, 0.12) * h,
          ez + r * Math.sin(a),
          h * 0.42,
          h * between(0.26, 0.37),
          h * 0.45,
          random() * tau,
        );
      }
    }
  }
  function pine(x: number, z: number, h: number) {
    shape("column", wood, x, h * 0.23, z, h * 0.085, h * 0.46, h * 0.085);
    for (let i = 0; i < 4; i++)
      shape(
        "cone",
        i % 2 ? "#3d665f" : "#355e59",
        x,
        h * (0.4 + 0.15 * i),
        z,
        h * (0.56 - 0.09 * i),
        h * (0.47 - 0.048 * i),
        h * (0.56 - 0.09 * i),
        i * 0.8,
      );
  }
  function bench(x: number, z: number) {
    for (const side of [-1, 1]) {
      shape("box", dark, x + side * 0.82, 0.28, z, 0.13, 0.56, 0.62);
      beam(
        v(x + side * 0.82, 0.35, z - 0.22),
        v(x + side * 0.82, 1.05, z - 0.34),
        0.1,
        dark,
      );
    }
    for (let j = 0; j < 4; j++)
      shape("box", wood, x, 0.53, z - 0.25 + j * 0.16, 2, 0.1, 0.13);
    for (let j = 0; j < 2; j++)
      shape("box", "#906455", x, 0.75 + 0.2 * j, z - 0.31, 2.06, 0.14, 0.09);
  }
  function gift(x: number, z: number, size: number, color: string, y = 0) {
    shape("box", color, x, y + size * 0.4, z, size, size * 0.8, size);
    shape(
      "box",
      color,
      x,
      y + size * 0.84,
      z,
      size * 1.05,
      size * 0.14,
      size * 1.05,
    );
    shape(
      "box",
      brass,
      x,
      y + size * 0.46,
      z,
      size * 0.16,
      size * 0.93,
      size * 1.06,
    );
    shape(
      "box",
      brass,
      x,
      y + size * 0.46,
      z,
      size * 1.06,
      size * 0.93,
      size * 0.16,
    );
    for (const side of [-1, 1])
      shape(
        "ring",
        brass,
        x + size * 0.12 * side,
        y + size * 0.98,
        z,
        size * 0.31,
        size * 0.16,
        size * 0.14,
        0,
        0,
        side * 0.32,
      );
  }
  function arch(x: number, z: number, w: number, h: number) {
    for (const s of [-1, 1]) {
      shape("box", stone, x + (s * w) / 2, 0.14, z, 0.68, 0.28, 0.68);
      shape(
        "column",
        brass,
        x + (s * w) / 2,
        h * 0.36,
        z,
        0.22,
        h * 0.72,
        0.22,
      );
    }
    let prev = v(x - w * 0.5, h * 0.72, z);
    for (let i = 1; i <= 24; i++) {
      const a = Math.PI * (1 - i / 24),
        p = v(x + Math.cos(a) * w * 0.5, h * 0.72 + Math.sin(a) * h * 0.28, z);
      beam(prev, p, 0.17, brass);
      if (i % 2 === 0) {
        shape(
          "leaf",
          "#537663",
          p.x,
          p.y,
          p.z,
          0.44,
          0.35,
          0.38,
          random() * tau,
        );
        shape(
          "leaf",
          petals[i % 3],
          p.x - 0.065,
          p.y + 0.13,
          p.z + 0.13,
          0.22,
          0.17,
          0.2,
        );
      }
      prev = p;
    }
  }
  function pavilion(
    x: number,
    z: number,
    r: number,
    palette: string,
    h: number,
  ) {
    shape("cyl", stone, x, 0.08, z, r * 2 + 0.32, 0.16, r * 2 + 0.32);
    shape("cyl", "#916858", x, 0.18, z, r * 2, 0.1, r * 2);
    for (let j = 0; j < 8; j++) {
      const a = ((j + 0.5) * tau) / 8,
        b = ((j + 1.5) * tau) / 8;
      const p = v(x + r * 0.91 * Math.cos(a), h, z + r * 0.91 * Math.sin(a)),
        q = v(x + r * 0.91 * Math.cos(b), h, z + r * 0.91 * Math.sin(b));
      shape("column", "#eee0bb", p.x, h * 0.5, p.z, 0.23, h, 0.23);
      shape("cyl", brass, p.x, h - 0.12, p.z, 0.4, 0.15, 0.4);
      strand(p, q, 7, 0.36);
      beam(p, q, 0.17, brass);
      beam(p, v(x, h + 1.65, z), 0.12, wood);
    }
    shape("cone", palette, x, h + 1, z, r * 2.22, 2, r * 2.22);
    shape(
      "ring",
      brass,
      x,
      h + 0.03,
      z,
      r * 2.22,
      r * 2.22,
      r * 2.22,
      0,
      Math.PI * 0.5,
    );
    shape("orb", brass, x, h + 2.07, z, 0.3);
    beam(v(x, h + 1.9, z), v(x, h + 2.65, z), 0.075, brass);
    lantern(x, h - 0.5, z, 0.9);
  }
  function cottage(x: number, z: number, w: number, c: string) {
    walls.push({ x, z, rx: w / 2 + 0.27, rz: w * 0.4 + 0.27 });
    shape("box", "#d0b5a2", x, 1.35, z, w, 2.7, w * 0.8);
    shape("roof", c, x, 3.45, z, w * 1.64, 1.8, w * 1.32, Math.PI / 4);
    shape("box", wood, x, 1, z + w * 0.401, 0.86, 2, 0.1);
    for (const s of [-1, 1]) {
      const wx = x + s * w * 0.32;
      shape("box", brass, wx, 1.4, z + w * 0.404, 0.75, 0.94, 0.1);
      shape("box", glow, wx, 1.4, z + w * 0.405 + 0.055, 0.58, 0.76, 0.08);
      shape("box", wood, wx, 1.4, z + w * 0.405 + 0.11, 0.045, 0.76, 0.05);
    }
    shape("box", "#8c7787", x + w * 0.26, 3.38, z - 0.3, 0.42, 1.46, 0.46);
    flowers(x - w * 0.38, z + w * 0.48, 15, 0.6);
  }
  scene.background = new THREE.Color("#17203c");
  scene.fog = new THREE.FogExp2("#3b405e", 0.012);
  scene.add(new THREE.HemisphereLight("#e7dffc", "#718079", 1.8));
  const moonLight = new THREE.DirectionalLight("#fff0c9", 2.15);
  moonLight.position.set(-24, 38, 17);
  scene.add(moonLight);
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(140, 80),
    new THREE.MeshStandardMaterial({ color: "#405c52", roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.052;
  root.add(ground);
  // The multi-row stone path traces the actual chapter route; each cobble has a distinct silhouette.
  for (let i = 0; i < stations.length; i++) {
    const a = stations[i],
      b = stations[(i + 1) % stations.length],
      dir = b.clone().sub(a).normalize(),
      side = v(-dir.z, 0, dir.x),
      length = a.distanceTo(b);
    const count = Math.ceil(length / 0.61);
    for (let j = 0; j < count; j++)
      for (let k = -2; k <= 2; k++) {
        const pos = a
          .clone()
          .lerp(b, (j + (Math.abs(k) % 2) * 0.36) / count)
          .addScaledVector(side, k * 0.53);
        shape(
          "leaf",
          ["#998d97", "#a89aa3", "#b3a0a4", "#948e99"][(j + Math.abs(k)) % 4],
          pos.x,
          0,
          pos.z,
          between(0.72, 0.83),
          0.13,
          between(0.75, 0.9),
          random() * tau,
        );
      }
    for (let j = 0; j < length; j += 3.2) {
      const pos = a.clone().addScaledVector(dir, j);
      for (const k of [-1, 1]) {
        const edge = pos.clone().addScaledVector(side, k * between(1.95, 2.55));
        flowers(edge.x, edge.z, 6, 0.5);
      }
    }
    const post = a.clone().lerp(b, 0.55).addScaledVector(side, 2.1);
    lamp(post.x, post.z);
  }
  for (let i = 0; i < 75; i++) {
    const a = (i * tau) / 75,
      d = between(43, 70);
    const x = Math.cos(a) * d,
      z = Math.sin(a) * d,
      h = between(5, 12);
    if (i % 3) pine(x, z, h);
    else tree(x, z, h);
  }
  for (let i = 0; i < 42; i++) {
    const a = (i * tau) / 42,
      d = between(75, 103),
      h = between(12, 29);
    shape(
      "gem",
      ["#59647a", "#4c5770", "#667087"][i % 3],
      Math.cos(a) * d,
      h * 0.03,
      Math.sin(a) * d,
      between(16, 33),
      h,
      between(17, 31),
      random() * tau,
    );
  }
  shape("orb", "!#fff1c7", -43, 39, -79, 6);
  for (let i = 0; i < 8; i++) {
    const x = (i % 2 ? 1 : -1) * between(22, 40),
      z = between(-40, 32);
    if (stations.every((p) => p.distanceTo(v(x, 0, z)) > 8))
      cottage(x, z, between(3, 4.2), i % 2 ? "#755c72" : "#545974");
  }
  // Rose walk, lantern allee and terrace.
  arch(0, 18.5, 5, 4.4);
  arch(0, 8.6, 4.7, 4);
  for (let i = 0; i < 5; i++)
    for (const s of [-1, 1]) {
      const x = s * (5.45 + (i % 2) * 0.75),
        z = 21 - i * 3.7;
      tree(x, z, between(4.2, 6.1), i % 2 === 0);
      flowers(x, z, 18, 1.3);
      if (i % 2 === 0) lantern(x - s * 1.1, 3.0, z, 0.68);
    }
  strand(v(-4.5, 4.2, 11), v(4.5, 4.2, 11), 13, 0.82);
  pavilion(0, -4.8, 4.4, "#8d718a", 3.8);
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9,
      x = 4.8 * Math.cos(a),
      z = -4.8 + 4.8 * Math.sin(a);
    if (z > -1) continue;
    for (let j = 0; j < 3; j++) {
      const ox = x + 0.24 * Math.cos((j * tau) / 3),
        oz = z + 0.24 * Math.sin((j * tau) / 3),
        y = 2 + between(0.1, 0.65);
      beam(v(x, 0.18, z), v(ox, y, oz), 0.018, brass);
      shape("orb", petals[(i + j) % 4], ox, y, oz, 0.49, 0.66, 0.49);
    }
  }
  // The stage has its own copper footlights, shell canopy and microphone.
  shape("cyl", wood, -7, 0.16, -8, 5.8, 0.32, 4.7);
  for (let j = 0; j < 11; j++) {
    const a = Math.PI + (j * Math.PI) / 10;
    shape(
      "column",
      "#97738e",
      -7 + Math.cos(a) * 2.55,
      1.38,
      -8 + Math.sin(a) * 2.0,
      0.36,
      2.45,
      0.35,
    );
  }
  arch(-7, -9.15, 4.9, 3.5);
  beam(v(-6.75, 0.3, -7.65), v(-6.75, 1.73, -7.65), 0.07, dark);
  beam(v(-6.75, 1.7, -7.65), v(-6.98, 1.79, -7.56), 0.082, dark);
  shape("orb", stone, -7, 1.79, -7.55, 0.14);
  // Layered buttercream, dripping icing, piped rosettes and candles.
  shape("cyl", brass, -16, 0.6, -5.2, 0.48, 1.1, 0.48);
  shape("cyl", "#dfbfa9", -16, 1.14, -5.2, 2.9, 0.15, 2.9);
  for (let j = 0; j < 3; j++) {
    const d = 1.92 - j * 0.44,
      y = 1.45 + j * 0.47;
    shape("cyl", j % 2 ? "#dba7b0" : "#f0dbbb", -16, y, -5.2, d, 0.48, d);
    shape("cyl", "#f0d5cb", -16, y + 0.22, -5.2, d + 0.05, 0.1, d + 0.05);
    for (let k = 0; k < 16; k++) {
      const a = (k * tau) / 16;
      shape(
        "orb",
        j % 2 ? "#f4dbd4" : "#dbacba",
        -16 + Math.cos(a) * d * 0.49,
        y + 0.15,
        -5.2 + Math.sin(a) * d * 0.49,
        0.17,
        between(0.11, 0.24),
        0.17,
      );
    }
  }
  const flames = new THREE.Group();
  flames.name = "candleFlames";
  root.add(flames);
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5,
      x = -16 + 0.35 * Math.cos(a),
      z = -5.2 + 0.35 * Math.sin(a);
    shape("cyl", petals[i % 4], x, 2.8, z, 0.075, 0.4, 0.075);
    const flame = new THREE.Mesh(geometries.get("orb"), material(glow));
    flame.scale.set(0.085, 0.17, 0.085);
    flame.position.set(x, 3.06, z);
    flames.add(flame);
  }
  // Gift garden, picture pergola, letter tree and arcade kiosks.
  for (let i = 0; i < 7; i++) {
    const a = ((i + 1) * tau) / 8;
    gift(
      -25 + Math.cos(a) * 2.65,
      2.6 + Math.sin(a) * 1.9,
      between(0.53, 0.83),
      petals[i % 4],
    );
  }
  tree(-27, 1, 5.6, true);
  arch(-25, 5.5, 3.2, 3.2);
  pavilion(-31, -12, 3.6, "#68788d", 3.35);
  for (let i = 0; i < 3; i++) {
    const x = -33.2 + i * 2.2,
      z = -13.2;
    shape("box", wood, x, 1.48, z, 1.65, 2.4, 0.16);
    shape("box", brass, x, 1.7, z + 0.1, 1.31, 1.56, 0.1);
    shape(
      "box",
      ["#797ca1", "#ae8692", "#72968c"][i],
      x,
      1.7,
      z + 0.18,
      1.13,
      1.36,
      0.07,
    );
    shape("orb", "!#ffdca1", x + 0.23, 2.01, z + 0.23, 0.24, 0.24, 0.045);
    shape("gem", "#576981", x, 1.47, z + 0.24, 1.04, 0.68, 0.045);
  }
  tree(-22, -21.3, 7, true);
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9,
      x = -22 + Math.cos(a) * between(1.25, 2.3),
      z = -21.3 + Math.sin(a) * 1.7,
      h = between(2.1, 3.9);
    beam(v(x, h, z), v(x, h + 1.12, z), 0.018, brass);
    if (i % 3 === 0) lantern(x, h, z, 0.52);
    else
      shape(
        "box",
        "#eedac1",
        x,
        h,
        z,
        0.38,
        0.25,
        0.05,
        a * 0.28,
        0,
        between(-0.18, 0.18),
      );
  }
  for (let i = 0; i < 3; i++) {
    const x = -11 + i * 3.05,
      z = -25.5;
    shape("box", wood, x, 0.67, z, 2.65, 1.25, 1.65);
    shape("box", brass, x, 1.34, z, 2.75, 0.12, 1.73);
    for (const s of [-1, 1])
      shape("column", brass, x + s * 1.16, 2.1, z - 0.4, 0.13, 1.6, 0.13);
    shape("roof", petals[i], x, 2.95, z, 3.95, 0.82, 2.5, Math.PI / 4);
    for (let j = 0; j < 4; j++) {
      shape("orb", petals[(i + j) % 4], x - 0.75 + j * 0.48, 1.65, z, 0.32);
    }
  }
  // Canvas for the outdoor cinema, bench rows and a reflective garden pond.
  shape("box", wood, 6, 2.65, -28, 7.4, 4.66, 0.27);
  shape("box", "#d0c5c6", 6, 2.65, -27.83, 7.04, 4.25, 0.08);
  shape("orb", "#fff0ca", 7.59, 3.6, -27.75, 0.72, 0.72, 0.045);
  for (let i = 0; i < 5; i++)
    shape(
      "gem",
      ["#8585a4", "#9f9bb5"][i % 2],
      3.45 + i * 1.3,
      1.93,
      -27.75,
      1.8,
      between(0.9, 1.8),
      0.08,
    );
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 3; j++) bench(3.55 + j * 2.45, -24 + i * 1.55);
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(1, 72),
    new THREE.MeshPhysicalMaterial({
      color: "#507f91",
      roughness: 0.23,
      metalness: 0.26,
      clearcoat: 1,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.scale.set(6.45, 4.2, 1);
  water.position.set(20, 0.012, -23);
  root.add(water);
  for (let i = 0; i < 42; i++) {
    const a = (i * tau) / 42,
      x = 20 + Math.cos(a) * 6.48,
      z = -23 + Math.sin(a) * 4.24;
    shape(
      "leaf",
      stone,
      x,
      0.09,
      z,
      between(0.42, 0.74),
      0.32,
      between(0.4, 0.78),
    );
    if (i % 4 === 0) flowers(x, z, 9, 0.62);
  }
  for (let i = 0; i < 14; i++) {
    const a = random() * tau,
      r = between(0.25, 0.88),
      x = 20 + r * Math.cos(a) * 6,
      z = -23 + r * Math.sin(a) * 4;
    shape("cyl", "#789c86", x, 0.055, z, 0.48, 0.03, 0.44);
    if (i % 3 === 0) shape("leaf", "#edc6db", x, 0.13, z, 0.24, 0.17, 0.25);
  }
  const ripples = new THREE.Group();
  root.add(ripples);
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1, 48),
      new THREE.MeshBasicMaterial({
        color: "#a9bdcd",
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(20 + between(-3.4, 3.4), 0.075, -23 + between(-1.5, 1.5));
    ripples.add(m);
  }
  // Two circular rims, radial cable spokes and level gondolas.
  const wheel = new THREE.Group();
  wheel.name = "Ferris wheel";
  wheel.position.set(31, 6.1, -15);
  root.add(wheel);
  const rideMat = material(brass);
  for (const s of [-1, 1]) {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(5, 0.088, 7, 80),
      rideMat,
    );
    rim.position.z = s * 0.46;
    wheel.add(rim);
    for (const sign of [-1, 1])
      beam(
        v(31 + sign * 2.9, 0.1, -15 + s * 0.9),
        v(31, 6.1, -15 + s * 0.68),
        0.24,
        "#698186",
      );
  }
  const gondolas: THREE.Group[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12,
      x = 5 * Math.cos(a),
      y = 5 * Math.sin(a);
    for (const s of [-1, 1]) {
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(0.034, 0.034, 5, 5),
        rideMat,
      );
      spoke.position.set(x / 2, y / 2, s * 0.46);
      spoke.rotation.z = a - Math.PI * 0.5;
      wheel.add(spoke);
    }
    const car = new THREE.Group();
    if (i === 9) car.name = "ride-cabin";
    car.position.set(x, y, 0);
    wheel.add(car);
    gondolas.push(car);
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.47, 0.35, 0.48, 12),
      material(petals[i % 4]),
    );
    base.position.y = -0.82;
    car.add(base);
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(0.52, 0.24, 12),
      material("#e0c49f"),
    );
    canopy.position.y = -0.13;
    car.add(canopy);
    for (const side of [-1, 1]) {
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.52, 5),
        rideMat,
      );
      rod.position.set(side * 0.33, -0.43, 0);
      car.add(rod);
    }
    const bulb = new THREE.Mesh(geometries.get("orb"), material(glow));
    bulb.position.set(x, y, 0.5);
    bulb.scale.setScalar(0.16);
    wheel.add(bulb);
  }
  arch(29, -0.5, 3.6, 3.4);
  for (const s of [-1, 1]) {
    flowers(29 + s * 1.6, -0.3, 25, 0.78);
    lantern(29 + s * 1.55, 2.25, -0.5, 0.52);
  }
  cottage(20, 7.9, 3.65, "#685774");
  arch(20, 10, 2.1, 2.55);
  shape("ring", glow, 20, 1.6, 9.53, 0.52, 0.52, 0.52);
  bench(11, 19.35);
  flowers(9.35, 19.4, 22, 0.87);
  flowers(12.65, 19.4, 22, 0.87);
  lamp(13.3, 19.2, 2.2);
  for (const { geo, mat, transforms } of batches.values()) {
    const group = new THREE.InstancedMesh(geo, mat, transforms.length);
    transforms.forEach((matrix, i) => group.setMatrixAt(i, matrix));
    group.computeBoundingSphere();
    root.add(group);
  }
  function points(positions: number[], mat: THREE.PointsMaterial) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    const points = new THREE.Points(geometry, mat);
    root.add(points);
    return points;
  }
  points(
    lights,
    new THREE.PointsMaterial({
      map: glowTex,
      color: "#ffcf96",
      size: 0.9,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const sky: number[] = [];
  for (let i = 0; i < 750; i++) {
    const a = random() * tau,
      h = between(0.14, 1.55),
      r = between(75, 105);
    sky.push(
      r * Math.cos(a) * Math.cos(h),
      r * Math.sin(h),
      r * Math.sin(a) * Math.cos(h),
    );
  }
  const starfield = points(
    sky,
    new THREE.PointsMaterial({
      color: "#fff1d5",
      size: 0.18,
      transparent: true,
      opacity: 0.85,
      fog: false,
      map: glowTex,
      depthWrite: false,
    }),
  );
  const motes: number[] = [];
  for (let i = 0; i < 360; i++)
    motes.push(between(-35, 35), between(0.32, 3.9), between(-30, 28));
  const flies = points(
    motes,
    new THREE.PointsMaterial({
      map: glowTex,
      size: 0.26,
      transparent: true,
      color: "#ffdf8c",
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  // Paired wings share one instance batch. Each butterfly follows a short loop over a flower bed.
  const wings = new THREE.InstancedMesh(
    geometries.get("leaf")!,
    material("!#cab4f5"),
    28,
  );
  wings.frustumCulled = false;
  root.add(wings);
  const butterflyHomes = Array.from({ length: 14 }, (_, i) =>
    stations[i]
      .clone()
      .add(v(between(-2.8, 2.8), between(0.7, 1.7), between(-1.8, 1.8))),
  );
  const count = 264,
    fire = new Float32Array(count * 3),
    velocity: THREE.Vector3[] = [],
    colors: number[] = [];
  for (let i = 0; i < count; i++) {
    const a = random() * tau,
      b = Math.acos(between(-1, 1)),
      r = between(2.4, 4.4);
    velocity.push(
      v(
        Math.cos(a) * Math.sin(b) * r,
        Math.cos(b) * r,
        Math.sin(a) * Math.sin(b) * r,
      ),
    );
    const c = new THREE.Color(
      ["#ffb7bf", "#ffdaa1", "#afbaff"][Math.floor(i / 88)],
    );
    colors.push(c.r, c.g, c.b);
  }
  const fireworks = points(
    Array.from(fire),
    new THREE.PointsMaterial({
      map: glowTex,
      vertexColors: true,
      size: 0.63,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  fireworks.geometry.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(colors, 3),
  );
  fireworks.frustumCulled = false;
  function update(time: number, chapter: number) {
    butterflyHomes.forEach((home, i) => {
      const a = time * 0.63 + i * 2.1,
        flap = 0.34 + 0.6 * Math.sin(time * 12 + i);
      for (let j = 0; j < 2; j++) {
        const sign = j ? 1 : -1;
        dummy.position.set(
          home.x + Math.cos(a) * 0.64 + sign * 0.045,
          home.y + Math.sin(a * 1.7) * 0.22,
          home.z + Math.sin(a) * 0.42,
        );
        dummy.scale.set(0.14, 0.025, 0.12);
        dummy.rotation.set(0, -a, sign * flap);
        dummy.updateMatrix();
        wings.setMatrixAt(i * 2 + j, dummy.matrix);
      }
    });
    wings.instanceMatrix.needsUpdate = true;
    wheel.rotation.z = time * 0.08;
    gondolas.forEach((c) => {
      c.rotation.z = -wheel.rotation.z;
    });
    starfield.material.opacity = 0.78 + 0.12 * Math.sin(time * 0.55);
    flies.position.set(
      0.4 * Math.sin(time * 0.35),
      0.23 * Math.sin(time * 0.6),
      0.5 * Math.cos(time * 0.27),
    );
    ripples.children.forEach((r, i) => {
      const phase = (time * 0.24 + i * 0.21) % 1;
      r.scale.setScalar(0.24 + phase * 0.95);
      ((r as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity =
        0.4 * (1 - phase);
    });
    flames.children.forEach((f, i) => {
      f.scale.y = 0.16 + 0.025 * Math.sin(time * 9 + i);
    });
    fireworks.visible = chapter === 14;
    if (fireworks.visible) {
      const p = fireworks.geometry.attributes.position;
      for (let i = 0; i < count; i++) {
        const k = Math.floor(i / 88),
          phase = (time + k * 1.31) % 3.7,
          t = Math.min(phase, 2.6),
          originX = 1 + k * 12,
          originY = 11 + (k % 2) * 4;
        const d = velocity[i];
        p.setXYZ(
          i,
          originX + d.x * t,
          phase > 2.6 ? -50 : originY + d.y * t - 0.85 * t * t,
          -33 - k * 3 + d.z * t,
        );
      }
      p.needsUpdate = true;
    }
  }
  update(0, 0);
  return { stations, update, walls, root, flames, wheel, gondolas };
}
