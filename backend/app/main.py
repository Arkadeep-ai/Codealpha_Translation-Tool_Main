import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.schemas import TranslateRequest, TranslateResponse
from app.translator import TranslationError, translate_with_mymemory

load_dotenv()

app = FastAPI(title="Language Translation API", version="0.1.0")

raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173")
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["POST", "GET", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/translate", response_model=TranslateResponse)
async def translate_text(payload: TranslateRequest) -> TranslateResponse:
    try:
        result = await translate_with_mymemory(
            text=payload.text,
            source=payload.source,
            target=payload.target,
        )
    except TranslationError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Unexpected translation service error.") from exc

    return TranslateResponse(
        translated_text=result["translated_text"],
        source=payload.source,
        target=payload.target,
        provider="mymemory",
        match_quality=result.get("match_quality"),
    )