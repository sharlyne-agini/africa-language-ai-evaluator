import { Cpu, Zap, Trophy, ArrowRight } from "lucide-react";
import { ScoreBar, RiskBadge } from "./ScoreBar";

const LANGUAGES = ["English", "Kiswahili", "Sheng"];
const DOMAINS   = [
  "education", "health", "finance", "agriculture",
  "everyday conversation", "legal", "technology",
];

const CATEGORY_LABELS = {
  meaning_loss:          "Meaning Loss",
  cultural_mismatch:     "Cultural Mismatch",
  missing_sheng_markers: "Missing Sheng Markers",
  register_mismatch:     "Register Mismatch",
  tone_register_mismatch:"Tone Mismatch",
  literal_translation:   "Literal Translation",
  bias_risk:             "Bias Risk",
  fluency_issue:         "Fluency Issue",
  none:                  "No Issues",
};

function FailureTagList({ failures }) {
  const visible = failures.filter((f) => f.category !== "none").slice(0, 3);
  if (visible.length === 0) {
    return (
      <div className="failure-tags">
        <span className="failure-tag none">✓ No issues</span>
      </div>
    );
  }
  return (
    <div className="failure-tags">
      {visible.map((f, i) => (
        <span key={i} className={`failure-tag ${f.severity}`}>
          {CATEGORY_LABELS[f.category] || f.category}
        </span>
      ))}
      {failures.filter((f) => f.category !== "none").length > 3 && (
        <span className="failure-tag low">
          +{failures.filter((f) => f.category !== "none").length - 3} more
        </span>
      )}
    </div>
  );
}

export default function AutoEvalTab({ form, onChange, onSubmit, loading, result, onViewFailures }) {
  const winnerIdx = result
    ? result.candidates.reduce(
        (best, c, i) =>
          c.total_score > result.candidates[best].total_score ? i : best,
        0
      )
    : -1;

  return (
    <div>
      {/* ── Input form ── */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div className="card-title">
            <div className="card-title-icon"><Cpu size={15} /></div>
            Auto Evaluation
          </div>
          <span className="eval-mode-tag">Generates 3 candidates</span>
        </div>

        <p style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.65, marginBottom: 18 }}>
          This demo evaluates simulated candidate outputs when external model APIs are unavailable.
          It demonstrates evaluation workflow, failure analysis, and research insight generation.
        </p>

        <form onSubmit={onSubmit}>
          <div className="form-section-label">Language Pair &amp; Domain</div>
          <div className="form-grid-2">
            <div className="field">
              <label>Source Language</label>
              <select name="source_language" value={form.source_language} onChange={onChange}>
                {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Target Language</label>
              <select name="target_language" value={form.target_language} onChange={onChange}>
                {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>

          <div className="field">
            <label>Domain</label>
            <select name="domain" value={form.domain} onChange={onChange}>
              {DOMAINS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>

          <div className="form-section-label mt-16">Source Text</div>
          <div className="field">
            <label>Text to evaluate</label>
            <textarea
              name="source_text"
              value={form.source_text}
              onChange={onChange}
              placeholder="Enter the English source text to be translated and evaluated…"
              required
              style={{ minHeight: 96 }}
            />
          </div>

          <div className="field">
            <label>Notes <span className="text-muted">(optional)</span></label>
            <input
              name="notes"
              value={form.notes}
              onChange={onChange}
              placeholder="Test context, evaluation round, researcher notes…"
            />
          </div>

          <button className="btn btn-primary" disabled={loading}>
            <Zap size={14} />
            {loading ? "Generating & Evaluating…" : "Generate & Evaluate 3 Candidates"}
          </button>
        </form>
      </div>

      {/* ── Results ── */}
      {result && (
        <div>
          {/* Simulation disclaimer */}
          <div className="auto-eval-banner">
            ⚠ {result.evaluation_note}
          </div>

          {/* Reference translation */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <div className="card-title" style={{ fontSize: 12 }}>
                Reference Translation
              </div>
              <span className="eval-mode-tag">Demo only</span>
            </div>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", fontStyle: "italic", marginBottom: 8 }}>
              {result.reference_translation}
            </p>
            <p style={{ fontSize: 11, color: "var(--text-muted)" }}>
              Reference translation generated for demo evaluation purposes.
            </p>
          </div>

          {/* 3 Candidate cards */}
          <div className="candidate-grid">
            {result.candidates.map((c, i) => (
              <div
                key={c.model_name}
                className={`candidate-card ${i === winnerIdx ? "winner" : ""}`}
              >
                {i === winnerIdx && (
                  <span className="winner-badge">
                    <Trophy size={10} /> Best Score
                  </span>
                )}

                <div className="candidate-header">
                  <span className="candidate-name">{c.model_name}</span>
                  <div className="model-total-score" style={{ padding: "6px 12px", marginTop: 0 }}>
                    <span className="model-total-value" style={{ fontSize: 18 }}>{c.total_score}</span>
                    <span className="model-total-label">/15</span>
                  </div>
                </div>

                <div className="candidate-output-box">
                  "{c.output}"
                </div>

                <ScoreBar label="Meaning"  score={c.meaning_preservation} />
                <ScoreBar label="Fluency"  score={c.fluency} />
                <ScoreBar label="Culture"  score={c.cultural_context} />

                <div style={{ marginBottom: 10 }}>
                  <RiskBadge risk={c.safety_bias_risk} />
                </div>

                <FailureTagList failures={c.failure_analysis} />
              </div>
            ))}
          </div>

          {/* Action row */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 8 }}>
            <button className="view-failures-btn" onClick={onViewFailures}>
              View Detailed Failure Analysis
              <ArrowRight size={14} />
            </button>
            <span className="text-muted" style={{ fontSize: 12 }}>
              Winner: <strong style={{ color: "var(--text)" }}>{result.best_candidate}</strong>
              {" "}({result.candidates[winnerIdx]?.total_score}/15)
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
