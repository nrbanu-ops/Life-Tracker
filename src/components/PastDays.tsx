import { addDays, format } from 'date-fns'
import { tr } from 'date-fns/locale'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import type { Habit, HabitLog } from '../db/types'
import { countedOn } from '../lib/calendar'
import { fromDateKey, toDateKey } from '../lib/date'
import { buildToday, dayProgress } from '../lib/today'
import { BottomSheet } from './BottomSheet'
import { DayHabits } from './DayHabits'

/** A week back; anything older is marked from the calendar. */
const PAST_DAYS = 7

type Props = {
  today: string
  habits: Habit[]
  /** All habit logs: "every N months" habits look back further than the days shown. */
  logs: HabitLog[]
  projectColor: Map<string, string>
}

/** The last days on Bugün, for marking what was done but forgotten: tap a day, tap the habit. */
export function PastDays({ today, habits, logs, projectColor }: Props) {
  const [openDay, setOpenDay] = useState<string>()
  const days = useMemo(
    () =>
      Array.from({ length: PAST_DAYS }, (_, i) => toDateKey(addDays(fromDateKey(today), i - PAST_DAYS)))
        .map((date) => {
          const items = buildToday(habits, logs, date)
          return { date, items, ...dayProgress(countedOn(items)) }
        })
        // Days from before the first habit have nothing to mark.
        .filter((day) => day.items.length > 0),
    [today, habits, logs],
  )
  if (days.length === 0) return null
  const open = days.find((day) => day.date === openDay)

  return (
    <section className="rounded-2xl border border-border bg-surface px-3 py-2.5">
      <h2 className="px-1 text-xs text-muted">Unuttuğun gün mü var? Güne dokun, işaretle.</h2>
      <ul className="mt-1.5 grid grid-cols-7">
        {days.map(({ date, done, total }) => (
          <li key={date}>
            <button
              type="button"
              onClick={() => setOpenDay(date)}
              aria-label={`${dayTitle(date)}, ${total} habit'ten ${done}`}
              className="flex w-full flex-col items-center gap-1 py-1 text-[11px] text-muted"
            >
              {format(fromDateKey(date), 'EEEEEE', { locale: tr })}
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm tabular-nums ${
                  total > 0 && done === total
                    ? 'bg-accent text-surface'
                    : done > 0
                      ? 'bg-accent-soft text-accent'
                      : 'border-2 border-border'
                }`}
              >
                {Number(date.slice(8))}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <BottomSheet open={open !== undefined} title={open ? dayTitle(open.date) : ''} onClose={() => setOpenDay(undefined)}>
        {open && (
          <>
            <DayHabits key={open.date} date={open.date} items={open.items} projectColor={projectColor} />
            <Link to={`/takvim?gun=${open.date}`} className="tap-text mt-2 text-sm text-muted">
              Daha eski günler Takvim'de ›
            </Link>
          </>
        )}
      </BottomSheet>
    </section>
  )
}

const dayTitle = (date: string) => format(fromDateKey(date), 'd MMMM EEEE', { locale: tr })
