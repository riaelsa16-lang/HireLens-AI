import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { useState, useEffect } from 'react'

import {
  ArrowRight,
  Sparkles,
  RefreshCw,
} from 'lucide-react'

import NewInterview from './pages/NewInterview'
import Sidebar from './components/Sidebar'


// Interview history data

type Interview = {
  interview_id: number
  job_title: string
  answered_questions: number
  total_questions: number
  average_score: number | null
}


// Evaluation data

type Grade = {
  total_score: number
  performance: string
  technical_accuracy: number
  relevance: number
  completeness: number
  clarity: number
  strengths: string[]
  mistakes: string[]
  missing_concepts: string[]
  suggestions: string[]
  improved_answer: string
}


// Interview answer data

type Answer = {
  question: string
  answer: string
  skipped: boolean
  evaluation: Grade | null
  question_number?: number
  follow_up?: Answer | null
}


// Individual learning roadmap day

type Day = {
  topic: string
  learning_objective: string
  practical_task: string
  revision_question: string
}


// Complete assessment report

type ReportData = {

  interview_id: number

  candidate_name: string

  interview_responses: Answer[]

  roadmap?: {
    performance_summary: string
    learning_plan: Record<string, Day>
    final_recommendation: string
  } | null

  skill_gap?: {

    matched_skills: string[]

    missing_skills: string[]

    related_skills: {

      required_skill: string

      related_evidence: {
        resume_skill: string
      }[]

    }[]

  }

}


// Quick practice questions

const drills = [

  [
    'Python',
    'How does a decorator work?',
    'Give an example using @lru_cache. Explain what happens when the same input is used twice.',
  ],

  [
    'RAG',
    'How would you handle a question with no relevant PDF passage?',
    'Discuss retrieval quality, uncertainty and how to avoid unsupported answers.',
  ],

  [
    'Machine learning',
    'How can you detect overfitting?',
    'Compare training and validation results and describe one way to reduce the gap.',
  ],

]


// Reusable styles

const card =
  'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'

const action =
  'cursor-pointer rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50'


// Main application

export default function App() {

  const [page, setPage] =
    useState('Dashboard')

  const [selected, select] =
    useState<Interview | null>(null)

  const [saved, setSaved] =
    useState<Interview[] | null>(null)

  const [status, setStatus] =
    useState('Loading…')

  const [index, setIndex] =
    useState(0)

  const [hint, setHint] =
    useState(false)


  // Load interviews from database

  async function load() {

    setStatus('Loading…')

    try {

      const response = await fetch(
        '/api/interviews'
      )

      if (!response.ok) {
        throw new Error()
      }

      const rows = await response.json()

      if (!Array.isArray(rows)) {
        throw new Error()
      }

      setSaved(rows)

      setStatus('')

    } catch {

      setStatus(
        'Could not refresh. Check that FastAPI is running on port 8000.'
      )

    }

  }


  useEffect(() => {
    if (page !== 'New interview') void load()
  }, [page])

  // Dashboard calculations

  const rows = saved ?? []
  const answered = rows.reduce((n, row) => n + row.answered_questions, 0)
  const total = rows.reduce((n, row) => n + row.total_questions, 0)
  const coverage = total ? Math.round(answered / total * 100) : 0

  const scored = rows.filter(
    (row) => row.average_score !== null
  )


  const average = scored.reduce(

    (sum, row) =>
      sum + Number(row.average_score),

    0

  )


  const stats = [
    ['Interviews', saved ? rows.length : '—'],
    ['Questions answered', saved ? `${answered}/${total}` : '—'],
    ['Mean interview score', scored.length ? (average / scored.length).toFixed(1) + '/10' : '—'],
    ['Question coverage', saved && total ? `${coverage}%` : '—'],
  ]

  const overview = page === 'Dashboard'

  const [topic, question, tip] =
    drills[index]


  return (

    <div
      className="min-h-screen bg-slate-50
      text-slate-900 lg:flex"
    >

      {/* Sidebar */}

      <Sidebar

        page={page}

        select={(name) => {

          select(null)

          setPage(name)

        }}

      />


      {/* Main Content */}

      <main
        className="mx-auto w-full min-w-0
        max-w-6xl flex-1 space-y-5 p-4 sm:p-8"
      >

        {/* New Interview Page */}

        <div hidden={page !== 'New interview'}>

          <NewInterview />

        </div>


        {/* Selected Interview Report */}

        {selected && (

          <Report

            key={selected.interview_id}

            row={selected}

            back={() => select(null)}

          />

        )}


        {/* Dashboard and Other Pages */}

        {!selected && page !== 'New interview' && (

          <>

            {/* Header */}

            <header
              className="flex flex-wrap
              items-center justify-between gap-4"
            >

              <div>

                <p
                  className="mb-1 text-xs
                  font-bold uppercase
                  tracking-widest text-indigo-700"
                >

                  {saved === null

                    ? 'Interview preparation'

                    : 'Saved interviews'}

                </p>


                <h1
                  className="text-3xl font-bold"
                >

                  {page}

                </h1>

              </div>


              {/* Refresh Button */}

              <button

                onClick={load}

                disabled={status === 'Loading…'}

                className="flex cursor-pointer
                items-center gap-2 rounded-xl
                bg-indigo-600 px-4 py-3
                text-sm font-semibold text-white
                hover:bg-indigo-700"

              >

                <RefreshCw size={16} />

                {saved === null

                  ? 'Load my interviews'

                  : 'Refresh'}

              </button>

            </header>


            {/* API Status */}

            {status && (

              <p

                role="status"

                className="text-sm text-slate-600"

              >

                {status}

              </p>

            )}


            {overview && (
              <section className="rounded-2xl bg-gradient-to-br from-indigo-700 to-violet-600 p-6 text-white sm:p-8">
                <p className="text-sm font-semibold">YOUR AI CAREER COMPANION</p>
                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Welcome to HireLens AI</h2>
                <p className="mt-2 max-w-xl text-sm">Practise role-specific interviews, discover skill gaps and build your confidence with personalised AI feedback.</p>
                <button onClick={() => setPage('New interview')} className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-indigo-700">
                  Start New Interview <ArrowRight size={18} />
                </button>
              </section>
            )}

            {/* Dashboard Statistics */}

            {(overview ||
              page === 'Performance') && (

              <div
                className="grid gap-3
                sm:grid-cols-2 xl:grid-cols-4"
              >

                {stats.map(([title, value]) => (

                  <div

                    key={title}

                    className={card}

                  >

                    <p
                      className="text-sm
                      text-slate-600"
                    >

                      {title}

                    </p>


                    <p
                      className="mt-2 text-3xl
                      font-bold"
                    >

                      {value}

                    </p>

                  </div>

                ))}

              </div>

            )}


            {(overview || page === 'Performance') && saved && total > 0 && (
              <section className={card}>
                <div className="flex justify-between gap-3 text-sm font-semibold">
                  <span>Question coverage</span><span>{answered} of {total} answered</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-indigo-600" style={{ width: `${Math.min(100, coverage)}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-500">Average scores exclude skipped and unattempted questions. Coverage measures how many main questions were answered.</p>
              </section>
            )}

            {/* Chart and Practice */}

            <div

              className={

                overview

                  ? 'grid gap-5 xl:grid-cols-[1.7fr_1fr]'

                  : ''

              }

            >

              {/* Interview Performance Graph */}

              {(overview ||
                page === 'Performance') && (

                <section className={card}>

                  <h2 className="font-bold">

                    Interview scores

                  </h2>


                  <p
                    className="mt-1 text-sm
                    text-slate-500"
                  >

                    Last six scored sessions ·
                    Answered questions only

                  </p>


                  <div
                    className="mt-5 flex h-40
                    items-end justify-around
                    gap-3 border-b
                    border-slate-200"
                  >

                    {!scored.length && (

                      <p>{saved === null ? 'Scores unavailable until interviews load.' : 'No scores yet.'}</p>

                    )}


                    {scored
                      .slice(0, 6)
                      .reverse()
                      .map((row) => (

                        <div

                          key={row.interview_id}

                          className="flex h-full
                          max-w-20 flex-1 flex-col
                          justify-end text-center
                          text-xs"

                        >

                          <strong>

                            {row.average_score}

                          </strong>


                          <div

                            className="mx-auto mt-1
                            w-3/4 rounded-t-lg
                            bg-gradient-to-t
                            from-indigo-600
                            to-violet-400"

                            style={{

                              height:
                                Number(
                                  row.average_score
                                ) * 7 + '%',

                            }}

                          />


                          <span
                            className="py-1
                            text-slate-600"
                          >

                            #{row.interview_id}

                          </span>

                        </div>

                      ))}

                  </div>

                </section>

              )}


              {/* Quick Practice */}

              {(overview ||
                page === 'Practice') && (

                <section
                  className="flex flex-col
                  gap-4 rounded-2xl
                  bg-gradient-to-br
                  from-indigo-700
                  to-violet-600 p-6 text-white"
                >

                  <p
                    className="flex items-center
                    gap-2 text-sm"
                  >

                    <Sparkles size={18} />

                    Quick practice · {topic}

                  </p>


                  <h2
                    className="text-xl font-bold"
                  >

                    {question}

                  </h2>


                  {hint && (

                    <p className="text-sm">

                      {tip}

                    </p>

                  )}


                  <div
                    className="mt-auto flex
                    flex-wrap gap-4 text-sm
                    font-semibold"
                  >

                    <button

                      className="cursor-pointer
                      rounded-lg bg-white
                      px-3 py-2 text-indigo-700"

                      onClick={() =>
                        setHint(!hint)
                      }

                    >

                      {hint

                        ? 'Hide hint'

                        : 'Show hint'}

                    </button>


                    <button

                      className="flex
                      cursor-pointer
                      items-center gap-2"

                      onClick={() => {

                        setHint(false)

                        setIndex(

                          (index + 1)
                          % drills.length

                        )

                      }}

                    >

                      Next

                      <ArrowRight size={16} />

                    </button>

                  </div>

                </section>

              )}

            </div>


            {/* Clickable Interview History */}

            {(overview ||
              page === 'Interview history') && (

              <section className={card}>

                <div
                  className="mb-3 flex
                  justify-between"
                >

                  <h2 className="font-bold">

                    {overview

                      ? 'Recent interviews'

                      : 'All interviews'}

                  </h2>


                  {overview && (

                    <button

                      onClick={() =>
                        setPage('Interview history')
                      }

                      className="cursor-pointer
                      text-sm font-semibold
                      text-indigo-700"

                    >

                      View all

                    </button>

                  )}

                </div>


                {!rows.length && (

                  <p>{saved === null ? 'Interview records are not loaded yet.' : 'No interviews saved yet.'}</p>

                )}


                {rows
                  .slice(
                    0,
                    overview ? 3 : rows.length
                  )
                  .map((row) => (

                    <button

                      key={row.interview_id}

                      disabled={!saved}

                      onClick={() => {

                        select(row)

                        window.scrollTo(0, 0)

                      }}

                      className="flex w-full
                      items-center gap-3
                      border-t border-slate-100
                      py-3 text-left text-sm
                      enabled:cursor-pointer
                      enabled:hover:bg-indigo-50"

                    >

                      <span
                        className="text-slate-500"
                      >

                        #{row.interview_id}

                      </span>


                      <span className="flex-1">

                        <strong
                          className="block"
                        >

                          {row.job_title}

                        </strong>


                        <span
                          className="text-xs
                          text-slate-500"
                        >

                          {row.answered_questions}/
                          {row.total_questions}
                          {' '}answered

                        </span>

                      </span>


                      <span
                        className="rounded-lg
                        bg-indigo-50 px-3 py-1
                        font-bold text-indigo-700"
                      >

                        {row.average_score === null

                          ? 'Unscored'

                          : row.average_score + '/10'}

                      </span>


                      {saved && (

                        <ArrowRight size={16} />

                      )}

                    </button>

                  ))}

              </section>

            )}

          </>

        )}

      </main>

    </div>

  )

}


// Individual question evaluation component

function Review({ item }: { item: Answer }) {

  const g = item.evaluation

  return (
    <div className="mt-4 space-y-5 border-t border-slate-200 pt-5 text-sm">

      {item.skipped ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
          <b>Question skipped</b>
          <p className="mt-1">No score assigned. Practise this topic before your next interview.</p>
        </div>
      ) : (
        <div className="rounded-xl bg-slate-50 p-5">
          <h3 className="mb-2 font-bold text-slate-700">Your answer</h3>
          <p className="whitespace-pre-wrap">{item.answer}</p>
        </div>
      )}

      {g && (
        <>
          <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-indigo-100 bg-indigo-50 p-5">

            <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#e0e7ff" strokeWidth="8" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="#4f46e5" strokeWidth="8" strokeLinecap="round"
                  strokeDasharray={`${Math.max(0, Math.min(10, g.total_score)) / 10 * 263.89} 263.89`} />
              </svg>
              <div className="text-center">
                <p className="text-3xl font-bold text-indigo-700">{g.total_score}</p>
                <p className="text-xs text-slate-500">out of 10</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">AI Evaluation</p>
              <h3 className="mt-2 text-2xl font-bold text-indigo-900">{g.performance}</h3>
              <p className="mt-1 text-slate-600">Assessment of this answer</p>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-base font-bold">Score breakdown</h3>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: 'Technical accuracy', score: g.technical_accuracy, max: 4 },
                { label: 'Relevance', score: g.relevance, max: 3 },
                { label: 'Completeness', score: g.completeness, max: 2 },
                { label: 'Clarity', score: g.clarity, max: 1 },
              ].map((metric) => (
                <div key={metric.label} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium text-slate-600">{metric.label}</span>
                    <strong className="text-indigo-700">{metric.score}/{metric.max}</strong>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${Math.max(0, Math.min(100, metric.score / metric.max * 100))}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {[
            { title: 'Strengths', list: g.strengths, style: 'border-emerald-200 bg-emerald-50 text-emerald-900' },
            { title: 'Mistakes', list: g.mistakes, style: 'border-red-200 bg-red-50 text-red-900' },
            { title: 'Missing concepts', list: g.missing_concepts, style: 'border-amber-200 bg-amber-50 text-amber-900' },
            { title: 'Suggestions', list: g.suggestions, style: 'border-blue-200 bg-blue-50 text-blue-900' },
          ].map((section) => section.list?.length > 0 && (
            <div key={section.title} className={`rounded-xl border p-5 ${section.style}`}>
              <h3 className="font-bold">{section.title}</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {section.list.map((value, i) => (
                  <li key={i}>{value}</li>
                ))}
              </ul>
            </div>
          ))}

          {g.improved_answer && (
            <div className="rounded-xl border border-violet-200 bg-violet-50 p-5 text-violet-900">
              <h3 className="flex items-center gap-2 font-bold">
                <Sparkles size={18} /> Improved answer
              </h3>
              <p className="mt-3 whitespace-pre-wrap leading-relaxed">
                {g.improved_answer.replaceAll('**', '')}
              </p>
            </div>
          )}
        </>
      )}

      {item.follow_up && (
        <div className="rounded-xl border-l-4 border-indigo-400 bg-slate-50 p-4">
          <b>Follow-up question</b>
          <p className="mt-2">{item.follow_up.question}</p>
          <Review item={item.follow_up} />
        </div>
      )}

    </div>
  )
}


// Detailed Interview Assessment Report

function Report({
  row,
  back,
}: {
  row: Interview
  back: () => void
}) {

  const id = row.interview_id


  const [data, setData] =
    useState<ReportData | null>(null)

  const [error, setError] =
    useState('')

  const [tab, setTab] =
    useState('Answers')

  const [message, setMessage] =
    useState('')

  const [chat, setChat] =
    useState<string[]>([])

  const [busy, setBusy] =
    useState(false)


  // Fetch individual interview report

  useEffect(() => {

    const controller = new AbortController()


    async function read() {

      try {

        const response = await fetch(

          '/api/interviews/' + id,

          {
            signal: controller.signal,
          }

        )


        if (!response.ok) {

          throw new Error()

        }


        const report = await response.json()


        if (
          report.interview_id !== id ||
          !Array.isArray(
            report.interview_responses
          )
        ) {

          throw new Error()

        }


        if (!controller.signal.aborted) {

          setData(report)

        }

      } catch {

        if (!controller.signal.aborted) {

          setError(
            'Could not load the report. Go back, refresh and try again.'
          )

        }

      }

    }


    void read()


    return () => controller.abort()

  }, [id])


  // Ask AI Career Coach

  async function ask() {

    const text = message.trim()


    if (!text || busy) return


    setBusy(true)

    setError('')


    try {

      const response = await fetch(
        '/api/coach',
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
          },

          body: JSON.stringify({

            interview_id: id,

            message: text,

          }),
        }
      )


      const result = await response.json()


      if (
        !response.ok ||
        typeof result.reply !== 'string'
      ) {

        throw new Error()

      }


      setChat((previous) => [

        ...previous,

        text,

        result.reply,

      ])


      setMessage('')

    } catch {

      setError(
        'Coach unavailable. Check the backend and try again.'
      )

    } finally {

      setBusy(false)

    }

  }


  // Calculate interview statistics

  const answers =
    data?.interview_responses ?? []


  const skipped = answers.filter(
    (answer) => answer.skipped
  ).length


  const grades = answers

    .flatMap((answer) => [

      answer.evaluation,

      answer.follow_up?.evaluation,

    ])

    .filter(
      (grade): grade is Grade => grade != null
    )


  const ratings = new Set(

    grades.map(
      (grade) => grade.performance
    )

  )


  const plan = data?.roadmap


  const days = Object.entries(

    plan?.learning_plan ?? {}

  ).sort(([a], [b]) =>

    a.localeCompare(
      b,
      'en',
      {
        numeric: true,
      }
    )

  )


  const gap = data?.skill_gap


  return (

    <div
      className="space-y-5 break-words"
    >

      {/* Back Button */}

      <button

        className="cursor-pointer
        font-semibold text-indigo-700"

        onClick={back}

      >

        ← Back to interviews

      </button>


      {/* Loading and Error */}

      {error && (

        <p

          role="alert"

          className="rounded-xl
          bg-red-50 p-4 text-red-700"

        >

          {error}

        </p>

      )}


      {!data && !error && (

        <p>Loading interview…</p>

      )}


      {data && (

        <>

          {/* Assessment Header */}
<header className="rounded-2xl bg-gradient-to-br from-indigo-700 to-violet-600 p-6 text-white">
  <p className="text-sm font-semibold">
    INTERVIEW #{id} · {data.candidate_name}
  </p>

  <h1 className="my-3 text-2xl font-bold">
    {row.job_title}
  </h1>

  <div className="mt-5 grid gap-4 sm:grid-cols-2">
    <div className="rounded-xl bg-white/10 p-5">
      <p className="text-sm">Average answer score</p>
      <p className="mt-2 text-4xl font-bold">
        {row.average_score == null
          ? 'Unscored'
          : row.average_score + '/10'}
      </p>
      <p className="mt-2 text-sm">
        {ratings.size === 1
          ? grades[0].performance + ' on evaluated answers'
          : 'Based on evaluated answers'}
      </p>
    </div>

    <div className="rounded-xl bg-white/10 p-5">
      <p className="text-sm">Question coverage</p>
      <p className="mt-2 text-4xl font-bold">
        {row.total_questions
          ? Math.round((answers.length - skipped) / row.total_questions * 100)
          : 0}%
      </p>
      <p className="mt-2 text-sm">
        {answers.length - skipped} of {row.total_questions} answered
      </p>
    </div>
  </div>

  <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-white/20">
    <div className="bg-emerald-400"
      style={{ width: `${row.total_questions ? (answers.length - skipped) / row.total_questions * 100 : 0}%` }} />
    <div className="bg-amber-400"
      style={{ width: `${row.total_questions ? skipped / row.total_questions * 100 : 0}%` }} />
  </div>

  <div className="mt-3 flex flex-wrap gap-4 text-xs">
    <span>● Answered</span>
    <span className="text-amber-200">● Skipped</span>
    <span className="text-indigo-200">● Unattempted</span>
  </div>

  <p className="mt-4 text-sm text-indigo-100">
    Average scores exclude skipped and unattempted questions.
    {answers.length - skipped < row.total_questions &&
      ' Complete more questions for a broader assessment.'}
  </p>
</header>
{/* Interview Statistics */}

          <div
            className="grid gap-3
            sm:grid-cols-3"
          >

            <div className={card}>

              <p
                className="text-sm
                text-slate-500"
              >

                Answered

              </p>

              <p
                className="mt-2 text-2xl
                font-bold text-emerald-600"
              >

                {answers.length - skipped}/
                {row.total_questions}

              </p>

            </div>


            <div className={card}>

              <p
                className="text-sm
                text-slate-500"
              >

                Skipped

              </p>

              <p
                className="mt-2 text-2xl
                font-bold text-amber-600"
              >

                {skipped}

              </p>

            </div>


            <div className={card}>

              <p
                className="text-sm
                text-slate-500"
              >

                Unattempted

              </p>

              <p
                className="mt-2 text-2xl
                font-bold text-slate-700"
              >

                {Math.max(

                  0,

                  row.total_questions
                  - answers.length

                )}

              </p>

            </div>

          </div>


          {/* Assessment Navigation Tabs */}

          <div
            className="flex flex-wrap gap-2"
          >

            {[

              'Answers',

              'Skills',

              'Roadmap',

              'Career Coach',

            ].map((name) => (

              <button

                key={name}

                aria-pressed={tab === name}

                onClick={() => setTab(name)}

                className={

                  tab === name

                    ? action

                    : 'cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm'

                }

              >

                {name}

              </button>

            ))}

          </div>


          {/* Answers Tab */}

          <div

            hidden={tab !== 'Answers'}

            className="space-y-3"

          >

            {answers.map((answer, i) => (

              <details

                className={card}

                key={i}

              >

                <summary
                  className="cursor-pointer
                  font-semibold"
                >

                  Q{answer.question_number ?? i + 1}

                  {' · '}

                  {answer.skipped

                    ? 'Skipped'

                    : answer.evaluation

                      ? answer.evaluation.total_score
                        + '/10'

                      : 'Unscored'}

                  {' — '}

                  {answer.question}

                </summary>


                <Review item={answer} />

              </details>

            ))}

          </div>


          {/* Skills Tab */}

          {tab === 'Skills' && (

            <section
              className={card + ' space-y-4'}
            >

              {gap ? (

                <>

                  {/* Matched Skills */}

                  <div
                    className="rounded-xl
                    bg-emerald-50 p-5
                    text-emerald-900"
                  >

                    <b>Matched Skills</b>

                    <p className="mt-2">

                      {gap.matched_skills
                        .join(', ') || 'None'}

                    </p>

                  </div>


                  {/* Related Skills */}

                  <div
                    className="rounded-xl
                    bg-amber-50 p-5
                    text-amber-900"
                  >

                    <b>Related Evidence</b>


                    {gap.related_skills.map(
                      (related) => (

                        <p

                          key={related.required_skill}

                          className="mt-2"

                        >

                          {related.required_skill}

                          {' — '}

                          {related.related_evidence

                            .map(
                              (e) => e.resume_skill
                            )

                            .join(', ')}

                        </p>

                      )
                    )}


                    {!gap.related_skills.length && (

                      <p>None</p>

                    )}

                  </div>


                  {/* Missing Skills */}

                  <div
                    className="rounded-xl
                    bg-indigo-50 p-5
                    text-indigo-900"
                  >

                    <b>Not found in résumé</b>

                    <p className="mt-2">

                      {gap.missing_skills
                        .join(', ') || 'None'}

                    </p>

                  </div>

                </>

              ) : (

                <p>No skill analysis saved.</p>

              )}

            </section>

          )}


          {/* Learning Roadmap Tab */}

          <div

            hidden={tab !== 'Roadmap'}

            className="space-y-3"

          >

            {plan?.performance_summary && (

              <div className={card}>

                <h2
                  className="mb-3 text-lg
                  font-bold"
                >

                  Performance Summary

                </h2>

                <p>

                  {plan.performance_summary}

                </p>

              </div>

            )}


            {!days.length && (

              <p>

                No learning plan saved for
                this interview.

              </p>

            )}


            {/* Seven-day Learning Plan */}

            {days.map(([key, day]) => (

              <details

                className={card}

                key={key}

              >

                <summary
                  className="cursor-pointer
                  font-bold text-indigo-700"
                >

                  Day {key.split('_').pop()}

                  {' · '}

                  {day.topic}

                </summary>


                <h3 className="mt-4 font-bold">

                  Learning Objective

                </h3>

                <p className="mt-2">

                  {day.learning_objective}

                </p>


                <h3 className="mt-4 font-bold">

                  Practical Task

                </h3>

                <p className="mt-2">

                  {day.practical_task}

                </p>


                <h3 className="mt-4 font-bold">

                  Revision Question

                </h3>

                <p className="mt-2">

                  {day.revision_question}

                </p>

              </details>

            ))}


            {plan?.final_recommendation && (

              <div
                className="rounded-xl
                bg-indigo-50 p-5
                text-indigo-900"
              >

                <b>Final Recommendation</b>

                <p className="mt-2">

                  {plan.final_recommendation}

                </p>

              </div>

            )}

          </div>


          {/* AI Career Coach Tab */}

          {tab === 'Career Coach' && (

            <section
              className={card + ' space-y-4'}
            >

              <h2
                className="flex items-center
                gap-2 text-lg font-bold"
              >

                <Sparkles
                  className="text-indigo-600"
                  size={22}
                />

                AI Career Coach

              </h2>


              <p
                className="text-sm
                text-slate-500"
              >

                Ask about interview #{id},
                your performance, missing skills
                or learning roadmap.

              </p>


              {/* Chat Messages */}

              {chat.map((text, i) => (

                <div

                  key={i}

                  className={

                    i % 2

                      ? 'whitespace-pre-wrap rounded-xl bg-indigo-50 p-4 text-indigo-900'

                      : 'whitespace-pre-wrap rounded-xl bg-slate-100 p-4'

                  }

                >

                  <b>

                    {i % 2 ? 'HireLens AI' : 'You'}

                  </b>

                  {'\n'}

                  {i % 2 ? (
  <div className="mt-3 min-w-0 whitespace-normal break-words leading-relaxed">
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({children}) => <h1 className="my-4 text-2xl font-bold">{children}</h1>,
        h2: ({children}) => <h2 className="my-4 text-xl font-bold">{children}</h2>,
        h3: ({children}) => <h3 className="my-3 text-lg font-bold">{children}</h3>,
        p: ({children}) => <p className="my-3">{children}</p>,
        ul: ({children}) => <ul className="my-3 list-disc space-y-2 pl-6">{children}</ul>,
        ol: ({children}) => <ol className="my-3 list-decimal space-y-2 pl-6">{children}</ol>,
        hr: () => <hr className="my-5 border-indigo-200" />,
        table: ({children}) => <div className="my-4 overflow-x-auto"><table className="w-full border-collapse text-sm">{children}</table></div>,
        th: ({children}) => <th className="border border-indigo-200 bg-indigo-100 p-3 text-left">{children}</th>,
        td: ({children}) => <td className="border border-indigo-200 bg-white p-3 align-top">{children}</td>,
        pre: ({children}) => <pre className="my-4 overflow-x-auto whitespace-pre rounded-xl bg-slate-900 p-4 text-white">{children}</pre>,
        blockquote: ({children}) => <blockquote className="my-4 border-l-4 border-indigo-400 pl-4 italic">{children}</blockquote>,
      }}
    >
      {text}
    </ReactMarkdown>
  </div>
) : (
  <p className="mt-2 whitespace-pre-wrap">{text}</p>
)}

                </div>

              ))}


              {/* Coach Input */}

              <textarea

                aria-label="Coach question"

                maxLength={2000}

                value={message}

                disabled={busy}

                onChange={(event) =>
                  setMessage(event.target.value)
                }

                placeholder="What should I practise next?"

                className="block min-h-28
                w-full rounded-xl border
                border-slate-300 p-3
                outline-indigo-600"

              />


              {/* Send Message */}

              <button

                className={action}

                disabled={
                  busy || !message.trim()
                }

                onClick={ask}

              >

                {busy

                  ? 'Thinking…'

                  : 'Ask coach'}

              </button>

            </section>

          )}

        </>

      )}

    </div>

  )

}