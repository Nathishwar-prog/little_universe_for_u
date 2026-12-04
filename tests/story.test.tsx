import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Activity from "../src/Activity";
import Arcade from "../src/Arcade";
import { chapters, defaults, read, save } from "../src/story";
vi.mock("../src/Props", () => ({ default: () => null }));
vi.mock("../src/ArcadeProps", () => ({ default: () => null }));
const props = {
  cfg: defaults,
  engine: null,
  next: vi.fn(),
  close: vi.fn(),
  jump: vi.fn(),
  volume: 1,
  muted: false,
  gifts: [],
  collect: vi.fn(),
};
afterEach(() => {
  cleanup();
  localStorage.clear();
});
describe("birthday story", () => {
  it.each(chapters.map(([title], id) => [id, title] as const))(
    "opens chapter %i",
    (id, title) => {
      render(<Activity {...props} id={id} />);
      expect(screen.getByRole("heading", { name: title })).toBeTruthy();
      fireEvent.click(
        screen.getByRole("button", {
          name: id === 14 ? "Explore again" : "Continue the journey",
        }),
      );
      expect(props.next).toHaveBeenCalled();
    },
  );
  it("saves a wish locally, then deletes it", () => {
    render(<Activity {...props} id={10} />);
    fireEvent.change(screen.getByLabelText("Your birthday wish"), {
      target: { value: "More moonlit walks" },
    });
    fireEvent.click(screen.getByText("Release lantern"));
    expect(read("wish", "")).toBe("More moonlit walks");
    fireEvent.click(screen.getByText("Delete wish"));
    expect(read("wish", "")).toBe("");
  });
  it("completes the manual cake interaction", () => {
    render(<Activity {...props} id={4} />);
    for (const text of [
      "Light the candles",
      "Blow out candles",
      "Cut the cake",
    ])
      fireEvent.click(screen.getByText(text));
    expect(screen.getByText("The first slice is yours.")).toBeTruthy();
  });
  it("provides a hint and unlocks the secret room", () => {
    render(<Activity {...props} id={13} />);
    fireEvent.click(screen.getByText(defaults.quiz[0].answers[0]));
    expect(screen.getByRole("status").textContent).toContain("Hint");
    fireEvent.click(screen.getByText(defaults.quiz[0].answers[1]));
    expect(screen.getByText(defaults.letters[0])).toBeTruthy();
  });
  it("solves the image puzzle", () => {
    render(<Arcade cfg={defaults} />);
    fireEvent.click(screen.getByText("Picture puzzle"));
    for (const [a, b] of [
      [2, 0],
      [2, 1],
      [3, 2],
    ]) {
      fireEvent.click(screen.getByLabelText("Tile " + (a + 1)));
      fireEvent.click(screen.getByLabelText("Tile " + (b + 1)));
    }
    expect(screen.getByText("Picture complete!")).toBeTruthy();
  });
  it("recovers from corrupt progress and round trips valid progress", () => {
    localStorage.setItem("universe.chapter", "bad");
    expect(read("chapter", 0)).toBe(0);
    save("chapter", 7);
    expect(read("chapter", 0)).toBe(7);
  });
});
