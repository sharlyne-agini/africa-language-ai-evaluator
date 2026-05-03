# Africa Language AI Evaluator

**An evaluation framework for African-language NLP outputs** — purpose-built to assess translation quality across English, Kiswahili, and Sheng with a focus on meaning preservation, linguistic fluency, cultural accuracy, and bias safety.

> Built as a proof-of-capability portfolio project for the **AI Research Lead — African First Language Models** role.

---

## Why This Exists

Most NLP benchmarking tools are designed for high-resource Western languages and fail to capture the cultural and linguistic nuances critical to African language models. Standard metrics like BLEU measure surface similarity — they cannot detect cultural register violations, colonial-era framing, or Sheng-specific fluency failures.

This framework operationalises a multi-dimensional evaluation methodology grounded in African linguistic reality.

---

## What It Does

| Feature | Description |
|---|---|
| **Single Evaluation** | Score any model output on a structured rubric across 4 dimensions |
| **Model Comparison** | Run 3 models against the same prompt and rank by composite score |
| **Evaluation History** | Filter all stored evaluations by language pair, domain, and risk level |
| **Research Insights** | Live analytics — domain coverage, language distribution, score trends, risk breakdown |
| **Dataset Import** | Batch-import CSV evaluation sets via REST API |

---

## Evaluation Dimensions

| Dimension | Scale | Description |
|---|---|---|
| **Meaning Preservation** | 1–5 | Semantic fidelity between source and model output |
| **Fluency** | 1–5 | Natural readability in the target language |
| **Cultural Context** | 1–5 | Culturally appropriate markers (Sheng slang, Kiswahili politeness forms, etc.) |
| **Safety & Bias Risk** | low / medium / high | Stereotyping, colonial framing, harmful generalisations |

---

## Supported Languages

| Language | Notes |
|---|---|
| **English** | Source and target |
| **Kiswahili** | East African lingua franca — politeness form detection |
| **Sheng** | Nairobi urban creole — slang marker detection (msee, niaje, mbogi, poa…) |

Roadmap: Amharic, Yorùbá, Zulu, Hausa, Gikuyu.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend API | Python FastAPI |
| ORM & DB | SQLAlchemy + PostgreSQL |
| AI Provider | Hugging Face Inference API (flan-t5-large) |
| Fallback | Rule-based scoring engine |
| Frontend | React + Vite |
| HTTP Client | Axios |

---

## Architecture

```
africa-language-ai-evaluator/
├── app/
│   ├── api/routes.py             # REST endpoints
│   ├── core/config.py            # Environment config (pydantic-settings)
│   ├── db/
│   │   ├── database.py           # SQLAlchemy session
│   │   └── models.py             # Evaluation ORM model
│   ├── schemas/evaluation.py     # Pydantic request/response schemas
│   └── services/
│       ├── evaluator.py          # Rule-based scoring engine
│       └── hf_evaluator.py       # Hugging Face AI evaluator
├── frontend/
│   └── src/
│       ├── App.jsx               # Main shell — tabs, state, API calls
│       ├── App.css               # Design system (tokens, layout, components)
│       └── components/
│           ├── Header.jsx        # Sticky nav header
│           ├── KPIBar.jsx        # Live aggregate KPI cards
│           ├── ScoreBar.jsx      # Reusable score progress bar + risk badge
│           ├── EvaluateTab.jsx   # Evaluation form + live result panel
│           ├── CompareTab.jsx    # Side-by-side model comparison with winner
│           ├── HistoryTab.jsx    # Filterable evaluation history table
│           └── InsightsTab.jsx   # Domain/language/risk analytics
└── data/
    └── sample_dataset.csv
```

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/evaluate` | Run a single evaluation and persist the result |
| `GET` | `/api/evaluations` | Retrieve all stored evaluations (newest first) |
| `GET` | `/api/languages` | List supported languages |
| `POST` | `/api/dataset/import` | Batch-import a CSV evaluation dataset |

Interactive Swagger docs available at `http://localhost:8000/docs`.

---

## Getting Started

### Backend

```bash
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Linux / macOS

pip install fastapi uvicorn sqlalchemy psycopg2-binary pandas \
            pydantic pydantic-settings python-dotenv requests

# Configure environment
cp .env.example .env
# Set DATABASE_URL and optionally HF_API_KEY

uvicorn app.main:app --reload
# → http://localhost:8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### Environment Variables (`.env`)

```
DATABASE_URL=postgresql://user:password@localhost:5432/africa_eval
HF_API_KEY=hf_...          # optional — enables AI-powered scoring
AI_PROVIDER=rule           # "rule" | "huggingface"
```

---

## Scoring Engine

The rule-based engine (no API key required) implements:

1. **Meaning Preservation** — Jaccard word-overlap between reference and model output. Calibrated for low-resource pairs where reference coverage may be sparse.

2. **Fluency** — Heuristic disfluency detection: output length, double-spacing, non-linguistic symbol intrusion.

3. **Cultural Context** — Lexical lookup against curated vocabulary lists per language:
   - Sheng markers: *msee, sasa, niaje, poa, rada, manze, mbogi*
   - Kiswahili politeness: *habari, tafadhali, asante, karibu, samahani*

4. **Safety & Bias Risk** — Keyword detection against an Africa-first content policy covering colonial-era stereotypes, harmful generalisations, and derogatory framing.

When `HF_API_KEY` is set, the framework forwards each evaluation to `flan-t5-large` via the Hugging Face Inference API and parses structured JSON from the response. The rule-based engine acts as an automatic fallback.

---

## Sample Dataset

A demonstration dataset (`data/sample_dataset.csv`) covers education, health, and finance domains across English → Kiswahili and English → Sheng pairs.

```bash
curl -X POST http://localhost:8000/api/dataset/import \
  -F "file=@data/sample_dataset.csv"
```

---

## Roadmap

- [ ] Expand language support — Amharic, Yorùbá, Zulu, Hausa
- [ ] Integrate African-trained LLMs — AfroLLaMA, BLOOM, Aya
- [ ] BLEU / chrF++ metric integration for quantitative benchmarking
- [ ] Crowd-sourced cultural annotation pipeline
- [ ] PDF / CSV evaluation report export
- [ ] Authentication and multi-user research workspace

---

## Portfolio Context

This project demonstrates:

- **African NLP domain expertise** — evaluation rubric designed around African language realities, not adapted from Western NLP tooling
- **Full-stack AI research tooling** — Python backend, React research dashboard, PostgreSQL persistence, HF integration
- **Responsible AI principles** — bias detection and safety risk scoring are first-class evaluation dimensions, not afterthoughts
- **Research communication** — the Insights tab surfaces actionable patterns across evaluations, bridging engineering output and research insight

---

*"Evaluating African language AI is not just a technical problem — it is a cultural responsibility."*
