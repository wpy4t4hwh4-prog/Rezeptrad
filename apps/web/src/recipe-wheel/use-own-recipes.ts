import { useCallback, useEffect, useState } from "react";

import type { Recipe } from "./types";
import { createId, loadOwnRecipes, saveOwnRecipes } from "./storage";

export function useOwnRecipes(): {
  ownRecipes: Recipe[];
  addRecipe: (data: Omit<Recipe, "id" | "source" | "createdAt">) => void;
  updateRecipe: (id: string, data: Omit<Recipe, "id" | "source" | "createdAt">) => void;
  deleteRecipe: (id: string) => void;
} {
  const [ownRecipes, setOwnRecipes] = useState<Recipe[]>([]);

  useEffect(() => {
    setOwnRecipes(loadOwnRecipes());
  }, []);

  const persist = useCallback((next: Recipe[]) => {
    setOwnRecipes(next);
    saveOwnRecipes(next);
  }, []);

  const addRecipe = useCallback(
    (data: Omit<Recipe, "id" | "source" | "createdAt">) => {
      persist([
        ...ownRecipes,
        { ...data, id: createId(), source: "own", createdAt: Date.now() },
      ]);
    },
    [ownRecipes, persist],
  );

  const updateRecipe = useCallback(
    (id: string, data: Omit<Recipe, "id" | "source" | "createdAt">) => {
      persist(
        ownRecipes.map((recipe) =>
          recipe.id === id
            ? { ...recipe, ...data, id: recipe.id, source: "own" as const, createdAt: recipe.createdAt }
            : recipe,
        ),
      );
    },
    [ownRecipes, persist],
  );

  const deleteRecipe = useCallback(
    (id: string) => {
      persist(ownRecipes.filter((recipe) => recipe.id !== id));
    },
    [ownRecipes, persist],
  );

  return { ownRecipes, addRecipe, updateRecipe, deleteRecipe };
}
