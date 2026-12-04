import defaults from "../public/universe.json";
export type Config = typeof defaults;
export { defaults };
export const chapters = [
  [
    "The garden gate",
    "Open your invitation",
    "The lanterns are lit. Your little universe is ready.",
  ],
  [
    "The lantern path",
    "Read the signpost",
    "Follow the lights. Someone is waiting for you.",
  ],
  [
    "The birthday pavilion",
    "Discover your surprise",
    "A whole pavilion, dressed up for one birthday.",
  ],
  ["A song for you", "Watch the performance", "One song, sung just for you."],
  ["Make a wish", "Celebrate with cake", "A candle for the year ahead."],
  [
    "The gift garden",
    "Discover the gifts",
    "Seven ribbons, seven small surprises.",
  ],
  [
    "The memory museum",
    "Explore the exhibits",
    "A little gallery of things worth keeping.",
  ],
  ["The happiness tree", "Unfold a letter", "Pick a note from the branches."],
  ["The moonlight arcade", "Play a game", "Six ways to play under the stars."],
  [
    "The outdoor cinema",
    "Take a seat",
    "A private screening beneath the open sky.",
  ],
  ["The wishing lake", "Release a lantern", "Give your wish a little light."],
  ["The Ferris wheel", "Take a ride", "See the whole garden from above."],
  [
    "The photo booth",
    "Make a keepsake",
    "A portrait to take home from tonight.",
  ],
  [
    "The friendship room",
    "Unlock the door",
    "A little secret behind a moonlit door.",
  ],
  ["Fireworks hill", "Watch the finale", "The last page belongs to you."],
];
export function read<T>(key: string, fallback: T): T {
  try {
    return (
      JSON.parse(localStorage.getItem("universe." + key) || "null") ?? fallback
    );
  } catch {
    return fallback;
  }
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem("universe." + key, JSON.stringify(value));
  } catch {}
}

export const activeChapters = [0,1,2,3,4,10,14];
export const chapterNumber = (id:number) => activeChapters.indexOf(id)+1;
