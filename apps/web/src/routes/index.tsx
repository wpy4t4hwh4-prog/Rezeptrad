import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { RecipeDetail } from "../recipe-wheel/RecipeDetail";
import { RecipeForm } from "../recipe-wheel/RecipeForm";
import { EXTERNAL_RECIPES } from "../recipe-wheel/seed-data";
import type { Recipe, RecipeSource } from "../recipe-wheel/types";
import { SOURCE_LABELS, winnerIndex } from "../recipe-wheel/types";
import { useOwnRecipes } from "../recipe-wheel/use-own-recipes";
import { Wheel } from "../recipe-wheel/Wheel";

const SPIN_DURATION_MS = 4500;

const Home = () => {
  const { ownRecipes, addRecipe, updateRecipe, deleteRecipe } = useOwnRecipes();
  const [source, setSource] = useState<RecipeSource>("own");
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [frozenItems, setFrozenItems] = useState<Recipe[]>([]);
  const [result, setResult] = useState<Recipe | null>(null);
  const [editing, setEditing] = useState<Recipe | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showList, setShowList] = useState(false);

  const filtered = useMemo(
    () =>
      [...(source === "own" ? ownRecipes : EXTERNAL_RECIPES)].sort((a, b) =>
        a.title.localeCompare(b.title, "de"),
      ),
    [source, ownRecipes],
  );

  const wheelItems = spinning ? frozenItems : filtered;

  const spin = () => {
    if (filtered.length === 0 || spinning) return;
    const items = filtered;
    setFrozenItems(items);
    setSpinning(true);
    setResult(null);

    const count = items.length;
    const extraTurns = (5 + Math.floor(Math.random() * 4)) * 360;
    const target = rotation + extraTurns + Math.random() * 360;
    const winner = items[winnerIndex(target, count)];

    setRotation(target);

    window.setTimeout(() => {
      setSpinning(false);
      if (winner) setResult(winner);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(60);
      }
    }, SPIN_DURATION_MS + 50);
  };

  const listItems = source === "own" ? ownRecipes : EXTERNAL_RECIPES;

  return (
    <main className="mx-auto flex min-h-full max-w-md flex-col items-center gap-5 p-4 pb-10">
      <header className="pt-2 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Glücksrad 🍀</h1>
      </header>

      <div className="flex w-full rounded-xl bg-gray-100 p-1" role="tablist" aria-label="Rezeptquelle">
        {(["own", "external"] as RecipeSource[]).map((option) => (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={source === option}
            onClick={() => setSource(option)}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors ${
              source === option ? "bg-white text-gray-900 shadow" : "text-gray-500"
            }`}
          >
            {SOURCE_LABELS[option]}
          </button>
        ))}
      </div>

      <Wheel items={wheelItems} rotation={rotation} spinning={spinning} />

      <button
        type="button"
        onClick={spin}
        disabled={filtered.length === 0 || spinning}
        className="w-full rounded-xl bg-blue-600 py-4 text-lg font-bold text-white shadow active:bg-blue-700 disabled:opacity-40"
      >
        {spinning ? "Dreht …" : "Drehen!"}
      </button>

      <p className="text-xs text-gray-500">
        Quelle: {SOURCE_LABELS[source]} – {filtered.length} Rezepte
      </p>

      <div className="flex w-full gap-3">
        <button
          type="button"
          onClick={() => setShowList(true)}
          className="flex-1 rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-800 active:bg-gray-200"
        >
          📋 Rezepte verwalten
        </button>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          disabled={source !== "own"}
          className="flex-1 rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-800 active:bg-gray-200 disabled:opacity-40"
        >
          ＋ Neues Rezept
        </button>
      </div>

      {result && <RecipeDetail recipe={result} onClose={() => setResult(null)} />}

      {showForm && (
        <RecipeForm
          existing={null}
          onClose={() => setShowForm(false)}
          onSave={(data) => {
            addRecipe(data);
            setShowForm(false);
          }}
        />
      )}

      {editing && (
        <RecipeForm
          existing={editing}
          onClose={() => setEditing(null)}
          onSave={(data) => {
            updateRecipe(editing.id, data);
            setEditing(null);
          }}
        />
      )}

      {showList && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center"
          onClick={() => setShowList(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Rezeptliste"
        >
          <div
            className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-gray-900">{SOURCE_LABELS[source]}</h2>
            {listItems.length === 0 ? (
              <p className="mt-4 text-sm text-gray-500">
                Noch keine Rezepte. Füge über „＋ Neues Rezept“ eines hinzu.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-gray-100">
                {listItems.map((recipe) => (
                  <li key={recipe.id} className="flex items-center gap-3 py-2.5">
                    <span className="text-2xl">{recipe.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {recipe.title}
                      </p>
                      <p className="text-xs text-gray-500">{recipe.category}</p>
                    </div>
                    {source === "own" && (
                      <>
                        <button
                          type="button"
                          aria-label={`${recipe.title} bearbeiten`}
                          onClick={() => {
                            setShowList(false);
                            setEditing(recipe);
                          }}
                          className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 active:bg-gray-200"
                        >
                          Bearbeiten
                        </button>
                        <button
                          type="button"
                          aria-label={`${recipe.title} löschen`}
                          onClick={() => deleteRecipe(recipe.id)}
                          className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 active:bg-red-100"
                        >
                          Löschen
                        </button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={() => setShowList(false)}
              className="mt-5 w-full rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-800 active:bg-gray-200"
            >
              Schließen
            </button>
          </div>
        </div>
      )}
    </main>
  );
};

export const Route = createFileRoute("/")({
  beforeLoad: ({ context }) => {
    const to = context.landingPath();

    if (to !== undefined && to !== "" && to !== "/") {
      // oxlint-disable-next-line typescript/only-throw-error -- TanStack Router's redirect is thrown, by design
      throw redirect({ href: to });
    }
  },
  component: Home,
});
