import { useState } from 'react'
import { setLog } from '../db/logs'
import { tapResult, type TodayItem } from '../lib/today'
import { HabitActionSheet } from './HabitActionSheet'
import { HabitCheckRow } from './HabitCheckRow'

type Props = {
  date: string
  items: TodayItem[]
  projectColor: Map<string, string>
}

/** One day's habits, markable: a tap marks, the ⋯ button opens the rest of the options. */
export function DayHabits({ date, items, projectColor }: Props) {
  const [actionHabitId, setActionHabitId] = useState<string>()

  return (
    <>
      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
        {items.map((item) => (
          <HabitCheckRow
            key={item.habit.id}
            item={item}
            projectColor={item.habit.projectId ? projectColor.get(item.habit.projectId) : undefined}
            onTap={() => setLog(item.habit.id, date, tapResult(item.habit, item))}
            onMore={() => setActionHabitId(item.habit.id)}
          />
        ))}
      </ul>
      <HabitActionSheet
        item={items.find((item) => item.habit.id === actionHabitId)}
        date={date}
        onClose={() => setActionHabitId(undefined)}
      />
    </>
  )
}
