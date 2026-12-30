import html
import os
import httpx


MYMEMORY_URL = "https://api.mymemory.translated.net/get"

LOCALE_MAP = {
    "en": "en-GB",
    "hi": "hi-IN",
    "bn": "bn-IN",
    "es": "es-ES",
    "fr": "fr-FR",
    "de": "de-DE",
    "ja": "ja-JP",
    "ta": "ta-IN",
    "te": "te-IN",
    "ar": "ar-SA",
}


class TranslationError(Exception):
    """Raised when the upstream translation provider returns an error or quota issue."""


def _lang_prefix(code: str) -> str:
    return code.split("-")[0].lower()


def _pick_translation(payload: dict, source: str, target: str) -> tuple[str, float | None]:
    response_data = payload.get("responseData") or {}
    matches = payload.get("matches") or []

    src_prefix = _lang_prefix(source)
    tgt_prefix = _lang_prefix(target)

    def matches_pair(entry: dict) -> bool:
        entry_src = _lang_prefix(str(entry.get("source") or ""))
        entry_tgt = _lang_prefix(str(entry.get("target") or ""))
        if entry_src and entry_src != src_prefix:
            return False
        if entry_tgt and entry_tgt != tgt_prefix:
            return False
        return True

    mt_match = next(
        (
            m for m in matches
            if m.get("created-by") == "MT!"
            and m.get("translation")
            and matches_pair(m)
        ),
        None,
    )

    if mt_match:
        return mt_match["translation"], mt_match.get("match")

    return response_data.get("translatedText", ""), response_data.get("match")


async def translate_with_mymemory(text: str, source: str, target: str) -> dict:
    if source == target:
        return {
            "translated_text": text,
            "match_quality": 1.0,
        }

    src_locale = LOCALE_MAP.get(source, source)
    tgt_locale = LOCALE_MAP.get(target, target)

    params = {
        "q": text,
        "langpair": f"{src_locale}|{tgt_locale}",
        "mt": 1,
    }
    email = os.getenv("MYMEMORY_EMAIL", "").strip()
    if email:
        params["de"] = email

    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.get(MYMEMORY_URL, params=params)
        response.raise_for_status()
        payload = response.json()

    response_status = payload.get("responseStatus")
    quota_finished = payload.get("quotaFinished", False)

    if quota_finished or str(response_status) != "200":
        details = payload.get("responseDetails") or "Translation quota reached or invalid request."
        raise TranslationError(str(details))

    raw_text, match_quality = _pick_translation(payload, source, target)
    if not raw_text:
        raise TranslationError("Translation provider returned an empty result.")

    clean_text = html.unescape(raw_text).strip()

    return {
        "translated_text": clean_text,
        "match_quality": float(match_quality) if match_quality is not None else None,
    }