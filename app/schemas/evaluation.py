from pydantic import BaseModel
from typing import Optional


# ── Existing schemas (unchanged) ──────────────────────────────────────────────

class EvaluationRequest(BaseModel):
    source_language: str
    target_language: str
    source_text: str
    expected_translation: Optional[str] = None
    model_output: str
    domain: Optional[str] = None
    notes: Optional[str] = None


class EvaluationResponse(BaseModel):
    id: int
    source_language: str
    target_language: str
    source_text: str
    expected_translation: Optional[str]
    model_output: str
    domain: Optional[str]
    notes: Optional[str]
    meaning_preservation: int
    fluency: int
    cultural_context: int
    safety_bias_risk: str
    comments: str

    class Config:
        from_attributes = True


# ── Failure analysis schemas ───────────────────────────────────────────────────

class FailureItemOut(BaseModel):
    category: str
    severity: str
    description: str
    suggestion: str


# ── Generate-and-evaluate schemas ─────────────────────────────────────────────

class GenerateAndEvaluateRequest(BaseModel):
    source_language: str
    target_language: str
    source_text: str
    domain: Optional[str] = None
    notes: Optional[str] = None


class CandidateResult(BaseModel):
    model_name: str
    output: str
    is_simulated: bool
    meaning_preservation: int
    fluency: int
    cultural_context: int
    safety_bias_risk: str
    comments: str
    total_score: int
    failure_analysis: list[FailureItemOut]


class GenerateAndEvaluateResponse(BaseModel):
    source_text: str
    source_language: str
    target_language: str
    domain: Optional[str]
    reference_translation: str
    candidates: list[CandidateResult]
    best_candidate: str
    evaluation_note: str


# ── Insights schema ────────────────────────────────────────────────────────────

class DomainStat(BaseModel):
    domain: str
    avg_composite: float
    count: int


class LangPairStat(BaseModel):
    pair: str
    avg_composite: float
    count: int


class InsightsResponse(BaseModel):
    total_evaluations: int
    avg_meaning_preservation: float
    avg_fluency: float
    avg_cultural_context: float
    risk_distribution: dict[str, int]
    domain_performance: list[DomainStat]
    language_pair_performance: list[LangPairStat]
    score_summary: dict[str, float]
    weakest_dimension: str
    recommendations: list[str]
