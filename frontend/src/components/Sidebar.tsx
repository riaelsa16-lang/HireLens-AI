import {
  BrainCircuit,
  LayoutDashboard,
  ChartSpline,
  History,
  BookOpen,
  PlusCircle,
} from 'lucide-react'

const links = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'New interview',
    icon: PlusCircle,
  },
  {
    label: 'Performance',
    icon: ChartSpline,
  },
  {
    label: 'Interview history',
    icon: History,
  },
  {
    label: 'Practice',
    icon: BookOpen,
  },
]

type Props = {
  page: string
  select: (page: string) => void
}

export default function Sidebar({
  page,
  select,
}: Props) {

  return (
    <aside
      className="bg-[#111833] p-4 text-white
      lg:sticky lg:top-0 lg:h-screen
      lg:w-60 lg:p-6"
    >

      {/* Application Logo */}

      <div
        className="flex items-center gap-3
        text-xl font-bold"
      >

        <BrainCircuit
          size={38}
          className="rounded-xl bg-indigo-500 p-2"
        />

        HireLens AI

      </div>

      {/* Navigation Menu */}

      <nav
        className="mt-4 grid grid-cols-2
        gap-2 lg:mt-12 lg:grid-cols-1"
      >

        {links.map(({ label, icon: Icon }) => (

          <button
            key={label}

            onClick={() => select(label)}

            aria-current={
              page === label ? 'page' : undefined
            }

            className={`flex cursor-pointer
              items-center gap-2 rounded-xl
              px-2 py-3 text-left text-sm lg:px-4
              ${
                page === label
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:bg-white/10'
              }`}
          >

            <Icon size={18} />

            {label}

          </button>

        ))}

      </nav>

    </aside>
  )
}