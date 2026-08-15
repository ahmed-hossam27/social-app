// Resizes/compresses an image client-side before upload. Phone camera
// photos are often 3-8MB, which is what was making "post with image"
// feel slow — shrinking to a sane max dimension + JPEG quality cuts that
// down dramatically with barely any visible quality loss for a feed photo.
export function compressImage(
  file,
  { maxWidth = 1600, maxHeight = 1600, quality = 0.82 } = {},
) {
  return new Promise((resolve) => {
    // Skip animated formats (compression would flatten to a single frame)
    // and anything already small enough that compressing isn't worth it.
    if (file.type === "image/gif" || file.size < 300 * 1024) {
      resolve(file);
      return;
    }

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      let { width, height } = img;
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(objectUrl);

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            // Compression didn't actually help — just use the original.
            resolve(file);
            return;
          }
          resolve(
            new File([blob], file.name.replace(/\.\w+$/, ".jpg"), {
              type: "image/jpeg",
            }),
          );
        },
        "image/jpeg",
        quality,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file); // fall back to the original on any decode failure
    };

    img.src = objectUrl;
  });
}
