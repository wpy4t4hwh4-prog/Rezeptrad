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

  return (
    <div
      className="modal-bg"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={existing ? "Rezept bearbeiten" : "Neues Rezept"}
    >
      <div className="modal glass" onClick={(event) => event.stopPropagation()}>
        <h2>{existing ? "Rezept bearbeiten" : "Neues Rezept"}</h2>

        <div style={{ marginTop: "1rem" }}>
          <input
            className="field"
            placeholder="Titel"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <input
            className="field"
            placeholder="Emoji"
            value={emoji}
            maxLength={2}
            onChange={(event) => setEmoji(event.target.value)}
          />
          <select
            className="field"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {CATEGORIES.map((option) => (
              <option key={option} value={option} style={{ color: "#111827" }}>
                {option}
              </option>
            ))}
          </select>
          <input
            className="field"
            placeholder="Kurzbeschreibung"
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
          />
          <label className="field-label">Zutaten (eine pro Zeile)</label>
          <textarea
            className="field"
            value={ingredientsText}
            onChange={(event) => setIngredientsText(event.target.value)}
          />
          <label className="field-label">Zubereitung (ein Schritt pro Zeile)</label>
          <textarea
            className="field"
            style={{ minHeight: "8rem" }}
            value={stepsText}
            onChange={(event) => setStepsText(event.target.value)}
          />
        </div>

        <div className="btn-row">
          <button type="button" onClick={onClose} className="btn-glass">
            Abbrechen
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className="btn-primary"
          >
            Sichern
          </button>
        </div>
      </div>
    </div>
  );
}
