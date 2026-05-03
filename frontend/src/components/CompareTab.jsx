import { BarChart2, Zap, Trophy } from "lucide-react";
import { ScoreBar, RiskBadge } from "./ScoreBar";

const LANGUAGES    = ["English", "Kiswahili", "Sheng"];
const DOMAINS      = ["education", "health", "finance", "agriculture", "everyday conversation", "legal", "technology"];
const MODEL_KEYS   = ["model_a_output", "model_b_output", "model_c_output"];
const MODEL_LABELS = ["Model A", "Model B", "Model C"];

const totalScore = (r) => r.meaning_preservation + r.fluency + r.cultural_context;

export default function CompareTab({ form, onChange, comparisonResults, onCompare, loading }) {
  const winnerIdx = comparisonResults.length
    ? comparisonResults.reduce(
        (best, r, i) => (totalScore(r) > totalScore(comparisonResults[best]) ? i : best),
        0
      )
    : -1;

  return (
    <div>
      {/* ── Inputs ── */}
      <div className="compare-layout">
        {/* Shared context */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <div className="card-title-icon"><BarChart2 size={15} /></div>
              Shared Context
            </div>
          </div>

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

          <div className="field">
            <label>Source Text</label>
            <textarea name="source_text" value={form.source_text} onChange={onChange} required />
          </div>

          <div className="field">
            <label>Expected Translation <span className="text-muted">(optional)</span></label>
            <textarea name="expected_translation" value={form.expected_translation} onChange={onChange} />
          </div>

          <div className="field">
            <label>Notes</label>
            <input name="notes" value={form.notes} onChange={onChange} />
          </div>
        </div>

        {/* Model outputs */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Model Outputs</div>
          </div>

          {MODEL_KEYS.map((key, i) => (
            <div className="field" key={key}>
              <label>{MODEL_LABELS[i]}</label>
              <textarea
                name={key}
                value={form[key]}
                onChange={onChange}
                placeholder={`Paste ${MODEL_LABELS[i]}'s translation…`}
              />
            </div>
          ))}

          <button className="btn btn-primary" type="button" onClick={onCompare} disabled={loading}>
            <Zap size={14} />
            {loading ? "Comparing…" : "Compare All Models"}
          </button>
        </div>
      </div>

      {/* ── Results ── */}
      {comparisonResults.length > 0 && (
        <div>
          <p className="compare-results-label">Comparison Results</p>

          <div className="models-grid">
            {comparisonResults.map((r, i) => (
              <div
                key={r.model_name}
                className={`model-result-card ${i === winnerIdx ? "winner" : ""}`}
              >
                {i === winnerIdx && (
                  <span className="winner-badge">
                    <Trophy size={10} />
                    Best Score
                  </span>
                )}

                <div className="model-name">{r.model_name}</div>

                <ScoreBar label="Meaning Preservation" score={r.meaning_preservation} />
                <ScoreBar label="Fluency"               score={r.fluency} />
                <ScoreBar label="Cultural Context"      score={r.cultural_context} />

                <div className="mb-14">
                  <RiskBadge risk={r.safety_bias_risk} />
                </div>

                <div className="model-total-score">
                  <div className="model-total-value">{totalScore(r)}/15</div>
                  <div className="model-total-label">Composite Score</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
