const SCORE_COLOR = { 5: "#16a34a", 4: "#22c55e", 3: "#d97706", 2: "#ef4444", 1: "#b91c1c" };

export function ScoreBar({ label, score, max = 5 }) {
  const pct = (score / max) * 100;
  const color = SCORE_COLOR[score] ?? "#6b7280";

  return (
    <div className="score-bar-wrapper">
      <div className="score-bar-header">
        <span className="score-bar-label">{label}</span>
        <span className="score-bar-value" style={{ color }}>{score}/{max}</span>
      </div>
      <div className="score-bar-track">
        <div
          className="score-bar-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

export function RiskBadge({ risk }) {
  const MAP = {
    low:    { bg: "#dcfce7", color: "#166534", label: "Low Risk"    },
    medium: { bg: "#fef9c3", color: "#92400e", label: "Medium Risk" },
    high:   { bg: "#fee2e2", color: "#991b1b", label: "High Risk"   },
  };
  const { bg, color, label } = MAP[risk] ?? MAP.low;
  return (
    <span className="risk-badge" style={{ background: bg, color }}>
      ⚠ {label}
    </span>
  );
}
