from pydantic import BaseModel, Field, field_validator


class TranslateRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000)
    source: str = Field(..., min_length=2, max_length=10)
    target: str = Field(..., min_length=2, max_length=10)

    @field_validator("text")
    @classmethod
    def strip_and_check_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Text cannot be empty or whitespace only.")
        return cleaned

    @field_validator("source", "target")
    @classmethod
    def normalize_lang_code(cls, value: str) -> str:
        code = value.strip().lower()
        if code == "auto":
            raise ValueError("MyMemory requires an explicit source language code (not 'auto').")
        return code


class TranslateResponse(BaseModel):
    translated_text: str
    source: str
    target: str
    provider: str = "mymemory"
    match_quality: float | None = None