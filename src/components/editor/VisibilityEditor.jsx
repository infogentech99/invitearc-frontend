"use client";

export default function VisibilityEditor({
  sections = [],
  editorData = {},
  updateField,
}) {
  return (
    <div className="space-y-3">
      {sections.map(({ key, title, description }) => {
        const isVisible = editorData[key] !== false;

        return (
          <label
            key={key}
            className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <span>
              <span className="block font-semibold text-slate-900">{title}</span>
              <span className="mt-1 block text-xs text-slate-500">
                {description}
              </span>
            </span>
            <span className="relative inline-flex shrink-0 items-center">
              <input
                type="checkbox"
                checked={isVisible}
                onChange={(event) => updateField(key, event.target.checked)}
                className="peer sr-only"
                aria-label={`Show ${title}`}
              />
              <span className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-[#861E1D] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#861E1D]" />
              <span className="pointer-events-none absolute left-1 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
            </span>
          </label>
        );
      })}
    </div>
  );
}
