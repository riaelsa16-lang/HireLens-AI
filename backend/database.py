import json
import sqlite3
from contextlib import contextmanager
from pathlib import Path


DB = Path(__file__).with_name("hirelens.db")


@contextmanager
def connect():

    db = sqlite3.connect(DB)

    try:

        db.execute("PRAGMA foreign_keys = ON")

        with db:

            yield db

    finally:

        db.close()


def initialize():

    with connect() as db:

        db.executescript("""

        CREATE TABLE IF NOT EXISTS candidates(
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS interviews(
            id INTEGER PRIMARY KEY,
            candidate_id INTEGER REFERENCES candidates(id),
            role TEXT,
            total INTEGER,
            created TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS interview_responses(
            interview_id INTEGER REFERENCES interviews(id),
            number INTEGER,
            score INTEGER,
            data TEXT,
            PRIMARY KEY(interview_id, number)
        );

        CREATE TABLE IF NOT EXISTS skill_analysis(
            interview_id INTEGER PRIMARY KEY
                REFERENCES interviews(id),
            data TEXT
        );

        CREATE TABLE IF NOT EXISTS learning_roadmaps(
            interview_id INTEGER PRIMARY KEY
                REFERENCES interviews(id),
            data TEXT
        );

        CREATE TABLE IF NOT EXISTS coach_messages(
            id INTEGER PRIMARY KEY,
            interview_id INTEGER REFERENCES interviews(id),
            question TEXT,
            reply TEXT,
            created TEXT DEFAULT CURRENT_TIMESTAMP
        );

        """)


def save_session(name, role, total, responses, gap):

    with connect() as db:

        candidate = db.execute(

            "INSERT INTO candidates(name) VALUES (?)",

            (name,)

        ).lastrowid

        sid = db.execute(

            """
            INSERT INTO interviews(
                candidate_id,
                role,
                total
            )
            VALUES (?, ?, ?)
            """,

            (candidate, role, total)

        ).lastrowid

        for number, item in enumerate(responses, 1):

            score = (
                item.get("evaluation") or {}
            ).get("total_score")

            if item.get("skipped"):

                score = None

            db.execute(

                """
                INSERT INTO interview_responses
                VALUES (?, ?, ?, ?)
                """,

                (
                    sid,
                    number,
                    score,
                    json.dumps(item)
                )
            )

        db.execute(

            """
            INSERT INTO skill_analysis
            VALUES (?, ?)
            """,

            (sid, json.dumps(gap))
        )

    return sid


def save_plan(sid, plan):

    with connect() as db:

        db.execute(

            """
            INSERT OR REPLACE INTO learning_roadmaps
            VALUES (?, ?)
            """,

            (sid, json.dumps(plan))
        )


def save_chat(sid, question, reply):

    with connect() as db:

        db.execute(

            """
            INSERT INTO coach_messages(
                interview_id,
                question,
                reply
            )
            VALUES (?, ?, ?)
            """,

            (sid, question, reply)
        )


def history():

    with connect() as db:

        return db.execute("""

            SELECT
                i.id,
                i.created,
                c.name,
                i.role,
                COUNT(r.score),
                i.total,
                ROUND(AVG(r.score), 2)

            FROM interviews i

            JOIN candidates c
                ON c.id = i.candidate_id

            LEFT JOIN interview_responses r
                ON r.interview_id = i.id

            GROUP BY i.id

            ORDER BY i.id DESC

        """).fetchall()


def load_session(sid):

    with connect() as db:

        row = db.execute("""

            SELECT
                c.name,
                i.role,
                i.total,
                s.data,
                p.data

            FROM interviews i

            JOIN candidates c
                ON c.id = i.candidate_id

            JOIN skill_analysis s
                ON s.interview_id = i.id

            LEFT JOIN learning_roadmaps p
                ON p.interview_id = i.id

            WHERE i.id = ?

        """, (sid,)).fetchone()

        if not row:

            return None

        answers = db.execute(

            """
            SELECT data
            FROM interview_responses
            WHERE interview_id = ?
            ORDER BY number
            """,

            (sid,)
        )

        chats = db.execute(

            """
            SELECT question, reply
            FROM coach_messages
            WHERE interview_id = ?
            ORDER BY id
            """,

            (sid,)
        )

        return {

            "candidate_name": row[0],

            "job_title": row[1],

            "total_questions": row[2],

            "skill_gap": json.loads(row[3]),

            "roadmap": json.loads(row[4] or "null"),

            "interview_responses": [
                json.loads(r[0])
                for r in answers
            ],

            "chat_history": chats.fetchall()
        }


if __name__ == "__main__":

    initialize()

    print("Database ready:", DB)