import { useState } from "react";

const MAX_CHARS = 500;

export default function TranslationBox({
  inputText,
  translatedText,
  sourceLang,
  targetLang,
  isLoading,
  onInputChange,
  onClear,
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission is blocked
    }
  };

  const handleSpeak = (text, langCode) => {
    if (!text || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Source Input Panel */}
      <div className="flex flex-col rounded-xl border border-slate-300 bg-white p-4 shadow-sm">
        <textarea
          rows={6}
          maxLength={MAX_CHARS}
          value={inputText}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder="Enter text to translate..."
          aria-label="Source text"
          className="w-full flex-1 resize-none border-0 text-slate-900 placeholder-slate-400 focus:outline-none"
        />

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>
            {inputText.length} / {MAX_CHARS}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSpeak(inputText, sourceLang)}
              disabled={!inputText.trim()}
              className="rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              🔊 Listen
            </button>
            <button
              type="button"
              onClick={onClear}
              disabled={!inputText}
              className="rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Translated Output Panel */}
      <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
        <div
          aria-live="polite"
          className="min-h-[144px] flex-1 whitespace-pre-wrap text-slate-900"
        >
          {isLoading ? (
            <span className="text-slate-400">Translating...</span>
          ) : translatedText ? (
            translatedText
          ) : (
            <span className="text-slate-400">
              Translation will appear here...
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-200/70 pt-3 text-xs">
          <button
            type="button"
            onClick={() => handleSpeak(translatedText, targetLang)}
            disabled={!translatedText || isLoading}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          >
            🔊 Listen
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!translatedText || isLoading}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          >
            {copied ? "✓ Copied!" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  );
}