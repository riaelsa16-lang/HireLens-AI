import { useState } from 'react'

import {
  UploadCloud,
  Sparkles,
  FileText,
  BrainCircuit,
  ArrowRight,
  LoaderCircle,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react'

import MockInterview from './MockInterview'

import type {
  InterviewSession,
} from './MockInterview'


// Resume analysis response

type Analysis = {

  resume_data: {
    name: string
    education: string[]
    technical_skills: string[]
    projects: string[]
    experience: string[]
    certifications: string[]
  }

  jd_data: {
    job_title: string
    experience_level: string
    technical_skills: string[]
    soft_skills: string[]
    responsibilities: string[]
    preferred_qualifications: string[]
  }

  skill_gap_analysis: {

    total_required_skills: number

    matched_skills: string[]

    missing_skills: string[]

    related_skills: {
      required_skill: string

      related_evidence: {
        resume_skill: string
        similarity: number
      }[]
    }[]

    match_percentage: number | null
  }
}


// Reusable card styling

const card =
  'rounded-2xl border border-slate-200 bg-white p-6 shadow-sm'


export default function NewInterview() {

  // Resume analysis states

  const [file, setFile] =
    useState<File | null>(null)

  const [job, setJob] = useState('')

  const [busy, setBusy] = useState(false)

  const [error, setError] = useState('')

  const [result, setResult] =
    useState<Analysis | null>(null)


  // Interview states

  const [starting, setStarting] =
    useState(false)

  const [session, setSession] =
    useState<InterviewSession | null>(null)

  const [finishedId, setFinishedId] =
    useState<number | null>(null)


  const gap = result?.skill_gap_analysis

  const processing = busy || starting


  // Analyze resume and job description

  async function analyze() {

    if (!file || !job.trim() || processing) {
      return
    }

    if (!file.name.toLowerCase().endsWith('.pdf')) {

      setError('Please upload a PDF file.')

      return

    }

    if (file.size > 5 * 1024 * 1024) {

      setError('Choose a PDF up to 5 MB.')

      return

    }


    const form = new FormData()

    form.append('resume', file)

    form.append('job_description', job.trim())


    setBusy(true)

    setError('')

    setResult(null)


    try {

      const response = await fetch(
        '/api/analyze',
        {
          method: 'POST',
          body: form,
        }
      )


      const data = await response
        .json()
        .catch(() => null)


      if (
        !response.ok ||
        !data?.resume_data ||
        !data?.skill_gap_analysis ||
        !data?.jd_data
      ) {

        throw new Error(
          typeof data?.detail === 'string'
            ? data.detail
            : 'Analysis failed. Check the backend terminal.'
        )

      }


      setResult(data)

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to HireLens AI.'
      )

    } finally {

      setBusy(false)

    }

  }


  // Generate personalized interview

  async function startInterview() {

    if (!result || processing) {
      return
    }


    setStarting(true)

    setError('')


    try {

      const response = await fetch(
        '/api/interview/start',
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
          },

          body: JSON.stringify({

            resume_data: result.resume_data,

            jd_data: result.jd_data,

            skill_gap_analysis:
              result.skill_gap_analysis,

          }),
        }
      )


      const data = await response
        .json()
        .catch(() => null)


      if (!response.ok) {

        throw new Error(
          typeof data?.detail === 'string'
            ? data.detail
            : 'Unable to generate interview questions.'
        )

      }


      if (
        !data?.session_id ||
        !data?.questions ||
        typeof data.questions !== 'object' ||
        Array.isArray(data.questions) ||
        Object.keys(data.questions).length === 0 ||
        !Object.values(data.questions).every(
          (question) => typeof question === 'string'
        )
      ) {

        throw new Error(
          'Invalid interview response from backend.'
        )

      }


      setSession(data)

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to start interview.'
      )

    } finally {

      setStarting(false)

    }

  }


  // Handle completed interview

  function handleFinish(interviewId: number) {

    setFinishedId(interviewId)

    setSession(null)

    setError('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })

  }


  // Reset the form for another interview

  function resetInterview() {

    setFile(null)

    setJob('')

    setResult(null)

    setSession(null)

    setFinishedId(null)

    setError('')

  }


  // Show active interview

  if (session) {

    return (

      <MockInterview

        key={session.session_id}

        session={session}

        onFinish={handleFinish}

      />

    )

  }


  // Show interview saved confirmation

  if (finishedId !== null) {

    return (

      <section className={card}>

        <div
          className="flex flex-col
          items-center py-12 text-center"
        >

          <div
            className="mb-6 rounded-full
            bg-emerald-100 p-5
            text-emerald-600"
          >

            <CheckCircle2 size={55} />

          </div>


          <h1 className="text-3xl font-bold">

            Interview Saved Successfully!

          </h1>


          <p className="mt-4 text-slate-500">

            Your interview responses and evaluation
            results have been saved.

          </p>


          <div
            className="mt-6 rounded-xl
            bg-indigo-50 px-6 py-4"
          >

            <p className="text-sm text-indigo-600">

              Interview ID

            </p>

            <p
              className="mt-1 text-2xl
              font-bold text-indigo-700"
            >

              #{finishedId}

            </p>

          </div>


          <p
            className="mt-6 max-w-md
            text-sm text-slate-500"
          >

            Open your dashboard and click Refresh
            or Load my interviews to see your
            latest interview.

          </p>


          <button

            onClick={resetInterview}

            className="mt-8 flex cursor-pointer
            items-center gap-2 rounded-xl
            bg-indigo-600 px-6 py-3
            font-semibold text-white
            hover:bg-indigo-700"

          >

            <RotateCcw size={18} />

            Start Another Interview

          </button>

        </div>

      </section>

    )

  }


  // Resume upload and analysis page

  return (

    <div className="space-y-6">

      {/* Page Header */}

      <header>

        <p
          className="text-xs font-bold
          uppercase tracking-widest
          text-indigo-700"
        >

          Interview preparation

        </p>


        <h1 className="mt-1 text-3xl font-bold">

          New interview

        </h1>


        <p className="mt-2 text-slate-600">

          Compare your résumé with the role
          you want to practise for.

        </p>

      </header>


      {/* Resume and Job Description */}

      <div
        className="grid gap-5
        lg:grid-cols-2"
      >

        {/* Resume Upload */}

        <section className={card}>

          <h2 className="mb-4 font-bold">

            1. Your résumé

          </h2>


          <label
            className="relative flex min-h-52
            flex-col items-center justify-center
            gap-3 rounded-xl border-2
            border-dashed border-indigo-200
            bg-indigo-50 p-4 text-center
            focus-within:ring-2"
          >

            {file ? (

              <FileText
                size={36}
                className="text-indigo-600"
              />

            ) : (

              <UploadCloud
                size={36}
                className="text-indigo-600"
              />

            )}


            <strong
              className="break-all
              text-indigo-800"
            >

              {file?.name ?? 'Choose a PDF'}

            </strong>


            <span
              className="text-sm
              text-slate-600"
            >

              {file
                ? 'Click to change file'
                : 'Selectable text · Up to 5 MB'}

            </span>


            <input

              type="file"

              accept=".pdf"

              aria-label="Upload résumé"

              disabled={processing}

              className="absolute inset-0
              h-full w-full cursor-pointer
              opacity-0"

              onChange={(event) => {

                setFile(
                  event.target.files?.[0] ?? null
                )

                setError('')

                setResult(null)

              }}

            />

          </label>

        </section>


        {/* Job Description */}

        <section className={card}>

          <label

            htmlFor="job"

            className="mb-4 block font-bold"

          >

            2. Job description

          </label>


          <textarea

            id="job"

            value={job}

            disabled={processing}

            onChange={(event) => {

              setJob(event.target.value)

              setResult(null)

              setError('')

            }}

            placeholder="Paste the job title, required skills and responsibilities..."

            className="block h-52 w-full
            resize-y rounded-xl border
            border-slate-300 p-4
            outline-indigo-600"

          />

        </section>

      </div>


      {/* Analyze Button */}

      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >

        <p
          className="max-w-lg text-sm
          text-slate-600"
        >

          Groq processes your résumé text and
          job description. Gemini processes
          skill descriptions. Remove private
          details first.

        </p>


        <button

          onClick={analyze}

          disabled={
            processing || !file || !job.trim()
          }

          className="flex cursor-pointer
          items-center gap-2 rounded-xl
          bg-indigo-600 px-5 py-3
          font-semibold text-white
          hover:bg-indigo-700
          disabled:cursor-not-allowed
          disabled:bg-slate-400"

        >

          {busy ? (

            <>

              <LoaderCircle
                size={18}
                className="animate-spin"
              />

              Analyzing...

            </>

          ) : (

            <>

              <Sparkles size={18} />

              Analyze skills

            </>

          )}

        </button>

      </div>


      {/* Error Message */}

      {error && (

        <div

          role="alert"

          className="rounded-xl border
          border-red-200 bg-red-50 p-4
          text-sm text-red-700"

        >

          {error}

        </div>

      )}


      {/* Skill Gap Analysis */}

      {result && gap && (

        <>

          <section
            className={card}
            aria-live="polite"
          >

            <h2 className="text-xl font-bold">

              {result.jd_data.job_title}

            </h2>


            <p
              className="my-3 font-semibold
              text-indigo-700"
            >

              {gap.match_percentage == null
                ? 'No requirements scored'
                : gap.match_percentage +
                  '% direct skill coverage'}

            </p>


            {/* Skill Match Progress Bar */}

            <div
              className="mb-4 h-3
              overflow-hidden rounded-full
              bg-slate-100"
            >

              <div

                className="h-full rounded-full
                bg-gradient-to-r from-indigo-600
                to-violet-500 transition-all
                duration-500"

                style={{
                  width: `${
                    Math.max(
                      0,
                      Math.min(
                        100,
                        gap.match_percentage ?? 0
                      )
                    )
                  }%`,
                }}

              />

            </div>


            <p
              className="text-sm
              text-slate-600"
            >

              Only direct matches count.
              Skills absent from a résumé
              may still be worth discussing.

            </p>


            <div
              className="mt-5 grid gap-4
              md:grid-cols-3"
            >

              {/* Matched Skills */}

              <div
                className="rounded-xl
                bg-emerald-50 p-4
                text-emerald-900"
              >

                <strong>

                  Matched ({gap.matched_skills.length})

                </strong>

                <p className="mt-2 text-sm">

                  {gap.matched_skills.join(', ')
                    || 'None'}

                </p>

              </div>


              {/* Related Skills */}

              <div
                className="rounded-xl
                bg-amber-50 p-4
                text-amber-900"
              >

                <strong>

                  Related evidence (
                  {gap.related_skills.length})

                </strong>


                {gap.related_skills.length === 0 && (

                  <p className="mt-2 text-sm">

                    None

                  </p>

                )}


                {gap.related_skills.map((item) => (

                  <p

                    key={item.required_skill}

                    className="mt-2 text-sm"

                  >

                    {item.required_skill} —{' '}

                    {item.related_evidence
                      .map((e) => e.resume_skill)
                      .join(', ')}

                  </p>

                ))}

              </div>


              {/* Missing Skills */}

              <div
                className="rounded-xl
                bg-indigo-50 p-4
                text-indigo-900"
              >

                <strong>

                  Not found in résumé (
                  {gap.missing_skills.length})

                </strong>

                <p className="mt-2 text-sm">

                  {gap.missing_skills.join(', ')
                    || 'None'}

                </p>

              </div>

            </div>

          </section>


          {/* Start AI Interview Section */}

          <section
            className="rounded-2xl
            bg-gradient-to-br
            from-indigo-700 to-violet-600
            p-7 text-white shadow-sm"
          >

            <div
              className="flex flex-wrap
              items-center justify-between
              gap-6"
            >

              <div>

                <div
                  className="mb-4 flex
                  items-center gap-2"
                >

                  <BrainCircuit size={28} />

                  <span
                    className="text-sm
                    font-semibold"
                  >

                    AI Interviewer

                  </span>

                </div>


                <h2 className="text-2xl font-bold">

                  Ready for your interview?

                </h2>


                <p
                  className="mt-3 max-w-xl
                  text-sm leading-relaxed
                  text-indigo-100"
                >

                  Practise with five personalised
                  questions based on your résumé,
                  projects, target role and skill
                  gaps. Receive AI-generated feedback
                  after every submitted answer.

                </p>


                <div
                  className="mt-5 flex
                  flex-wrap gap-3 text-xs
                  font-semibold"
                >

                  <span
                    className="rounded-full
                    bg-white/15 px-3 py-2"
                  >

                    5 Questions

                  </span>

                  <span
                    className="rounded-full
                    bg-white/15 px-3 py-2"
                  >

                    AI Evaluation

                  </span>

                  <span
                    className="rounded-full
                    bg-white/15 px-3 py-2"
                  >

                    Adaptive Follow-ups

                  </span>

                  <span
                    className="rounded-full
                    bg-white/15 px-3 py-2"
                  >

                    Learning Roadmap

                  </span>

                </div>

              </div>


              {/* Start Interview Button */}

              <button

                onClick={startInterview}

                disabled={processing}

                className="flex cursor-pointer
                items-center gap-3 rounded-xl
                bg-white px-6 py-4
                font-bold text-indigo-700
                shadow-sm transition
                hover:bg-indigo-50
                disabled:cursor-not-allowed
                disabled:opacity-70"

              >

                {starting ? (

                  <>

                    <LoaderCircle
                      size={20}
                      className="animate-spin"
                    />

                    Generating questions...

                  </>

                ) : (

                  <>

                    Start AI Interview

                    <ArrowRight size={20} />

                  </>

                )}

              </button>

            </div>

          </section>

        </>

      )}

    </div>

  )

}