export default function CoupleMessageEditor({
  coupleMessageFields = [],
  editorData = {},
  updateCoupleMessageField,
  toggleFieldVisibility,
  handleCoupleImageUpload,
  handleCoupleMessageImageUpload,
  // handleReplaceCoupleMessageImage,
  removeCoupleMessageImage,
}) {
  const hiddenFields = Array.isArray(editorData.hiddenFields)
    ? editorData.hiddenFields
    : [];

  const renderField = (field) => {
    const name = field.name || field.key || field;
    const isHidden = hiddenFields.includes(name);
    const label =
      field.label ||
      name
        .replace(/([A-Z])/g, " $1")
        .replace(/_/g, " ")
        .replace(/^./, (str) => str.toUpperCase());
    const type = field.type || "text";

    if (type === "image") {
      const imageKey = name.includes(".") ? name.split(".")[1] : name;
      const previewImage = name.includes(".")
        ? editorData?.coupleMessageImages?.[imageKey]
        : editorData?.[name] || editorData?.[imageKey];

      return (
        <div
          key={name}
          className={`group space-y-3 transition-opacity ${isHidden ? "opacity-50" : ""}`}
        >
          <div className="flex items-center gap-3">
            <label className="block text-sm font-semibold text-slate-800">
              {label}
            </label>
            <button
              type="button"
              onClick={() => toggleFieldVisibility(name)}
              className="text-xs text-slate-500 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
              {isHidden ? "Show" : "Remove"}
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-32 h-24 rounded-lg border border-slate-200 overflow-hidden bg-slate-100 flex items-center justify-center">
              {previewImage ? (
                <img
                  src={previewImage}
                  alt={label}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[10px] text-slate-400 text-center">
                  No Image
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className="inline-flex cursor-pointer items-center rounded-xl bg-[#861E1D] px-4 py-2 text-sm font-normal text-white hover:bg-[#6f191c]">
                {previewImage ? "Change Image" : "Choose File"}

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleCoupleImageUpload(e, imageKey, name)}
                  className="hidden"
                />
              </label>

              <p className="text-xs text-slate-500">
                {previewImage ? "Image uploaded successfully ✓" : "No file selected"}
              </p>
            </div>
          </div>
        </div>
      );
    }

    const value = editorData[name] || "";

    if (name === "coupleMessageCarouselImages") {
      return (
        <div
          key={name}
          className={`group space-y-2 transition-opacity ${isHidden ? "opacity-50" : ""}`}
        >
          <div className="flex items-center gap-3">
            <label className="block text-sm font-semibold text-slate-800 font-georgia">
              {label}
            </label>
            <button
              type="button"
              onClick={() => toggleFieldVisibility(name)}
              className="text-xs text-slate-500 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
              {isHidden ? "Show" : "Remove"}
            </button>
          </div>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleCoupleMessageImageUpload}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-2 text-sm text-slate-900 cursor-pointer"
          />
          <label className="block text-[11px] font-normal text-slate-600 font-georgia">
            Please upload minimum 7 couple images
          </label>
          {(Array.isArray(editorData.coupleMessageCarouselImages)
            ? editorData.coupleMessageCarouselImages
            : []
          ).length > 0 && (
            <div className="flex flex-wrap gap-3">
              {(Array.isArray(editorData.coupleMessageCarouselImages)
                ? editorData.coupleMessageCarouselImages
                : []
              ).map((image, index) => {
                const src =
                  typeof image === "string"
                    ? image
                    : image?.image || image?.src || "";
                return (
                  <div
                    key={index}
                    className="w-30 rounded-2xl border border-slate-200 bg-white p-2"
                  >
                    {src ? (
                      <img
                        src={src}
                        alt={`Carousel ${index + 1}`}
                        className="h-20 w-full rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-full items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-500">
                        No image
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removeCoupleMessageImage(index)}
                      className="mt-2 w-full text-xs font-semibold text-rose-600 cursor-pointer"
                    >
                      Remove
                    </button>
                   
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    return (
      <div
        key={name}
        className={`group space-y-2 transition-opacity ${isHidden ? "opacity-50" : ""}`}
      >
        <div className="flex items-center gap-3">
          <label className="block text-sm font-semibold text-slate-800 font-georgia">
            {label}
          </label>
          <button
            type="button"
            onClick={() => toggleFieldVisibility(name)}
            className="text-xs text-slate-500 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
          >
            {isHidden ? "Show" : "Remove"}
          </button>
        </div>
        {type === "textarea" ? (
          <textarea
            rows={3}
            value={value}
            onChange={(event) =>
              updateCoupleMessageField(name, event.target.value)
            }
            className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        ) : (
          <input
            type={type === "date" ? "date" : "text"}
            value={value}
            onChange={(event) =>
              updateCoupleMessageField(name, event.target.value)
            }
            className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {coupleMessageFields.length > 0 ? (
        coupleMessageFields.map((field) => renderField(field))
      ) : (
        <p className="text-sm text-slate-500">
          No couple message fields are available yet.
        </p>
      )}
    </div>
  );
}
