import { useEffect, useState } from 'react';
import { CompanionId, ReminderCategory } from '../types/companion';

export const MARAN_STANDING_SRC = '/src/assets/images/arthur_standing_veshti_1795927428616.jpg';
export const MARAN_DRINKING_SRC = '/src/assets/images/arthur_drinking_veshti_1795927428083.jpg';
export const MARAN_HANDSFREE_SRC = '/src/assets/images/maran_handsfree_veshti_1795928742439.jpg';
export const MARAN_EYE_REST_SRC = '/src/assets/images/maran_eye_rest_veshti_1795928744040.jpg';
export const MARAN_POSTURE_SRC = '/src/assets/images/maran_posture_veshti_1795928747019.jpg';
export const MARAN_STRETCH_SRC = '/src/assets/images/maran_stretch_veshti_1795928749870.jpg';
export const MARAN_BREATH_SRC = '/src/assets/images/maran_breath_veshti_1795928750526.jpg';

export interface CutoutAssetPair {
  /** Neutral standing pose (holding bottle for water break walks) */
  standing: string;
  /** Drinking from water bottle — used ONLY for water break */
  drinking: string;
  /** Hands-free neutral standing/walking pose — used for non-water breaks */
  handsFree?: string;
  /** Break-specific action poses (no water bottle for non-water categories) */
  poses?: Partial<Record<ReminderCategory, string>>;
  label: string;
}

export const CUTOUT_COMPANION_ASSETS: Partial<Record<CompanionId, CutoutAssetPair>> = {
  maran: {
    standing: MARAN_STANDING_SRC,
    drinking: MARAN_DRINKING_SRC,
    handsFree: MARAN_HANDSFREE_SRC,
    poses: {
      water: MARAN_DRINKING_SRC,
      eyes: MARAN_EYE_REST_SRC,
      posture: MARAN_POSTURE_SRC,
      stretch: MARAN_STRETCH_SRC,
      breath: MARAN_BREATH_SRC,
      custom: MARAN_HANDSFREE_SRC,
    },
    label: 'Maran',
  },
  ananya: {
    standing: '/src/assets/images/ananya_standing_indian_1795927762887.jpg',
    drinking: '/src/assets/images/ananya_drinking_indian_1795927764099.jpg',
    label: 'Ananya',
  },
  wei: {
    standing: '/src/assets/images/wei_standing_chinese_1795927765883.jpg',
    drinking: '/src/assets/images/wei_drinking_chinese_1795927767805.jpg',
    label: 'Wei',
  },
  mei: {
    standing: '/src/assets/images/mei_standing_chinese_1795927768888.jpg',
    drinking: '/src/assets/images/mei_drinking_chinese_1795927770582.jpg',
    label: 'Mei',
  },
  leo: {
    standing: '/src/assets/images/leo_standing_modern_1795928090658.jpg',
    drinking: '/src/assets/images/leo_drinking_modern_1795928091904.jpg',
    label: 'Leo',
  },
  maya: {
    standing: '/src/assets/images/maya_standing_modern_1795928093882.jpg',
    drinking: '/src/assets/images/maya_drinking_modern_1795928094815.jpg',
    label: 'Maya',
  },
  bruno: {
    standing: '/src/assets/images/bruno_sitting_dog_1795928088109.jpg',
    drinking: '/src/assets/images/bruno_drinking_dog_1795928089315.jpg',
    label: 'Bruno',
  },
};

export function isCutoutCompanion(id: CompanionId): boolean {
  return Boolean(CUTOUT_COMPANION_ASSETS[id]);
}

const cutoutCache = new Map<string, Promise<string>>();
const resolvedCutoutCache = new Map<string, string>();

export function getTransparentCutout(src: string, maxHeight = 680): Promise<string> {
  const cacheKey = `${src}::${maxHeight}`;
  const existing = cutoutCache.get(cacheKey);
  if (existing) return existing;

  const task = new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const scale = Math.min(1, maxHeight / img.naturalHeight);
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolvedCutoutCache.set(cacheKey, src);
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;

        let minX = width;
        let minY = height;
        let maxX = 0;
        let maxY = 0;

        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            const maxRB = r > b ? r : b;
            const greenExcess = g - maxRB;

            // Remove solid chroma-key green background and green floor shadow
            if (greenExcess > 36 && g > 55) {
              data[i + 3] = 0;
              continue;
            }

            if (greenExcess > 11 && g > 48) {
              // Smooth anti-aliased edge feathering + green spill suppression
              const alphaFactor = 1 - (greenExcess - 11) / 25;
              const nextAlpha = Math.max(0, Math.min(255, Math.round(255 * alphaFactor)));
              data[i + 3] = nextAlpha;
              // Neutralize green fringe so hair, veshti, and water bottle have crisp edges
              data[i + 1] = Math.min(g, maxRB + 4);
            } else if (greenExcess > 5) {
              // Subtle despill on clear bottle highlights & edge bounce
              data[i + 1] = Math.min(g, maxRB + 5);
            }

            if (data[i + 3] > 28) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);

        // Tightly crop transparent margins with small balanced padding
        if (maxX > minX && maxY > minY) {
          const pad = 8;
          const sx = Math.max(0, minX - pad);
          const sy = Math.max(0, minY - pad);
          const sw = Math.min(width - sx, maxX - minX + 1 + pad * 2);
          const sh = Math.min(height - sy, maxY - minY + 1 + pad * 2);

          const out = document.createElement('canvas');
          out.width = sw;
          out.height = sh;
          const outCtx = out.getContext('2d');
          if (outCtx) {
            outCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
            const url = out.toDataURL('image/png');
            resolvedCutoutCache.set(cacheKey, url);
            resolve(url);
            return;
          }
        }

        const fallbackUrl = canvas.toDataURL('image/png');
        resolvedCutoutCache.set(cacheKey, fallbackUrl);
        resolve(fallbackUrl);
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });

  cutoutCache.set(cacheKey, task);
  return task;
}

export function useTransparentCutout(src: string, maxHeight = 680): string | null {
  const cacheKey = `${src}::${maxHeight}`;
  const [dataUrl, setDataUrl] = useState<string | null>(
    () => resolvedCutoutCache.get(cacheKey) ?? null
  );

  useEffect(() => {
    let active = true;
    const cached = resolvedCutoutCache.get(cacheKey);
    if (cached) {
      setDataUrl(cached);
      return;
    }

    getTransparentCutout(src, maxHeight)
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [cacheKey, src, maxHeight]);

  return dataUrl;
}
