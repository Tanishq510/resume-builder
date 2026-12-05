// Profile photos are normalised to one standard size before they're stored,
// so every template can rely on the same box and the PDF stays small.
//
// 35 × 45 mm is the passport/visa photo standard used across India, the
// UK, the EU and most of Asia, and the size most resume sites (Europass,
// Naukri, Novoresume) expect. We store it at 350 × 450 px (10 px per mm),
// which is sharp at print size and lands around 25–50 KB as JPEG.
export const PHOTO_WIDTH_PX = 350;
export const PHOTO_HEIGHT_PX = 450;
export const PHOTO_SIZE_LABEL = "35 × 45 mm (passport size)";

const MAX_INPUT_BYTES = 8 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_ACCEPT = ACCEPTED_TYPES.join(",");

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That file couldn't be read as an image."));
    };
    img.src = url;
  });
}

// Crops to the 7:9 passport ratio and resizes to PHOTO_WIDTH_PX ×
// PHOTO_HEIGHT_PX. For portrait shots taller than the ratio the crop is
// biased towards the top (heads sit in the upper third), otherwise centred.
export async function processPhoto(file: File): Promise<string> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new Error("Please upload a JPG, PNG or WebP image.");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("That image is over 8 MB — please pick a smaller one.");
  }

  const img = await loadImage(file);
  const targetRatio = PHOTO_WIDTH_PX / PHOTO_HEIGHT_PX;
  const srcRatio = img.naturalWidth / img.naturalHeight;

  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (srcRatio > targetRatio) {
    sw = img.naturalHeight * targetRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else if (srcRatio < targetRatio) {
    sh = img.naturalWidth / targetRatio;
    sy = (img.naturalHeight - sh) * 0.25;
  }

  const canvas = document.createElement("canvas");
  canvas.width = PHOTO_WIDTH_PX;
  canvas.height = PHOTO_HEIGHT_PX;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser couldn't process that image.");
  // JPEG has no alpha: paint white first so transparent PNGs don't go black.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, PHOTO_WIDTH_PX, PHOTO_HEIGHT_PX);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, PHOTO_WIDTH_PX, PHOTO_HEIGHT_PX);
  return canvas.toDataURL("image/jpeg", 0.85);
}
