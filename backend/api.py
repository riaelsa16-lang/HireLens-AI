import os

os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"

from contextlib import asynccontextmanager
from threading import Lock
from uuid import uuid4

import pymupdf

from fastapi import (
    FastAPI,
    Form,
    HTTPException,
    UploadFile
)

from pydantic import (
    BaseModel,
    ConfigDict,
    Field
)

import database as db


pdf_lock = Lock()

MAX_BYTES = 5 * 1024 * 1024


# DATABASE INITIALIZATION

@asynccontextmanager
async def lifespan(app: FastAPI):

    db.initialize()

    yield


# FASTAPI APPLICATION

app = FastAPI(

    title="HireLens AI",

    version="1.3",

    lifespan=lifespan
)


# API 1: HOME

@app.get("/")
def home():

    return {

        "message": "HireLens AI is running"
    }


# API 2: INTERVIEW HISTORY

@app.get("/api/interviews")
def get_interviews():

    results = []

    for sid, date, name, role, answered, total, average in db.history():

        results.append({

            "interview_id": sid,

            "created_utc": date,

            "candidate_name": name,

            "job_title": role,

            "answered_questions": answered,

            "total_questions": total,

            "average_score": average
        })

    return results


# API 3: INDIVIDUAL INTERVIEW

@app.get("/api/interviews/{interview_id}")
def get_interview(interview_id: int):

    if not 1 <= interview_id <= 9223372036854775807:

        raise HTTPException(
            status_code=422,
            detail="Invalid interview ID"
        )

    session = db.load_session(interview_id)

    if session is None:

        raise HTTPException(
            status_code=404,
            detail="Interview not found"
        )

    return {

        "interview_id": interview_id,

        **session
    }


# RESUME VALIDATION AND EXTRACTION

def read_resume(resume):

    data = resume.file.read(MAX_BYTES + 1)

    if len(data) > MAX_BYTES:

        raise HTTPException(
            status_code=413,
            detail="Please upload a PDF up to 5 MB."
        )

    if b"%PDF-" not in data[:1024]:

        raise HTTPException(
            status_code=415,
            detail="Please upload a PDF."
        )

    try:

        with pdf_lock, pymupdf.open(
            stream=data,
            filetype="pdf"
        ) as pdf:

            if pdf.needs_pass:

                raise HTTPException(
                    status_code=422,
                    detail="Please use an unlocked PDF."
                )

            text = "\n".join(

                page.get_text()

                for page in pdf

            ).strip()

    except (
        RuntimeError,
        ValueError,
        pymupdf.FileDataError
    ) as error:

        raise HTTPException(
            status_code=422,
            detail="Could not read this PDF."
        ) from error

    if not text:

        raise HTTPException(
            status_code=422,
            detail="Use a PDF with selectable text."
        )

    return text


# API 4: RESUME AND JD ANALYSIS

@app.post("/api/analyze")
def analyze(

    resume: UploadFile,

    job_description: str = Form(...)
):

    description = job_description.strip()

    if not description:

        raise HTTPException(
            status_code=422,
            detail="Enter a job description."
        )

    text = read_resume(resume)

    from resume_analyzer import analyze_resume

    from jd_analyzer import analyze_job_description

    from skill_matcher import analyze_skill_gap

    profile = analyze_resume(text)

    job = analyze_job_description(description)

    gap = analyze_skill_gap(

        profile["technical_skills"],

        job["technical_skills"]
    )

    return {

        "resume_data": profile,

        "jd_data": job,

        "skill_gap_analysis": gap
    }


# PYDANTIC REQUEST MODELS

class Resume(BaseModel):

    name: str = "Candidate"

    technical_skills: list[str]

    projects: list[str]

    education: list[str] = []

    experience: list[str] = []


class Job(BaseModel):

    job_title: str

    experience_level: str

    technical_skills: list[str]

    responsibilities: list[str]


class Gap(BaseModel):

    model_config = ConfigDict(extra="allow")

    matched_skills: list[str]

    related_skills: list[dict]

    missing_skills: list[str]


class Analysis(BaseModel):

    resume_data: Resume

    jd_data: Job

    skill_gap_analysis: Gap


class Answer(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True
    )

    session_id: str | None = None

    question: str = Field(
        min_length=1,
        max_length=2000
    )

    answer: str = Field(
        min_length=1,
        max_length=8000
    )

    is_follow_up: bool = False


class Finish(BaseModel):

    session_id: str


class Coach(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True
    )

    interview_id: int = Field(
        gt=0,
        le=9223372036854775807
    )

    message: str = Field(
        min_length=1,
        max_length=2000
    )


# ACTIVE INTERVIEW SESSIONS

active = {}


def find_session(key):

    session = active.get(key)

    if session is None:

        raise HTTPException(

            status_code=404,

            detail="Start a new interview or check the session ID."
        )

    return session


# API 5: START INTERVIEW

@app.post("/api/interview/start")
def start_interview(data: Analysis):

    from interview_generator import (
        generate_interview_questions
    )

    job = data.jd_data.model_dump()

    gap = data.skill_gap_analysis.model_dump()

    profile = data.resume_data.model_dump(
        exclude={"name"}
    )

    questions = generate_interview_questions(
        profile,
        job,
        gap
    )

    key = uuid4().hex

    active[key] = {

        "name": data.resume_data.name or "Candidate",

        "job": job,

        "gap": gap,

        "questions": questions,

        "answers": [],

        "pending": None,

        "lock": Lock()
    }

    return {

        "session_id": key,

        "total_questions": len(questions),

        "questions": questions
    }


# ANSWER EVALUATION FUNCTION

def grade(data):

    from answer_evaluator import evaluate_answer

    if data.answer.lower() == "skip":

        return None, None

    result = evaluate_answer(

        data.question,

        data.answer
    )

    follow = result.pop(
        "follow_up_question",
        None
    )

    if data.is_follow_up or result["total_score"] >= 7:

        follow = None

    return result, follow


# API 6: SUBMIT INTERVIEW ANSWER

@app.post("/api/interview/answer")
def submit_answer(data: Answer):

    if data.session_id is None:

        result, follow = grade(data)

    else:

        s = find_session(data.session_id)

        with s["lock"]:

            find_session(data.session_id)

            answers = s["answers"]

            index = len(answers)

            questions = list(
                s["questions"].items()
            )

            if s["pending"]:

                expected = s["pending"]

            elif index < len(questions):

                category, expected = questions[index]

            else:

                raise HTTPException(

                    status_code=409,

                    detail="All questions answered. Finish the interview."
                )

            if (
                data.is_follow_up != bool(s["pending"])
                or data.question != expected.strip()
            ):

                raise HTTPException(

                    status_code=409,

                    detail="Use the current question and correct follow-up flag."
                )

            result, follow = grade(data)

            item = {

                "question": data.question,

                "answer": data.answer if result else "",

                "skipped": result is None,

                "evaluation": result
            }

            if data.is_follow_up:

                answers[-1]["follow_up"] = item

            else:

                item.update(

                    question_number=index + 1,

                    category=category,

                    follow_up=None
                )

                answers.append(item)

            s["pending"] = follow

    return {

        "evaluation": result,

        "follow_up_question": follow
    }


# API 7: FINISH AND SAVE INTERVIEW

@app.post("/api/interview/finish")
def finish(data: Finish):

    s = find_session(data.session_id)

    with s["lock"]:

        find_session(data.session_id)

        answers = s["answers"]

        if not answers:

            raise HTTPException(

                status_code=409,

                detail="Answer or skip a question first."
            )

        sid = db.save_session(

            s["name"],

            s["job"]["job_title"],

            len(s["questions"]),

            answers,

            s["gap"]
        )

        del active[data.session_id]

    status = "no scored answers"

    if any(
        answer["evaluation"]
        for answer in answers
    ):

        try:

            from learning_roadmap import (
                generate_learning_roadmap
            )

            plan = generate_learning_roadmap(

                answers,

                s["job"],

                s["gap"]
            )

            if plan:

                db.save_plan(sid, plan)

            status = (
                "saved"
                if plan else "unavailable"
            )

        except Exception as error:

            print(
                "Roadmap failed:",
                type(error).__name__
            )

            status = "unavailable"

    return {

        "interview_id": sid,

        "roadmap_status": status
    }


# API 8: AI CAREER COACH

@app.post("/api/coach")
def coach(data: Coach):

    session = get_interview(
        data.interview_id
    )

    from career_agent import run_career_agent

    reply = run_career_agent(

        data.message,

        session
    )

    db.save_chat(

        data.interview_id,

        data.message,

        reply
    )

    return {

        "interview_id": data.interview_id,

        "reply": reply
    }