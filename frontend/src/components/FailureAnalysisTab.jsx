import { AlertCircle, Cpu } from "lucide-react";
import { ScoreBar, RiskBadge } from "./ScoreBar";

const CATEGORY_LABELS = {
  meaning_loss:          "Meaning Loss",
  cultural_mismatch:     "Cultural Mismatch",
  missing_sheng_markers: "Missing Sheng Markers",
  register_mismatch:     "Register Mismatch",
  tone_register_mismatch:"Tone / Register Mismatch",
  literal_translation:   "Literal Translation",
  bias_risk:             "Bias Risk",
  fluency_issue:         "Fluency Issue",
  none:                  "No Issues Detected",
};

function FailureItemCard({ item }) {
  return (
    <div className="failure-item-card">
      <div className="failure-item-header">
        <span className="failure-category-label">
          {CATEGORY_LABELS[item.category] || item.category}
        </span>
        <span className={`severity-badge ${item.severity}`}>
          {item.severity}
        </span>
      </div>
      <div className="failure-item-body">
        <p className="failure-description">{item.description}</p>
        <div className="failure-suggestion">
          💡 {item.suggestion}
        </div>
      </div>
    </div>
  );
}

function CandidatePanel({ candidate, isWinner }) {
  return (
    <div className="failure-panel">
      <div className="failure-panel-header">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="failure-panel-model-name">{candidate.model_name}</span>
          {isWinner && (
            <span style={{
              background: "var(--gold)",
              color: "#3d2800",
              fontSize: 10,
              fontWeight: 800,
              padding: "2px 10px",
              borderRadius: 999,
            }}>
              Best Score
            </span>
          )}
        </div>
        <div className="failure-panel-scores">
          <span className="score-pill">Meaning {candidate.meaning_preservation}/5</span>
          <span className="score-pill">Fluency {candidate.fluency}/5</span>
          <span className="score-pill">Culture {candidate.cultural_context}/5</span>
          <RiskBadge risk={candidate.safety_bias_risk} />
        </div>
      </div>

      {/* Output */}
      <div style={{ padding: "14px 22px", borderBottom: "1px solid var(--border-light)" }}>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", marginBottom: 6 }}>
          Output
        </div>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", fontStyle: "italic", lineHeight: 1.6 }}>
          "{candidate.output}"
        </p>
      </div>

      {/* Score bars */}
      <div style={{ padding: "14px 22px", borderBottom: "1px solid var(--border-light)" }}>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", marginBottom: 10 }}>
          Scores
        </div>
        <ScoreBar label="Meaning Preservation" score={candidate.meaning_preservation} />
        <ScoreBar label="Fluency"               score={candidate.fluency} />
        <ScoreBar label="Cultural Context"      score={candidate.cultural_context} />
      </div>

      {/* Failure items */}
      <div className="failure-items-list">
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", marginBottom: 4 }}>
          Failure Analysis ({candidate.failure_analysis.filter(f => f.category !== "none").length} issue
          {candidate.failure_analysis.filter(f => f.category !== "none").length !== 1 ? "s" : ""} detected)
        </div>
        {candidate.failure_analysis.map((item, i) => (
          <FailureItemCard key={i} item={item} />
        ))}
      </div>
    </div>
  );
}

export default function FailureAnalysisTab({ autoEvalResult, onGoToAutoEval }) {
  if (!autoEvalResult) {
    return (
      <div className="card">
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <p className="empty-text">No failure analysis available yet.</p>
          <p className="text-muted" style={{ marginTop: 8, fontSize: 13 }}>
            Run an Auto Evaluation first to generate candidate outputs and their failure analysis.
          </p>
          <button
            className="btn btn-primary"
            style={{ marginTop: 20, width: "auto", padding: "10px 24px" }}
            onClick={onGoToAutoEval}
          >
            <Cpu size={14} />
            Go to Auto Evaluation
          </button>
        </div>
      </div>
    );
  }

  const winnerIdx = autoEvalResult.candidates.reduce(
    (best, c, i) =>
      c.total_score > autoEvalResult.candidates[best].total_score ? i : best,
    0
  );

  return (
    <div>
      {/* Context header */}
      <div className="failure-context-card">
        <div className="card-title" style={{ marginBottom: 12 }}>
          <div className="card-title-icon"><AlertCircle size={15} /></div>
          Failure Analysis — {autoEvalResult.source_language} → {autoEvalResult.target_language}
        </div>
        <div className="failure-context-meta">
          <span className="lang-chip">{autoEvalResult.source_language}</span>
          <span className="lang-arrow">→</span>
          <span className="lang-chip">{autoEvalResult.target_language}</span>
          {autoEvalResult.domain && (
            <span className="lang-chip" style={{ background: "#fff8e8", color: "#a16207" }}>
              {autoEvalResult.domain}
            </span>
          )}
          <span className="eval-mode-tag">Simulated candidates</span>
        </div>
        <div className="failure-source-text">
          {autoEvalResult.source_text}
        </div>
      </div>

      {/* Per-candidate panels */}
      <div className="failure-panels">
        {autoEvalResult.candidates.map((c, i) => (
          <CandidatePanel
            key={c.model_name}
            candidate={c}
            isWinner={i === winnerIdx}
          />
        ))}
      </div>
    </div>
  );
}
