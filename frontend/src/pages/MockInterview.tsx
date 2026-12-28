import { useState } from 'react'

import {
  BrainCircuit,
  Sparkles,
  Trophy,
} from 'lucide-react'


// Interview session received from FastAPI

export type InterviewSession = {
  session_id: string
  total_questions: number
  questions: Record<string, string>
}


// Component properties

type Props = {
  session: InterviewSession
  onFinish: (interviewId: number) => void
}


// AI evaluation response

type Evaluation = {
  technical_accuracy: number
  relevance: number
  completeness: number
  clarity: number
  strengths: string[]
  mistakes: string[]
  missing_concepts: string[]
  suggestions: string[]
  improved_answer: string
  total_score: number
  performance: string
}


// Question category labels

const labels: Record<string, string> = {
  resume_question: 'Resume Based',
  project_question: 'Project Discussion',
  technical_question: 'Technical Knowledge',
  skill_gap_question: 'Skill Gap',
  scenario_question: 'Problem Solving',
}


// Reusable styling

const card =
  'rounded-2xl border border-slate-200 bg-white p-6 shadow-sm'

const button =
  'cursor-pointer rounded-xl px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 '

const primary =
  button +
  'bg-indigo-600 text-white hover:bg-indigo-700'

const secondary =
  button +
  'border border-slate-300 text-slate-700 bg-white'

const danger =
  button +
  'bg-red-50 text-red-700 border border-red-200'

const actions =
  'mt-5 flex flex-wrap justify-between gap-3'


// Reusable API request function

async function post(
  path: string,
  body: object
) {

  const response = await fetch(
    '/api/interview/' + path,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify(body),
    }
  )


  const data = await response
    .json()
    .catch(() => null)


  if (!response.ok || !data) {

    const detail = data?.detail

    // Display FastAPI validation errors

    if (Array.isArray(detail)) {

      throw new Error(

        detail.map((item) =>

          (item.loc?.slice(1).join('.') || 'Request')
          + ': ' + item.msg

        ).join(' · ')

      )

    }


    throw new Error(

      typeof detail === 'string'

        ? detail

        : 'Request failed (HTTP '
          + response.status + ').'

    )

  }


  return data

}


// Main mock interview component

export default function MockInterview({
  session,
  onFinish,
}: Props) {

  const questions = Object.entries(
    session.questions
  )


  // Interview states

  const [currentIndex, setCurrentIndex] =
    useState(0)

  const [answer, setAnswer] =
    useState('')

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState('')

  const [evaluation, setEvaluation] =
    useState<Evaluation | null>(null)

  const [followUp, setFollowUp] =
    useState<string | null>(null)

  const [isFollowUp, setIsFollowUp] =
    useState(false)

  const [answered, setAnswered] =
    useState(0)

  const [skipped, setSkipped] =
    useState(0)

  const [finishing, setFinishing] =
    useState(false)

  const [confirmEnd, setConfirmEnd] =
    useState(false)

  const [completed, setCompleted] =
    useState(false)


  // Interview calculations

  const total = questions.length

  const busy = loading || finishing


  if (!questions[currentIndex]) {

    return (

      <p>
        No interview questions were received.
      </p>

    )

  }


  const [category, main] =
    questions[currentIndex]


  const question =
    isFollowUp && followUp
      ? followUp
      : main


  const progress = Math.round(
    ((answered + skipped) * 100) / total
  )


  const last = currentIndex + 1 >= total


  // Move to next question

  function nextQuestion() {

    setAnswer('')

    setEvaluation(null)

    setError('')

    setFollowUp(null)

    setIsFollowUp(false)

    setConfirmEnd(false)


    if (last) {

      setCompleted(true)

    } else {

      setCurrentIndex(
        (previous) => previous + 1
      )

    }


    window.scrollTo(0, 0)

  }


  // Display AI-generated follow-up question

  function startFollowUp() {

    setIsFollowUp(true)

    setAnswer('')

    setEvaluation(null)

    setError('')

    setConfirmEnd(false)

    window.scrollTo(0, 0)

  }


  // Submit answer or skip question

  async function submit(text: string) {

    const value = text.trim()


    if (busy || evaluation || !value) {
      return
    }


    setLoading(true)

    setError('')

    setConfirmEnd(false)


    try {

      const data = await post(
        'answer',
        {
          session_id: session.session_id,

          question: question.trim(),

          answer: value,

          is_follow_up: isFollowUp,
        }
      )


      // Handle skipped questions
      // Backend expects the string "skip"

      if (
        data.evaluation === null &&
        value.toLowerCase() === 'skip'
      ) {

        // Count only skipped main questions

        if (!isFollowUp) {

          setSkipped(
            (previous) => previous + 1
          )

        }


        nextQuestion()

        return

      }


      // Validate evaluation response

      if (!data.evaluation) {

        throw new Error(
          'No evaluation returned. Check the backend terminal.'
        )

      }


      // Store AI evaluation

      setEvaluation(data.evaluation)


      // Count only main answers

      if (!isFollowUp) {

        setAnswered(
          (previous) => previous + 1
        )


        setFollowUp(
          data.follow_up_question || null
        )

      }

    } catch (err) {

      setError(

        err instanceof Error

          ? err.message

          : 'Could not submit. Check FastAPI.'

      )

    } finally {

      setLoading(false)

    }

  }


  // Finish and save interview

  async function finishInterview() {

    if (busy) return


    setFinishing(true)

    setError('')


    try {

      const data = await post(
        'finish',
        {
          session_id: session.session_id,
        }
      )


      if (typeof data.interview_id !== 'number') {

        throw new Error(
          'Missing interview ID.'
        )

      }


      onFinish(data.interview_id)

    } catch (err) {

      setError(

        err instanceof Error

          ? err.message

          : 'Could not save the interview.'

      )

    } finally {

      setFinishing(false)

    }

  }


  // AI feedback sections

  const feedback = evaluation
    ? [

        {
          title: 'Strengths',

          items: evaluation.strengths,

          color:
            'bg-emerald-50 text-emerald-900',
        },

        {
          title: 'Mistakes',

          items: evaluation.mistakes,

          color:
            'bg-red-50 text-red-900',
        },

        {
          title: 'Missing Concepts',

          items: evaluation.missing_concepts,

          color:
            'bg-amber-50 text-amber-900',
        },

        {
          title: 'Suggestions for Improvement',

          items: evaluation.suggestions,

          color:
            'bg-blue-50 text-blue-900',
        },

      ]

    : []


  return (

    <div className="space-y-6">

      {/* Interview Header */}

      <header
        className="flex flex-wrap items-center
        justify-between gap-4"
      >

        <div>

          <p
            className="text-xs font-bold
            uppercase tracking-widest
            text-indigo-600"
          >

            AI-powered assessment

          </p>


          <h1 className="text-3xl font-bold">

            Mock Interview

          </h1>


          <p
            className="mt-2 text-sm
            text-slate-500"
          >

            Personalised questions based on
            your résumé and target role.

          </p>

        </div>


        {/* End Interview Button */}

        {!completed && (

          <button

            className={danger}

            disabled={
              busy || answered + skipped === 0
            }

            onClick={() => setConfirmEnd(true)}

          >

            End Interview

          </button>

        )}

      </header>


      {/* Interview Progress */}

      <section className={card}>

        <div
          className="flex justify-between
          font-semibold"
        >

          <span>

            Interview progress

          </span>


          <span className="text-indigo-600">

            {progress}% completed

          </span>

        </div>


        {/* Progress Bar */}

        <div
          className="my-4 h-3 overflow-hidden
          rounded-full bg-slate-100"
        >

          <div

            className="h-full bg-gradient-to-r
            from-indigo-600 to-violet-500"

            style={{
              width: progress + '%',
            }}

          />

        </div>


        {/* Interview Statistics */}

        <div
          className="flex flex-wrap
          justify-between gap-3 text-sm"
        >

          <span>

            Total questions: {total}

          </span>


          <span className="text-emerald-700">

            Answered: {answered}

          </span>


          <span className="text-amber-700">

            Skipped: {skipped}

          </span>


          <span>

            Remaining: {total - answered - skipped}

          </span>

        </div>

      </section>


      {/* Error Message */}

      {error && (

        <p

          role="alert"

          className="rounded-xl bg-red-50
          p-4 text-red-700"

        >

          {error}

        </p>

      )}


      {/* End Interview Confirmation */}

      {confirmEnd && (

        <section
          className="rounded-2xl
          bg-amber-50 p-5"
        >

          <strong>

            End your interview?

          </strong>


          <p>

            Submitted answers will be saved.
            Any unsent answer will be lost.

          </p>


          <div className={actions}>

            <button

              className={danger}

              disabled={busy}

              onClick={finishInterview}

            >

              {finishing
                ? 'Saving…'
                : 'Yes, finish interview'}

            </button>


            <button

              className={secondary}

              disabled={busy}

              onClick={() => setConfirmEnd(false)}

            >

              Continue interview

            </button>

          </div>

        </section>

      )}


      {/* Interview Completed */}

      {completed ? (

        <section
          className={card + ' text-center'}
        >

          <Trophy

            className="mx-auto text-indigo-600"

            size={42}

          />


          <h2
            className="my-4 text-2xl
            font-bold"
          >

            Interview completed!

          </h2>


          <p className="mb-5">

            You answered {answered} out of
            {' '}{total} questions.

          </p>


          <button

            className={primary}

            disabled={busy}

            onClick={finishInterview}

          >

            {finishing
              ? 'Saving interview…'
              : 'Save Interview'}

          </button>

        </section>

      ) : (

        /* Current Interview Question */

        <section className={card}>

          <div
            className="flex flex-wrap
            items-center gap-3"
          >

            <BrainCircuit
              className="text-indigo-600"
            />


            <strong>

              HireLens AI

            </strong>


            {/* Question Category */}

            <span
              className="ml-auto rounded-full
              bg-indigo-50 px-4 py-2
              text-sm text-indigo-700"
            >

              {isFollowUp

                ? 'Follow-up Question'

                : labels[category] ?? category}

            </span>

          </div>


          {/* Question Display */}

          <div
            className="my-6 rounded-xl
            bg-slate-50 p-5"
          >

            <p
              className="mb-3 text-sm
              font-semibold text-indigo-600"
            >

              {isFollowUp

                ? 'Follow-up question'

                : 'Question '
                  + (currentIndex + 1)
                  + ' of ' + total}

            </p>


            <h2
              className="text-lg
              font-semibold"
            >

              {question}

            </h2>

          </div>


          {/* Answer Input */}

          <label

            htmlFor="candidate-answer"

            className="font-semibold"

          >

            Your answer

          </label>


          <textarea

            id="candidate-answer"

            value={answer}

            maxLength={8000}

            disabled={
              busy || !!evaluation || confirmEnd
            }

            onChange={(event) =>
              setAnswer(event.target.value)
            }

            placeholder="Explain your answer and include an example where possible…"

            className="mt-3 min-h-44 w-full
            rounded-xl border border-slate-300
            p-4 outline-indigo-600
            disabled:bg-slate-50"

          />


          {/* Word Count */}

          <p
            className="text-right text-xs
            text-slate-500"
          >

            {answer.trim()

              ? answer.trim().split(/\s+/).length

              : 0} words

          </p>


          {/* Submit and Skip Buttons */}

          {!evaluation && !confirmEnd && (

            <div className={actions}>

              {/* Corrected Skip Button */}

              <button

                className={secondary}

                disabled={busy}

                onClick={() => submit('skip')}

              >

                {isFollowUp

                  ? 'Skip Follow-up'

                  : 'Skip Question'}

              </button>


              {/* Submit Answer Button */}

              <button

                className={primary}

                disabled={
                  busy || !answer.trim()
                }

                onClick={() => submit(answer)}

              >

                {loading

                  ? 'Processing…'

                  : 'Submit Answer'}

              </button>

            </div>

          )}

        </section>

      )}


      {/* AI Evaluation Section */}

      {evaluation && (

        <section

          className={card}

          aria-live="polite"

        >

          <div
            className="flex flex-wrap
            items-center justify-between
            gap-3"
          >

            <h2
              className="flex items-center
              gap-2 text-xl font-bold"
            >

              <Sparkles />

              AI Evaluation

            </h2>


            {/* Total Score */}

            <div
              className="rounded-xl
              bg-indigo-50 p-4 text-center
              text-indigo-700"
            >

              <strong className="text-3xl">

                {evaluation.total_score}/10

              </strong>


              <p>

                {evaluation.performance}

              </p>

            </div>

          </div>


          {/* Technical Score Breakdown */}

          <div
            className="mt-5 grid grid-cols-2
            gap-3 lg:grid-cols-4"
          >

            {[

              [
                'Technical Accuracy',
                evaluation.technical_accuracy,
                4,
              ],

              [
                'Relevance',
                evaluation.relevance,
                3,
              ],

              [
                'Completeness',
                evaluation.completeness,
                2,
              ],

              [
                'Clarity',
                evaluation.clarity,
                1,
              ],

            ].map(([label, score, maximum]) => (

              <div

                key={label}

                className="rounded-xl
                bg-slate-50 p-4"

              >

                <p
                  className="text-sm
                  text-slate-600"
                >

                  {label}

                </p>


                <strong className="text-xl">

                  {score}/{maximum}

                </strong>

              </div>

            ))}

          </div>


          {/* Strengths, Mistakes and Suggestions */}

          {feedback.map(
            ({ title, items, color }) =>

              items?.length > 0 && (

                <div

                  key={title}

                  className={
                    'mt-5 rounded-xl p-5 '
                    + color
                  }

                >

                  <strong>

                    {title}

                  </strong>


                  <ul
                    className="mt-3 list-disc
                    space-y-2 pl-5 text-sm"
                  >

                    {items.map((item, index) => (

                      <li key={index}>

                        {item}

                      </li>

                    ))}

                  </ul>

                </div>

              )

          )}


          {/* Improved Answer */}

          {evaluation.improved_answer && (

            <div
              className="mt-5 rounded-xl
              bg-indigo-50 p-5
              text-indigo-900"
            >

              <strong>

                Improved Answer

              </strong>


              <p
                className="mt-3
                whitespace-pre-line text-sm"
              >

                {evaluation.improved_answer}

              </p>

            </div>

          )}


          {/* Continue Interview */}

          {!confirmEnd && (

            <div className={actions}>

              {followUp && !isFollowUp ? (

                <button

                  className={primary}

                  disabled={busy}

                  onClick={startFollowUp}

                >

                  Answer Follow-up

                </button>

              ) : (

                <button

                  className={primary}

                  disabled={busy}

                  onClick={nextQuestion}

                >

                  {last

                    ? 'Complete Interview'

                    : 'Next Question'}

                </button>

              )}

            </div>

          )}

        </section>

      )}

    </div>

  )

}