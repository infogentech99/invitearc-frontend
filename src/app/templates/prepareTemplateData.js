import { getTemplateFieldConfig } from "./templateLoader";

export const REMOVED_IMAGE_SRC =
  "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

export function prepareTemplateData(data, templateSlug) {
  const preparedData = { ...data };
  const fieldConfig = getTemplateFieldConfig(templateSlug);
  const fields = [
    ...(fieldConfig?.detailFields || []),
    ...(fieldConfig?.coupleMessageFields || []),
    ...(fieldConfig?.IvoryTabFields || []),
  ];

  const editableTextFields = fields
    .filter(
      (field) =>
        (field.type === "text" || field.type === "textarea") &&
        !/(link|url|date|number|mode)/i.test(field.name),
    )
    .map((field) => field.name);

  editableTextFields.push(
    "marriageCountdownTitle",
    "marriageCountdownDescription",
  );

  for (const fieldName of editableTextFields) {
    const value = preparedData[fieldName];
    if (typeof value === "string" && value.trim() === "") {
      // Keep template fallback copy from replacing an intentionally blank field.
      preparedData[fieldName] = " ";
    }
  }

  const editableImageFields = (fieldConfig?.coupleMessageFields || [])
    .filter((field) => field.type === "image" && typeof field.name === "string")
    .map((field) => field.name);

  for (const fieldName of editableImageFields) {
    const fieldValue = fieldName
      .split(".")
      .reduce((value, key) => value?.[key], preparedData);

    if (typeof fieldValue !== "string" || fieldValue.trim() !== "") continue;

    const [rootKey, ...nestedKeys] = fieldName.split(".");
    if (nestedKeys.length === 0) {
      // The global preview style hides this transparent marker image.
      preparedData[rootKey] = REMOVED_IMAGE_SRC;
      continue;
    }

    const nestedFieldName = nestedKeys.join(".");
    preparedData[rootKey] = {
      ...(preparedData[rootKey] || {}),
      [nestedFieldName]: REMOVED_IMAGE_SRC,
    };
  }

  return preparedData;
}
