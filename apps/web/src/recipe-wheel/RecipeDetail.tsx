import type { Recipe } from "./types";
import { SOURCE_LABELS } from "./types";

export function RecipeDetail({
  recipe,
  onClose,
}: {
  recipe: Recipe;
  onClose: () => void;
}) {
  return (
    <div
      className="modal-bg"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={recipe.title}
    >
      <div className="modal card" onClick={(event) => event.stopPropagation()}>
        <div className="recipe-head">
          <span className="recipe-emoji">{recipe.emoji}</span>
          <div>
            <h2 className="recipe-title">{recipe.title}</h2>
            <p className="recipe-cat">{recipe.category}</p>
            <span className="badge">{SOURCE_LABELS[recipe.source]}</span>
          </div>
        </div>

        {recipe.summary && (
          <p style={{ marginTop: "0.9rem", fontSize: "0.92rem", color: "var(--muted)", lineHeight: 1.5 }}>
            {recipe.summary}
          </p>
        )}

        {recipe.ingredients.length > 0 && (
          <>
            <h3>Zutaten</h3>
            <ul className="ingredient-list">
              {recipe.ingredients.map((ingredient) => (
                <li key={ingredient}>
                  <span className="dot" />
                  {ingredient}
                </li>
              ))}
            </ul>
          </>
        )}

        {recipe.steps.length > 0 && (
          <>
            <h3>Zubereitung</h3>
            <ol className="step-list">
              {recipe.steps.map((step, index) => (
                <li key={step}>
                  <span className="num">{index + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          </>
        )}

        <button type="button" onClick={onClose} className="btn-primary" style={{ marginTop: "1.4rem" }}>
          Fertig
        </button>
      </div>
    </div>
  );
}
