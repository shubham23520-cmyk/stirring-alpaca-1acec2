import { Award } from 'lucide-react';

interface AdSpotProps {
  type: 'top-banner' | 'sidebar' | 'inline' | 'footer';
}

export default function AdSpot({ type }: AdSpotProps) {
  if (type === 'top-banner') {
    return (
      <div 
        id="ad-top-banner"
        className="w-full max-w-4xl mx-auto my-4 bg-gradient-to-r from-sky-50 to-indigo-50 dark:from-neutral-900 dark:to-neutral-950 border border-sky-100/80 dark:border-neutral-800 rounded-2xl p-4 text-center relative overflow-hidden"
      >
        <div className="absolute top-1 right-2 text-[9px] font-mono tracking-widest text-sky-400 dark:text-neutral-600 uppercase">
          Ad Spot
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-sky-200/50 dark:bg-neutral-800 text-sky-600 dark:text-sky-400 rounded-lg">
              <Award className="w-4 h-4" />
            </span>
            <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
              ExamPixel Pro Ad-Free:
            </p>
          </div>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Speed up applications with 100% private, unlimited bulk conversions. Secure, fast, and watermark-free!
          </p>
          <a
            href="#support"
            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
          >
            Upgrade to premium &rarr;
          </a>
        </div>
      </div>
    );
  }

  if (type === 'sidebar') {
    return (
      <div 
        id="ad-sidebar"
        className="w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-5 sticky top-8 text-center"
      >
        <span className="inline-block text-[9px] font-mono tracking-widest text-neutral-400 dark:text-neutral-500 uppercase mb-3">
          Sponsor Placement
        </span>
        <div className="aspect-[4/3] w-full bg-gradient-to-br from-indigo-500 to-sky-500 rounded-2xl p-4 flex flex-col justify-end text-left text-white shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 scale-150 rotate-12 opacity-15 text-white font-mono text-9xl">
            KB
          </div>
          <p className="text-xs font-mono tracking-wider uppercase opacity-80 mb-1">Government Ready</p>
          <h4 className="text-base font-bold tracking-tight mb-2 leading-tight">
            Need physical prints of your verified forms? 
          </h4>
          <p className="text-xs opacity-90 leading-relaxed mb-4">
            Get instant documents delivered safely to your home step in 24 hours.
          </p>
          <button className="w-full bg-white text-indigo-600 font-semibold py-2 px-3 rounded-xl text-xs hover:bg-neutral-50 transition active:scale-95 cursor-pointer">
            Explore Delivery
          </button>
        </div>
        <div className="mt-3 text-[10px] text-neutral-400 dark:text-neutral-500">
          Ads help keep ExamPixel offline-processing free for all Indian students.
        </div>
      </div>
    );
  }

  if (type === 'inline') {
    return (
      <div 
        id="ad-inline"
        className="w-full bg-slate-50/50 dark:bg-neutral-900/30 border border-dashed border-slate-200 dark:border-neutral-800 rounded-2xl py-3 px-4 text-center my-6"
      >
        <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 dark:text-neutral-600 mb-1">
          Sponsored Link
        </p>
        <p className="text-xs text-neutral-700 dark:text-neutral-300">
          🎓 Preparing for UPSC/SSC? Get <strong className="text-indigo-600 dark:text-indigo-400">300+ free mock tests</strong> and current affairs digests instantly. 
          <a href="#" className="underline ml-1 font-medium text-sky-600 dark:text-sky-400">Access Portal</a>
        </p>
      </div>
    );
  }

  // Footer banner ad
  return (
    <div 
      id="ad-footer"
      className="w-full max-w-4xl mx-auto my-8 bg-neutral-100/70 dark:bg-neutral-900/40 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 text-center relative"
    >
      <div className="absolute top-1 right-2 text-[8px] font-mono text-neutral-400 uppercase">
        Sponsor Panel
      </div>
      <p className="text-xs text-neutral-600 dark:text-neutral-400">
        Proudly supported by local education partners. Want to reach 10M+ government exam aspirants? 
        <a href="#contact" className="ml-1 text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
          Advertise with us
        </a>
      </p>
    </div>
  );
}
