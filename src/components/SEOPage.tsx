import { SEOPageTemplate } from '../types';
import { HelpCircle, CheckCircle2, ShieldAlert, ArrowRight } from 'lucide-react';

export const SEO_PAGES: SEOPageTemplate[] = [
  {
    slug: 'compress-10kb',
    title: 'Compress Image to 10KB',
    heading: 'Instant Image Compressor: Exact 10KB Limit',
    metaDesc: 'Compress and resize JPG, PNG, WEBP files under 10KB with maximum clarity. Perfect for online applications.',
    introText: 'Many government entrance portals require signatures or small passport photos to be strictly under 10KB. Our smart recursive engine downscales and optimizes the quality to fit exactly within 10KB without pixelating the image.',
    targetKB: 10,
    defaultCategory: 'compress',
    defaultTab: 'compress'
  },
  {
    slug: 'compress-50kb',
    title: 'Compress Image to 50KB',
    heading: 'Smart Image Size Reducer under 50KB',
    metaDesc: 'Resize and compress candidate photograph files under 50KB for SSC, UPSC, and online state exam forms.',
    introText: 'UPSC, SSC, and Banking portals usually mandate a photograph limit of 20KB to 50KB. Select this option to scale and compress your upload directly to high-quality 50KB in one tap.',
    targetKB: 50,
    defaultCategory: 'compress',
    defaultTab: 'compress'
  },
  {
    slug: 'compress-100kb',
    title: 'Compress Image to 100KB',
    heading: 'Optimized 100KB File Size Reducer',
    metaDesc: 'Instantly decrease file sizes down to 100KB for marksheet PDFs, certificates, and signature uploads.',
    introText: 'Certificates, marksheets, and identity proof uploads often require scanning under 100KB. This tool lets you convert any massive DSLR snap or phone scan down to exactly 100KB in high resolution.',
    targetKB: 100,
    defaultCategory: 'compress',
    defaultTab: 'compress'
  },
  {
    slug: 'resize-govt-exam',
    title: 'Resize Image for Govt Exams',
    heading: 'SSC, UPSC, Bank, & State Exam Image Formatter',
    metaDesc: 'Automatic sizing for National level portals. Fits standard millimeter and centimeter requirements instantly.',
    introText: 'Portals like SSC, IBPS, and State PSCs reject up to 40% of candidate forms due to wrong image aspect ratios or resolution bounds (e.g., 3.5cm x 4.5cm). This tool converts pixels to exact physical print values with neat margins.',
    defaultCategory: 'govt',
    defaultTab: 'resize'
  },
  {
    slug: 'signature-resize',
    title: 'Signature Resize & Clean-up Tool',
    heading: 'Professional Online Signature Resizer',
    metaDesc: 'Make signatures transparent, sharpen ink lines, threshold to B&W, and compress to target 10KB - 20KB.',
    introText: 'Got a blurry signature shot in bad light? Convert it into a clean, digital ink signature on solid white or transparent backings instantly. Perfect for SSC, banking checks, and job application forms.',
    targetKB: 20,
    defaultCategory: 'signature',
    defaultTab: 'signature'
  },
  {
    slug: 'png-to-jpg',
    title: 'Convert PNG to JPG Online',
    heading: 'High-Fidelity Any Image to JPG/JPEG Converter',
    metaDesc: 'Convert PNG, WEBP, HEIC, GIF, and PDF pages into standard high compatibility JPG format with size controls.',
    introText: 'Most government portals only support files ending in .jpg or .jpeg. If you have a translucent or screenshot PNG files, this tool converts it cleanly, flattening transparency into white space.',
    defaultCategory: 'convert',
    defaultTab: 'converter',
    formatFrom: 'PNG',
    formatTo: 'JPG'
  },
  {
    slug: 'pdf-to-jpg',
    title: 'Convert PDF files to JPG',
    heading: 'Extract PDF Pages as High Resolution JPG Photos',
    metaDesc: 'Convert all page sheets of an upload PDF file into standard JPG/JPEG images in offline sandbox.',
    introText: 'Need to convert your digital marksheet PDF or e-Aadhar document into image assets to upload? This utility helps convert PDF sections direct to single image structures.',
    defaultCategory: 'pdf',
    defaultTab: 'pdf'
  },
  {
    slug: 'passport-photo-maker',
    title: 'Passport Photo Generator',
    heading: 'Instant Passport Photo Sizes (3.5 x 4.5 cm)',
    metaDesc: 'Resize selfie snaps into standard passport dimensions with white backing and formal canvas parameters.',
    introText: 'Create official passport dimensions instantly from standard vertical portraits. Allows custom aspect ratio locks, white backgrounds, and auto smart crop adjustments to keep your face centered.',
    defaultCategory: 'govt',
    defaultTab: 'resize'
  }
];

interface SEOPageProps {
  activeSlug: string;
  onApplyPreset: (page: SEOPageTemplate) => void;
}

export default function SEOPage({ activeSlug, onApplyPreset }: SEOPageProps) {
  const page = SEO_PAGES.find((p) => p.slug === activeSlug) || SEO_PAGES[0];

  return (
    <div 
      id={`seo-page-${page.slug}`}
      className="bg-white/50 dark:bg-neutral-900/40 backdrop-blur-xl border border-white/60 dark:border-neutral-800/40 rounded-3xl p-6 md:p-8 shadow-xl shadow-blue-105/10 dark:shadow-none relative overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-mono font-bold tracking-widest text-sky-600 dark:text-sky-400 uppercase bg-sky-50 dark:bg-sky-950/40 px-3 py-1 rounded-full border border-sky-100 dark:border-sky-900/40">
            SEO Guided Assistant
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 mt-2">
            {page.heading}
          </h2>
        </div>
        <button
          onClick={() => onApplyPreset(page)}
          className="flex items-center gap-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-bold px-5 py-3 rounded-2xl text-xs tracking-wide shadow-md hover:shadow-lg active:scale-95 transition-all duration-150 cursor-pointer"
        >
          <span>Apply Active Smart Settings</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-6">
        {page.introText}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
        <div className="p-4 rounded-2xl bg-white/30 dark:bg-neutral-950/20 backdrop-blur-sm border border-white/40 dark:border-neutral-800/20">
          <h4 className="flex items-center gap-2 text-xs font-bold text-neutral-800 dark:text-neutral-200 mb-2 uppercase tracking-wide">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Official Guidelines Met
          </h4>
          <ul className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
            <li>&bull; Fits SSC Photo limits (3.5cm Width x 4.5cm Height)</li>
            <li>&bull; Signature bounds (3.5cm Width x 1.5cm Height)</li>
            <li>&bull; Strict {page.targetKB ? `${page.targetKB}KB` : 'adjustable'} maximum file threshold</li>
            <li>&bull; Flattened transparency guarantees form acceptance</li>
          </ul>
        </div>

        <div className="p-4 rounded-2xl bg-white/30 dark:bg-neutral-950/20 backdrop-blur-sm border border-white/40 dark:border-neutral-800/20">
          <h4 className="flex items-center gap-2 text-xs font-bold text-neutral-800 dark:text-neutral-200 mb-2 uppercase tracking-wide">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            Offline Privacy Safe
          </h4>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Your government ID proofs, signatures, and photographic marksheets never touch any external server. All operations run 100% locally in your client.
          </p>
        </div>
      </div>

      {/* Accordion FAQ block */}
      <div className="mt-6 border-t border-neutral-200 dark:border-neutral-800 pt-6">
        <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 mb-4 flex items-center gap-2">
          <HelpCircle className="w-4.5 h-4.5 text-indigo-500" />
          Frequently Asked Questions
        </h3>
        <div className="space-y-4">
          <details className="group cursor-pointer">
            <summary className="flex items-center justify-between text-xs font-semibold text-neutral-800 dark:text-neutral-200 list-none">
              <span>Why is my photo rejected by the SSC / UPSC portal?</span>
              <span className="text-neutral-400 transition group-open:rotate-180 font-mono text-base">&darr;</span>
            </summary>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed mt-2 pl-2 border-l border-neutral-200 dark:border-neutral-800">
              Rejected photos are usually due to dimensions not matching exactly (must be 3.5 x 4.5 cm), file sizes exceeding the online threshold (like 20KB or 50KB), or dark background contrast. Using ExamPixel ensures correct centimeter boundaries and perfect auto-compression.
            </p>
          </details>

          <details className="group cursor-pointer">
            <summary className="flex items-center justify-between text-xs font-semibold text-neutral-800 dark:text-neutral-200 list-none">
              <span>What parameters should I use for a signature upload?</span>
              <span className="text-neutral-400 transition group-open:rotate-180 font-mono text-base">&darr;</span>
            </summary>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed mt-2 pl-2 border-l border-neutral-200 dark:border-neutral-800">
              Signatures should follow standard rectangular dimensions (usually 3.5cm x 1.5cm) and be between 10KB and 20KB. Best results are obtained using our **B&W Signature Mode** to convert blue/black ink into high-contrast print ready states.
            </p>
          </details>
        </div>
      </div>
    </div>
  );
}
