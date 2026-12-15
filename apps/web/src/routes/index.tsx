import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";

import { RecipeDetail } from "../recipe-wheel/RecipeDetail";
import { RecipeForm } from "../recipe-wheel/RecipeForm";
import { EXTERNAL_RECIPES } from "../recipe-wheel/seed-data";
import type { Recipe, RecipeSource } from "../recipe-wheel/types";
import { CATEGORIES, SOURCE_LABELS, mealTypeOf, winnerIndex } from "../recipe-wheel/types";
import { useOwnRecipes } from "../recipe-wheel/use-own-recipes";
import { Wheel } from "../recipe-wheel/Wheel";

const SPIN_DURATION_MS = 4500;
const APP_VERSION = "2026-12-05 · cc77742 (volle Blob-Füllung, Orange-Rand, Farbwechsel je Dreh, schwarzer Zeiger)";

const Home = () => {
  const { ownRecipes, addRecipe, updateRecipe, deleteRecipe } = useOwnRecipes();
  const [source, setSource] = useState<RecipeSource>("own");
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [frozenItems, setFrozenItems] = useState<Recipe[]>([]);
  const [result, setResult] = useState<Recipe | null>(null);
  const [wonIndex, setWonIndex] = useState<number | null>(null);
  const [editing, setEditing] = useState<Recipe | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showList, setShowList] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [pool, setPool] = useState<Recipe[]>([]);
  const [meal, setMeal] = useState<string>("all");

  const filtered = useMemo(
    () =>
      [...(source === "own" ? ownRecipes : EXTERNAL_RECIPES)]
        .filter((r) => meal === "all" || mealTypeOf(r.category) === meal)
        .sort((a, b) => a.title.localeCompare(b.title, "de")),
    [source, ownRecipes, meal],
  );

  useEffect(() => {
    const shuffled = [...filtered].sort(() => Math.random() - 0.5);
    setPool(shuffled.slice(0, 20));
  }, [filtered]);

  const wheelItems = spinning ? frozenItems : pool;

  const spin = () => {
    if (pool.length === 0 || spinning) return;
    const items = pool;
    setFrozenItems(items);
    setSpinning(true);
    setResult(null);
    setWonIndex(null);

    const count = items.length;
    const extraTurns = (5 + Math.floor(Math.random() * 4)) * 360;
    const target = rotation + extraTurns + Math.random() * 360;
    const winIdx = winnerIndex(target, count);
    const winner = items[winIdx];

    setRotation(target);

    window.setTimeout(() => {
      setSpinning(false);
      setWonIndex(winIdx);
      if (winner) setResult(winner);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(60);
      }
    }, SPIN_DURATION_MS + 50);
  };

  const listItems = source === "own" ? ownRecipes : EXTERNAL_RECIPES;

  return (
    <main className="app-shell">
      <div className="topbar">
        <button
          type="button"
          className="burger"
          aria-label="Menü öffnen"
          aria-expanded={showMenu}
          onClick={() => setShowMenu(true)}
        >
          <i />
          <i />
          <i />
        </button>
        <h1 className="brand-top">
          speiserad<span className="brand-dot">.</span>
        </h1>
      </div>

      <button
        type="button"
        className="wheel-btn"
        onClick={spin}
        disabled={pool.length === 0 || spinning}
        aria-label="Drehen!"
      >
        <div className="wheel-halo" aria-hidden="true" />
        <Wheel
          items={wheelItems}
          rotation={rotation}
          spinning={spinning}
          winIndex={wonIndex}
        />
        <div className="wheel-pointer" aria-hidden="true" />
      </button>
      <p className="caption">
        {spinning
          ? "Dreht …"
          : `Zum Drehen tippen · ${pool.length}/${filtered.length} · ${SOURCE_LABELS[source]}`}
      </p>

      <div className="tabs-minimal tabs-under-wheel" role="tablist" aria-label="Rezeptquelle">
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

      <div className="filter-chips" role="group" aria-label="Nach Gang filtern">
        {(["all", ...CATEGORIES] as string[]).map((option) => (
          <button
            key={option}
            type="button"
            className={meal === option ? "active" : ""}
            onClick={() => setMeal(option)}
          >
            {option === "all" ? "alle" : option.toLowerCase()}
          </button>
        ))}
      </div>

      <ul className="pick-list" aria-label="Gerichte direkt auswählen">
        {filtered.map((recipe) => (
            <li key={recipe.id}>
              <button
                type="button"
                className="pick-row"
                onClick={() => setResult(recipe)}
              >
                <span className="em" aria-hidden="true">{recipe.emoji}</span>
                <span className="t">{recipe.title}</span>
                <span className="c">{recipe.category}</span>
              </button>
            </li>
          ))}
      </ul>

      {showMenu && (
        <div
          className="modal-bg menu-bg"
          onClick={() => setShowMenu(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Menü"
        >
          <div className="modal menu" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="menu-item"
              onClick={() => {
                setShowMenu(false);
                setShowList(true);
              }}
            >
              Rezepte verwalten
            </button>
            <button
              type="button"
              className="menu-item"
              disabled={source !== "own"}
              onClick={() => {
                setShowMenu(false);
                setEditing(null);
                setShowForm(true);
              }}
            >
              ＋ Neues Rezept
            </button>
            <Link to="/v2" className="menu-item" onClick={() => setShowMenu(false)}>
              v2 · shader-rad
            </Link>
            <p className="menu-foot">speiserad · stand {APP_VERSION}</p>
          </div>
        </div>
      )}

      {result && (
        <RecipeDetail
          recipe={result}
          onClose={() => {
            setResult(null);
            setWonIndex(null);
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
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <h2>{SOURCE_LABELS[source]}</h2>
            {listItems.length === 0 ? (
              <p className="empty-note">
                Noch keine Rezepte. Füge über „＋ Neues Rezept“ eines hinzu.
              </p>
            ) : (
              <ul style={{ marginTop: "0.8rem" }}>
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
                className="btn-line"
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
