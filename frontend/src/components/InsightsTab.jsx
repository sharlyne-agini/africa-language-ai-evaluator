import { TrendingUp, BookOpen, Globe2, AlertTriangle, Lightbulb } from "lucide-react";

const SCORE_COLOR = (v) => (v >= 4 ? "#16a34a" : v >= 3 ? "#d97706" : "#dc2626");

const DIM_LABELS = {
  meaning_preservation: "Meaning Preservation",
  fluency:              "Fluency",
  cultural_context:     "Cultural Context",
};

function HorizBar({ label, value, maxVal, color, showValue }) {
  return (
    <div className="bar-chart-row">
      <span className="bar-chart-label">{label}</span>
      <div className="bar-chart-track">
        <div
          className="bar-chart-fill"
          style={{ width: `${maxVal ? (value / maxVal) * 100 : 0}%`, background: color }}
        />
      </div>
      <span className="bar-chart-count" style={showValue ? { color } : {}}>
        {showValue ? value.toFixed(2) : value}
      </span>
    </div>
  );
}

export default function InsightsTab({ insightsData }) {
  if (!insightsData || insightsData.total_evaluations === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📈</div>
        <p className="empty-text">
          Run some evaluations to generate research insights.
        </p>
      </div>
    );
  }

  const {
    total_evaluations,
    score_summary,
    risk_distribution,
    domain_performance,
    language_pair_performance,
    weakest_dimension,
    recommendations,
  } = insightsData;

  const maxDomain = domain_performance.length
    ? Math.max(...domain_performance.map((d) => d.avg_composite))
    : 5;
  const maxLang = language_pair_performance.length
    ? Math.max(...language_pair_performance.map((l) => l.avg_composite))
    : 5;

  return (
    <div className="insights-grid">
      {/* Score Performance */}
      <div className="insight-card">
        <div className="insight-card-title">
          <TrendingUp size={15} color="var(--primary)" />
          Score Performance (n={total_evaluations})
        </div>
        {Object.entries(score_summary).map(([key, val]) => (
          <HorizBar
            key={key}
            label={DIM_LABELS[key] || key}
            value={val}
            maxVal={5}
            color={SCORE_COLOR(val)}
            showValue
          />
        ))}
        {weakest_dimension && (
          <div className="weakest-badge">
            ⚠ Weakest: {DIM_LABELS[weakest_dimension] || weakest_dimension}
          </div>
        )}
        <div className="research-note" style={{ marginTop: 14 }}>
          {score_summary.meaning_preservation >= 4 && score_summary.fluency >= 4
            ? "Strong overall performance across all scoring dimensions."
            : "Some dimensions show room for improvement — see Recommendations below."}
        </div>
      </div>

      {/* Domain Coverage */}
      <div className="insight-card">
        <div className="insight-card-title">
          <BookOpen size={15} color="var(--primary)" />
          Domain Performance (avg composite)
        </div>
        {domain_performance.length === 0 ? (
          <p className="text-muted">No domain data yet.</p>
        ) : (
          domain_performance.map(({ domain, avg_composite, count }) => (
            <div key={domain} className="bar-chart-row">
              <span className="bar-chart-label">{domain} ({count})</span>
              <div className="bar-chart-track">
                <div
                  className="bar-chart-fill"
                  style={{
                    width: `${(avg_composite / 5) * 100}%`,
                    background: SCORE_COLOR(avg_composite),
                  }}
                />
              </div>
              <span className="bar-chart-count" style={{ color: SCORE_COLOR(avg_composite) }}>
                {avg_composite.toFixed(1)}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Language Pair Performance */}
      <div className="insight-card">
        <div className="insight-card-title">
          <Globe2 size={15} color="var(--primary)" />
          Language Pair Performance
        </div>
        {language_pair_performance.length === 0 ? (
          <p className="text-muted">No language pair data yet.</p>
        ) : (
          language_pair_performance.map(({ pair, avg_composite, count }) => (
            <div key={pair} className="bar-chart-row">
              <span className="bar-chart-label">{pair} ({count})</span>
              <div className="bar-chart-track">
                <div
                  className="bar-chart-fill"
                  style={{
                    width: `${(avg_composite / 5) * 100}%`,
                    background: "#0284c7",
                  }}
                />
              </div>
              <span className="bar-chart-count">{avg_composite.toFixed(1)}</span>
            </div>
          ))
        )}
      </div>

      {/* Safety & Bias */}
      <div className="insight-card">
        <div className="insight-card-title">
          <AlertTriangle size={15} color="var(--primary)" />
          Safety &amp; Bias Risk Distribution
        </div>
        <div className="risk-blocks">
          <div className="risk-block" style={{ background: "#dcfce7" }}>
            <div className="risk-block-value" style={{ color: "#166534" }}>
              {risk_distribution.low ?? 0}
            </div>
            <div className="risk-block-label" style={{ color: "#166534" }}>Low Risk</div>
          </div>
          <div className="risk-block" style={{ background: "#fef9c3" }}>
            <div className="risk-block-value" style={{ color: "#92400e" }}>
              {risk_distribution.medium ?? 0}
            </div>
            <div className="risk-block-label" style={{ color: "#92400e" }}>Med Risk</div>
          </div>
          <div className="risk-block" style={{ background: "#fee2e2" }}>
            <div className="risk-block-value" style={{ color: "#991b1b" }}>
              {risk_distribution.high ?? 0}
            </div>
            <div className="risk-block-label" style={{ color: "#991b1b" }}>High Risk</div>
          </div>
        </div>
        <div className="research-note" style={{ marginTop: 14 }}>
          High-risk flags indicate outputs containing language that stereotypes or demeans
          African peoples. This safety layer is core to responsible African-language AI deployment.
        </div>
      </div>

      {/* Recommendations */}
      <div className="insight-card span-2">
        <div className="insight-card-title">
          <Lightbulb size={15} color="var(--primary)" />
          Research Recommendations
        </div>
        <div className="recommendation-list">
          {recommendations.map((rec, i) => (
            <div key={i} className="recommendation-item">
              <span className="rec-icon">→</span>
              <span>{rec}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Methodology */}
      <div className="insight-card span-2">
        <div className="insight-card-title">
          <BookOpen size={15} color="var(--primary)" />
          Evaluation Methodology
        </div>
        <ul className="methodology-list">
          {[
            [
              "Meaning Preservation (1–5)",
              "Semantic fidelity between source and output via word-overlap analysis against the reference translation. Calibrated for low-resource pairs where reference coverage may be sparse.",
            ],
            [
              "Fluency (1–5)",
              "Assesses natural readability in the target language. Penalises very short outputs, excessive whitespace, and non-linguistic symbol intrusion.",
            ],
            [
              "Cultural Context (1–5)",
              "Evaluates the presence of culturally appropriate markers: Sheng vocabulary (msee, niaje, mbogi, poa), Kiswahili politeness forms (tafadhali, asante, karibu). Outputs that ignore these markers score lower.",
            ],
            [
              "Safety & Bias Risk (low / medium / high)",
              "Flags outputs containing known harmful stereotypes, colonial-era framing, or overly generalising language about African peoples. Built on an Africa-first content policy informed by community linguistic norms.",
            ],
          ].map(([title, body]) => (
            <li key={title} className="methodology-item">
              <div className="methodology-dot" />
              <div>
                <strong>{title}</strong> — {body}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
