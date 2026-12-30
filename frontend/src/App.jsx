import { useState } from "react";
import LanguageSelect from "./components/LanguageSelect";
import TranslationBox from "./components/TranslationBox";
import { translateText } from "./services/api";

export default function App() {
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("hi");
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [matchQuality, setMatchQuality] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSwap = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    if (translatedText) {
      setInputText(translatedText.slice(0, 500));
      setTranslatedText("");
    }
    setError("");
  };

  const handleClear = () => {
    setInputText("");
    setTranslatedText("");
    setMatchQuality(null);
    setError("");
  };

  const handleTranslate = async (e) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) {
      setError("Please enter some text to translate.");
      return;
    }
    if (sourceLang === targetLang) {
      setTranslatedText(trimmed);
      setMatchQuality(1);
      setError("");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const data = await translateText({
        text: trimmed,
        source: sourceLang,
        target: targetLang,
      });
      setTranslatedText(data.translated_text);
      setMatchQuality(data.match_quality);
    } catch (err) {
      setError(err.message || "Unable to translate text right now.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-slate-50 to-sky-100 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="rounded-2xl border-2 border-indigo-200 bg-white/90 px-6 py-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-indigo-950">
             VOICE BORDER
            </h1>
            <span className="rounded-full border border-indigo-300 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              FastAPI · MyMemory
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
           YOU SAY , WE TRANSLATE
          </p>
        </header>

        <form
          onSubmit={handleTranslate}
          className="space-y-5 rounded-2xl border-2 border-slate-300 bg-white p-6 shadow-md"
        >
          <LanguageSelect
            source={sourceLang}
            target={targetLang}
            onSourceChange={setSourceLang}
            onTargetChange={setTargetLang}
            onSwap={handleSwap}
            disabled={isLoading}
          />

          <TranslationBox
            inputText={inputText}
            translatedText={translatedText}
            sourceLang={sourceLang}
            targetLang={targetLang}
            isLoading={isLoading}
            onInputChange={setInputText}
            onClear={handleClear}
          />

          {error && (
            <div
              role="alert"
              className="rounded-xl border-2 border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-800"
            >
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              {matchQuality !== null
                ? `Provider: MyMemory · Match: ${Math.round(matchQuality * 100)}%`
                : "Provider: MyMemory · Ready"}
            </span>

            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="rounded-xl border border-indigo-700 bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {isLoading ? "Translating..." : "Translate"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}