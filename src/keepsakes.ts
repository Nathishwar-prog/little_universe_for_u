import * as T from "three";
export function makeKeepsakes(
  scene: T.Scene,
  player: T.Group,
  friend: T.Group,
) {
  const hats: T.Group[] = [];
  const glasses: T.Group[] = [];
  for (const [i, body] of [player, friend].entries()) {
    const hat = new T.Group();
    const cone = new T.Mesh(
      new T.ConeGeometry(0.14, 0.32, 28),
      new T.MeshStandardMaterial({ color: i ? "#c4a5d6" : "#efa48c" }),
    );
    hat.add(cone);
    hat.position.set(0, i ? 1.94 : 1.8, 0);
    const top = new T.Mesh(
      new T.SphereGeometry(0.037, 10, 8),
      new T.MeshStandardMaterial({ color: "#ffdba2" }),
    );
    top.position.y = 0.16;
    hat.add(top);
    body.add(hat);
    hat.visible = false;
    hats.push(hat);
    const specs = new T.Group(),
      rim = new T.MeshStandardMaterial({
        color: "#d6b77f",
        metalness: 0.6,
        roughness: 0.32,
      });
    for (const side of [-1, 1]) {
      const lens = new T.Mesh(
        new T.CircleGeometry(0.048, 20),
        new T.MeshStandardMaterial({ color: "#263241", metalness: 0.4 }),
      );
      lens.position.x = side * 0.059;
      specs.add(lens);
      const ring = new T.Mesh(new T.TorusGeometry(0.049, 0.006, 6, 24), rim);
      ring.position.x = lens.position.x;
      specs.add(ring);
    }
    specs.position.set(0, i ? 1.65 : 1.49, 0.102);
    body.add(specs);
    specs.visible = false;
    glasses.push(specs);
  }
  const bunch = new T.Group();
  const stem = new T.MeshStandardMaterial({ color: "#739b73" });
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      x = Math.sin(a) * 0.085,
      z = Math.cos(a) * 0.08,
      y = 0.28 + 0.035 * Math.sin(i);
    const rod = new T.Mesh(new T.CylinderGeometry(0.008, 0.009, y, 6), stem);
    rod.position.set(x / 2, y / 2, z / 2);
    rod.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      new T.Vector3(x, y, z).normalize(),
    );
    bunch.add(rod);
    for (let j = 0; j < 5; j++) {
      const petal = new T.Mesh(
        new T.SphereGeometry(0.032, 7, 6),
        new T.MeshStandardMaterial({ color: i % 2 ? "#e7979a" : "#edc48e" }),
      );
      petal.position.set(
        x + 0.028 * Math.sin(j * 1.26),
        y,
        z + 0.028 * Math.cos(j * 1.26),
      );
      bunch.add(petal);
    }
  }
  bunch.position.set(-0.25, 1, 0.3);
  friend.add(bunch);
  bunch.visible = false;
  const curtain = new T.Mesh(
    new T.PlaneGeometry(7, 3.8),
    new T.MeshStandardMaterial({
      color: "#52746c",
      side: T.DoubleSide,
      roughness: 0.95,
    }),
  );
  curtain.position.set(29, 1.8, -0.54);
  curtain.visible = false;
  scene.add(curtain);
  const stars = new T.Group();
  curtain.add(stars);
  for (let i = 0; i < 70; i++) {
    const star = new T.Mesh(
      new T.OctahedronGeometry(0.015 + (i % 4) * 0.009),
      new T.MeshBasicMaterial({ color: "#efd5a3" }),
    );
    star.position.set(
      Math.sin(i * 31.72) * 3.4,
      Math.cos(i * 72.31) * 1.8,
      0.024,
    );
    stars.add(star);
  }
  return {
    bouquet: (show: boolean) => {
      bunch.visible = show;
    },
    accessory: (v: string) => {
      hats.forEach((h) => (h.visible = v === "Birthday hats"));
      glasses.forEach((g) => (g.visible = v === "Sunglasses"));
    },
    backdrop: (v: string) => {
      curtain.visible = v !== "Garden";
      curtain.material.color.set(
        v === "Midnight stars" ? "#242841" : "#5b7464",
      );
    },
  };
}
