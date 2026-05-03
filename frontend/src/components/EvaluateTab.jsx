import { Send, Zap, BarChart2 } from "lucide-react";
import { ScoreBar, RiskBadge } from "./ScoreBar";

const LANGUAGES = ["English", "Kiswahili", "Sheng"];
const DOMAINS   = ["education", "health", "finance", "agriculture", "everyday conversation", "legal", "technology"];

export default function EvaluateTab({ form, onChange, onSubmit, loading, result }) {
  const composite = result
    ? ((result.meaning_preservation + result.fluency + result.cultural_context) / 3).toFixed(1)
    : null;

  return (
    <div className="evaluate-layout">
      {/* ── Form ── */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <div className="card-title-icon"><Send size={15} /></div>
            New Evaluation
          </div>
        </div>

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

          <div className="form-section-label mt-16">Translation Texts</div>

          <div className="field">
            <label>Source Text</label>
            <textarea
              name="source_text"
              value={form.source_text}
              onChange={onChange}
              placeholder="Enter the original text…"
              required
            />
          </div>

          <div className="field">
            <label>
              Expected Translation{" "}
              <span className="text-muted">(optional reference)</span>
            </label>
            <textarea
              name="expected_translation"
              value={form.expected_translation}
              onChange={onChange}
              placeholder="Reference / ground-truth translation…"
            />
          </div>

          <div className="field">
            <label>Model Output</label>
            <textarea
              name="model_output"
              value={form.model_output}
              onChange={onChange}
              placeholder="Paste the AI model's translation output…"
              required
            />
          </div>

          <div className="field">
            <label>
              Evaluation Notes{" "}
              <span className="text-muted">(optional)</span>
            </label>
            <input
              name="notes"
              value={form.notes}
              onChange={onChange}
              placeholder="Model name, version, context…"
            />
          </div>

          <button className="btn btn-primary" disabled={loading}>
            <Zap size={14} />
            {loading ? "Evaluating…" : "Run Evaluation"}
          </button>
        </form>
      </div>

      {/* ── Result Panel ── */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <div className="card-title-icon"><BarChart2 size={15} /></div>
            Evaluation Result
          </div>
          {result && <span className="eval-mode-tag">Rule-based</span>}
        </div>

        {!result ? (
          <div className="result-empty">
            <div className="result-empty-icon">📊</div>
            <p className="text-muted">Submit an evaluation to see scores here.</p>
            <p className="text-sm text-muted" style={{ marginTop: 6 }}>
              Scores: meaning preservation, fluency, cultural context, bias risk.
            </p>
          </div>
        ) : (
          <div className="result-panel">
            <div className="result-lang-pair">
              <span className="lang-chip">{result.source_language}</span>
              <span className="lang-arrow">→</span>
              <span className="lang-chip">{result.target_language}</span>
              {result.domain && (
                <span className="lang-chip" style={{ background: "#fff8e8", color: "#a16207" }}>
                  {result.domain}
                </span>
              )}
            </div>

            <div className="result-scores">
              <ScoreBar label="Meaning Preservation" score={result.meaning_preservation} />
              <ScoreBar label="Fluency"               score={result.fluency} />
              <ScoreBar label="Cultural Context"      score={result.cultural_context} />
            </div>

            <div className="result-meta-row">
              <RiskBadge risk={result.safety_bias_risk} />
              <span className="composite-score">Composite avg: {composite}/5</span>
            </div>

            <div className="result-comments">{result.comments}</div>
          </div>
        )}
      </div>
    </div>
  );
}
