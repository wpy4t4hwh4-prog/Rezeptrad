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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={recipe.title}
    >
      <div
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          <span className="text-5xl">{recipe.emoji}</span>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-gray-900">{recipe.title}</h2>
            <p className="text-sm text-gray-500">{recipe.category}</p>
            <span className="mt-1 inline-block rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
              {SOURCE_LABELS[recipe.source]}
            </span>
          </div>
        </div>

        {recipe.summary && (
          <p className="mt-4 text-sm text-gray-800">{recipe.summary}</p>
        )}

        {recipe.ingredients.length > 0 && (
          <>
            <h3 className="mt-5 text-sm font-semibold tracking-wide text-gray-900 uppercase">
              Zutaten
            </h3>
            <ul className="mt-2 space-y-1">
              {recipe.ingredients.map((ingredient) => (
                <li key={ingredient} className="flex items-start gap-2 text-sm text-gray-800">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-400" />
                  {ingredient}
                </li>
              ))}
            </ul>
          </>
        )}

        {recipe.steps.length > 0 && (
          <>
            <h3 className="mt-5 text-sm font-semibold tracking-wide text-gray-900 uppercase">
              Zubereitung
            </h3>
            <ol className="mt-2 space-y-2">
              {recipe.steps.map((step, index) => (
                <li key={step} className="flex items-start gap-2 text-sm text-gray-800">
                  <span className="shrink-0 font-semibold text-gray-400">{index + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          </>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-blue-600 py-3 text-base font-semibold text-white active:bg-blue-700"
        >
          Fertig
        </button>
      </div>
    </div>
  );
}
