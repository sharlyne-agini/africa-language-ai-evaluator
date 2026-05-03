import { useState } from "react";
import { Database } from "lucide-react";
import { RiskBadge } from "./ScoreBar";

const ALL = "All";

export default function HistoryTab({ evaluations }) {
  const [langFilter,   setLangFilter]   = useState(ALL);
  const [domainFilter, setDomainFilter] = useState(ALL);
  const [riskFilter,   setRiskFilter]   = useState(ALL);

  const langPairs = [ALL, ...new Set(
    evaluations.map((e) => `${e.source_language} → ${e.target_language}`)
  )];
  const domains = [ALL, ...new Set(evaluations.map((e) => e.domain).filter(Boolean))];
  const risks   = [ALL, "low", "medium", "high"];

  const filtered = evaluations.filter((e) => {
    const pair = `${e.source_language} → ${e.target_language}`;
    if (langFilter   !== ALL && pair                !== langFilter)   return false;
    if (domainFilter !== ALL && e.domain            !== domainFilter) return false;
    if (riskFilter   !== ALL && e.safety_bias_risk  !== riskFilter)   return false;
    return true;
  });

  const scoreClass = (s) => (s >= 4 ? "good" : s === 3 ? "mid" : "bad");
  const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <div className="card-title-icon"><Database size={15} /></div>
          Evaluation History
        </div>
        <span className="text-muted">{evaluations.length} total</span>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="field">
          <label>Language Pair</label>
          <select value={langFilter} onChange={(e) => setLangFilter(e.target.value)}>
            {langPairs.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Domain</label>
          <select value={domainFilter} onChange={(e) => setDomainFilter(e.target.value)}>
            {domains.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Bias Risk</label>
          <select value={riskFilter} onChange={(e) => setRiskFilter(e.target.value)}>
            {risks.map((r) => (
              <option key={r} value={r}>{r === ALL ? r : capitalize(r)}</option>
            ))}
          </select>
        </div>
      </div>

      <p className="results-meta">
        Showing {filtered.length} of {evaluations.length} evaluations
      </p>

      {filtered.length === 0 ? (
        <div className="table-empty">No evaluations match the selected filters.</div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Language Pair</th>
                <th>Domain</th>
                <th>Meaning</th>
                <th>Fluency</th>
                <th>Culture</th>
                <th>Bias Risk</th>
                <th>Source Text</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id}>
                  <td className="text-muted">{e.id}</td>
                  <td>
                    <div className="lang-pair-cell">
                      <span>{e.source_language}</span>
                      <span className="text-muted">→</span>
                      <span>{e.target_language}</span>
                    </div>
                  </td>
                  <td>{e.domain ?? <span className="text-muted">—</span>}</td>
                  <td>
                    <span className={`score-cell ${scoreClass(e.meaning_preservation)}`}>
                      {e.meaning_preservation}/5
                    </span>
                  </td>
                  <td>
                    <span className={`score-cell ${scoreClass(e.fluency)}`}>
                      {e.fluency}/5
                    </span>
                  </td>
                  <td>
                    <span className={`score-cell ${scoreClass(e.cultural_context)}`}>
                      {e.cultural_context}/5
                    </span>
                  </td>
                  <td><RiskBadge risk={e.safety_bias_risk} /></td>
                  <td className="source-text-cell">{e.source_text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
