import { useState } from "react";

import type { Recipe } from "./types";
import { CATEGORIES } from "./types";

function lines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function RecipeForm({
  existing,
  onSave,
  onClose,
}: {
  existing: Recipe | null;
  onSave: (recipe: Omit<Recipe, "id" | "source" | "createdAt">) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(existing?.title ?? "");
  const [summary, setSummary] = useState(existing?.summary ?? "");
  const [category, setCategory] = useState(existing?.category ?? "Hauptgericht");
  const [emoji, setEmoji] = useState(existing?.emoji ?? "🍽️");
  const [ingredientsText, setIngredientsText] = useState(
    existing?.ingredients.join("\n") ?? "",
  );
  const [stepsText, setStepsText] = useState(existing?.steps.join("\n") ?? "");

  const canSave = title.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    onSave({
      title: title.trim(),
      summary: summary.trim(),
      category,
      emoji: emoji.trim() || "🍽️",
      ingredients: lines(ingredientsText),
      steps: lines(stepsText),
    });
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={existing ? "Rezept bearbeiten" : "Neues Rezept"}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="text-lg font-bold text-gray-900">
          {existing ? "Rezept bearbeiten" : "Neues Rezept"}
        </h2>

        <div className="mt-4 space-y-3">
          <input
            className={inputClass}
            placeholder="Titel"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <input
            className={inputClass}
            placeholder="Emoji"
            value={emoji}
            maxLength={2}
            onChange={(event) => setEmoji(event.target.value)}
          />
          <select
            className={inputClass}
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {CATEGORIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <input
            className={inputClass}
            placeholder="Kurzbeschreibung"
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
          />
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500">
              Zutaten (eine pro Zeile)
            </label>
            <textarea
              className={`${inputClass} min-h-24`}
              value={ingredientsText}
              onChange={(event) => setIngredientsText(event.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500">
              Zubereitung (ein Schritt pro Zeile)
            </label>
            <textarea
              className={`${inputClass} min-h-32`}
              value={stepsText}
              onChange={(event) => setStepsText(event.target.value)}
            />
          </div>
        </div>

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-800 active:bg-gray-200"
          >
            Abbrechen
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className="flex-1 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white active:bg-blue-700 disabled:opacity-40"
          >
            Sichern
          </button>
        </div>
      </div>
    </div>
  );
}
