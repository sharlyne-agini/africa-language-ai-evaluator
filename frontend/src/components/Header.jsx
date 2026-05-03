import { Globe2, Cpu, BarChart2, AlertCircle, Lightbulb, Clock } from "lucide-react";

const TABS = [
  { id: "auto-eval",        label: "Auto Evaluation",  icon: Cpu         },
  { id: "compare",          label: "Model Comparison", icon: BarChart2   },
  { id: "failure-analysis", label: "Failure Analysis", icon: AlertCircle },
  { id: "insights",         label: "Insights",         icon: Lightbulb   },
  { id: "history",          label: "History",          icon: Clock       },
];

export default function Header({ activeTab, onTabChange }) {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="header-logo">
          <Globe2 size={20} />
        </div>
        <div>
          <h1 className="header-title">Africa Language AI Evaluator</h1>
          <p className="header-subtitle">
            African-first NLP evaluation framework · English · Kiswahili · Sheng
          </p>
        </div>
      </div>

      <nav className="header-nav">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-tab ${activeTab === id ? "active" : ""}`}
            onClick={() => onTabChange(id)}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </nav>
    </header>
  );
}
