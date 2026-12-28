import json
import re

from embedding_service import (
    get_embedding,
    cosine_similarity
)


RELATED_THRESHOLD = 0.86


SKILL_ALIASES = {
    "python programming": "python",
    "react.js": "react",
    "reactjs": "react",
    "node.js": "nodejs",
    "rest apis": "rest api",
    "rest api development": "rest api",
    "restful apis": "rest api",
    "artificial intelligence": "ai",
    "machine learning": "ml",
    "generative ai": "genai",
    "generative artificial intelligence": "genai",
    "large language models": "llm",
    "large language model": "llm",
    "llms": "llm",
    "retrieval augmented generation": "rag",
    "retrieval-augmented generation": "rag",
    "ai agents": "ai agent",
    "role-based access control": "rbac"
}


def normalize_skill(skill):

    skill = skill.lower().strip()

    skill = re.sub(r"\s+", " ", skill)

    return SKILL_ALIASES.get(skill, skill)


def find_related_skills(required_skill, resume_skills):

    related = []

    if not resume_skills:
        return related

    required_embedding = get_embedding(required_skill)

    for resume_skill in resume_skills:

        resume_embedding = get_embedding(resume_skill)

        similarity = cosine_similarity(
            required_embedding,
            resume_embedding
        )

        if similarity >= RELATED_THRESHOLD:

            related.append({
                "resume_skill": resume_skill,
                "similarity": round(similarity, 4)
            })

    related.sort(
        key=lambda item: item["similarity"],
        reverse=True
    )

    return related[:3]


def analyze_skill_gap(resume_skills, required_skills):

    matched_skills = []
    related_skills = []
    missing_skills = []

    normalized_resume_skills = {}

    for skill in resume_skills:

        normalized = normalize_skill(skill)

        if normalized:
            normalized_resume_skills.setdefault(
                normalized,
                skill.strip()
            )

    unique_resume_skills = list(
        normalized_resume_skills.values()
    )

    checked_skills = set()

    for skill in required_skills:

        normalized_skill = normalize_skill(skill)

        if not normalized_skill:
            continue

        if normalized_skill in checked_skills:
            continue

        checked_skills.add(normalized_skill)

        print(f"Checking skill: {skill}")

        if normalized_skill in normalized_resume_skills:

            matched_skills.append(skill)

        else:

            related = find_related_skills(
                skill,
                unique_resume_skills
            )

            if related:

                related_skills.append({
                    "required_skill": skill,
                    "related_evidence": related
                })

            else:

                missing_skills.append(skill)

    total_skills = len(checked_skills)

    if total_skills > 0:

        match_percentage = round(
            (len(matched_skills) / total_skills) * 100,
            2
        )

    else:

        match_percentage = None

    return {
        "total_required_skills": total_skills,
        "matched_skills": matched_skills,
        "related_skills": related_skills,
        "missing_skills": missing_skills,
        "match_percentage": match_percentage
    }


if __name__ == "__main__":

    resume_skills = [
        "Python",
        "React.js",
        "MySQL",
        "MongoDB",
        "REST API Development"
    ]

    required_skills = [
        "Python Programming",
        "REST APIs",
        "Database Fundamentals",
        "Frontend Development",
        "Prompt Engineering"
    ]

    result = analyze_skill_gap(
        resume_skills,
        required_skills
    )

    print("\n===== HYBRID SKILL MATCHING =====\n")

    print(json.dumps(
        result,
        indent=4,
        ensure_ascii=False
    ))