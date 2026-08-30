export const maximumRepairPhotoBytes = 5 * 1024 * 1024;
export const maximumRepairPhotos = 3;
export const repairPhotoAccept = "image/jpeg,image/png,image/webp";

export const allowedRepairPhotoTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function getRepairPhotoValidationError(file: File) {
  if (!allowedRepairPhotoTypes.has(file.type)) {
    return `${file.name} must be a JPEG, PNG, or WebP image.`;
  }

  if (file.size <= 0) {
    return `${file.name} is empty.`;
  }

  if (file.size > maximumRepairPhotoBytes) {
    return `${file.name} is larger than 5 MB.`;
  }

  return null;
}
