import { X } from "lucide-react";

export default function CoupleMessageEditor({
  coupleMessageFields = [],
  editorData = {},
  defaultImages = {},
  updateCoupleMessageField,
  handleCoupleImageUpload,
  handleCoupleMessageImageUpload,
  // handleReplaceCoupleMessageImage,
  removeCoupleMessageImage,
  scrollToPreview,
}) {
  const renderField = (field) => {
    const name = field.name || field.key || field;
    const label =
      field.label ||
      name
        .replace(/([A-Z])/g, " $1")
        .replace(/_/g, " ")
        .replace(/^./, (str) => str.toUpperCase());
    const type = field.type || "text";

    if (type === "image") {
      const imageKey = name.includes(".") ? name.split(".")[1] : name;
      const uploadedImage = name.includes(".")
        ? editorData?.coupleMessageImages?.[imageKey]
        : editorData?.[name] ?? editorData?.[imageKey];
      const defaultImage = field.defaultValue || defaultImages[name];
      const hasRemovedImage = uploadedImage === "";
      const hasUploadedImage = Boolean(uploadedImage);
      const previewImage = hasRemovedImage
        ? ""
        : uploadedImage || defaultImage;
      const removeImage = () => {
        if (name.includes(".")) {
          updateCoupleMessageField("coupleMessageImages", {
            ...editorData?.coupleMessageImages,
            [imageKey]: "",
          });
          return;
        }

        updateCoupleMessageField(name, "");
      };

      return (
        <div
          key={name}
          className="space-y-3"
          onClick={() => scrollToPreview(name)}
        >
          <div>
            <label className="block text-sm font-semibold text-slate-800">
              {label}
            </label>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative flex h-24 w-32 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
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
              {previewImage && (
                <button
                  type="button"
                  onClick={removeImage}
                  aria-label={`Remove ${label} from the invitation`}
                  title="Remove image from invitation"
                  className="absolute right-1 top-1 rounded-full border border-slate-200 bg-white/90 p-1 text-slate-700 shadow-sm transition hover:bg-white cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className="inline-flex cursor-pointer items-center rounded-xl bg-[#861E1D] px-4 py-2 text-sm font-normal text-white hover:bg-[#6f191c]">
                {hasUploadedImage ? "Change Image" : "Choose File"}

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleCoupleImageUpload(e, imageKey, name)}
                  className="hidden"
                />
              </label>

              <p className="text-xs text-slate-500">
                {hasRemovedImage
                  ? null
                  : hasUploadedImage
                    ? "Custom image uploaded"
                    : defaultImage
                      ? "Using template default image"
                      : "No file selected"}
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
          className="space-y-2"
          onClick={() => scrollToPreview(name)}
        >
          <div>
            <label className="block text-sm font-semibold text-slate-800 font-georgia">
              {label}
            </label>
          </div>
          {field.showHideToggle && ( 
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={editorData.showCoupleMessageCarouselImages !== false}
                onChange={(event) =>
                  updateCoupleMessageField(
                    "showCoupleMessageCarouselImages",
                    event.target.checked,
                  )
                }
                className="h-4 w-4 accent-[#861E1D]"
              />
              Show couple images on invitation
            </label>
          )}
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
                    className="relative w-30 rounded-2xl border border-slate-200 bg-white p-2"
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
                      aria-label={`Remove couple image ${index + 1}`}
                      title="Remove image"
                      className="absolute right-3 top-3 rounded-full border border-slate-200 bg-white/90 p-1 text-slate-700 shadow-sm transition hover:bg-white cursor-pointer"
                    >
                      <X size={14} />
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
        className="space-y-2"
        onClick={() => scrollToPreview(name)}
      >
        <div>
          <label className="block text-sm font-semibold text-slate-800 font-georgia">
            {label}
          </label>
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
