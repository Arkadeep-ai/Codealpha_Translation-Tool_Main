const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "bn", label: "Bengali" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "ja", label: "Japanese" },
  { code: "ta", label: "Tamil" },
  { code: "te", label: "Telugu" },
  { code: "ar", label: "Arabic" },
];

export default function LanguageSelect({
  source,
  target,
  onSourceChange,
  onTargetChange,
  onSwap,
  disabled = false,
}) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
      <div className="flex-1">
        <label
          htmlFor="source-lang"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Source Language
        </label>
        <select
          id="source-lang"
          value={source}
          disabled={disabled}
          onChange={(e) => onSourceChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-500 focus:outline-none"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={onSwap}
        disabled={disabled}
        aria-label="Swap source and target languages"
        className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
      >
        ⇄ Swap
      </button>

      <div className="flex-1">
        <label
          htmlFor="target-lang"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Target Language
        </label>
        <select
          id="target-lang"
          value={target}
          disabled={disabled}
          onChange={(e) => onTargetChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-500 focus:outline-none"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}