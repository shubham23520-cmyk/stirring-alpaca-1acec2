import React from 'react';
import { RotateCw, MoveHorizontal, MoveVertical, Sun, Contrast, Eye } from 'lucide-react';
import { ProcessedFile } from '../types';

interface ImageAdjusterProps {
  activeFile: ProcessedFile;
  onChange: (updatedOpts: Partial<ProcessedFile>) => void;
}

export default function ImageAdjuster({ activeFile, onChange }: ImageAdjusterProps) {
  const handleRotate = () => {
    const nextRotation = (activeFile.rotation + 90) % 360;
    onChange({ rotation: nextRotation });
  };

  const handleFlipH = () => {
    onChange({ flipHorizontal: !activeFile.flipHorizontal });
  };

  const handleFlipV = () => {
    onChange({ flipVertical: !activeFile.flipVertical });
  };

  return (
    <div 
      id="image-adjustments-panel"
      className="bg-white/60 dark:bg-neutral-900/40 backdrop-blur-lg border border-white/60 dark:border-neutral-800/40 rounded-3xl p-5 shadow-xl shadow-indigo-100/5 dark:shadow-none relative overflow-hidden"
    >
      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800 dark:text-neutral-200 mb-4 flex items-center gap-1.5">
        <Eye className="w-4 h-4 text-sky-500" />
        Enhance & Align Adjustments
      </h4>

      {/* Rotation/Flip Quick Actions */}
      <div className="flex gap-2 mb-5">
        <button
          id="btn-rotate-90"
          type="button"
          onClick={handleRotate}
          className="flex-1 py-2.5 px-3 rounded-xl border border-neutral-200/85 dark:border-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-950 flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5 text-neutral-500" />
          <span>Rotate 90&deg;</span>
        </button>

        <button
          id="btn-flip-h"
          type="button"
          onClick={handleFlipH}
          className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer ${
            activeFile.flipHorizontal
              ? 'border-indigo-500 bg-indigo-50/50 text-indigo-600 dark:bg-indigo-950/20'
              : 'border-neutral-200/85 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-950'
          }`}
        >
          <MoveHorizontal className="w-3.5 h-3.5 text-neutral-500" />
          <span>Flip H</span>
        </button>

        <button
          id="btn-flip-v"
          type="button"
          onClick={handleFlipV}
          className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer ${
            activeFile.flipVertical
              ? 'border-indigo-500 bg-indigo-50/50 text-indigo-600 dark:bg-indigo-950/20'
              : 'border-neutral-200/85 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-950'
          }`}
        >
          <MoveVertical className="w-3.5 h-3.5 text-neutral-500" />
          <span>Flip V</span>
        </button>
      </div>

      {/* Sliders for Brightness & Contrast */}
      <div className="space-y-4">
        {/* Brightness */}
        <div>
          <div className="flex justify-between text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
            <span className="flex items-center gap-1">
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              Brightness
            </span>
            <span className="font-mono bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 rounded text-[10px]">
              {activeFile.brightness > 0 ? `+${activeFile.brightness}` : activeFile.brightness}
            </span>
          </div>
          <input
            id="slider-brightness"
            type="range"
            min="-100"
            max="100"
            value={activeFile.brightness}
            onChange={(e) => onChange({ brightness: parseInt(e.target.value) })}
            className="w-full h-1 bg-neutral-200 dark:bg-neutral-805 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
        </div>

        {/* Contrast */}
        <div>
          <div className="flex justify-between text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
            <span className="flex items-center gap-1">
              <Contrast className="w-3.5 h-3.5 text-sky-500" />
              Contrast
            </span>
            <span className="font-mono bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 rounded text-[10px]">
              {activeFile.contrast > 0 ? `+${activeFile.contrast}` : activeFile.contrast}
            </span>
          </div>
          <input
            id="slider-contrast"
            type="range"
            min="-100"
            max="100"
            value={activeFile.contrast}
            onChange={(e) => onChange({ contrast: parseInt(e.target.value) })}
            className="w-full h-1 bg-neutral-200 dark:bg-neutral-805 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
        </div>

        {/* Dynamic Toggle checkmarks for specific enhancements */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-neutral-100 dark:border-neutral-850 pt-4 mt-2">
          <label className="flex items-center gap-2 cursor-pointer py-1 select-none text-xs text-neutral-700 dark:text-neutral-300 font-medium">
            <input
              id="chk-sharpness"
              type="checkbox"
              checked={activeFile.sharpness}
              onChange={(e) => onChange({ sharpness: e.target.checked })}
              className="rounded text-indigo-600 focus:ring-indigo-400 w-4 h-4"
            />
            <span>Enhance Sharpness</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer py-1 select-none text-xs text-neutral-700 dark:text-neutral-300 font-medium">
            <input
              id="chk-blackAndWhite"
              type="checkbox"
              checked={activeFile.blackAndWhite}
              onChange={(e) => onChange({ blackAndWhite: e.target.checked })}
              className="rounded text-indigo-600 focus:ring-indigo-400 w-4 h-4"
            />
            <span>Signature Ink (B&W)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer py-1 select-none text-xs text-neutral-700 dark:text-neutral-300 font-medium">
            <input
              id="chk-transparentBgToWhite"
              type="checkbox"
              checked={activeFile.transparentBgToWhite}
              onChange={(e) => onChange({ transparentBgToWhite: e.target.checked })}
              className="rounded text-indigo-600 focus:ring-indigo-400 w-4 h-4"
            />
            <span>Clear BG to White</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer py-1 select-none text-xs text-neutral-700 dark:text-neutral-300 font-medium">
            <input
              id="chk-whiteBgToTransparent"
              type="checkbox"
              checked={activeFile.whiteBgToTransparent}
              onChange={(e) => onChange({ whiteBgToTransparent: e.target.checked })}
              className="rounded text-indigo-600 focus:ring-indigo-400 w-4 h-4"
            />
            <span>Extract Ink to Transparent</span>
          </label>
        </div>
      </div>
    </div>
  );
}
