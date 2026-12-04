import type { Recipe } from "./types";

const STORAGE_KEY = "recipe-wheel.own-recipes.v1";

export function loadOwnRecipes(): Recipe[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Recipe[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOwnRecipes(recipes: Recipe[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
}

export function createId(): string {
  return `own-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
