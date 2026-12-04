import { afterEach, describe, expect, test } from "bun:test";

import { OWN_SEED_RECIPES } from "./seed-data";
import { loadOwnRecipes } from "./storage";
import { segmentAngle, winnerIndex } from "./types";

afterEach(() => {
  window.localStorage.clear();
});

describe("wheel math", () => {
  test("segment angle divides the circle", () => {
    expect(segmentAngle(4)).toBe(90);
    expect(segmentAngle(0)).toBe(0);
  });

  test("winner index follows the pointer at the top", () => {
    expect(winnerIndex(0, 4)).toBe(3);
    expect(winnerIndex(90, 4)).toBe(2);
    expect(winnerIndex(360, 4)).toBe(3);
    expect(winnerIndex(725, 4)).toBe(2);
  });
});

describe("own recipe seeding", () => {
  test("first load seeds the user's cooking ideas", () => {
    const recipes = loadOwnRecipes();
    expect(recipes.length).toBe(OWN_SEED_RECIPES.length);
    expect(recipes.every((recipe) => recipe.source === "own")).toBe(true);
    expect(recipes.map((recipe) => recipe.title)).toContain("Linsendahl");
    expect(recipes.map((recipe) => recipe.title)).toContain("Gnocchi-Auflauf");
  });

  test("seeded recipes persist and are not reseeded", () => {
    const first = loadOwnRecipes();
    first.pop();
    window.localStorage.setItem(
      "recipe-wheel.own-recipes.v1",
      JSON.stringify(first),
    );
    expect(loadOwnRecipes().length).toBe(first.length);
  });
});
