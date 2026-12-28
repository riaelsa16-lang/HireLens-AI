import os
import numpy as np

from functools import lru_cache
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


SKILL_DESCRIPTIONS = {

    "c": "C programming language for systems programming",

    "python": "Python general purpose programming language",

    "javascript": "JavaScript programming language for web development",

    "rag": "Retrieval-Augmented Generation for large language models",

    "llms": "Large language models for natural language processing",

    "llm": "Large language model for natural language processing",

    "ai agents": "AI agents that use reasoning and tools to perform tasks",

    "artificial intelligence": "Artificial intelligence concepts and intelligent systems",

    "machine learning": "Machine learning algorithms and predictive models",

    "generative ai": "Generative artificial intelligence for content generation",

    "prompt engineering": "Designing effective prompts for large language models",

    "mysql": "MySQL relational database management system",

    "mongodb": "MongoDB NoSQL document database management system",

    "mongodb atlas": "Cloud hosted MongoDB database service",

    "database fundamentals": "Database concepts including SQL, NoSQL, schemas and queries",

    "react.js": "React JavaScript library for frontend user interface development",

    "express.js": "Express JavaScript framework for backend server development",

    "node.js": "Node.js JavaScript runtime for server-side development",

    "frontend development": "Building web user interfaces using HTML CSS and JavaScript",

    "backend development": "Developing server-side applications and APIs",

    "rest api development": "Designing and implementing RESTful web APIs",

    "graphic design": "Visual communication using typography and graphic elements"

}


def get_skill_description(skill):

    normalized_skill = skill.lower().strip()

    return SKILL_DESCRIPTIONS.get(
        normalized_skill,
        skill
    )


@lru_cache(maxsize=256)
def get_embedding(text):

    description = get_skill_description(text)

    result = client.models.embed_content(
        model="gemini-embedding-001",
        contents=description,
        config=types.EmbedContentConfig(
            task_type="SEMANTIC_SIMILARITY"
        )
    )

    return result.embeddings[0].values


def cosine_similarity(vector1, vector2):

    dot_product = np.dot(vector1, vector2)

    magnitude1 = np.linalg.norm(vector1)

    magnitude2 = np.linalg.norm(vector2)

    if magnitude1 == 0 or magnitude2 == 0:
        return 0.0

    similarity = dot_product / (
        magnitude1 * magnitude2
    )

    return float(similarity)


def compare_skills(skill1, skill2):

    embedding1 = get_embedding(skill1)

    embedding2 = get_embedding(skill2)

    similarity = cosine_similarity(
        embedding1,
        embedding2
    )

    return round(similarity, 4)


if __name__ == "__main__":

    test_pairs = [

        ("C", "RAG"),

        ("MySQL", "Database Fundamentals"),

        ("MongoDB", "Database Fundamentals"),

        ("React.js", "Frontend Development"),

        ("Express.js", "Backend Development"),

        ("REST API Development", "Frontend Development"),

        ("Python", "Machine Learning"),

        ("MySQL", "Graphic Design"),

        ("React.js", "AI Agents"),

        ("Python", "Prompt Engineering")

    ]

    print("\n===== CONTEXTUAL SIMILARITY TEST =====\n")

    for skill1, skill2 in test_pairs:

        score = compare_skills(skill1, skill2)

        print(f"{skill1} vs {skill2}: {score}")