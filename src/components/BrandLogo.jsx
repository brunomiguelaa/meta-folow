import React from 'react';

/**
 * Identidade visual SVG limpa do MetaFolow (substitui logotipos locais).
 */
export default function BrandLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5 shrink-0 select-none">
      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-500 flex items-center justify-center shadow-sm ring-1 ring-indigo-600/20">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5 sm:w-6 sm:h-6"
          aria-hidden="true"
        >
          <path
            d="M6 22L12.5 13.5L18 18L26 8.5"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="26" cy="8.5" r="2.4" fill="#FFFFFF" />
          <path
            d="M6 25.5H26"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
          Meta<span className="text-indigo-600">Folow</span>
        </span>
        {!compact && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mt-0.5">
            Goals &amp; KPIs TV
          </span>
        )}
      </div>
    </div>
  );
}
