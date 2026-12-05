export type RecipeSource = "own" | "external";

export interface Recipe {
  id: string;
  title: string;
  summary: string;
  ingredients: string[];
  steps: string[];
  category: string;
  emoji: string;
  source: RecipeSource;
  createdAt: number;
}

export const SOURCE_LABELS: Record<RecipeSource, string> = {
  own: "Meine Rezepte",
  external: "Fremde Gerichte",
};

export const CATEGORIES = [
  "Frühstück",
  "Vorspeise",
  "Hauptspeise",
  "Nachspeise",
];

/** Ordnet jede (auch ältere) Kategorie einem der vier Gänge zu. */
export function mealTypeOf(category: string): string {
  switch (category) {
    case "Frühstück":
      return "Frühstück";
    case "Dessert":
    case "Nachspeise":
      return "Nachspeise";
    case "Salat":
    case "Snack":
    case "Vorspeise":
      return "Vorspeise";
    default:
      return "Hauptspeise";
  }
}

export function segmentAngle(count: number): number {
  return count > 0 ? 360 / count : 0;
}

export function winnerIndex(finalRotation: number, count: number): number {
  if (count <= 0) return 0;
  const segment = segmentAngle(count);
  const raw = (270 - finalRotation) % 360;
  const pointerAngle = raw < 0 ? raw + 360 : raw;
  return Math.min(Math.floor(pointerAngle / segment), count - 1);
}
