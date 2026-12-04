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
  const [won, setWon] = useState(false);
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
    setWon(false);

    const count = items.length;
    const extraTurns = (5 + Math.floor(Math.random() * 4)) * 360;
    const target = rotation + extraTurns + Math.random() * 360;
    const winner = items[winnerIndex(target, count)];

    setRotation(target);

    window.setTimeout(() => {
      setSpinning(false);
      setWon(true);
      if (winner) setResult(winner);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(60);
      }
    }, SPIN_DURATION_MS + 50);
  };

  const listItems = source === "own" ? ownRecipes : EXTERNAL_RECIPES;

  return (
    <main className="app-shell">
      <div className="bg-scene" aria-hidden="true">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
      </div>
      <div className="grain" aria-hidden="true" />

      <header>
        <h1 className="brand">Glücksrad 🍀</h1>
      </header>

      <div className="segmented glass" role="tablist" aria-label="Rezeptquelle">
        {(["own", "external"] as RecipeSource[]).map((option) => (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={source === option}
            className={source === option ? "active" : ""}
            onClick={() => setSource(option)}
          >
            {SOURCE_LABELS[option]}
          </button>
        ))}
      </div>

      <div className={`wheel-stage glass${won ? " won" : ""}`}>
        <Wheel items={wheelItems} rotation={rotation} spinning={spinning} />
      </div>

      <button
        type="button"
        onClick={spin}
        disabled={filtered.length === 0 || spinning}
        className="btn-primary"
      >
        {spinning ? "Dreht …" : "Drehen!"}
      </button>

      <p className="hint">
        Quelle: {SOURCE_LABELS[source]} – {filtered.length} Rezepte
      </p>

      <div className="actions">
        <button type="button" onClick={() => setShowList(true)} className="btn-glass">
          📋 Rezepte verwalten
        </button>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          disabled={source !== "own"}
          className="btn-glass"
        >
          ＋ Neues Rezept
        </button>
      </div>

      {result && (
        <RecipeDetail
          recipe={result}
          onClose={() => {
            setResult(null);
            setWon(false);
          }}
        />
      )}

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
          className="modal-bg"
          onClick={() => setShowList(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Rezeptliste"
        >
          <div
            className="modal glass"
            onClick={(event) => event.stopPropagation()}
          >
            <h2>{SOURCE_LABELS[source]}</h2>
            {listItems.length === 0 ? (
              <p className="empty-note">
                Noch keine Rezepte. Füge über „＋ Neues Rezept“ eines hinzu.
              </p>
            ) : (
              <ul style={{ marginTop: "0.5rem" }}>
                {listItems.map((recipe) => (
                  <li key={recipe.id} className="list-item">
                    <span className="em">{recipe.emoji}</span>
                    <div className="meta">
                      <p className="t">{recipe.title}</p>
                      <p className="c">{recipe.category}</p>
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
                          className="btn-small"
                        >
                          Bearbeiten
                        </button>
                        <button
                          type="button"
                          aria-label={`${recipe.title} löschen`}
                          onClick={() => deleteRecipe(recipe.id)}
                          className="btn-small danger"
                        >
                          Löschen
                        </button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <div className="btn-row">
              <button
                type="button"
                onClick={() => setShowList(false)}
                className="btn-glass"
              >
                Schließen
              </button>
            </div>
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
