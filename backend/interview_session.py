from answer_evaluator import evaluate_answer


FOLLOW_UP_THRESHOLD = 7


def get_candidate_answer():

    while True:

        answer = input("\nYour answer: ").strip()

        if answer:

            return answer

        print("Please enter an answer or type skip.")


def conduct_interview(questions, candidate_name):

    interview_responses = []

    print("\n" + "=" * 55)

    print("        HIRELENS AI MOCK INTERVIEW")

    print("=" * 55)

    print(f"\nWelcome, {candidate_name}!")

    print("Your personalized interview is ready.")

    print("Type 'skip' to skip a question.")

    print("Type 'quit' to end the interview.")

    question_order = [
        "resume_question",
        "project_question",
        "technical_question",
        "skill_gap_question",
        "scenario_question"
    ]

    for number, category in enumerate(
        question_order,
        start=1
    ):

        question = questions[category]

        print("\n" + "-" * 55)

        print(f"Question {number} of {len(question_order)}")

        print("-" * 55)

        print(question)

        answer = get_candidate_answer()

        if answer.lower() == "quit":

            print("\nInterview ended early.")

            break

        if answer.lower() == "skip":

            interview_responses.append({

                "question_number": number,

                "category": category,

                "question": question,

                "answer": "",

                "skipped": True,

                "evaluation": None,

                "follow_up": None
            })

            print("\nQuestion skipped.")

            continue

        print("\nEvaluating your answer...")

        evaluation = evaluate_answer(
            question,
            answer
        )

        score = evaluation["total_score"]

        response = {

            "question_number": number,

            "category": category,

            "question": question,

            "answer": answer,

            "skipped": False,

            "evaluation": evaluation,

            "follow_up": None
        }

        print("\nAnswer evaluated successfully.")

        print(f"Score: {score}/10")

        print(
            "Performance:",
            evaluation["performance"]
        )

        if score < FOLLOW_UP_THRESHOLD:

            follow_up_question = evaluation[
                "follow_up_question"
            ]

            print("\n" + "-" * 55)

            print("FOLLOW-UP QUESTION")

            print("-" * 55)

            print(follow_up_question)

            follow_up_answer = get_candidate_answer()

            if follow_up_answer.lower() == "quit":

                interview_responses.append(response)

                print("\nInterview ended early.")

                break

            if follow_up_answer.lower() == "skip":

                response["follow_up"] = {

                    "question": follow_up_question,

                    "answer": "",

                    "skipped": True,

                    "evaluation": None
                }

                print("\nFollow-up skipped.")

            else:

                print("\nEvaluating follow-up answer...")

                follow_up_evaluation = evaluate_answer(
                    follow_up_question,
                    follow_up_answer
                )

                response["follow_up"] = {

                    "question": follow_up_question,

                    "answer": follow_up_answer,

                    "skipped": False,

                    "evaluation": follow_up_evaluation
                }

                follow_up_score = follow_up_evaluation[
                    "total_score"
                ]

                print(
                    f"\nFollow-up score: "
                    f"{follow_up_score}/10"
                )

        interview_responses.append(response)

    generate_interview_summary(
        interview_responses,
        candidate_name,
        len(question_order)
    )

    return interview_responses


def generate_interview_summary(
    responses,
    candidate_name,
    total_questions
):

    answered = [
        response for response in responses
        if not response["skipped"]
    ]

    skipped = [
        response for response in responses
        if response["skipped"]
    ]

    scores = [
        response["evaluation"]["total_score"]
        for response in answered
    ]

    follow_up_scores = [

        response["follow_up"]["evaluation"]["total_score"]

        for response in answered

        if response["follow_up"] is not None

        and not response["follow_up"]["skipped"]
    ]

    print("\n" + "=" * 55)

    print("          HIRELENS AI SCORECARD")

    print("=" * 55)

    print(f"\nCandidate: {candidate_name}")

    print(f"Total questions: {total_questions}")

    print(f"Answered questions: {len(answered)}")

    print(f"Skipped questions: {len(skipped)}")

    print(
        "Unattempted questions:",
        total_questions - len(responses)
    )

    print(
        "Follow-up questions answered:",
        len(follow_up_scores)
    )

    if scores:

        average_score = sum(scores) / len(scores)

        percentage = average_score * 10

        print(f"\nAverage score: {average_score:.2f}/10")

        print(f"Performance: {percentage:.2f}%")

        if average_score >= 9:

            grade = "Excellent"

        elif average_score >= 7:

            grade = "Good"

        elif average_score >= 5:

            grade = "Average"

        else:

            grade = "Needs Improvement"

        print(f"Overall rating: {grade}")

    else:

        print("\nNo main questions answered.")

    if follow_up_scores:

        follow_up_average = (
            sum(follow_up_scores)
            / len(follow_up_scores)
        )

        print(
            f"Average follow-up score: "
            f"{follow_up_average:.2f}/10"
        )

    print("\n" + "=" * 55)

    print("       DETAILED INTERVIEW FEEDBACK")

    print("=" * 55)

    for response in answered:

        evaluation = response["evaluation"]

        print("\nQuestion:", response["question_number"])

        print("Question text:", response["question"])

        print("Your answer:", response["answer"])

        print("Score:", evaluation["total_score"], "/ 10")

        print("\nStrengths:")

        for strength in evaluation["strengths"]:

            print("-", strength)

        print("\nMistakes:")

        for mistake in evaluation["mistakes"]:

            print("-", mistake)

        print("\nMissing concepts:")

        for concept in evaluation["missing_concepts"]:

            print("-", concept)

        print("\nSuggestions:")

        for suggestion in evaluation["suggestions"]:

            print("-", suggestion)

        print("\nImproved answer:")

        print(evaluation["improved_answer"])

        print("\n" + "-" * 55)