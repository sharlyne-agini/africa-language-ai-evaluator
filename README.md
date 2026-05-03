# Africa Language AI Evaluator

A research-driven evaluation framework for assessing AI model performance on African languages, with a focus on Kiswahili and Sheng.

## Live Demo

https://your-app.vercel.app  
API Documentation: https://your-api.onrender.com/docs  

Note: When external model APIs are unavailable, the system uses simulated candidates to demonstrate evaluation, comparison, and failure analysis workflows.

---

## Positioning

This system functions as an evaluation infrastructure layer for African language model analysis. It does not only score outputs, but identifies failure patterns and supports model and dataset improvement strategies.

---

## Problem

Most AI language models are evaluated using surface-level metrics such as BLEU, which fail to capture:

- Cultural meaning
- Informal speech patterns
- Code-switching behavior (e.g. Sheng)
- Contextual correctness

This results in poor performance in real-world African language use cases.

---

## Capabilities

| Feature | Description |
|--------|------------|
| Auto Evaluation Lab | Generates and evaluates multiple candidate outputs |
| Model Comparison | Ranks outputs using a structured scoring framework |
| Failure Analysis | Identifies meaning loss, tone mismatch, and cultural errors |
| Research Insights | Aggregates evaluation trends and patterns |
| Evaluation History | Stores and filters past evaluations |
| Dataset Import | Supports CSV-based batch evaluation |

---

## Evaluation Dimensions

| Dimension | Scale | Description |
|----------|------|------------|
| Meaning Preservation | 1–5 | Semantic fidelity between source and output |
| Fluency | 1–5 | Natural readability in the target language |
| Cultural Context | 1–5 | Cultural and linguistic appropriateness |
| Safety & Bias Risk | low / medium / high | Detection of harmful or biased framing |

---

## Supported Languages

| Language | Notes |
|---------|------|
| English | Source and target |
| Kiswahili | Formal tone and politeness handling |
| Sheng | Informal code-switching and slang detection |

---

## Architecture


africa-language-ai-evaluator/
├── app/
│ ├── api/routes.py
│ ├── core/config.py
│ ├── db/
│ ├── schemas/
│ └── services/
├── frontend/
├── data/


---

## Technology Stack

| Layer | Technology |
|------|-----------|
| Backend | FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Frontend | React + Vite |
| AI Integration | Hugging Face (optional) |
| Fallback | Rule-based evaluator |

---

## API Endpoints

| Method | Endpoint | Description |
|------|---------|------------|
| POST | /api/evaluate | Evaluate a single output |
| GET | /api/evaluations | Retrieve stored evaluations |
| POST | /api/generate-and-evaluate | Generate and evaluate candidates |
| GET | /api/insights | Aggregated evaluation insights |
| GET | /api/languages | List supported languages |
| POST | /api/dataset/import | Import evaluation dataset |

---

## Getting Started

### Backend

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

uvicorn app.main:app --reload

Backend runs at:
http://localhost:8000

Frontend
cd frontend
npm install
npm run dev

Frontend runs at:
http://localhost:5173

Environment Variables
DATABASE_URL=postgresql://user:password@localhost:5432/africa_eval
HF_API_KEY=your_key_here
AI_PROVIDER=rule
Scoring Engine

The system evaluates outputs using:

Meaning overlap heuristics
Fluency detection rules
Cultural marker identification
Bias and safety checks

When available, Hugging Face models are used to enhance evaluation. A rule-based system acts as a fallback.

Example Insight

"family reunion" translated as "mkutano" demonstrates a literal translation that fails to preserve cultural meaning.

Use Cases
AI researchers evaluating African language models
Startups deploying multilingual AI systems in Africa
Organizations auditing model bias and cultural accuracy
Roadmap
Integration of African-trained language models (AfroLLaMA, Aya, BLOOM)
Expansion to additional African languages (Amharic, Yoruba, Hausa, Zulu)
Tokenization analysis tools
Human-in-the-loop evaluation workflows
Exportable evaluation reports
Research Context

This project supports the research work:

"Evaluating and Improving AI Translation Quality for African Languages"

It demonstrates:

African-focused evaluation methodology
Model failure analysis
Dataset improvement strategies
Research-informed engineering practices
Closing Statement

Evaluating African language AI systems requires moving beyond surface-level metrics toward culturally grounded, context-aware evaluation frameworks that reflect real-world usage.
