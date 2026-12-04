import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { normalizeConfig } from "../src/config";
import { defaults } from "../src/story";
it("uses populated defaults for broken optional arrays and retains a personalized name", () => {
  const c = normalizeConfig({
    recipient: "Alex",
    memories: [],
    letters: null,
    quiz: [{}],
    disabledChapters: [0, 4, 99],
  });
  expect(c.recipient).toBe("Alex");
  expect(c.memories.length).toBeGreaterThan(0);
  expect(c.quiz).toEqual(defaults.quiz);
  expect(c.disabledChapters).toEqual([4]);
});
it.each(["girl", "boy"])("loads a self-contained rigged GLB for %s", (name) => {
  const bytes = readFileSync("public/models/" + name + ".glb");
  expect(bytes.toString("ascii", 0, 4)).toBe("glTF");
  expect(bytes.readUInt32LE(8)).toBe(bytes.length);
  const json = JSON.parse(
    bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12)),
  );
  expect(json.skins[0].joints.length).toBeGreaterThan(20);
  expect(
    json.images.every((i: { bufferView: number }) => i.bufferView >= 0),
  ).toBe(true);
  expect(json.animations.map((c: { name: string }) => c.name)).toEqual(
    expect.arrayContaining(["Idle", "Walk", "Run", "Sing", "Gift", "Sit"]),
  );
});
