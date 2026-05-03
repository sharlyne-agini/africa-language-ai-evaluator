const KPIS = (evaluations) => {
  const n = evaluations.length;
  const avg = (key) =>
    n
      ? (evaluations.reduce((s, e) => s + e[key], 0) / n).toFixed(1)
      : null;

  return [
    {
      label: "Total Evaluations",
      value: n,
      sub: "runs logged",
      accent: "#16a34a",
    },
    {
      label: "Avg Meaning",
      value: avg("meaning_preservation") ? `${avg("meaning_preservation")}/5` : "—",
      sub: "preservation score",
      accent: "#0f5132",
    },
    {
      label: "Avg Fluency",
      value: avg("fluency") ? `${avg("fluency")}/5` : "—",
      sub: "output quality",
      accent: "#0284c7",
    },
    {
      label: "Avg Culture",
      value: avg("cultural_context") ? `${avg("cultural_context")}/5` : "—",
      sub: "context accuracy",
      accent: "#d4a843",
    },
    {
      label: "High-Risk Flags",
      value: evaluations.filter((e) => e.safety_bias_risk === "high").length,
      sub: "bias alerts",
      accent: "#dc2626",
    },
  ];
};

export default function KPIBar({ evaluations }) {
  return (
    <div className="kpi-bar">
      {KPIS(evaluations).map((k) => (
        <div
          key={k.label}
          className="kpi-card"
          style={{ "--kpi-accent": k.accent }}
        >
          <span className="kpi-value">{k.value}</span>
          <span className="kpi-label">{k.label}</span>
          <span className="kpi-sublabel">{k.sub}</span>
        </div>
      ))}
    </div>
  );
}
