import React, { useState, useEffect } from 'react';
import { 
  Sparkles, CheckCircle, Shield, ArrowDown, Trash2, 
  RefreshCw, Info, HelpCircle, Download, FileImage, 
  Layers, Smile, AlertCircle, Undo, RotateCcw, ZoomIn, Laptop, Globe,
  Maximize2, Scale
} from 'lucide-react';
import { jsPDF } from 'jspdf';

import { ProcessedFile, Preset, SEOPageTemplate } from './types';
import { processImageFile } from './utils/imageProcessor';
import ThemeToggle from './components/ThemeToggle';
import AdSpot from './components/AdSpot';
import SEOPage, { SEO_PAGES } from './components/SEOPage';
import GovtExamSpecial from './components/GovtExamSpecial';
import ImageAdjuster from './components/ImageAdjuster';
import BatchManager from './components/BatchManager';
import ToolTabContent from './components/ToolTabContent';

export default function App() {
  const [files, setFiles] = useState<ProcessedFile[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('resize');
  const [selectedSeoSlug, setSelectedSeoSlug] = useState<string>('compress-10kb');
  const [privacyMode, setPrivacyMode] = useState<boolean>(true);
  const [errorAlert, setErrorAlert] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Universal Quick Action Inputs state
  const [quickWidth, setQuickWidth] = useState<number>(413);
  const [quickHeight, setQuickHeight] = useState<number>(531);
  const [quickUnit, setQuickUnit] = useState<'px' | 'cm' | 'mm'>('px');
  const [quickKB, setQuickKB] = useState<number>(50);
  const [quickFormat, setQuickFormat] = useState<string>('image/jpeg');
  const [quickBW, setQuickBW] = useState<boolean>(false);
  const [pendingSetup, setPendingSetup] = useState<{
    width?: number;
    height?: number;
    targetKB?: number;
    format?: string;
    blackAndWhite?: boolean;
    activeTabAfterUpload?: string;
  } | null>(null);

  const getDpiPx = (val: number, unit: 'px' | 'cm' | 'mm') => {
    if (unit === 'px') return val;
    if (unit === 'cm') return Math.round(val * 37.795); // standard 96 DPI conversion
    if (unit === 'mm') return Math.round(val * 3.7795);
    return val;
  };

  const activeFile = files.find(f => f.id === activeFileId) || null;

  const originalKB = activeFile ? (activeFile.originalSize / 1024).toFixed(1) : '0';
  const processedKB = activeFile && activeFile.processedSize 
    ? (activeFile.processedSize / 1024).toFixed(1) 
    : originalKB;

  const currentW = activeFile ? (activeFile.processedWidth || activeFile.currentWidth) : 0;
  const currentH = activeFile ? (activeFile.processedHeight || activeFile.currentHeight) : 0;

  // Run the image compiler whenever active file parameters update
  useEffect(() => {
    if (!activeFile) return;

    // We debounce slightly to prevent lag during rapid slider changes
    const timer = setTimeout(async () => {
      setIsProcessing(true);
      try {
        const processed = await processImageFile(activeFile);
        setFiles(prev => prev.map(f => f.id === activeFile.id ? { ...processed, status: 'success' } : f));
      } catch (err: any) {
        setFiles(prev => prev.map(f => f.id === activeFile.id ? { ...f, status: 'error', errorMessage: err.message } : f));
      } finally {
        setIsProcessing(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [
    activeFile?.currentWidth,
    activeFile?.currentHeight,
    activeFile?.currentFormat,
    activeFile?.currentQuality,
    activeFile?.targetMaxKB,
    activeFile?.brightness,
    activeFile?.contrast,
    activeFile?.sharpness,
    activeFile?.blackAndWhite,
    activeFile?.transparentBgToWhite,
    activeFile?.whiteBgToTransparent,
    activeFile?.blurBackground,
    activeFile?.rotation,
    activeFile?.flipHorizontal,
    activeFile?.flipVertical,
    activeFile?.cropX,
    activeFile?.cropY,
    activeFile?.cropW,
    activeFile?.cropH,
  ]);

  // Handle newly uploaded files
  const handleAddFiles = (fileList: FileList) => {
    const newFilesList: ProcessedFile[] = [];

    Array.from(fileList).forEach(file => {
      const blobUrl = URL.createObjectURL(file);
      
      // Load image first to extract dimensions
      const img = new Image();
      img.onload = () => {
        const initialWidth = img.naturalWidth || 300;
        const initialHeight = img.naturalHeight || 300;

        const hasPending = pendingSetup !== null;
        const defaultFileState: ProcessedFile = {
          id: Math.random().toString(36).substring(2, 9),
          name: file.name,
          originalSize: file.size,
          originalType: file.type,
          originalWidth: initialWidth,
          originalHeight: initialHeight,
          
          currentWidth: (hasPending && pendingSetup.width !== undefined) ? pendingSetup.width : initialWidth,
          currentHeight: (hasPending && pendingSetup.height !== undefined) ? pendingSetup.height : initialHeight,
          currentFormat: (hasPending && pendingSetup.format !== undefined) ? pendingSetup.format : 'image/jpeg', // default
          currentQuality: 0.85,
          targetMaxKB: (hasPending && pendingSetup.targetKB !== undefined) ? pendingSetup.targetKB : undefined,
          
          brightness: 0,
          contrast: 0,
          sharpness: false,
          blackAndWhite: (hasPending && pendingSetup.blackAndWhite !== undefined) ? pendingSetup.blackAndWhite : false,
          transparentBgToWhite: true,
          whiteBgToTransparent: false,
          blurBackground: false,
          
          rotation: 0,
          flipHorizontal: false,
          flipVertical: false,
          
          previewUrl: blobUrl,
          status: 'idle'
        };

        if (hasPending && pendingSetup.activeTabAfterUpload) {
          setActiveTab(pendingSetup.activeTabAfterUpload);
        }

        setFiles(prev => {
          const updated = [...prev, defaultFileState];
          // Auto select the first upload
          if (updated.length === 1 || !activeFileId) {
            setActiveFileId(defaultFileState.id);
          }
          return updated;
        });

        if (hasPending) {
          setPendingSetup(null);
        }
      };
      
      img.onerror = () => {
        setErrorAlert(`Failed to read the file: "${file.name}". Ensure it is a valid image asset.`);
      };
      
      img.src = blobUrl;
    });
  };

  const handleSelectFile = (id: string) => {
    setActiveFileId(id);
  };

  const handleRemoveFile = (id: string) => {
    setFiles(prev => {
      const filtered = prev.filter(f => f.id !== id);
      if (activeFileId === id) {
        setActiveFileId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
  };

  // Clear workspace for privacy guarantee
  const handleClearWorkspace = () => {
    if (window.confirm("Do you want to permanently delete all active workspace files? ExamPixel processes 100% locally and files are never stored, but clearing now deletes browser-cache copies instantly.")) {
      files.forEach(f => URL.revokeObjectURL(f.previewUrl));
      setFiles([]);
      setActiveFileId(null);
    }
  };

  const handleUpdateActiveFile = (updatedOpts: Partial<ProcessedFile>) => {
    if (!activeFileId) return;
    setFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, ...updatedOpts } : f));
  };

  const handleApplyPreset = (preset: Preset) => {
    if (!activeFileId) return;
    
    // Standard conversion standard values:
    const getDpiPx = (val: number, unit: 'px' | 'cm' | 'mm' | 'in') => {
      if (unit === 'px') return val;
      if (unit === 'cm') return Math.round(val * 37.795); // 96 DPI
      if (unit === 'mm') return Math.round(val * 3.7795);
      if (unit === 'in') return Math.round(val * 96);
      return val;
    };

    const targetW = getDpiPx(preset.width, preset.unit);
    const targetH = getDpiPx(preset.height, preset.unit);

    let maxKB = undefined;
    let bAndWValue = false;

    if (preset.id.includes('signature')) {
      maxKB = 20;
      bAndWValue = true;
    } else {
      maxKB = 50;
    }

    handleUpdateActiveFile({
      currentWidth: targetW,
      currentHeight: targetH,
      targetMaxKB: maxKB,
      blackAndWhite: bAndWValue,
      transparentBgToWhite: true,
      currentFormat: 'image/jpeg', // force standard
    });
  };

  const handleApplySEOPagePreset = (page: SEOPageTemplate) => {
    if (page.defaultTab) {
      setActiveTab(page.defaultTab);
    }
    
    const updates: Partial<ProcessedFile> = {};
    if (page.targetKB) {
      updates.targetMaxKB = page.targetKB;
    }
    if (page.slug === 'signature-resize') {
      updates.blackAndWhite = true;
      updates.currentWidth = 250;
      updates.currentHeight = 100;
    }
    if (page.slug === 'passport-photo-maker') {
      updates.currentWidth = 413;
      updates.currentHeight = 531;
    }

    handleUpdateActiveFile(updates);
    
    // Scroll smoothly to tools controls
    document.getElementById('tool-workspace-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Sequenced Bulk sequential download trigger
  const handleDownloadAll = () => {
    files.forEach((file, index) => {
      if (file.processedDataUrl) {
        setTimeout(() => {
          const link = document.createElement('a');
          link.href = file.processedDataUrl!;
          link.download = `ExamPixel_${file.name.split('.')[0]}.${file.currentFormat.split('/')[1]}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }, index * 250);
      }
    });
  };

  const handleDownloadSingle = (file: ProcessedFile) => {
    if (!file.processedDataUrl) return;
    const link = document.createElement('a');
    link.href = file.processedDataUrl;
    link.download = `ExamPixel_${file.name.split('.')[0]}.${file.currentFormat.split('/')[1]}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Convert Image to high printable PDF standard
  const handleConvertToPDF = () => {
    if (!activeFile) return;
    try {
      const doc = new jsPDF({
        orientation: activeFile.currentWidth > activeFile.currentHeight ? 'landscape' : 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const img = activeFile.processedDataUrl || activeFile.previewUrl;
      const formatExt = activeFile.currentFormat === 'image/png' ? 'PNG' : 'JPEG';
      
      // Calculate fit inside A4 page margin (A4 standard: 210 x 297 mm)
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 15;
      
      let targetW = pageW - (margin * 2);
      let targetH = targetW * (activeFile.currentHeight / activeFile.currentWidth);
      
      if (targetH > pageH - (margin * 2)) {
        targetH = pageH - (margin * 2);
        targetW = targetH * (activeFile.currentWidth / activeFile.currentHeight);
      }
      
      doc.addImage(img, formatExt, margin, margin, targetW, targetH);
      doc.save(`ExamPixel_${activeFile.name.split('.')[0]}_document.pdf`);
    } catch (err: any) {
      setErrorAlert(`Failed to generate PDF: ${err.message}`);
    }
  };

  // Reset the active file back to original upload properties
  const handleResetActiveFile = () => {
    if (!activeFile) return;
    handleUpdateActiveFile({
      currentWidth: activeFile.originalWidth || 500,
      currentHeight: activeFile.originalHeight || 500,
      currentFormat: 'image/jpeg',
      currentQuality: 0.85,
      targetMaxKB: undefined,
      brightness: 0,
      contrast: 0,
      sharpness: false,
      blackAndWhite: false,
      transparentBgToWhite: true,
      whiteBgToTransparent: false,
      blurBackground: false,
      rotation: 0,
      flipHorizontal: false,
      flipVertical: false,
      cropX: undefined,
      cropY: undefined,
      cropW: undefined,
      cropH: undefined,
    });
  };

  const handleStartConvertingScroll = () => {
    document.getElementById('tool-workspace-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuickResize = () => {
    const calculatedPxW = getDpiPx(quickWidth, quickUnit);
    const calculatedPxH = getDpiPx(quickHeight, quickUnit);

    if (activeFile) {
      handleUpdateActiveFile({
        currentWidth: calculatedPxW,
        currentHeight: calculatedPxH,
      });
      setActiveTab('resize');
      document.getElementById('tool-workspace-section')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      setPendingSetup({
        width: calculatedPxW,
        height: calculatedPxH,
        activeTabAfterUpload: 'resize'
      });
      document.getElementById('file-input')?.click();
    }
  };

  const handleQuickResizeAndDownload = async () => {
    if (!activeFile) {
      handleQuickResize();
      return;
    }
    
    setIsProcessing(true);
    try {
      const calculatedPxW = getDpiPx(quickWidth, quickUnit);
      const calculatedPxH = getDpiPx(quickHeight, quickUnit);
      const updatedFile = {
        ...activeFile,
        currentWidth: calculatedPxW,
        currentHeight: calculatedPxH,
      };
      const processed = await processImageFile(updatedFile);
      handleDownloadSingle(processed);
      setFiles(prev => prev.map(f => f.id === activeFile.id ? { ...processed, status: 'success' } : f));
    } catch (err: any) {
      setErrorAlert(`Failed to resize and download: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickCompress = () => {
    if (activeFile) {
      handleUpdateActiveFile({
        targetMaxKB: quickKB,
      });
      setActiveTab('compress');
      document.getElementById('tool-workspace-section')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      setPendingSetup({
        targetKB: quickKB,
        activeTabAfterUpload: 'compress'
      });
      document.getElementById('file-input')?.click();
    }
  };

  const handleQuickCompressAndDownload = async () => {
    if (!activeFile) {
      handleQuickCompress();
      return;
    }
    
    setIsProcessing(true);
    try {
      const updatedFile = {
        ...activeFile,
        targetMaxKB: quickKB,
      };
      const processed = await processImageFile(updatedFile);
      handleDownloadSingle(processed);
      setFiles(prev => prev.map(f => f.id === activeFile.id ? { ...processed, status: 'success' } : f));
    } catch (err: any) {
      setErrorAlert(`Failed to compress and download: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickConvert = () => {
    const targetTab = quickBW ? 'signature' : 'converter';
    if (activeFile) {
      handleUpdateActiveFile({
        currentFormat: quickFormat,
        blackAndWhite: quickBW,
      });
      setActiveTab(targetTab);
      document.getElementById('tool-workspace-section')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      setPendingSetup({
        format: quickFormat,
        blackAndWhite: quickBW,
        activeTabAfterUpload: targetTab
      });
      document.getElementById('file-input')?.click();
    }
  };

  const handleQuickConvertAndDownload = async () => {
    if (!activeFile) {
      handleQuickConvert();
      return;
    }
    
    setIsProcessing(true);
    try {
      const updatedFile = {
        ...activeFile,
        currentFormat: quickFormat,
        blackAndWhite: quickBW,
      };
      const processed = await processImageFile(updatedFile);
      handleDownloadSingle(processed);
      setFiles(prev => prev.map(f => f.id === activeFile.id ? { ...processed, status: 'success' } : f));
    } catch (err: any) {
      setErrorAlert(`Failed to convert and download: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e0e7ff] via-[#ffffff] to-[#f0f9ff] dark:from-neutral-950 dark:via-neutral-900 dark:to-slate-950 text-neutral-800 dark:text-neutral-100 transition-colors duration-200 relative overflow-x-hidden">
      {/* Decorative Mesh Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-300/30 dark:bg-blue-900/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[40%] h-[40%] bg-indigo-300/30 dark:bg-indigo-900/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      {/* Top micro helper bar */}
      <div className="bg-white/40 dark:bg-neutral-900/30 backdrop-blur-md border-b border-white/40 dark:border-neutral-800/30 px-4 py-2 relative z-10">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-[10px] sm:text-xs">
          <div className="flex items-center gap-4 text-neutral-500 dark:text-neutral-400">
            <span className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-emerald-500" />
              <span>100% Offline Client-Side processing (GDPR & UPSC compliant)</span>
            </span>
            <span className="hidden md:flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-full">
              ⚡ Safe sandbox: Files never uploaded to servers
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-neutral-400 text-[10px]">v1.4 Gen-Z style</span>
          </div>
        </div>
      </div>

      {/* Main Header navigation */}
      <header className="sticky top-0 z-40 bg-white/40 dark:bg-neutral-950/40 backdrop-blur-md border-b border-white/40 dark:border-neutral-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-sky-400 via-indigo-500 to-indigo-700 flex items-center justify-center shadow-md">
              <span className="text-white font-extrabold text-sm tracking-tight">EP</span>
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight leading-none text-neutral-900 dark:text-white">
                ExamPixel <span className="text-[10px] font-normal text-neutral-400 dark:text-neutral-500">/ QuickKB</span>
              </h1>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400 hidden sm:block">Govt Exam Image Formatting Suite</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              id="cta-workspace-jump"
              onClick={handleStartConvertingScroll}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-4 rounded-2xl shadow-sm transition transform active:scale-95 cursor-pointer"
            >
              Start Converting
            </button>
          </div>
        </div>
      </header>

      {/* Hero Header Area */}
      <section className="relative overflow-hidden pt-12 pb-16 px-4 md:px-8 text-center bg-gradient-to-b from-sky-100/35 via-white to-transparent dark:from-neutral-900/30 dark:to-transparent">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-tr from-indigo-300/10 to-sky-400/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        
        <div className="max-w-4xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[11px] font-bold rounded-full mb-4 border border-indigo-500/20">
            <Sparkles className="w-3.5 h-3.5 animate-bounce" />
            <span>Gen Z Sizing Hub for Indian Aspirants</span>
          </span>
          
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white leading-tight">
            Resize, Compress & Convert <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 via-indigo-500 to-indigo-600">
              Images Instantly
            </span>
          </h2>

          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-4 max-w-2xl mx-auto leading-relaxed">
            Perfect for government portals like <strong>UPSC, SSC, RRB, IBPS, and State PSCs</strong>. Set physical centimeters boundaries, isolate signatures, and compress down to exactly 10KB, 20KB or 50KB offline with zero quality ruins.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center items-center">
            <button
              id="hero-cta-btn"
              onClick={handleStartConvertingScroll}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-extrabold text-sm rounded-2xl shadow-lg hover:shadow-indigo-500/10 transition-all duration-150 transform hover:-translate-y-0.5 cursor-pointer"
            >
              Start Converting
            </button>
            <a
              href="#faq-accordion"
              className="text-xs font-bold text-neutral-600 dark:text-neutral-350 hover:text-indigo-600 transition underline"
            >
              How it works (FAQ)
            </a>
          </div>
        </div>

        {/* Sponsor Banner upper location */}
        <AdSpot type="top-banner" />
      </section>

      {/* ⚡ Dynamic Quick Actions Panel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mb-12 -mt-4 relative z-25">
        
        {/* Pending Setup Alert banner overlay */}
        {pendingSetup && (
          <div className="mb-6 bg-indigo-500/10 dark:bg-indigo-500/5 backdrop-blur-xl border border-indigo-500/20 rounded-3xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-500 animate-pulse">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <p className="font-extrabold text-neutral-850 dark:text-neutral-100">Pending Setup Armed & Ready!</p>
                <p className="text-neutral-500 dark:text-neutral-400 mt-0.5">
                  We've primed: {' '}
                  {pendingSetup.width && <span className="font-semibold text-indigo-600 dark:text-indigo-400">{pendingSetup.width}x{pendingSetup.height}px</span>}
                  {pendingSetup.targetKB && <span className="font-semibold text-sky-600 dark:text-sky-450"> • under {pendingSetup.targetKB} KB Limit</span>}
                  {pendingSetup.format && <span className="font-semibold text-teal-600 dark:text-teal-400"> • Converter to {pendingSetup.format.split('/')[1]?.toUpperCase()}</span>}
                  {pendingSetup.blackAndWhite && <span className="font-semibold text-rose-600 dark:text-rose-450"> • B&W Ink Enhanced</span>}
                  . drop your photo or signature inside the uploader to trigger.
                </p>
              </div>
            </div>
            <button
              onClick={() => setPendingSetup(null)}
              className="px-3 py-1.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 rounded-xl font-bold transition text-[11px]"
            >
              Reset Setup
            </button>
          </div>
        )}

        <div className="bg-white/40 dark:bg-neutral-900/35 backdrop-blur-xl border border-white/60 dark:border-neutral-800/35 rounded-[36px] p-6 sm:p-8 shadow-2xl shadow-indigo-100/30 dark:shadow-none">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <span className="text-[10px] font-mono tracking-widest text-indigo-600 dark:text-indigo-400 uppercase font-black">
                Quick Action Station
              </span>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-neutral-900 dark:text-white mt-1">
                Configure Actions Instantly
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                Configure your target parameters below. Click any button to execute instantly on your active file, or preset before uploading!
              </p>
            </div>
            
            {activeFile && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl px-4 py-2 text-xs flex items-center gap-2 text-emerald-800 dark:text-emerald-450 self-start md:self-auto">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Active File: <strong className="font-extrabold truncate max-w-[120px] inline-block align-bottom">{activeFile.name}</strong> is selected</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* COLUMN 1: Dimensions Resize */}
            <div className="bg-white/50 dark:bg-neutral-950/20 backdrop-blur-md border border-white/80 dark:border-neutral-800/40 p-5 rounded-2xl flex flex-col justify-between shadow-xs relative">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Maximize2 className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-neutral-900 dark:text-white leading-tight">1. Sizing / Dimensions</h4>
                    <p className="text-[10px] text-neutral-450">Set precise width/height limits</p>
                  </div>
                </div>

                {/* Sizing inputs */}
                <div className="grid grid-cols-2 gap-2 mt-4">
                  <div>
                    <label className="block text-[10px] tracking-wide font-bold uppercase text-neutral-400 dark:text-neutral-500 mb-1">Width</label>
                    <input 
                      type="number"
                      value={quickWidth}
                      onChange={(e) => setQuickWidth(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full text-xs font-bold p-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-xl bg-white/40 dark:bg-neutral-900/40"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-wide font-bold uppercase text-neutral-400 dark:text-neutral-500 mb-1">Height</label>
                    <input 
                      type="number"
                      value={quickHeight}
                      onChange={(e) => setQuickHeight(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full text-xs font-bold p-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-xl bg-white/40 dark:bg-neutral-900/40"
                    />
                  </div>
                </div>

                {/* Unit Selector */}
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-neutral-450 dark:text-neutral-500 text-[10px] font-bold">Standard Unit</span>
                  <div className="flex bg-neutral-100 dark:bg-neutral-900 rounded-lg p-0.5 border border-neutral-200/50 dark:border-neutral-800">
                    {(['px', 'cm', 'mm'] as const).map((u) => (
                      <button
                        key={u}
                        onClick={() => setQuickUnit(u)}
                        className={`text-[10px] font-extrabold px-2 py-1 rounded-md transition-all cursor-pointer ${
                          quickUnit === u 
                            ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-xs' 
                            : 'text-neutral-500 hover:text-neutral-850 dark:hover:text-white'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Calculated pixels helper (if unit is other than px) */}
                {quickUnit !== 'px' && (
                  <p className="text-[10px] text-indigo-500 font-medium mt-1">
                    🎯 Yields: <strong>{getDpiPx(quickWidth, quickUnit)}</strong> × <strong>{getDpiPx(quickHeight, quickUnit)}</strong> px (At standard form 96 DPI)
                  </p>
                )}

                {/* Presets Grid */}
                <div className="mt-4 pt-3 border-t border-neutral-200/40 dark:border-neutral-850">
                  <span className="text-[9px] tracking-wider uppercase font-bold text-neutral-400 dark:text-neutral-500">Fast Presets</span>
                  <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                    {[
                      { l: 'Passport (3.5x4.5cm)', w: 3.5, h: 4.5, u: 'cm' as const },
                      { l: 'Signature Box', w: 250, h: 100, u: 'px' as const },
                      { l: 'Aadhar Size', w: 413, h: 531, u: 'px' as const },
                      { l: 'UPSC Frame', w: 350, h: 350, u: 'px' as const }
                    ].map((pre) => (
                      <button
                        key={pre.l}
                        onClick={() => {
                          setQuickWidth(pre.w);
                          setQuickHeight(pre.h);
                          setQuickUnit(pre.u);
                        }}
                        className="text-[10px] font-bold py-1 px-1.5 text-left border border-neutral-200/50 dark:border-neutral-800 rounded-lg hover:bg-neutral-55 dark:hover:bg-neutral-900 transition text-neutral-600 dark:text-neutral-400 truncate"
                        title={pre.l}
                      >
                        {pre.l}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 mt-6">
                <button
                  onClick={handleQuickResize}
                  className="w-full py-3 bg-indigo-55 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-150 hover:text-indigo-800 dark:hover:bg-indigo-900/40 font-extrabold text-xs rounded-xl transition transform active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>{activeFile ? '📐 Apply Sizing' : '📐 Setup & Upload'}</span>
                </button>
                {activeFile && (
                  <button
                    onClick={handleQuickResizeAndDownload}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-500/15 transition transform active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Resized Image</span>
                  </button>
                )}
              </div>
            </div>

            {/* COLUMN 2: Exact KB Squeeze */}
            <div className="bg-white/50 dark:bg-neutral-950/20 backdrop-blur-md border border-white/80 dark:border-neutral-800/40 p-5 rounded-2xl flex flex-col justify-between shadow-xs relative">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-450 flex items-center justify-center">
                    <Scale className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-neutral-900 dark:text-white leading-tight">2. Target KB Limit</h4>
                    <p className="text-[10px] text-neutral-450">Compress below specific limits</p>
                  </div>
                </div>

                {/* Fast KB targets selection pills */}
                <div className="mt-4">
                  <span className="text-[9px] tracking-wider uppercase font-bold text-neutral-400 dark:text-neutral-500">Click to set target limits</span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {[
                      { l: 'Under 20 KB', v: 20 },
                      { l: 'Under 50 KB', v: 50 },
                      { l: 'Under 100 KB', v: 100 },
                      { l: 'Under 200 KB', v: 200 },
                    ].map((opt) => (
                      <button
                        key={opt.v}
                        onClick={() => setQuickKB(opt.v)}
                        className={`text-[10px] font-extrabold px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                          quickKB === opt.v
                            ? 'bg-sky-500 text-white shadow-xs'
                            : 'bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-100 text-neutral-600 dark:text-neutral-400 border border-neutral-200/50 dark:border-neutral-800'
                        }`}
                      >
                        {opt.l}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom target input range */}
                <div className="mt-5">
                  <div className="flex justify-between items-center text-[10px] font-bold text-neutral-450 dark:text-neutral-500 mb-1">
                    <span>CUSTOM TARGET SIZE</span>
                    <span className="text-sky-600 dark:text-sky-450 text-xs">{quickKB} KB</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="500"
                    step="5"
                    value={quickKB}
                    onChange={(e) => setQuickKB(parseInt(e.target.value))}
                    className="w-full accent-sky-500 h-1 bg-neutral-200 dark:bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[8px] text-neutral-400 font-semibold mt-1">
                    <span>5 KB</span>
                    <span>250 KB</span>
                    <span>500 KB</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 mt-6">
                <button
                  onClick={handleQuickCompress}
                  className="w-full py-3 bg-sky-50 dark:bg-sky-950/45 text-sky-700 dark:text-sky-305 hover:bg-sky-100 hover:text-sky-800 dark:hover:bg-sky-900/30 font-extrabold text-xs rounded-xl transition transform active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>{activeFile ? '🗜️ Apply Compression' : '🗜️ Setup & Upload'}</span>
                </button>
                {activeFile && (
                  <button
                    onClick={handleQuickCompressAndDownload}
                    className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-sky-500/15 transition transform active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Compressed Image</span>
                  </button>
                )}
              </div>
            </div>

            {/* COLUMN 3: Format & Ink Converter */}
            <div className="bg-white/50 dark:bg-neutral-950/20 backdrop-blur-md border border-white/80 dark:border-neutral-800/40 p-5 rounded-2xl flex flex-col justify-between shadow-xs relative">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                    <RefreshCw className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-neutral-950 dark:text-white leading-tight">3. Convert & Retouch</h4>
                    <p className="text-[10px] text-neutral-450">Format conversions & signature ink</p>
                  </div>
                </div>

                {/* Target extension formatting */}
                <div className="mt-4">
                  <span className="text-[9px] tracking-wider uppercase font-bold text-neutral-400 dark:text-neutral-500">Export Target Format</span>
                  <div className="grid grid-cols-3 gap-1.5 mt-1.5">
                    {[
                      { l: 'JPEG / JPG', v: 'image/jpeg' },
                      { l: 'PNG image', v: 'image/png' },
                      { l: 'WEBP image', v: 'image/webp' },
                    ].map((fmt) => (
                      <button
                        key={fmt.v}
                        onClick={() => setQuickFormat(fmt.v)}
                        className={`text-[10px] font-extrabold py-2 px-1.5 rounded-xl text-center border transition-all cursor-pointer ${
                          quickFormat === fmt.v
                            ? 'bg-teal-500 text-white border-teal-500 shadow-xs'
                            : 'bg-neutral-50 dark:bg-neutral-905 text-neutral-600 dark:text-neutral-400 border-neutral-200/50 dark:border-neutral-800 hover:bg-neutral-100'
                        }`}
                      >
                        {fmt.l.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Signature Ink mode toggle */}
                <div className="mt-5 bg-neutral-100/50 dark:bg-neutral-900/30 p-2.5 rounded-xl border border-neutral-200/40 dark:border-neutral-800 flex items-center justify-between">
                  <div>
                    <h5 className="text-[10px] font-extrabold text-neutral-800 dark:text-neutral-200">Signature Ink Retouch</h5>
                    <p className="text-[9px] text-neutral-450 leading-none mt-0.5">Cleans signature backgrounds</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={quickBW}
                      onChange={(e) => setQuickBW(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-8 h-4 bg-neutral-200 peer-focus:outline-none rounded-full peer dark:bg-neutral-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all dark:border-gray-600 peer-checked:bg-teal-500"></div>
                  </label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 mt-6">
                <button
                  onClick={handleQuickConvert}
                  className="w-full py-3 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 hover:bg-teal-100 hover:text-teal-800 dark:hover:bg-teal-900/30 font-extrabold text-xs rounded-xl transition transform active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{activeFile ? '🔄 Apply Converter' : '🔄 Setup & Upload'}</span>
                </button>
                {activeFile && (
                  <button
                    onClick={handleQuickConvertAndDownload}
                    className="w-full py-3 bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-teal-500/15 transition transform active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Converted Image</span>
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Main Core Formulator Workspace */}
      <main id="tool-workspace-section" className="max-w-7xl mx-auto px-4 sm:px-6 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Upload Zone + Active Adjustments (Columns 1-4) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Real-time Workspace Manager */}
          <BatchManager
            files={files}
            activeFileId={activeFileId}
            onSelectFile={handleSelectFile}
            onRemoveFile={handleRemoveFile}
            onAddFiles={handleAddFiles}
            onDownloadAll={handleDownloadAll}
            onDownloadSingle={handleDownloadSingle}
          />

          {activeFile && (
            <ImageAdjuster
              activeFile={activeFile}
              onChange={handleUpdateActiveFile}
            />
          )}

          {/* Privacy Settings lock */}
          <div className="bg-white/50 dark:bg-neutral-900/40 backdrop-blur-md border border-white/60 dark:border-neutral-800/40 rounded-3xl p-5 shadow-xl shadow-indigo-100/10 dark:shadow-none text-xs relative overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1">
                <Shield className="w-4 h-4 text-emerald-500" />
                Local Privacy Sandboxing
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  id="toggle-privacy"
                  type="checkbox"
                  checked={privacyMode}
                  onChange={(e) => setPrivacyMode(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-8 h-4 bg-neutral-200 peer-focus:outline-none rounded-full peer dark:bg-neutral-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all dark:border-gray-600 peer-checked:bg-emerald-500"></div>
              </label>
            </div>
            <p className="text-[10px] text-neutral-400 dark:text-neutral-400 leading-normal mb-3">
              When standard, no file remains inside memory buffers. Our compiler processes data straight inside local canvas bitmaps.
            </p>
            {files.length > 0 && (
              <button
                id="btn-wipe-session"
                onClick={handleClearWorkspace}
                className="w-full py-2 bg-neutral-50 dark:bg-neutral-950 hover:bg-rose-50 dark:hover:bg-neutral-800 border border-neutral-200/50 dark:border-neutral-800 text-[10px] font-bold text-rose-600 dark:text-rose-400 rounded-xl transition cursor-pointer"
              >
                Wipe all Active Workspace (Security Clear)
              </button>
            )}
          </div>
        </div>

        {/* Right Side: Primary Canvas View + Presets Drawer (Columns 5-12) */}
        <div className="lg:col-span-8 space-y-6">

          {/* ERROR ALERT DISPLAY */}
          {errorAlert && (
            <div className="flex items-center justify-between bg-rose-50 dark:bg-rose-950/20 border border-rose-250 dark:border-rose-900 rounded-2xl p-4 text-xs text-rose-700 dark:text-rose-455">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <p className="font-semibold">{errorAlert}</p>
              </div>
              <button
                id="btn-dismiss-alert"
                onClick={() => setErrorAlert(null)}
                className="font-bold hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Canvas Main Output Preview Grid */}
          {activeFile ? (
            <div className="bg-white/50 dark:bg-neutral-900/40 backdrop-blur-xl border border-white/60 dark:border-neutral-800/40 rounded-3xl p-5 md:p-6 shadow-xl shadow-blue-105/10 dark:shadow-none relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-850 pb-4 mb-4 flex-wrap gap-2">
                <div>
                  <span className="text-[9px] font-mono uppercase tracking-widest text-neutral-400 dark:text-neutral-500 leading-none">
                    Live Real-Time Sandboxed Preview
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <h3 className="font-bold text-sm text-neutral-900 dark:text-white truncate max-w-xs">
                      {activeFile.name}
                    </h3>
                    {isProcessing && (
                      <span className="flex items-center gap-1 text-[10px] text-neutral-400 font-mono">
                        <RefreshCw className="w-3 h-3 animate-spin text-indigo-500" />
                        <span>Rendering...</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    id="btn-reset-preview"
                    onClick={handleResetActiveFile}
                    className="p-1 px-3 border border-neutral-200/80 dark:border-neutral-800 rounded-xl text-[10px] font-bold text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-300 flex items-center gap-1 transition active:scale-95 cursor-pointer"
                    title="Undo all sliders"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Parameters</span>
                  </button>

                  <button
                    id="btn-ready-download"
                    onClick={() => handleDownloadSingle(activeFile)}
                    disabled={!activeFile.processedDataUrl}
                    className="flex items-center gap-1.5 text-xs font-bold text-white bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 p-2.5 px-4 rounded-xl shadow-md disabled:opacity-40 select-none cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Format</span>
                  </button>
                </div>
              </div>

              {/* Side-by-side or overlapping visual card views */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-h-[300px]">
                
                {/* BEFORE snap */}
                <div className="bg-neutral-50 dark:bg-neutral-950/40 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-800/40 flex flex-col justify-between">
                  <div className="flex justify-between items-center text-[10px] font-semibold text-neutral-450 dark:text-neutral-500 mb-2 font-mono">
                    <span>Source Snapshot (Original)</span>
                    <span>{activeFile.originalWidth} x {activeFile.originalHeight} px</span>
                  </div>
                  
                  <div className="flex-1 bg-neutral-100 dark:bg-neutral-900 border border-dashed border-neutral-200 dark:border-neutral-750 rounded-xl overflow-hidden flex items-center justify-center p-2 relative min-h-[220px]">
                    <img
                      referrerPolicy="no-referrer"
                      src={activeFile.previewUrl}
                      alt="Source Snapshot"
                      className="max-h-[280px] w-auto object-contain rounded-md"
                    />
                  </div>

                  <div className="mt-3 flex justify-between text-xs text-neutral-500 font-mono">
                    <span>Format: {activeFile.originalType.split('/')[1]?.toUpperCase() || 'JPEG'}</span>
                    <span>Size: {originalKB} KB</span>
                  </div>
                </div>

                {/* AFTER format rendering */}
                <div className="bg-[#f0f9ff]/20 dark:bg-neutral-950/20 rounded-2xl p-4 border border-sky-100/40 dark:border-neutral-800/60 flex flex-col justify-between relative">
                  <div className="flex justify-between items-center text-[10px] font-semibold text-neutral-450 dark:text-neutral-500 mb-2 font-mono">
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold">ExamPixel Formated Output</span>
                    <span>{currentW} x {currentH} px</span>
                  </div>

                  <div className="flex-1 bg-neutral-100 dark:bg-neutral-900/40 border border-neutral-200 dark:border-neutral-750 rounded-xl overflow-hidden flex items-center justify-center p-2 relative min-h-[220px]">
                    {activeFile.processedDataUrl ? (
                      <img
                        referrerPolicy="no-referrer"
                        src={activeFile.processedDataUrl}
                        alt="ExamPixel Formated Output"
                        className="max-h-[280px] w-auto object-contain rounded-md shadow-sm"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-2 text-neutral-400 font-medium">
                        <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
                        <span className="text-xs">Applying transforms...</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex justify-between text-xs font-mono">
                    <span className="text-neutral-600 dark:text-neutral-400">Export: {activeFile.currentFormat.split('/')[1]?.toUpperCase()}</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold">Size: {processedKB} KB</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white/40 dark:bg-neutral-900/30 backdrop-blur-xl border border-white/40 dark:border-neutral-800/30 rounded-3xl p-12 text-center shadow-xl shadow-blue-100/10 dark:shadow-none relative overflow-hidden">
              <FileImage className="w-16 h-16 text-indigo-400 dark:text-indigo-500 mx-auto mb-4 animate-bounce" />
              <h3 className="font-extrabold text-xl text-neutral-900 dark:text-white leading-tight">Your Canvas is Dormant</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-450 max-w-md mx-auto mt-2 leading-relaxed">
                Drag-and-drop or select any marksheet scan, signature photo, or ID proof photograph inside the Workspace on the left to activate physical resizing sliders.
              </p>
            </div>
          )}

          {/* Tabs switch panel */}
          <div className="bg-white/60 dark:bg-neutral-900/40 backdrop-blur-lg border border-white/60 dark:border-neutral-800/30 rounded-3xl p-2.5 shadow-md shadow-indigo-100/5 dark:shadow-none relative overflow-hidden">
            <nav className="flex flex-wrap gap-1" aria-label="Tabs controls">
              {[
                { id: 'resize', label: 'Dimensions Resize' },
                { id: 'compress', label: 'Exact KB Compress' },
                { id: 'signature', label: 'Signature Ink' },
                { id: 'converter', label: 'Format Converter' },
                { id: 'crop', label: 'Aspect Ratio Crop' },
                { id: 'backgrounds', label: 'Form Backgrounds' },
                { id: 'pdf', label: 'Image to PDF' }
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    id={`tab-select-btn-${tab.id}`}
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 px-3.5 text-xs font-bold rounded-2xl transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-900 shadow-sm'
                        : 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-55 dark:text-neutral-400 dark:hover:text-white dark:hover:bg-neutral-850'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Active Tab Configuration content wrapper */}
          <ToolTabContent
            activeTab={activeTab}
            activeFile={activeFile}
            onChange={handleUpdateActiveFile}
            onApplyPreset={handleApplyPreset}
            onConvertToPDF={handleConvertToPDF}
            onDownload={() => activeFile && handleDownloadSingle(activeFile)}
          />

          {/* Govt Exam Special Section Highlight */}
          <GovtExamSpecial
            activeFile={activeFile}
            onApplyPreset={handleApplyPreset}
          />

          {/* Inline advertisement place */}
          <AdSpot type="inline" />

          {/* Dynamic SEO Template selector helper */}
          <div className="space-y-4 border-t border-neutral-200/60 dark:border-neutral-800 pt-8">
            <div>
              <span className="text-[10px] font-mono tracking-widest text-indigo-600 dark:text-indigo-400 uppercase font-bold">
                Quick SEO landing templates
              </span>
              <h3 className="text-lg font-extrabold tracking-tight text-neutral-950 dark:text-white mt-1">
                Aspirant SEO Guides Directory
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {SEO_PAGES.map((page) => (
                <button
                  id={`seo-link-tab-${page.slug}`}
                  key={page.slug}
                  onClick={() => setSelectedSeoSlug(page.slug)}
                  className={`text-[11px] font-bold py-2 px-3.5 rounded-xl border transition-all cursor-pointer ${
                    selectedSeoSlug === page.slug
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                      : 'bg-white/40 dark:bg-neutral-900/40 text-neutral-600 dark:text-neutral-400 border-white/60 dark:border-neutral-800/40 hover:bg-white/80 dark:hover:bg-neutral-900/70 backdrop-blur-sm shadow-sm'
                  }`}
                >
                  {page.title}
                </button>
              ))}
            </div>

            <SEOPage
              activeSlug={selectedSeoSlug}
              onApplyPreset={handleApplySEOPagePreset}
            />
          </div>

        </div>

      </main>

      {/* Accordion list details */}
      <section id="faq-accordion" className="max-w-4xl mx-auto px-4 pb-20 border-t border-neutral-200 dark:border-neutral-850 pt-16">
        <div className="text-center mb-10">
          <h3 className="text-2xl font-extrabold text-neutral-950 dark:text-white tracking-tight">Need help? We have answers</h3>
          <p className="text-xs text-neutral-550 dark:text-neutral-400 mt-2">Answers regarding photo parameters, size bounds and browser sandbox limits.</p>
        </div>

        <div className="space-y-4 max-w-2xl mx-auto">
          {[
            { q: 'Is it safe to upload my signature and Aadhaar card here?', a: 'Yes, absolutely. ExamPixel operates completely offline on your server/browser using HTML5 Canvas API. No images are uploaded to any server or storage. Your personal information remains safe on your local drive.' },
            { q: 'How do I compress my photos to exactly 20KB for SSC form?', a: 'Just choose the SSC Photograph preset from our Smart Govt Exam menu, or go to the Compress tab and select the "20KB" constraint button. Our algorithm recursively adjusts parameters until the size fits exactly under 20KB.' },
            { q: 'Is there a limit on file size uploads?', a: 'Since files are processed inside your device memory buffers, we support massive images up to 25MB instantly. There are no bulk queue limits.' },
            { q: 'Can I generate printable A4 document PDFs?', a: 'Yes. Go to the "Image to PDF" tab under the main workspace, and click "Generate PDF". It wraps your marksheets and certificates perfectly with proper page boundaries.' }
          ].map((item, index) => (
            <details key={index} className="group border border-neutral-250 dark:border-neutral-800 rounded-2xl p-4 bg-white dark:bg-neutral-905 cursor-pointer">
              <summary className="flex items-center justify-between text-xs font-bold text-neutral-850 dark:text-white list-none select-none">
                <span>{item.q}</span>
                <span className="text-neutral-400 transition group-open:rotate-180 font-mono text-base">&darr;</span>
              </summary>
              <p className="text-xs text-neutral-607 dark:text-neutral-400 leading-relaxed mt-2.5 pl-3 border-l-2 border-indigo-500">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Footer Banner ad */}
      <AdSpot type="footer" />

      {/* Modern Footer elements */}
      <footer className="bg-white/30 dark:bg-neutral-950/40 backdrop-blur-md border-t border-white/40 dark:border-neutral-800/30 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <div className="flex items-center gap-2">
              <span className="text-neutral-900 dark:text-white font-extrabold text-sm flex items-center gap-1">
                ExamPixel <span className="text-indigo-600 dark:text-indigo-400">Pro</span>
              </span>
              <span className="text-[9px] font-mono bg-indigo-50 dark:bg-indigo-950 text-indigo-600 px-2.5 py-0.5 rounded-full">v1.4</span>
            </div>
            <p className="text-xs text-neutral-400 mt-2 max-w-sm">
              Helping Indian and global job candidates secure forms with perfect, zero-reject image resolutions for state notifications.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            <a href="#about" className="hover:text-indigo-600 transition">About</a>
            <span>&bull;</span>
            <a href="#privacy" className="hover:text-indigo-600 transition">Privacy Policy</a>
            <span>&bull;</span>
            <a href="#terms" className="hover:text-indigo-600 transition">Terms</a>
            <span>&bull;</span>
            <a href="#blog" className="hover:text-indigo-600 transition">Blog</a>
            <span>&bull;</span>
            <a href="#contact" className="hover:text-indigo-600 transition">Contact</a>
          </div>

          <p className="text-xs text-neutral-400 font-mono">
            Rights Reserved &copy; Shubham {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}
