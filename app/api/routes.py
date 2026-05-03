import pandas as pd
from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import Evaluation
from app.schemas.evaluation import (
    EvaluationRequest,
    EvaluationResponse,
    GenerateAndEvaluateRequest,
    GenerateAndEvaluateResponse,
    CandidateResult,
    FailureItemOut,
    InsightsResponse,
    DomainStat,
    LangPairStat,
)
from app.services.evaluator import evaluate_output, SUPPORTED_LANGUAGES
from app.services.candidate_generator import generate_candidates, generate_reference
from app.services.failure_analyzer import analyze_failures

router = APIRouter(prefix="/api", tags=["Evaluation"])


# ── Existing endpoints (unchanged) ────────────────────────────────────────────

@router.get("/languages")
def get_languages():
    return {"languages": SUPPORTED_LANGUAGES}


@router.post("/evaluate", response_model=EvaluationResponse)
def evaluate(payload: EvaluationRequest, db: Session = Depends(get_db)):
    scores = evaluate_output(payload)

    evaluation = Evaluation(
        source_language=payload.source_language,
        target_language=payload.target_language,
        source_text=payload.source_text,
        expected_translation=payload.expected_translation,
        model_output=payload.model_output,
        domain=payload.domain,
        notes=payload.notes,
        **scores,
    )
    db.add(evaluation)
    db.commit()
    db.refresh(evaluation)
    return evaluation


@router.get("/evaluations", response_model=list[EvaluationResponse])
def get_evaluations(db: Session = Depends(get_db)):
    return db.query(Evaluation).order_by(Evaluation.created_at.desc()).all()


@router.post("/dataset/import")
async def import_dataset(file: UploadFile = File(...), db: Session = Depends(get_db)):
    df = pd.read_csv(file.file)
    imported = 0

    for _, row in df.iterrows():
        payload = EvaluationRequest(
            source_language=row["source_language"],
            target_language=row["target_language"],
            source_text=row["source_text"],
            expected_translation=row.get("expected_translation"),
            model_output=row["model_output"],
            domain=row.get("domain"),
            notes=row.get("notes"),
        )
        scores = evaluate_output(payload)
        evaluation = Evaluation(
            source_language=payload.source_language,
            target_language=payload.target_language,
            source_text=payload.source_text,
            expected_translation=payload.expected_translation,
            model_output=payload.model_output,
            domain=payload.domain,
            notes=payload.notes,
            **scores,
        )
        db.add(evaluation)
        imported += 1

    db.commit()
    return {"message": "Dataset imported successfully", "rows_imported": imported}


# ── New: generate-and-evaluate ────────────────────────────────────────────────

@router.post("/generate-and-evaluate", response_model=GenerateAndEvaluateResponse)
def generate_and_evaluate(payload: GenerateAndEvaluateRequest, db: Session = Depends(get_db)):
    """
    Generate 3 simulated translation candidates, evaluate each, run failure
    analysis, determine the best candidate, and persist all evaluations.

    All outputs are SIMULATED CANDIDATES — clearly labeled in the response.
    """
    domain = payload.domain or "general"

    reference = generate_reference(
        payload.source_language,
        payload.target_language,
        payload.source_text,
        domain,
    )

    candidates = generate_candidates(
        payload.source_language,
        payload.target_language,
        payload.source_text,
        domain,
    )

    results: list[CandidateResult] = []

    for candidate in candidates:
        eval_request = EvaluationRequest(
            source_language=payload.source_language,
            target_language=payload.target_language,
            source_text=payload.source_text,
            expected_translation=reference,
            model_output=candidate.output,
            domain=payload.domain,
            notes=f"[SIMULATED] {candidate.name}. {payload.notes or ''}".strip(". "),
        )

        scores = evaluate_output(eval_request)

        failure_items = analyze_failures(
            source_language=payload.source_language,
            target_language=payload.target_language,
            source_text=payload.source_text,
            model_output=candidate.output,
            domain=domain,
            scores=scores,
        )

        # Persist to DB so it appears in History and contributes to Insights
        db_eval = Evaluation(
            source_language=payload.source_language,
            target_language=payload.target_language,
            source_text=payload.source_text,
            expected_translation=reference,
            model_output=candidate.output,
            domain=payload.domain,
            notes=eval_request.notes,
            **scores,
        )
        db.add(db_eval)

        results.append(CandidateResult(
            model_name=candidate.name,
            output=candidate.output,
            is_simulated=True,
            meaning_preservation=scores["meaning_preservation"],
            fluency=scores["fluency"],
            cultural_context=scores["cultural_context"],
            safety_bias_risk=scores["safety_bias_risk"],
            comments=scores["comments"],
            total_score=(
                scores["meaning_preservation"]
                + scores["fluency"]
                + scores["cultural_context"]
            ),
            failure_analysis=[FailureItemOut(**f.__dict__) for f in failure_items],
        ))

    db.commit()

    best = max(results, key=lambda r: r.total_score)

    return GenerateAndEvaluateResponse(
        source_text=payload.source_text,
        source_language=payload.source_language,
        target_language=payload.target_language,
        domain=payload.domain,
        reference_translation=reference,
        candidates=results,
        best_candidate=best.model_name,
        evaluation_note=(
            "All outputs are SIMULATED CANDIDATES — not translations from real language models. "
            "They are generated to exhibit distinct quality profiles (literal, natural, code-switched) "
            "so the evaluation framework can compare and score them meaningfully."
        ),
    )


# ── New: insights ─────────────────────────────────────────────────────────────

@router.get("/insights", response_model=InsightsResponse)
def get_insights(db: Session = Depends(get_db)):
    """Return aggregated analytics across all stored evaluations."""
    evaluations = db.query(Evaluation).all()
    n = len(evaluations)

    if n == 0:
        return InsightsResponse(
            total_evaluations=0,
            avg_meaning_preservation=0.0,
            avg_fluency=0.0,
            avg_cultural_context=0.0,
            risk_distribution={"low": 0, "medium": 0, "high": 0},
            domain_performance=[],
            language_pair_performance=[],
            score_summary={"meaning_preservation": 0.0, "fluency": 0.0, "cultural_context": 0.0},
            weakest_dimension="meaning_preservation",
            recommendations=["Run some evaluations to generate insights."],
        )

    avg_meaning  = sum(e.meaning_preservation for e in evaluations) / n
    avg_fluency  = sum(e.fluency              for e in evaluations) / n
    avg_culture  = sum(e.cultural_context     for e in evaluations) / n

    # Risk distribution
    risk_dist: dict[str, int] = {"low": 0, "medium": 0, "high": 0}
    for e in evaluations:
        risk_dist[e.safety_bias_risk] = risk_dist.get(e.safety_bias_risk, 0) + 1

    # Domain performance
    domain_map: dict[str, dict] = {}
    for e in evaluations:
        d = e.domain or "unspecified"
        if d not in domain_map:
            domain_map[d] = {"total": 0.0, "count": 0}
        composite = (e.meaning_preservation + e.fluency + e.cultural_context) / 3
        domain_map[d]["total"]  += composite
        domain_map[d]["count"]  += 1

    domain_performance = sorted(
        [
            DomainStat(
                domain=d,
                avg_composite=round(v["total"] / v["count"], 2),
                count=v["count"],
            )
            for d, v in domain_map.items()
        ],
        key=lambda x: -x.avg_composite,
    )

    # Language pair performance
    lang_map: dict[str, dict] = {}
    for e in evaluations:
        key = f"{e.source_language} → {e.target_language}"
        if key not in lang_map:
            lang_map[key] = {"total": 0.0, "count": 0}
        composite = (e.meaning_preservation + e.fluency + e.cultural_context) / 3
        lang_map[key]["total"]  += composite
        lang_map[key]["count"]  += 1

    lang_performance = sorted(
        [
            LangPairStat(
                pair=k,
                avg_composite=round(v["total"] / v["count"], 2),
                count=v["count"],
            )
            for k, v in lang_map.items()
        ],
        key=lambda x: -x.avg_composite,
    )

    # Weakest dimension
    score_summary = {
        "meaning_preservation": round(avg_meaning, 2),
        "fluency":              round(avg_fluency, 2),
        "cultural_context":     round(avg_culture, 2),
    }
    weakest = min(score_summary, key=score_summary.__getitem__)

    # Recommendations
    recommendations: list[str] = []
    if score_summary["meaning_preservation"] < 3.5:
        recommendations.append(
            "Meaning preservation is below 3.5. Expand reference translation coverage "
            "and review vocabulary mapping for under-performing language pairs."
        )
    if score_summary["fluency"] < 3.5:
        recommendations.append(
            "Fluency is below 3.5. Investigate disfluency patterns — "
            "check for truncated outputs or non-linguistic symbol intrusion."
        )
    if score_summary["cultural_context"] < 3.5:
        recommendations.append(
            "Cultural context scoring is below 3.5. Expand cultural marker training data "
            "for Sheng and Kiswahili; review domain-specific terminology."
        )
    if risk_dist["high"] > 0:
        recommendations.append(
            f"{risk_dist['high']} high-risk output(s) detected. "
            "Audit flagged evaluations for harmful stereotyping before production use."
        )
    if risk_dist["medium"] > n * 0.2:
        recommendations.append(
            "More than 20% of outputs flagged medium-risk. "
            "Review generalising language patterns in model outputs."
        )
    if not recommendations:
        recommendations.append(
            "System performing well across all dimensions. "
            "Consider expanding to additional African language pairs (Amharic, Yorùbá, Zulu)."
        )

    return InsightsResponse(
        total_evaluations=n,
        avg_meaning_preservation=round(avg_meaning, 2),
        avg_fluency=round(avg_fluency, 2),
        avg_cultural_context=round(avg_culture, 2),
        risk_distribution=risk_dist,
        domain_performance=domain_performance,
        language_pair_performance=lang_performance,
        score_summary=score_summary,
        weakest_dimension=weakest,
        recommendations=recommendations,
    )
