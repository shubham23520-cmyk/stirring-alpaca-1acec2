import React, { useState } from 'react';
import { 
  Maximize2, Clipboard, Check, Scale, Palette, Contrast, ShieldAlert,
  FileText, CheckCircle2, Image as ImageIcon, Sparkles, AlertTriangle, Download
} from 'lucide-react';
import { ProcessedFile, Preset, ImageFormat } from '../types';
import { autoCropSignatureData } from '../utils/imageProcessor';

interface ToolTabContentProps {
  activeTab: string;
  activeFile: ProcessedFile | null;
  onChange: (updatedOpts: Partial<ProcessedFile>) => void;
  onApplyPreset: (preset: Preset) => void;
  onConvertToPDF: () => void;
  onDownload: () => void;
}

export default function ToolTabContent({
  activeTab,
  activeFile,
  onChange,
  onApplyPreset,
  onConvertToPDF,
  onDownload,
}: ToolTabContentProps) {
  const [copiedText, setCopiedText] = useState(false);
  const [autoCropStatus, setAutoCropStatus] = useState<'idle' | 'running' | 'done'>('idle');

  if (!activeFile) {
    return (
      <div className="py-12 text-center bg-white/40 dark:bg-neutral-900/30 backdrop-blur-xl border border-white/40 dark:border-neutral-800/30 rounded-3xl p-6 shadow-xl shadow-blue-105/10 dark:shadow-none relative overflow-hidden">
        <ImageIcon className="w-12 h-12 text-neutral-300 dark:text-neutral-750 mx-auto mb-3" />
        <h3 className="font-bold text-neutral-800 dark:text-neutral-200 text-sm">No Image Selected</h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm mx-auto mt-1 leading-relaxed">
          Please upload at least one image file inside the draft Workspace above or drag-and-drop to unlock formatting sliders.
        </p>
      </div>
    );
  }

  // Pre-calculations
  const originalKB = (activeFile.originalSize / 1024).toFixed(1);
  const processedKB = activeFile.processedSize 
    ? (activeFile.processedSize / 1024).toFixed(1) 
    : originalKB;

  const currentW = activeFile.processedWidth || activeFile.currentWidth;
  const currentH = activeFile.processedHeight || activeFile.currentHeight;

  // Custom Size handlers
  const handleWidthChange = (val: number) => {
    onChange({ currentWidth: val });
  };

  const handleHeightChange = (val: number) => {
    onChange({ currentHeight: val });
  };

  const handleCropPreset = (ratio: number | null, label: string) => {
    if (!ratio) {
      // Clear Crop
      onChange({ cropX: undefined, cropY: undefined, cropW: undefined, cropH: undefined });
      return;
    }
    // Calculate centered crop percentages
    const sourceRatio = (activeFile.originalWidth || 1) / (activeFile.originalHeight || 1);
    let cropW = 1;
    let cropH = 1;
    let cropX = 0;
    let cropY = 0;

    if (sourceRatio > ratio) {
      // Source is wider than target crop standard, crop margins off horizontal sides
      cropW = ratio / sourceRatio;
      cropX = (1 - cropW) / 2;
    } else {
      // Source is taller than target crop, slice top/bottom margins
      cropH = sourceRatio / ratio;
      cropY = (1 - cropH) / 2;
    }

    onChange({ cropX, cropY, cropW, cropH });
  };

  const triggerAutoCropSignature = async () => {
    try {
      setAutoCropStatus('running');
      const cropCoords = await autoCropSignatureData(activeFile.previewUrl);
      onChange({
        cropX: cropCoords.cropX,
        cropY: cropCoords.cropY,
        cropW: cropCoords.cropW,
        cropH: cropCoords.cropH,
        // Signatures are almost always JPG, Black & White ink thresholded, high-contrast, under 20KB
        blackAndWhite: true,
        currentFormat: 'image/jpeg',
        targetMaxKB: 20
      });
      setAutoCropStatus('done');
      setTimeout(() => setAutoCropStatus('idle'), 2000);
    } catch (e) {
      console.error(e);
      setAutoCropStatus('idle');
    }
  };

  return (
    <div id={`tab-content-${activeTab}`}>
      {/* Tab: RE-SIZE */}
      {activeTab === 'resize' && (
        <div className="space-y-5 bg-white/50 dark:bg-neutral-900/40 backdrop-blur-xl border border-white/60 dark:border-neutral-800/40 rounded-3xl p-6 shadow-xl shadow-blue-105/10 dark:shadow-none relative overflow-hidden">
          <div className="flex items-center gap-2 mb-2">
            <Maximize2 className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold tracking-tight text-neutral-900 dark:text-neutral-50 text-base">Custom Sizing Controls</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                Width (pixels)
              </label>
              <input
                id="input-resize-width"
                type="number"
                value={activeFile.currentWidth}
                onChange={(e) => handleWidthChange(Math.max(10, parseInt(e.target.value) || 300))}
                className="w-full text-xs font-semibold bg-neutral-50 dark:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800 rounded-xl p-2.5 text-neutral-800 dark:text-neutral-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                Height (pixels)
              </label>
              <input
                id="input-resize-height"
                type="number"
                value={activeFile.currentHeight}
                onChange={(e) => handleHeightChange(Math.max(10, parseInt(e.target.value) || 300))}
                className="w-full text-xs font-semibold bg-neutral-50 dark:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800 rounded-xl p-2.5 text-neutral-800 dark:text-neutral-100"
              />
            </div>
          </div>

          {/* Social Presets */}
          <div className="pt-2">
            <p className="text-[10px] font-mono tracking-widest uppercase text-neutral-400 dark:text-neutral-500 mb-2.5">
              Standard Digital Presets
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Instagram Post (1:1)', id: 'ig-post', w: 1080, h: 1080 },
                { label: 'WhatsApp DP (1:1)', id: 'wa-dp', w: 500, h: 500 },
                { label: 'Aadhar Size (Identity)', id: 'aadhar', w: 413, h: 531 },
                { label: 'Aadhar landscape (card)', id: 'card-aadhar', w: 600, h: 380 },
                { label: 'Standard Passport Photo', id: 'norm-pass', w: 413, h: 531 },
              ].map((p) => (
                <button
                  id={`btn-preset-sz-${p.id}`}
                  key={p.id}
                  onClick={() => onChange({ currentWidth: p.w, currentHeight: p.h })}
                  className="bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-950 dark:hover:bg-neutral-800 border border-neutral-200/60 dark:border-neutral-800 text-[11px] font-medium text-neutral-750 dark:text-neutral-300 py-1.5 px-3 rounded-xl transition cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-850">
            <button
              onClick={onDownload}
              className="w-full py-3 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition transform active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Resized Image</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab: COMPRESS */}
      {activeTab === 'compress' && (
        <div className="space-y-5 bg-white/50 dark:bg-neutral-900/40 backdrop-blur-xl border border-white/60 dark:border-neutral-800/40 rounded-3xl p-6 shadow-xl shadow-blue-105/10 dark:shadow-none relative overflow-hidden">
          <div className="flex items-center gap-2 mb-2">
            <Scale className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold tracking-tight text-neutral-900 dark:text-neutral-50 text-base">File Size Target Compression</h3>
          </div>

          {/* Preset KB Limits */}
          <div>
            <p className="text-[10px] font-mono tracking-widest uppercase text-neutral-400 dark:text-neutral-500 mb-2.5">
              Force Under Target (KB)
            </p>
            <div className="grid grid-cols-5 gap-2">
              {[10, 20, 50, 100, 200].map((kb) => {
                const isSelected = activeFile.targetMaxKB === kb;
                return (
                  <button
                    id={`btn-target-kb-${kb}`}
                    key={kb}
                    onClick={() => onChange({ targetMaxKB: kb })}
                    className={`py-2 px-1 text-xs font-bold rounded-xl border text-center transition cursor-pointer ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/50 text-indigo-600 dark:bg-indigo-950/25 ring-1 ring-indigo-500'
                        : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100'
                    }`}
                  >
                    {kb}KB
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Size input slider */}
          <div className="pt-2">
            <div className="flex justify-between text-xs font-medium text-neutral-750 dark:text-neutral-300 mb-2">
              <span>Custom Max File Size Target:</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                {activeFile.targetMaxKB ? `${activeFile.targetMaxKB} KB` : 'Unconstrained'}
              </span>
            </div>
            <div className="flex gap-4 items-center">
              <input
                id="slider-target-kb"
                type="range"
                min="0"
                max="500"
                step="5"
                value={activeFile.targetMaxKB || 0}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  onChange({ targetMaxKB: val > 0 ? val : undefined });
                }}
                className="flex-1 h-1 bg-neutral-200 dark:bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <button
                id="btn-clear-max-kb"
                onClick={() => onChange({ targetMaxKB: undefined })}
                className="text-[10px] font-mono text-neutral-400 hover:text-rose-600 underline shrink-0 cursor-pointer"
              >
                Clear limit
              </button>
            </div>
          </div>

          {/* JPEG Quality parameters (only visible if no hard limit is requested) */}
          {!activeFile.targetMaxKB && (
            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-850 pt-4">
              <div className="flex justify-between text-xs font-medium text-neutral-750 dark:text-neutral-300 mb-1">
                <span>Static Quality Lossless slider</span>
                <span className="font-mono font-bold text-neutral-600 dark:text-neutral-400">
                  {Math.round(activeFile.currentQuality * 100)}%
                </span>
              </div>
              <input
                id="slider-current-quality"
                type="range"
                min="10"
                max="100"
                value={Math.round(activeFile.currentQuality * 100)}
                onChange={(e) => onChange({ currentQuality: parseFloat(e.target.value) / 100 })}
                className="w-full h-1 bg-neutral-200 dark:bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          )}

          {/* Before/After Size comparison list */}
          <div className="p-3.5 rounded-2xl bg-[#f0fdf4]/50 dark:bg-neutral-950/40 border border-emerald-100/60 dark:border-emerald-900/10 flex items-center justify-between text-xs">
            <span className="text-neutral-600 dark:text-neutral-400">Compressor status:</span>
            <div className="flex items-center gap-1.5 text-neutral-900 dark:text-neutral-100 font-medium">
              <span className="font-mono">{originalKB} KB</span>
              <span>&rarr;</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {processedKB} KB
              </span>
              <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-bold px-1.5 py-0.5 rounded-full">
                {-Math.round((1 - parseFloat(processedKB) / parseFloat(originalKB)) * 100)}% Small
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-850">
            <button
              onClick={onDownload}
              className="w-full py-3 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition transform active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Compressed Image</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab: SIGNATURE */}
      {activeTab === 'signature' && (
        <div className="space-y-5 bg-white/50 dark:bg-neutral-900/40 backdrop-blur-xl border border-white/60 dark:border-neutral-800/40 rounded-3xl p-6 shadow-xl shadow-blue-105/10 dark:shadow-none relative overflow-hidden">
          <div className="flex items-center gap-2 mb-2">
            <Palette className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold tracking-tight text-neutral-900 dark:text-neutral-50 text-base">Signature Ink Retouch</h3>
          </div>

          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Convert candidate signatures shot on phone cameras into crisp, solid, black digital brush strokes, perfect for official document pasting.
          </p>

          <div className="space-y-3">
            {/* Auto Crop Ink Boundaries */}
            <button
              id="btn-auto-crop-signature"
              type="button"
              onClick={triggerAutoCropSignature}
              className={`w-full py-3 px-4 rounded-xl font-bold text-xs tracking-wide shadow-sm hover:shadow active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                autoCropStatus === 'running'
                  ? 'bg-neutral-100 text-neutral-400'
                  : autoCropStatus === 'done'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
            >
              <Sparkles className={`w-4 h-4 ${autoCropStatus === 'running' ? 'animate-spin' : ''}`} />
              <span>
                {autoCropStatus === 'running'
                  ? 'Analyzing ink boundaries...'
                  : autoCropStatus === 'done'
                  ? 'Ink Isolate Applied!'
                  : '🎯 Auto Crop Signature Ink'}
              </span>
            </button>

            {/* Signature quick configs */}
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800/40 space-y-3">
              <label className="flex items-center gap-2 select-none cursor-pointer text-xs font-semibold text-neutral-750 dark:text-neutral-300">
                <input
                  id="sign-bw-opt"
                  type="checkbox"
                  checked={activeFile.blackAndWhite}
                  onChange={(e) => onChange({ blackAndWhite: e.target.checked, currentFormat: 'image/jpeg' })}
                  className="rounded text-indigo-600 tracking-wide focus:ring-indigo-400"
                />
                <span>Threshold to solid black/white ink (Rejects shadows)</span>
              </label>

              <label className="flex items-center gap-2 select-none cursor-pointer text-xs font-semibold text-neutral-750 dark:text-neutral-300">
                <input
                  id="sign-white-opt"
                  type="checkbox"
                  checked={activeFile.whiteBgToTransparent}
                  onChange={(e) => onChange({ whiteBgToTransparent: e.target.checked })}
                  className="rounded text-indigo-600 focus:ring-indigo-400"
                />
                <span>Extract signatures to transparent (No background)</span>
              </label>

              <label className="flex items-center gap-2 select-none cursor-pointer text-xs font-semibold text-neutral-750 dark:text-neutral-300">
                <input
                  id="sign-sharp-opt"
                  type="checkbox"
                  checked={activeFile.sharpness}
                  onChange={(e) => onChange({ sharpness: e.target.checked })}
                  className="rounded text-indigo-600 focus:ring-indigo-400"
                />
                <span>Enhance ink edge sharpness</span>
              </label>
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-850">
            <button
              onClick={onDownload}
              className="w-full py-3 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition transform active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Signature Ink</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab: CONVERTER */}
      {activeTab === 'converter' && (
        <div className="space-y-5 bg-white/50 dark:bg-neutral-900/40 backdrop-blur-xl border border-white/60 dark:border-neutral-800/40 rounded-3xl p-6 shadow-xl shadow-blue-105/10 dark:shadow-none relative overflow-hidden">
          <div className="flex items-center gap-2 mb-2">
            <Contrast className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold tracking-tight text-neutral-900 dark:text-neutral-50 text-base">Format Converter Hub</h3>
          </div>

          <div>
            <p className="text-[10px] font-mono tracking-widest uppercase text-neutral-400 dark:text-neutral-500 mb-2.5">
              Select Output Format
            </p>
            <div className="flex gap-2">
              {[
                { label: 'JPG/JPEG (Std Forms)', format: 'image/jpeg' as ImageFormat },
                { label: 'PNG (Lossless/Transparency)', format: 'image/png' as ImageFormat },
                { label: 'WEBP (Next-Gen Web)', format: 'image/webp' as ImageFormat },
              ].map((f) => {
                const isSelected = activeFile.currentFormat === f.format;
                return (
                  <button
                    id={`btn-conv-fmt-${f.format.replace('/', '-')}`}
                    key={f.format}
                    onClick={() => onChange({ currentFormat: f.format })}
                    className={`flex-1 py-3 text-center text-xs font-bold rounded-xl border transition cursor-pointer ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/50 text-indigo-600 dark:bg-indigo-950/20 ring-1 ring-indigo-500'
                        : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-150'
                    }`}
                  >
                    {f.label.split(' (')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/50 dark:bg-neutral-950/30 border border-amber-100/60 dark:border-amber-900/10 text-xs flex gap-2 text-neutral-700 dark:text-neutral-400">
            <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <p className="leading-normal">
              Converting PNG artifacts with transparency to JPEG automatically flattens transparent backdrops into pure solid white to prevent black background rendering.
            </p>
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-850">
            <button
              onClick={onDownload}
              className="w-full py-3 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition transform active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Converted Format</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab: CROP */}
      {activeTab === 'crop' && (
        <div className="space-y-4 bg-white/50 dark:bg-neutral-900/40 backdrop-blur-xl border border-white/60 dark:border-neutral-800/40 rounded-3xl p-6 shadow-xl shadow-blue-105/10 dark:shadow-none relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold tracking-tight text-neutral-900 dark:text-neutral-50 text-base">Crop Tools</h3>
            <button
              id="btn-crop-reset"
              onClick={() => handleCropPreset(null, 'Free')}
              className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
            >
              Reset Boundaries
            </button>
          </div>

          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-normal">
            Choose a quick ratio crop. This calculates and centers exact bounding boxes to prevent dimension squishing.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { label: 'Square (1:1)', ratio: 1.0 },
              { label: 'Passport (3.5:4.5)', ratio: 3.5 / 4.5 },
              { label: 'ID Card (3:2)', ratio: 1.5 },
              { label: 'Signature (3.5:1.5)', ratio: 3.5 / 1.5 },
            ].map((c) => (
              <button
                id={`btn-crop-aspect-${c.label.replace(/\s+/g, '-').toLowerCase()}`}
                key={c.label}
                onClick={() => handleCropPreset(c.ratio, c.label)}
                className="py-2 px-3 border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/40 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 rounded-xl transition cursor-pointer text-center"
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Interactive Manual crop percentage offset sliders */}
          <div className="pt-2 border-t border-neutral-100 dark:border-neutral-850 space-y-3">
            <p className="text-[10px] font-mono tracking-widest uppercase text-neutral-400 dark:text-neutral-500">
              Manual Crop Boundaries Scale
            </p>
            <div className="grid grid-cols-2 gap-4 text-xs font-medium">
              <div>
                <span className="block text-neutral-700 dark:text-neutral-400 mb-1">Crop Width Scale</span>
                <input
                  id="slider-crop-w"
                  type="range"
                  min="10"
                  max="100"
                  value={Math.round((activeFile.cropW !== undefined ? activeFile.cropW : 1) * 100)}
                  onChange={(e) => {
                    const wVal = parseFloat(e.target.value) / 100;
                    const xVal = activeFile.cropX !== undefined ? activeFile.cropX : 0;
                    onChange({
                      cropW: wVal,
                      cropX: Math.min(xVal, 1 - wVal)
                    });
                  }}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <span className="block text-neutral-700 dark:text-neutral-400 mb-1">Crop Height Scale</span>
                <input
                  id="slider-crop-h"
                  type="range"
                  min="10"
                  max="100"
                  value={Math.round((activeFile.cropH !== undefined ? activeFile.cropH : 1) * 100)}
                  onChange={(e) => {
                    const hVal = parseFloat(e.target.value) / 100;
                    const yVal = activeFile.cropY !== undefined ? activeFile.cropY : 0;
                    onChange({
                      cropH: hVal,
                      cropY: Math.min(yVal, 1 - hVal)
                    });
                  }}
                  className="w-full accent-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-850">
            <button
              onClick={onDownload}
              className="w-full py-3 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition transform active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Cropped Image</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab: BACKGROUNDS */}
      {activeTab === 'backgrounds' && (
        <div className="space-y-5 bg-white/50 dark:bg-neutral-900/40 backdrop-blur-xl border border-white/60 dark:border-neutral-800/40 rounded-3xl p-6 shadow-xl shadow-blue-105/10 dark:shadow-none relative overflow-hidden">
          <div className="flex items-center gap-2 mb-2">
            <Palette className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold tracking-tight text-neutral-900 dark:text-neutral-50 text-base">Background Utility Suite</h3>
          </div>

          <p className="text-xs text-neutral-605 dark:text-neutral-400 leading-normal">
            Easily clean files. Government applications strictly prefer uniform, high contract studio boundaries.
          </p>

          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-850 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="block text-xs font-bold text-neutral-800 dark:text-neutral-200">Force solid White background</span>
                <span className="text-[10px] text-neutral-400 dark:text-neutral-500 leading-none">Fills transparent backing pixels immediately</span>
              </div>
              <input
                id="toggle-trans-white"
                type="checkbox"
                checked={activeFile.transparentBgToWhite}
                onChange={(e) => onChange({ transparentBgToWhite: e.target.checked })}
                className="w-4 h-4 text-indigo-500 rounded"
              />
            </div>

            <div className="flex items-center justify-between border-t border-neutral-100 dark:border-neutral-850 pt-3">
              <div>
                <span className="block text-xs font-bold text-neutral-800 dark:text-neutral-200">Emulate Portrait Background Blur</span>
                <span className="text-[10px] text-neutral-400 dark:text-neutral-500 leading-none">Blurs noisy details from signature shoots</span>
              </div>
              <input
                id="toggle-blur-bg"
                type="checkbox"
                checked={activeFile.blurBackground}
                onChange={(e) => onChange({ blurBackground: e.target.checked })}
                className="w-4 h-4 text-indigo-500 rounded"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-850">
            <button
              onClick={onDownload}
              className="w-full py-3 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition transform active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Background Processed</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab: PDF TOOLS */}
      {activeTab === 'pdf' && (
        <div className="space-y-5 bg-white/50 dark:bg-neutral-900/40 backdrop-blur-xl border border-white/60 dark:border-neutral-800/40 rounded-3xl p-6 shadow-xl shadow-blue-105/10 dark:shadow-none relative overflow-hidden">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold tracking-tight text-neutral-900 dark:text-neutral-50 text-base">PDF Compiler Tools</h3>
          </div>

          <p className="text-xs text-neutral-608 dark:text-neutral-400 leading-relaxed">
            Certificates and board marksheets are frequently required to be converted into single-page PDF structures under 100KB or 200KB.
          </p>

          <button
            id="btn-pdf-convert-trigger"
            type="button"
            onClick={onConvertToPDF}
            className="w-full bg-gradient-to-r from-red-500 to-indigo-600 hover:from-red-600 hover:to-indigo-700 text-white font-bold py-3.5 px-4 rounded-xl text-xs tracking-wider shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileText className="w-4 h-4 text-white" />
            <span>Generate & Download Printable PDF</span>
          </button>

          <div className="p-4 rounded-2xl bg-[#eff6ff]/60 dark:bg-neutral-950/40 border border-blue-105/10 text-xs">
            <h4 className="font-bold text-blue-900 dark:text-blue-400 mb-1 flex items-center gap-1.5 uppercase tracking-wide text-[10px]">
              <CheckCircle2 className="w-4 h-4 text-sky-500" />
              Compiles offline client-side
            </h4>
            <p className="text-neutral-600 dark:text-neutral-400">
              Generates paper sizing layouts (Letter or A4 standard) matching your image aspect ratios directly in browser memory. Secure and immediate.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
