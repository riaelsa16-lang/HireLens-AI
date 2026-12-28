from answer_evaluator import evaluate_answer


def test_evaluator():

    question = """
    What is Retrieval-Augmented Generation (RAG)?
    """

    test_cases = [

        {
            "type": "Correct Answer",

            "answer": """
            Retrieval-Augmented Generation is a
            technique that retrieves relevant
            information from an external knowledge
            source and provides it as context to
            a language model to generate a more
            grounded answer.

            For example, a PDF chatbot retrieves
            relevant document chunks before
            generating a response.
            """,

            "expected_min": 8,
            "expected_max": 10
        },

        {
            "type": "Partially Correct Answer",

            "answer": """
            RAG is a technique that helps AI
            find relevant information from
            external documents.
            """,

            "expected_min": 3,
            "expected_max": 7
        },

        {
            "type": "Incorrect Answer",

            "answer": """
            RAG is a database used to store
            documents.
            """,

            "expected_min": 0,
            "expected_max": 3
        },

        {
            "type": "Irrelevant Answer",

            "answer": """
            Python lists are mutable and
            tuples are immutable.
            """,

            "expected_min": 0,
            "expected_max": 0
        }
    ]

    passed_tests = 0

    print("\n===== HIRELENS AI EVALUATOR TEST =====\n")

    for test in test_cases:

        print("-" * 50)

        print("Testing:", test["type"])

        evaluation = evaluate_answer(
            question,
            test["answer"]
        )

        score = evaluation["total_score"]

        print("Score:", score, "/ 10")

        print(
            "Performance:",
            evaluation["performance"]
        )

        print(
            "Expected range:",
            test["expected_min"],
            "to",
            test["expected_max"]
        )

        if test["expected_min"] <= score <= test["expected_max"]:

            print("Result: PASSED")

            passed_tests += 1

        else:

            print("Result: FAILED")

        print()

    total_tests = len(test_cases)

    pass_rate = (passed_tests / total_tests) * 100

    print("=" * 50)

    print("FINAL TEST REPORT")

    print("=" * 50)

    print("Total tests:", total_tests)

    print("Passed tests:", passed_tests)

    print("Failed tests:", total_tests - passed_tests)

    print(f"Test pass rate: {pass_rate:.2f}%")


if __name__ == "__main__":
    test_evaluator()