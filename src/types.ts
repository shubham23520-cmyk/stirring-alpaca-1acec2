export type ImageFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export interface ProcessedFile {
  id: string;
  name: string;
  originalSize: number;
  originalType: string;
  originalWidth?: number;
  originalHeight?: number;
  
  currentWidth: number;
  currentHeight: number;
  currentFormat: ImageFormat;
  currentQuality: number; // 0 to 1
  targetMaxKB?: number; // target size in KB (optional)

  // Applied image adjustments
  brightness: number; // -100 to 100
  contrast: number; // -100 to 100
  sharpness: boolean;
  blackAndWhite: boolean;
  transparentBgToWhite: boolean;
  whiteBgToTransparent: boolean;
  blurBackground: boolean;
  
  rotation: number; // 0, 90, 180, 270
  flipHorizontal: boolean;
  flipVertical: boolean;

  // Cropping boundaries (percentages 0 to 1)
  cropX?: number;
  cropY?: number;
  cropW?: number;
  cropH?: number;

  // Processed Output state
  processedDataUrl?: string; // Data URL of the processed image
  processedSize?: number; // Size in bytes
  processedWidth?: number;
  processedHeight?: number;
  
  previewUrl: string; // Original or current preview URL
  status: 'idle' | 'processing' | 'success' | 'error';
  errorMessage?: string;
}

export interface Preset {
  id: string;
  category: 'govt' | 'social' | 'custom' | 'signature';
  label: string;
  width: number;
  height: number;
  unit: 'px' | 'cm' | 'mm' | 'in';
  description?: string;
  aspectRatioLocked?: boolean;
}

export interface SEOPageTemplate {
  slug: string;
  title: string;
  heading: string;
  metaDesc: string;
  introText: string;
  targetKB?: number;
  defaultCategory?: 'govt' | 'compress' | 'signature' | 'convert' | 'pdf';
  defaultTab?: string;
  formatFrom?: string;
  formatTo?: string;
}
