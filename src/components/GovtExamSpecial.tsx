import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, AlertCircle, Sparkles, Image, Check } from 'lucide-react';
import { ProcessedFile, Preset } from '../types';

export const GOVT_PRESETS: Preset[] = [
  {
    id: 'ssc-photo',
    category: 'govt',
    label: 'SSC Photograph',
    width: 3.5,
    height: 4.5,
    unit: 'cm',
    description: '3.5 x 4.5 cm, strictly 20KB - 50KB, white backdrop.',
    aspectRatioLocked: true,
  },
  {
    id: 'ssc-signature',
    category: 'signature',
    label: 'SSC Signature',
    width: 3.5,
    height: 1.5,
    unit: 'cm',
    description: '3.5 x 1.5 cm, strictly 10KB - 20KB, black ink preference.',
    aspectRatioLocked: true,
  },
  {
    id: 'upsc-photo',
    category: 'govt',
    label: 'UPSC Photo',
    width: 3.5,
    height: 4.5,
    unit: 'cm',
    description: '3.5 x 4.5 cm, 20KB - 300KB, face covering min 75%.',
    aspectRatioLocked: true,
  },
  {
    id: 'upsc-signature',
    category: 'signature',
    label: 'UPSC Signature',
    width: 3.5,
    height: 1.5,
    unit: 'cm',
    description: '3.5 x 1.5 cm, 20KB - 300KB scale, clean solid backing.',
    aspectRatioLocked: true,
  },
  {
    id: 'ibps-photo',
    category: 'govt',
    label: 'IBPS Bank Photo',
    width: 4.5,
    height: 3.5,
    unit: 'cm',
    description: '4.5 x 3.5 cm, 20KB - 50KB, standard studio portrait.',
    aspectRatioLocked: true,
  },
  {
    id: 'ibps-signature',
    category: 'signature',
    label: 'IBPS Bank Signature',
    width: 140,
    height: 60,
    unit: 'px',
    description: '140 x 60 pixels, 10KB - 20KB, blue/black ink, white paper.',
    aspectRatioLocked: true,
  },
  {
    id: 'railway-photo',
    category: 'govt',
    label: 'Railway RRB Photo',
    width: 3.5,
    height: 4.5,
    unit: 'cm',
    description: '3.5 x 4.5 cm, 20KB - 70KB high print fidelity, no caps/glasses.',
    aspectRatioLocked: true,
  }
];

interface GovtExamSpecialProps {
  activeFile: ProcessedFile | null;
  onApplyPreset: (preset: Preset) => void;
}

export default function GovtExamSpecial({ activeFile, onApplyPreset }: GovtExamSpecialProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('');

  // Sizing standard conversions (cm to px at 300 dpi representation)
  // For web displays we assume approx 118 pixels per cm for high-fidelity forms, or 96 dpi. We'll use 118 px/cm (300DPI preview-ready standard is ~118-120 equivalent, 1cm ~ 38px at standard 96dpi web grid)
  const getDpiPx = (val: number, unit: 'px' | 'cm' | 'mm' | 'in') => {
    if (unit === 'px') return val;
    if (unit === 'cm') return Math.round(val * 37.795); // 96 DPI standard: 1cm = 37.795px
    if (unit === 'mm') return Math.round(val * 3.7795);
    if (unit === 'in') return Math.round(val * 96);
    return val;
  };

  const handleSelectPreset = (preset: Preset) => {
    setSelectedPresetId(preset.id);
    onApplyPreset(preset);
  };

  // Instant Validation Logic
  const getValidationState = () => {
    if (!activeFile) {
      return {
        hasFile: false,
        validFormat: false,
        validSize: false,
        validDimensions: false,
        overallStatus: 'no-file',
        score: 0,
        issues: ['Please upload an image first to validate its eligibility.'],
      };
    }

    const issues: string[] = [];
    const sizeKB = (activeFile.processedSize || activeFile.originalSize) / 1024;
    const isJpg = activeFile.currentFormat === 'image/jpeg';
    
    // Check Format
    const formatOk = isJpg;
    if (!formatOk) {
      issues.push('Format: Forms strictly require JPG/JPEG formats. Please convert your file.');
    }

    // Check Size bounds (usually 20KB - 50KB for candidate photo)
    let sizeOk = true;
    if (sizeKB < 10) {
      issues.push(`File too small: Current size is ${sizeKB.toFixed(1)}KB. Most exam databases reject files under 10KB due to low resolution.`);
      sizeOk = false;
    } else if (sizeKB > 50) {
      issues.push(`File too large: Current size is ${sizeKB.toFixed(1)}KB. Maximum limit is 50KB. Use the Compress tool.`);
      sizeOk = false;
    }

    // Dimensions check
    const currentW = activeFile.processedWidth || activeFile.currentWidth;
    const currentH = activeFile.processedHeight || activeFile.currentHeight;
    const ratio = currentW / currentH;
    const targetRatio = 3.5 / 4.5; // standard passport
    const ratioDiff = Math.abs(ratio - targetRatio);
    const dimensionsOk = ratioDiff < 0.15;
    
    if (!dimensionsOk && ratioDiff >= 0.15) {
      issues.push('Aspect Ratio: Standard ratio should be around 3.5:4.5 (Passport style). Try locking the ratio & auto cropping.');
    }

    const overallStatus = issues.length === 0 ? 'valid' : issues.length <= 1 ? 'warning' : 'invalid';
    const score = Math.max(0, 100 - issues.length * 30);

    return {
      hasFile: true,
      validFormat: formatOk,
      validSize: sizeOk,
      validDimensions: dimensionsOk,
      overallStatus,
      score,
      issues,
    };
  };

  const status = getValidationState();

  return (
    <div 
      id="govt-exam-panel"
      className="bg-[#f0f9ff]/40 dark:bg-neutral-900/40 backdrop-blur-md border border-white/60 dark:border-neutral-800/45 rounded-3xl p-6 shadow-xl shadow-blue-105/10 dark:shadow-none relative overflow-hidden"
    >
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
        <h3 className="font-bold tracking-tight text-neutral-900 dark:text-neutral-50 text-base">
          Smart Govt Exam Tools & Prep Space
        </h3>
      </div>

      <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-6 leading-relaxed">
        Instantly configure crop overlays, pixel dimensions, and compression thresholds to match strict notification rules for SSC, UPSC, and State jobs.
      </p>

      {/* Preset List cards */}
      <h4 className="text-[11px] font-mono tracking-widest uppercase text-neutral-400 dark:text-neutral-500 mb-3">
        Select Form Presets (Auto Calibration)
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        {GOVT_PRESETS.map((preset) => {
          const isSelected = selectedPresetId === preset.id;
          const pxW = getDpiPx(preset.width, preset.unit);
          const pxH = getDpiPx(preset.height, preset.unit);

          return (
            <button
              id={`preset-btn-${preset.id}`}
              key={preset.id}
              onClick={() => handleSelectPreset(preset)}
              className={`p-3.5 rounded-2xl text-left border flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'border-blue-500 bg-blue-50/55 dark:bg-blue-950/20 ring-2 ring-blue-500/30'
                  : 'border-white/50 dark:border-neutral-800 bg-white/40 dark:bg-neutral-900/30 backdrop-blur-sm shadow-sm hover:bg-white/80 dark:hover:bg-neutral-900/60'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                  {preset.label}
                </span>
                {isSelected && (
                  <span className="p-0.5 bg-indigo-500 text-white rounded-full">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </div>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400 leading-tight mb-2">
                {preset.description}
              </p>
              <div className="flex gap-2 items-center">
                <span className="text-[9px] font-mono bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 px-2 py-0.5 rounded-md">
                  {preset.width} x {preset.height} {preset.unit}
                </span>
                <span className="text-[9px] font-mono bg-neutral-100 dark:bg-neutral-850 text-neutral-500 px-2 py-0.5 rounded-md">
                  {pxW} x {pxH} px
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Form Photo Validator */}
      <div className="bg-white/50 dark:bg-neutral-905/40 backdrop-blur-lg border border-white/65 dark:border-neutral-800/50 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4.5 h-4.5 text-emerald-500" />
            <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 uppercase tracking-wider">
              Exam Photo Integrity Validator
            </h4>
          </div>
          {status.hasFile && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              status.overallStatus === 'valid'
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                : status.overallStatus === 'warning'
                ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400'
                : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400'
            }`}>
              Form-Ready Score: {status.score}%
            </span>
          )}
        </div>

        {!status.hasFile ? (
          <div className="py-4 text-center">
            <Image className="w-8 h-8 text-neutral-300 dark:text-neutral-700 mx-auto mb-2" />
            <p className="text-xs text-neutral-400 dark:text-neutral-550">
              No photo selected for audit. Live checker activates on upload!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono">
              <div className={`p-2 rounded-xl border ${status.validFormat ? 'border-emerald-200 bg-emerald-50/20 text-emerald-700 dark:text-emerald-400 dark:border-emerald-900/30' : 'border-rose-200 bg-rose-50/20 text-rose-700 dark:text-rose-400 dark:border-rose-900/30'}`}>
                <div className="font-bold">Format</div>
                <div className="text-xs mt-1">{activeFile?.currentFormat.split('/')[1].toUpperCase()}</div>
              </div>

              <div className={`p-2 rounded-xl border ${status.validSize ? 'border-emerald-200 bg-emerald-50/20 text-emerald-700 dark:text-emerald-400 dark:border-emerald-900/30' : 'border-amber-200 bg-amber-50/20 text-amber-700 dark:text-amber-450 dark:border-amber-900/30'}`}>
                <div className="font-bold">KB Size</div>
                <div className="text-xs mt-1">
                  {(((activeFile?.processedSize || activeFile?.originalSize || 0)) / 1024).toFixed(1)} KB
                </div>
              </div>

              <div className={`p-2 rounded-xl border ${status.validDimensions ? 'border-emerald-200 bg-emerald-50/20 text-emerald-700 dark:text-emerald-400 dark:border-emerald-900/30' : 'border-neutral-200 bg-neutral-50/20 text-neutral-500 dark:border-neutral-800'}`}>
                <div className="font-bold">Ratio</div>
                <div className="text-xs mt-1">
                  {((activeFile?.processedWidth || activeFile?.currentWidth || 1) / (activeFile?.processedHeight || activeFile?.currentHeight || 1)).toFixed(2)}
                </div>
              </div>
            </div>

            <div className="space-y-2 border-t border-neutral-100 dark:border-neutral-850 pt-3">
              {status.issues.length === 0 ? (
                <div className="flex items-start gap-2 text-xs text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                  <p>Aesthetic check verified! Clean aspect ratios, standardized JPEG compression formats, and valid size bounds. Form ready for submission.</p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {status.issues.map((issue, index) => (
                    <div key={index} className="flex items-start gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                      <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <p className="leading-tight">{issue}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
