import { ImageFormat, ProcessedFile } from '../types';

/**
 * Loads an image from a Data URL
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(new Error('Failed to load image: ' + e));
    img.src = src;
  });
}

/**
 * Converts a Blob to a Data URL
 */
export function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Iterative binary search to match an exact target KB file size.
 * Adjusts quality and, if necessary, downscales image to fit.
 */
export async function compressToKB(
  canvas: HTMLCanvasElement,
  format: ImageFormat,
  targetKB: number,
  maxIterations: number = 8
): Promise<{ blob: Blob; quality: number; width: number; height: number }> {
  let minQ = 0.01;
  let maxQ = 0.98;
  let quality = 0.8;
  let currentBlob: Blob | null = null;
  let bestBlob: Blob | null = null;
  let bestQuality = quality;
  
  const originalWidth = canvas.width;
  const originalHeight = canvas.height;
  let scale = 1.0;

  // Let's copy canvas for scaling modifications if needed
  const tempCanvas = document.createElement('canvas');
  const tempCtx = tempCanvas.getContext('2d')!;

  for (let iter = 0; iter < maxIterations; iter++) {
    // Apply downscaling if target is extremely small (like 10KB or 20KB) and original image is huge
    if (targetKB <= 20 && originalWidth * scale > 800 && iter === 0) {
      scale = Math.min(800 / originalWidth, 1.0);
    }
    
    const targetW = Math.round(originalWidth * scale);
    const targetH = Math.round(originalHeight * scale);

    tempCanvas.width = targetW;
    tempCanvas.height = targetH;
    tempCtx.clearRect(0, 0, targetW, targetH);
    tempCtx.drawImage(canvas, 0, 0, originalWidth, originalHeight, 0, 0, targetW, targetH);

    // Get blob at current quality
    const mimeType = format;
    currentBlob = await new Promise<Blob | null>((resolve) => {
      tempCanvas.toBlob((b) => resolve(b), mimeType, quality);
    });

    if (!currentBlob) break;

    const currentSizeKB = currentBlob.size / 1024;

    // Check if we meet target rules
    if (currentSizeKB <= targetKB) {
      // It's under target, so this is a candidate
      if (!bestBlob || currentSizeKB > bestBlob.size / 1024) {
        bestBlob = currentBlob;
        bestQuality = quality;
      }
      // Try to increase quality to fill up space up to target
      minQ = quality;
    } else {
      // It's too big, reduce quality
      maxQ = quality;
    }

    // Update quality for next round
    quality = (minQ + maxQ) / 2;

    // If quality is already extremely low and still too big, scale down further
    if (quality < 0.08 && currentSizeKB > targetKB && scale > 0.25) {
      scale = scale * 0.75;
      minQ = 0.01;
      maxQ = 0.95;
      quality = 0.5; // Reset quality for the smaller scale
    }
  }

  // Fallback if none is found below target
  if (!bestBlob && currentBlob) {
    bestBlob = currentBlob;
  }

  return {
    blob: bestBlob || new Blob(),
    quality: bestQuality,
    width: Math.round(originalWidth * scale),
    height: Math.round(originalHeight * scale),
  };
}

/**
 * Process a given ProcessedFile with canvas operations.
 */
export async function processImageFile(file: ProcessedFile): Promise<ProcessedFile> {
  try {
    const img = await loadImage(file.previewUrl);
    
    // 1. Setup Canvas with custom width & height
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get canvas 2D context.');
    }

    // Determine target size before rotation
    let targetWidth = file.currentWidth || img.naturalWidth || 300;
    let targetHeight = file.currentHeight || img.naturalHeight || 300;

    // Handle cropping first (we do simple percentage cropped canvas extraction)
    let srcX = 0;
    let srcY = 0;
    let srcW = img.naturalWidth;
    let srcH = img.naturalHeight;

    if (
      file.cropX !== undefined &&
      file.cropY !== undefined &&
      file.cropW !== undefined &&
      file.cropH !== undefined
    ) {
      srcX = file.cropX * img.naturalWidth;
      srcY = file.cropY * img.naturalHeight;
      srcW = file.cropW * img.naturalWidth;
      srcH = file.cropH * img.naturalHeight;
    }

    // Handle rotation dimensions shift
    const isRotated90 = file.rotation === 90 || file.rotation === 270;
    canvas.width = isRotated90 ? targetHeight : targetWidth;
    canvas.height = isRotated90 ? targetWidth : targetHeight;

    // Clear background
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set background defaults:
    // If output formatting is JPEG/JPG, let's fill background as white to prevent black artifacts from transparency
    if (file.currentFormat === 'image/jpeg' || file.transparentBgToWhite) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Translate and rotate canvas orientation
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);

    // Apply rotation
    const rad = (file.rotation * Math.PI) / 180;
    ctx.rotate(rad);

    // Apply horizontal / vertical flipping
    const scaleX = file.flipHorizontal ? -1 : 1;
    const scaleY = file.flipVertical ? -1 : 1;
    ctx.scale(scaleX, scaleY);

    // Draw the source image (or cropped portion of it) onto the canvas, fitting the target dimensions
    // We scale srcW and srcH onto targetWidth and targetHeight (mindful of coordinates relative to context translate)
    ctx.drawImage(
      img,
      srcX, srcY, srcW, srcH,
      -targetWidth / 2,
      -targetHeight / 2,
      targetWidth,
      targetHeight
    );
    ctx.restore();

    // 2. Perform pixel operations (Brightness, Contrast, Black & White filters, Background replacements)
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;

    const bVal = file.brightness; // -100 to 100
    const cVal = file.contrast;   // -100 to 100
    const factor = (259 * (cVal + 255)) / (255 * (259 - cVal));

    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];
      let a = data[i + 3];

      // Contrast adjust
      if (cVal !== 0) {
        r = factor * (r - 128) + 128;
        g = factor * (g - 128) + 128;
        b = factor * (b - 128) + 128;
      }

      // Brightness adjust
      if (bVal !== 0) {
        r += bVal;
        g += bVal;
        b += bVal;
      }

      // Transparent to White conversion (pre-filtered above, but useful for transparent inputs)
      if (file.transparentBgToWhite && a < 50) {
        r = 255;
        g = 255;
        b = 255;
        a = 255;
      }

      // White to Transparent Background conversion (great for signatures!)
      if (file.whiteBgToTransparent) {
        // Detect pixels close to pure white and clear them
        const brightnessScore = (r + g + b) / 3;
        if (brightnessScore > 215) {
          a = 0;
        }
      }

      // Black & White (Thresholding) filter for Signature Sharpness (turns grey lines into distinct black ink on clean white)
      if (file.blackAndWhite) {
        const grayscale = 0.299 * r + 0.587 * g + 0.114 * b;
        // signature threshold typically around 140-165
        const threshold = 150; 
        const bw = grayscale < threshold ? 0 : 255;
        r = bw;
        g = bw;
        b = bw;
        a = a < 30 ? 0 : 255; // Preserve original transparency bounds if any, else make solid
      }

      // Write back bounds
      data[i] = Math.min(255, Math.max(0, r));
      data[i + 1] = Math.min(255, Math.max(0, g));
      data[i + 2] = Math.min(255, Math.max(0, b));
      data[i + 3] = a;
    }

    ctx.putImageData(imgData, 0, 0);

    // Apply simple Laplacian sharpening if requested
    if (file.sharpness) {
      sharpenCanvas(ctx, canvas.width, canvas.height);
    }

    // Apply Background Blur emulation if requested
    if (file.blurBackground) {
      blurCanvas(ctx, canvas.width, canvas.height);
    }

    // 3. Output Compression & File Format Converter Block
    let finalBlob: Blob;
    let finalWidth = canvas.width;
    let finalHeight = canvas.height;
    let finalQuality = file.currentQuality;

    if (file.targetMaxKB && file.targetMaxKB > 0) {
      // Smart Auto-compress sizing
      const compressed = await compressToKB(
        canvas,
        file.currentFormat,
        file.targetMaxKB
      );
      finalBlob = compressed.blob;
      finalQuality = compressed.quality;
      finalWidth = compressed.width;
      finalHeight = compressed.height;
    } else {
      // Standard static compression
      finalBlob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((b) => resolve(b || new Blob()), file.currentFormat, file.currentQuality);
      });
    }

    const processedDataUrl = await blobToDataURL(finalBlob);

    return {
      ...file,
      processedDataUrl,
      processedSize: finalBlob.size,
      processedWidth: finalWidth,
      processedHeight: finalHeight,
      status: 'success',
      errorMessage: undefined,
    };
  } catch (error: any) {
    console.error('Image Processing Error: ', error);
    return {
      ...file,
      status: 'error',
      errorMessage: error?.message || 'Error occurred during image conversion.',
    };
  }
}

/**
 * Simple Laplacian sharpen kernel modification directly in Canvas
 */
function sharpenCanvas(ctx: CanvasRenderingContext2D, width: number, height: number) {
  try {
    const weights = [
       0, -0.5,  0,
      -0.5,  3.0, -0.5,
       0, -0.5,  0
    ];
    const side = Math.round(Math.sqrt(weights.length));
    const halfSide = Math.floor(side / 2);

    const srcData = ctx.getImageData(0, 0, width, height);
    const src = srcData.data;
    const dstData = ctx.createImageData(width, height);
    const dst = dstData.data;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const sy = y;
        const sx = x;
        const dstOff = (y * width + x) * 4;

        let r = 0, g = 0, b = 0, a = 0;
        for (let cy = 0; cy < side; cy++) {
          for (let cx = 0; cx < side; cx++) {
            const scy = Math.min(height - 1, Math.max(0, sy + cy - halfSide));
            const scx = Math.min(width - 1, Math.max(0, sx + cx - halfSide));
            const srcOff = (scy * width + scx) * 4;
            const wt = weights[cy * side + cx];

            r += src[srcOff] * wt;
            g += src[srcOff + 1] * wt;
            b += src[srcOff + 2] * wt;
            a += src[srcOff + 3] * wt;
          }
        }

        // Keep alpha unchanged from original
        const origOff = (y * width + x) * 4;
        dst[dstOff] = Math.min(255, Math.max(0, r));
        dst[dstOff + 1] = Math.min(255, Math.max(0, g));
        dst[dstOff + 2] = Math.min(255, Math.max(0, b));
        dst[dstOff + 3] = src[origOff + 3];
      }
    }
    ctx.putImageData(dstData, 0, 0);
  } catch (e) {
    console.error('Sharpening failed', e);
  }
}

/**
 * Simple Box Blur kernel filter for canvas background mock
 */
function blurCanvas(ctx: CanvasRenderingContext2D, width: number, height: number) {
  try {
    // 3x3 uniform blur blur matrix
    const w = 1 / 9;
    const weights = [
      w, w, w,
      w, w, w,
      w, w, w
    ];
    const side = 3;
    const halfSide = 1;

    const srcData = ctx.getImageData(0, 0, width, height);
    const src = srcData.data;
    const dstData = ctx.createImageData(width, height);
    const dst = dstData.data;

    // Standard high density pass passes
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const sy = y;
        const sx = x;
        const dstOff = (y * width + x) * 4;

        let r = 0, g = 0, b = 0, a = 0;
        for (let cy = 0; cy < side; cy++) {
          for (let cx = 0; cx < side; cx++) {
            const scy = Math.min(height - 1, Math.max(0, sy + cy - halfSide));
            const scx = Math.min(width - 1, Math.max(0, sx + cx - halfSide));
            const srcOff = (scy * width + scx) * 4;
            const wt = weights[cy * side + cx];

            r += src[srcOff] * wt;
            g += src[srcOff + 1] * wt;
            b += src[srcOff + 2] * wt;
            a += src[srcOff + 3] * wt;
          }
        }

        dst[dstOff] = Math.min(255, Math.max(0, r));
        dst[dstOff + 1] = Math.min(255, Math.max(0, g));
        dst[dstOff + 2] = Math.min(255, Math.max(0, b));
        dst[dstOff + 3] = src[dstOff + 3];
      }
    }
    ctx.putImageData(dstData, 0, 0);
  } catch (e) {
    console.error('Blur failed', e);
  }
}

/**
 * Automatic crop signature (removes surrounding blank white spaces from sign canvas)
 */
export async function autoCropSignatureData(srcDataUrl: string): Promise<{ cropX: number, cropY: number, cropW: number, cropH: number }> {
  try {
    const img = await loadImage(srcDataUrl);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    const w = canvas.width;
    const h = canvas.height;

    let minX = w, minY = h, maxX = 0, maxY = 0;
    let found = false;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3];

        // If the pixel is dark (ink) or not completely transparent
        // For signature on white background, we look for pixels that are NOT white (< 220 grey)
        const isNotWhite = (r + g + b) / 3 < 220;
        const isNotTransparent = a > 30;

        if (isNotTransparent && isNotWhite) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          found = true;
        }
      }
    }

    if (!found) {
      return { cropX: 0, cropY: 0, cropW: 1, cropH: 1 };
    }

    // Add some luxury padding (15px around signature boundaries)
    const padding = 15;
    const finalX = Math.max(0, minX - padding);
    const finalY = Math.max(0, minY - padding);
    const finalMaxX = Math.min(w, maxX + padding);
    const finalMaxY = Math.min(h, maxY + padding);

    const cropW = finalMaxX - finalX;
    const cropH = finalMaxY - finalY;

    return {
      cropX: finalX / w,
      cropY: finalY / h,
      cropW: cropW / w,
      cropH: cropH / h,
    };
  } catch (error) {
    console.error('Auto crop calculations failed:', error);
    return { cropX: 0, cropY: 0, cropW: 1, cropH: 1 };
  }
}
