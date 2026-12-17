"use client";

export default function CountdownEditor({
  editorData = {},
  updateCoupleMessageField,
  scrollToPreview,
  showDateVisibilityToggle = false,
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-2" onClick={() => scrollToPreview("title")}>
        <label className="block text-sm font-semibold text-slate-800 font-georgia">
          Marriage Countdown title
        </label>
        <input
          value={editorData.marriageCountdownTitle || ""}
          onChange={(event) =>
            updateCoupleMessageField(
              "marriageCountdownTitle",
              event.target.value,
            )
          }
          className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </div>


      <div className="space-y-2" onClick={() => scrollToPreview("timer")}>
        <label className="block text-sm font-semibold text-slate-800 font-georgia">
          Marriage Countdown target date
        </label>
        <input
          type="date"
          value={editorData.marriageCountdownDate || ""}
          onChange={(event) =>
            updateCoupleMessageField(
              "marriageCountdownDate",
              event.target.value,
            )
          }
          className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
        {showDateVisibilityToggle && (
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={editorData.showMarriageCountdownTimer !== false}
              onChange={(event) =>
                updateCoupleMessageField(
                  "showMarriageCountdownTimer",
                  event.target.checked,
                )
              }
              className="h-4 w-4 accent-[#861E1D]"
            />
            Show countdown date on invitation
          </label>
        )}
      </div>

      <div className="space-y-2" onClick={() => scrollToPreview("description")}>
        <label className="block text-sm font-semibold text-slate-800 font-georgia">
          Marriage Countdown description
        </label>
        <textarea
          rows={5}
          value={editorData.marriageCountdownDescription || ""}
          onChange={(event) =>
            updateCoupleMessageField(
              "marriageCountdownDescription",
              event.target.value,
            )
          }
          className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </div>
    </div>
  );
}
