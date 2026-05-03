import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";
import Header from "./components/Header";
import KPIBar from "./components/KPIBar";
import AutoEvalTab from "./components/AutoEvalTab";
import CompareTab from "./components/CompareTab";
import FailureAnalysisTab from "./components/FailureAnalysisTab";
import InsightsTab from "./components/InsightsTab";
import HistoryTab from "./components/HistoryTab";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const DEFAULT_AUTO_FORM = {
  source_language: "English",
  target_language: "Kiswahili",
  source_text: "Please pay your school fees before Friday.",
  domain: "education",
  notes: "",
};

const DEFAULT_COMPARE_FORM = {
  source_language: "English",
  target_language: "Kiswahili",
  source_text: "Please pay your school fees before Friday.",
  expected_translation: "Tafadhali lipa karo ya shule kabla ya Ijumaa.",
  model_a_output: "Tafadhali lipa karo ya shule kabla ya Ijumaa.",
  model_b_output: "Lipa fees za shule kabla ya Friday.",
  model_c_output: "Pay school money before Friday.",
  domain: "education",
  notes: "School fee reminder",
};

export default function App() {
  const [activeTab, setActiveTab] = useState("auto-eval");

  // Auto evaluation state
  const [autoForm, setAutoForm]         = useState(DEFAULT_AUTO_FORM);
  const [autoResult, setAutoResult]     = useState(null);
  const [autoLoading, setAutoLoading]   = useState(false);

  // Manual comparison state
  const [compareForm, setCompareForm]           = useState(DEFAULT_COMPARE_FORM);
  const [comparisonResults, setComparisonResults] = useState([]);
  const [compareLoading, setCompareLoading]     = useState(false);

  // Shared data
  const [evaluations, setEvaluations]   = useState([]);
  const [insightsData, setInsightsData] = useState(null);

  const fetchEvaluations = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/evaluations`);
      if (Array.isArray(res.data)) setEvaluations(res.data);
      else if (Array.isArray(res.data.evaluations)) setEvaluations(res.data.evaluations);
      else setEvaluations([]);
    } catch {
      setEvaluations([]);
    }
  };

  const fetchInsights = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/insights`);
      setInsightsData(res.data);
    } catch {
      setInsightsData(null);
    }
  };

  useEffect(() => {
    fetchEvaluations();
    fetchInsights();
  }, []);

  // Auto eval handlers
  const handleAutoFormChange = (e) =>
    setAutoForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const runAutoEval = async (e) => {
    e.preventDefault();
    setAutoLoading(true);
    setAutoResult(null);
    try {
      const res = await axios.post(`${API_BASE}/api/generate-and-evaluate`, autoForm);
      setAutoResult(res.data);
      await Promise.all([fetchEvaluations(), fetchInsights()]);
    } catch {
      alert("Auto evaluation failed. Is the backend running?");
    } finally {
      setAutoLoading(false);
    }
  };

  const viewFailureAnalysis = () => setActiveTab("failure-analysis");

  // Manual compare handlers
  const handleCompareFormChange = (e) =>
    setCompareForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const compareModels = async () => {
    setCompareLoading(true);
    setComparisonResults([]);
    const models = [
      { model_name: "Model A", output: compareForm.model_a_output },
      { model_name: "Model B", output: compareForm.model_b_output },
      { model_name: "Model C", output: compareForm.model_c_output },
    ];
    try {
      const results = await Promise.all(
        models.map(async (m) => {
          const res = await axios.post(`${API_BASE}/api/evaluate`, {
            source_language:      compareForm.source_language,
            target_language:      compareForm.target_language,
            source_text:          compareForm.source_text,
            expected_translation: compareForm.expected_translation,
            model_output:         m.output,
            domain:               compareForm.domain,
            notes:                `${compareForm.notes} — ${m.model_name}`,
          });
          return { model_name: m.model_name, ...res.data };
        })
      );
      setComparisonResults(results);
      await Promise.all([fetchEvaluations(), fetchInsights()]);
    } catch {
      alert("Model comparison failed. Is the backend running?");
    } finally {
      setCompareLoading(false);
    }
  };

  return (
    <div className="app-root">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="app-content">
        <KPIBar evaluations={evaluations} />

        {activeTab === "auto-eval" && (
          <AutoEvalTab
            form={autoForm}
            onChange={handleAutoFormChange}
            onSubmit={runAutoEval}
            loading={autoLoading}
            result={autoResult}
            onViewFailures={viewFailureAnalysis}
          />
        )}

        {activeTab === "compare" && (
          <CompareTab
            form={compareForm}
            onChange={handleCompareFormChange}
            comparisonResults={comparisonResults}
            onCompare={compareModels}
            loading={compareLoading}
          />
        )}

        {activeTab === "failure-analysis" && (
          <FailureAnalysisTab
            autoEvalResult={autoResult}
            onGoToAutoEval={() => setActiveTab("auto-eval")}
          />
        )}

        {activeTab === "insights" && (
          <InsightsTab insightsData={insightsData} />
        )}

        {activeTab === "history" && (
          <HistoryTab evaluations={evaluations} />
        )}
      </main>
    </div>
  );
}
