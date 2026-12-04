import { defaults, type Config } from "./story";
export function normalizeConfig(input: unknown): Config {
  if (!input || typeof input !== "object") return defaults;
  const data = input as Record<string, unknown>,
    result = { ...defaults };
  for (const k of [
    "recipient",
    "creator",
    "songTitle",
    "song",
    "girl",
    "boy",
    "finalLetter",
    "chest",
    "video",
    "voice",
    "lipSync",
    "captions",
  ] as const) {
    const value = data[k];
    if (typeof value === "string" && value.trim()) result[k] = value;
  }
  if (Array.isArray(data.letters)) {
    const letters = data.letters.filter(
      (x): x is string => typeof x === "string" && !!x.trim(),
    );
    if (letters.length) result.letters = letters;
  }
  if (Array.isArray(data.gifts)) {
    const inputGifts = data.gifts;
    result.gifts = defaults.gifts.map((v, i) =>
      typeof inputGifts[i] === "string" && inputGifts[i] ? inputGifts[i] : v,
    );
  }
  if (Array.isArray(data.memories)) {
    const memories = data.memories
      .filter(
        (x) =>
          x && typeof x.title === "string" && typeof x.description === "string",
      )
      .map((x) => ({
        title: x.title,
        description: x.description,
        image: typeof x.image === "string" ? x.image : "",
        audio: typeof x.audio === "string" ? x.audio : "",
      }));
    if (memories.length) result.memories = memories;
  }
  if (Array.isArray(data.quiz)) {
    const quiz = data.quiz.filter(
      (x) =>
        x &&
        typeof x.question === "string" &&
        Array.isArray(x.answers) &&
        x.answers.every((a: unknown) => typeof a === "string") &&
        Number.isInteger(x.correct) &&
        x.correct >= 0 &&
        x.correct < x.answers.length,
    );
    if (quiz.length) result.quiz = quiz;
  }
  if (Array.isArray(data.disabledChapters))
    result.disabledChapters = data.disabledChapters.filter(
      (i) => Number.isInteger(i) && i >= 4 && i <= 13,
    ) as Config["disabledChapters"];
  return result;
}
