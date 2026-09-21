import { useState } from 'react'

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function SubjectCard({ subject, stats, isScheduledToday, today, onToggleAbsence, onRemove, onEdit }) {
  const [expanded, setExpanded] = useState(false)
  const { absenceCount, totalSessions, attendanceRate, remainingAbsences } = stats

  const isAbsentToday = subject.absences.includes(today)

  const statusColor = remainingAbsences <= 0
    ? 'text-red-500'
    : remainingAbsences === 1
      ? 'text-orange-400'
      : 'text-green-500'

  const statusIcon = remainingAbsences <= 0 ? '🚨' : remainingAbsences === 1 ? '⚠️' : '✅'

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 space-y-3">

      {/* Top row */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-gray-800">{subject.name}</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {subject.schedule.map(s =>
              `${DAY_LABELS[s.day]} (P${s.periods.join(',')})`
            ).join(' · ')}
          </p>
        </div>
        <span className={`text-sm font-medium ${statusColor}`}>
          {statusIcon} {remainingAbsences > 0 ? `${remainingAbsences} left` : 'No absences left'}
        </span>
      </div>

      <button
        onClick={() => setExpanded(value => !value)}
        className="text-xs text-blue-500 hover:text-blue-700"
      >
        {expanded ? 'Hide absence log' : 'Show absence log'}
      </button>
      <button
        onClick={() => onEdit(subject)}
        className="text-xs text-gray-500 hover:text-gray-700"
      >
        Edit subject
      </button>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Attendance rate</span>
          <span>{attendanceRate}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${attendanceRate >= 80 ? 'bg-green-400' : attendanceRate >= 60 ? 'bg-orange-400' : 'bg-red-400'}`}
            style={{ width: `${attendanceRate}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-1">
          Absent {absenceCount} / {subject.maxAbsent} max · {totalSessions} total sessions
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {isScheduledToday && (
          <button
            onClick={() => onToggleAbsence(subject.id, today)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors
              ${isAbsentToday
                ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
                : 'bg-red-50 text-red-500 hover:bg-red-100'
              }`}
          >
            {isAbsentToday ? '↩ Undo Absent Today' : 'Mark Absent Today'}
          </button>
        )}
        <button
          onClick={() => {
            if (window.confirm(`Remove "${subject.name}"? This cannot be undone.`)) {onRemove(subject.id)
            }
          }}
          className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-400 rounded-lg text-sm transition-colors"
        >
          ✕
        </button>
      </div>

      {/* Expanded: absence log + manual date picker */}
      {expanded && (
        <div className="border-t pt-3 space-y-2">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Absence Log</p>
          {subject.absences.length === 0 ? (
            <p className="text-xs text-gray-400">No absences recorded.</p>
          ) : (
            <div className="flex flex-wrap gap-1">
              {subject.absences.sort().map(d => (
                <span
                  key={d}
                  onClick={() => onToggleAbsence(subject.id, d)}
                  className="text-xs bg-red-50 text-red-400 px-2 py-1 rounded-lg cursor-pointer hover:bg-red-100"
                  title="Click to remove"
                >
                  {d} ✕
                </span>
              ))}
            </div>
          )}

          {/* Manual date add */}
          <div className="flex gap-2 pt-1">
            <input
              type="date"
              id={`manual-${subject.id}`}
              className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <button
              onClick={() => {
                const input = document.getElementById(`manual-${subject.id}`)
                if (!input?.value) return
                const picked = new Date(input.value)
                const todayMidnight = new Date()
                todayMidnight.setHours(0, 0, 0, 0)
                if (picked > todayMidnight) {
                  alert("Cannot mark absence for a future date.")
                  return
                }
                onToggleAbsence(subject.id, input.value)
              }}
              className="px-3 py-1 bg-blue-500 text-white rounded-lg text-xs hover:bg-blue-600"
            >
              Add / Remove
            </button>
          </div>
        </div>
      )}
    </div>
  )
}