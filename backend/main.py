import os

os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"

import json
import database as db


JD = """
Applied AI Engineer (Fresher)

Strong Python programming skills and an interest
in Artificial Intelligence, Generative AI and
LLM-based application development.

Skills:
Python Programming
AI/ML Fundamentals
Generative AI and LLMs
Prompt Engineering
Basic knowledge of RAG and AI Agents
REST APIs and Database Fundamentals
Strong logical and problem-solving skills

Responsibilities:
Build and test AI-powered applications.
Support Generative AI and automation projects.
Integrate AI models with software applications.
Learn and implement emerging AI technologies.

Freshers with relevant academic projects
or internships are encouraged to apply.
"""


def new_interview():

    from resume_parser import extract_resume_text

    from resume_analyzer import analyze_resume

    from jd_analyzer import analyze_job_description

    from skill_matcher import analyze_skill_gap

    from interview_generator import (
        generate_interview_questions
    )

    from interview_session import conduct_interview

    from learning_roadmap import (
        generate_learning_roadmap,
        display_learning_roadmap
    )

    from groq import APIError

    print("\nExtracting resume text...")

    text = extract_resume_text(
        str(db.DB.with_name("resume.pdf"))
    )

    if not text.strip():

        print("No resume text found.")

        return

    print("\nAnalyzing resume...")

    resume = analyze_resume(text)

    name = resume.get("name") or "Candidate"

    print("\nAnalyzing job description...")

    job = analyze_job_description(JD)

    print("\nPerforming skill gap analysis...")

    gap = analyze_skill_gap(

        resume["technical_skills"],

        job["technical_skills"]
    )

    print("\n" + "=" * 55)

    print("           HIRELENS AI REPORT")

    print("=" * 55)

    print("Candidate:", name)

    print("Target role:", job["job_title"])

    print(json.dumps(
        gap,
        indent=2,
        ensure_ascii=False
    ))

    print("\nGenerating interview questions...")

    questions = generate_interview_questions(
        resume,
        job,
        gap
    )

    answers = conduct_interview(
        questions,
        name
    )

    if not answers:

        print("No responses to save.")

        return

    sid = db.save_session(

        name,

        job["job_title"],

        len(questions),

        answers,

        gap
    )

    print("\nInterview saved successfully.")

    print("Interview ID:", sid)

    if any(
        answer.get("evaluation")
        for answer in answers
    ):

        try:

            print("\nGenerating learning roadmap...")

            plan = generate_learning_roadmap(
                answers,
                job,
                gap
            )

            if plan:

                db.save_plan(sid, plan)

                print("Learning roadmap saved.")

                display_learning_roadmap(plan)

        except (APIError, ValueError) as error:

            print("\nRoadmap unavailable.")

            print("Your interview is already saved.")

            print("Error type:", type(error).__name__)

    return sid


def choose_session():

    rows = db.history()

    if not rows:

        print("\nNo saved interviews yet.")

        return

    print("\n" + "=" * 60)

    print("              INTERVIEW HISTORY")

    print("=" * 60)

    for sid, date, name, role, count, total, avg in rows:

        score = (

            "Unscored"

            if avg is None

            else f"{avg}/10"
        )

        print("\nInterview ID:", sid)

        print("Date:", date, "UTC")

        print("Candidate:", name)

        print("Job role:", role)

        print(f"Answered: {count}/{total}")

        print("Average score:", score)

        print("-" * 50)

    choice = input(
        "\nEnter interview ID or press Enter to return: "
    ).strip()

    if choice:

        for row in rows:

            if str(row[0]) == choice:

                return row[0]

        print("Unknown interview ID.")


def review(sid):

    session = db.load_session(sid)

    if not session:

        print("Interview unavailable.")

        return

    print("\nInterview loaded successfully.")

    print("Candidate:", session["candidate_name"])

    print("Job role:", session["job_title"])

    while True:

        print("\n" + "=" * 55)

        print("            INTERVIEW OPTIONS")

        print("=" * 55)

        print("1. View assessment report")

        print("2. View learning roadmap")

        print("3. Start AI Career Coach")

        print("4. View previous coach conversations")

        print("Press Enter to return to main menu.")

        choice = input("\nEnter your choice: ").strip()

        if not choice:

            return

        if choice == "1":

            print("\nSKILL GAP ANALYSIS")

            print(json.dumps(

                session["skill_gap"],

                indent=2,

                ensure_ascii=False
            ))

            print("\nINTERVIEW RESPONSES")

            print(json.dumps(

                session["interview_responses"],

                indent=2,

                ensure_ascii=False
            ))

        elif choice == "2":

            if session["roadmap"]:

                print("\nPERSONALIZED LEARNING ROADMAP")

                print(json.dumps(

                    session["roadmap"],

                    indent=2,

                    ensure_ascii=False
                ))

            else:

                print("No saved roadmap.")

        elif choice == "3":

            from career_agent import run_career_agent

            from groq import APIError

            print("\n" + "=" * 55)

            print("          AI CAREER COACH")

            print("=" * 55)

            print("Type quit to return.")

            while True:

                query = input("\nYou: ").strip()

                if not query or query.lower() in (
                    "quit",
                    "exit"
                ):

                    break

                try:

                    reply = run_career_agent(
                        query,
                        session
                    )

                except APIError as error:

                    print(
                        "Coach unavailable:",
                        type(error).__name__
                    )

                    continue

                print("\nHireLens AI:")

                print(reply)

                db.save_chat(
                    sid,
                    query,
                    reply
                )

                session["chat_history"].append(
                    (query, reply)
                )

        elif choice == "4":

            print("\nPREVIOUS COACH CONVERSATIONS")

            for question, reply in session[
                "chat_history"
            ]:

                print("\nYou:", question)

                print("\nCoach:", reply)

                print("-" * 50)

            if not session["chat_history"]:

                print("No messages yet.")

        else:

            print("Please enter a valid option.")


def main():

    db.initialize()

    while True:

        print("\n" + "=" * 55)

        print("              HIRELENS AI")

        print("=" * 55)

        print("1. Start New Interview")

        print("2. View Interview History")

        print("3. Exit")

        choice = input(
            "\nEnter your choice: "
        ).strip()

        if choice == "3":

            print("\nThank you for using HireLens AI!")

            return

        if choice not in ("1", "2"):

            print("Please enter a valid option.")

            continue

        if choice == "1":

            sid = new_interview()

        else:

            sid = choose_session()

        if sid:

            review(sid)


if __name__ == "__main__":

    try:

        main()

    except FileNotFoundError as error:

        print("Missing file:", error)

    except KeyboardInterrupt:

        print("\nSession stopped.")