# HireLens AI

### Intelligent Interview Preparation & Career Development Platform

HireLens AI is an AI-powered interview preparation platform that helps candidates identify skill gaps, practise role-specific technical interviews, receive structured feedback and follow personalised learning roadmaps.

The platform combines Large Language Models (LLMs), semantic skill matching, AI tool calling and full-stack application development to deliver a personalised interview preparation experience.

## Key Features

- **Resume Analysis:** Extracts and analyses candidate information from PDF resumes.
- **Job Description Analysis:** Identifies technical requirements and expected skills.
- **Semantic Skill Matching:** Uses text embeddings to identify direct matches, related skills and missing skills.
- **AI Mock Interviews:** Generates personalised technical interview questions.
- **Adaptive Follow-up Questions:** Generates follow-up questions based on candidate responses.
- **Structured Answer Evaluation:** Evaluates technical accuracy, relevance, completeness and clarity.
- **Personalised Learning Roadmap:** Generates a seven-day improvement plan.
- **AI Career Coach:** Uses tool calling and stored interview context to provide personalised career guidance.
- **Interview History:** Stores interview responses and assessments using SQLite.
- **Performance Dashboard:** Visualises interview scores and question coverage.
- **Markdown Rendering:** Displays AI responses with formatted tables, headings, lists and code blocks.

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Generative AI | Groq API, Large Language Models |
| Embeddings | Google Gemini API |
| Semantic Matching | Text Embeddings, Cosine Similarity |
| AI Agent | LLM Tool Calling |
| Database | SQLite |
| PDF Processing | PyMuPDF |
| API Communication | REST APIs |
| Markdown | React Markdown, Remark GFM |
| Version Control | Git, GitHub |

## Application Workflow

1. Upload a resume and enter a target job description.
2. Extract candidate skills and job requirements.
3. Perform semantic skill matching.
4. Generate personalised interview questions.
5. Collect and evaluate candidate responses.
6. Generate adaptive follow-up questions.
7. Save interview results in SQLite.
8. Generate a personalised seven-day learning roadmap.
9. Provide contextual guidance through the AI Career Coach.

## System Architecture

```mermaid
flowchart TD
    A[Candidate] --> B[React Frontend]
    B <--> C[FastAPI Backend]
    C --> D[Resume and JD Analysis]
    D --> E[Gemini Embeddings]
    E --> F[Semantic Skill Matching]
    F --> G[Interview Generation]
    G --> H[Answer Evaluation]
    H --> I[Learning Roadmap]
    G <--> J[Groq LLM]
    H <--> J
    I <--> J
    C <--> K[(SQLite Database)]
    C --> L[AI Career Coach]
    L <--> K
    L <--> J
```

## Evaluation Framework

Each evaluated answer receives a score out of 10.

| Evaluation Criterion | Maximum Score |
|----------------------|---------------|
| Technical Accuracy | 4 |
| Relevance | 3 |
| Completeness | 2 |
| Clarity | 1 |
| Total | 10 |

The platform reports average answer scores separately from question coverage to avoid treating skipped questions as successfully answered.

## Project Structure

```text
HireLens AI/
|-- backend/
|   |-- api.py
|   |-- answer_evaluator.py
|   |-- career_agent.py
|   |-- database.py
|   |-- embedding_service.py
|   |-- interview_generator.py
|   |-- interview_session.py
|   |-- jd_analyzer.py
|   |-- learning_roadmap.py
|   |-- resume_analyzer.py
|   |-- resume_parser.py
|   |-- skill_matcher.py
|   |-- requirements.txt
|   |-- .env.example
|-- frontend/
|   |-- src/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- types/
|   |   |-- App.tsx
|   |-- package.json
|-- .gitignore
|-- README.md
```

## Local Installation

### Prerequisites

- Python
- Node.js and npm
- Groq API key
- Google Gemini API key

### Backend Setup (Windows)

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file using `.env.example` as a template.

```env
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
python -m uvicorn api:app
```

Backend API: http://127.0.0.1:8000

Swagger documentation: http://127.0.0.1:8000/docs

### Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Security and Privacy

- API keys are stored in environment variables.
- Sensitive configuration files are excluded from version control.
- Personal resumes and local interview databases are excluded from the repository.
- AI-generated feedback is intended for educational and interview preparation purposes.

## Current Limitations

- AI responses depend on external API availability and rate limits.
- AI-generated evaluations may not always be accurate.
- Resume skill matching may require additional human verification.
- The current application is designed for local execution.

## Future Enhancements

- User authentication and personalised accounts
- Voice-based mock interviews
- Advanced interview analytics
- Expanded automated testing
- Cloud deployment

## Author

**Riya Roy**

B.Tech Computer Science and Engineering
(Artificial Intelligence and Machine Learning)

## Project Status

Functional full-stack AI application developed as a personal portfolio project.
