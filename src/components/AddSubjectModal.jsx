import { useState } from 'react'

const DAY_OPTIONS = [
  { label: 'Sun', value: 0 },
  { label: 'Mon', value: 1 },
  { label: 'Tue', value: 2 },
  { label: 'Wed', value: 3 },
  { label: 'Thu', value: 4 },
  { label: 'Fri', value: 5 },
  { label: 'Sat', value: 6 },
]

const PERIOD_OPTIONS = [1, 2, 3, 4]

export default function AddSubjectModal({ subject, onAdd, onSave, onClose }) {
  const isEditing = Boolean(subject)
  const [name, setName] = useState(subject?.name || '')
  const [maxAbsent, setMaxAbsent] = useState(subject?.maxAbsent || 3)
  const [startDate, setStartDate] = useState(subject?.startDate || '')
  const [endDate, setEndDate] = useState(subject?.endDate || '')
  const [schedule, setSchedule] = useState(subject?.schedule || []) // [{ day, periods[] }]
  const [selectedDay, setSelectedDay] = useState(null)
  const [selectedPeriods, setSelectedPeriods] = useState([])

  function toggleDay(day) {
    if (selectedDay === day) {
      setSelectedDay(null)
      setSelectedPeriods([])
    } else {
      setSelectedDay(day)
      const existing = schedule.find(s => s.day === day)
      setSelectedPeriods(existing ? existing.periods : [])
    }
  }

  function togglePeriod(p) {
    setSelectedPeriods(prev =>
      prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]
    )
  }

  function saveDay() {
    if (selectedDay === null || selectedPeriods.length === 0) return
    setSchedule(prev => {
      const filtered = prev.filter(s => s.day !== selectedDay)
      return [...filtered, { day: selectedDay, periods: selectedPeriods }].sort((a, b) => a.day - b.day)
    })
    setSelectedDay(null)
    setSelectedPeriods([])
  }

  function removeDay(day) {
    setSchedule(prev => prev.filter(s => s.day !== day))
  }

  function handleSubmit() {
    if (!name.trim() || !startDate || !endDate || schedule.length === 0) return
    const details = { name: name.trim(), maxAbsent: parseInt(maxAbsent), startDate, endDate, schedule }
    if (isEditing) onSave(subject.id, details)
    else onAdd(details)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{isEditing ? 'Edit Subject' : 'Add Subject'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>

        {/* Name */}
        <div>
          <label className="text-xs text-gray-500 uppercase tracking-wide">Subject Name</label>
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Calculus"
            className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>

        {/* Max absences */}
        <div>
          <label className="text-xs text-gray-500 uppercase tracking-wide">Max Absences Allowed</label>
          <input
            type="number"
            min="1"
            value={maxAbsent}
            onChange={e => setMaxAbsent(e.target.value)}
            className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>

        {/* Date range */}
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-xs text-gray-500 uppercase tracking-wide">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
          <div className="flex-1">
            <label className="text-xs text-gray-500 uppercase tracking-wide">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
        </div>

        {/* Schedule builder */}
        <div>
          <label className="text-xs text-gray-500 uppercase tracking-wide">Schedule</label>

          {/* Day picker */}
          <div className="flex gap-1 mt-1 flex-wrap">
            {DAY_OPTIONS.map(d => {
              const hasSchedule = schedule.some(s => s.day === d.value)
              const isActive = selectedDay === d.value
              return (
                <button
                  key={d.value}
                  onClick={() => toggleDay(d.value)}
                  className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors
                    ${isActive ? 'bg-blue-500 text-white' : hasSchedule ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {d.label}
                </button>
              )
            })}
          </div>

          {/* Period picker — hiện khi chọn ngày */}
          {selectedDay !== null && (
            <div className="mt-2 p-3 bg-gray-50 rounded-lg space-y-2">
              <p className="text-xs text-gray-500">Select periods for {DAY_OPTIONS.find(d => d.value === selectedDay)?.label}:</p>
              <div className="flex gap-1 flex-wrap">
                {PERIOD_OPTIONS.map(p => (
                  <button
                    key={p}
                    onClick={() => togglePeriod(p)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors
                      ${selectedPeriods.includes(p) ? 'bg-blue-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <button
                onClick={saveDay}
                disabled={selectedPeriods.length === 0}
                className="px-3 py-1 bg-blue-500 disabled:opacity-40 text-white rounded-lg text-xs"
              >
                Confirm
              </button>
            </div>
          )}

          {/* Saved schedule summary */}
          {schedule.length > 0 && (
            <div className="mt-2 space-y-1">
              {schedule.map(s => (
                <div key={s.day} className="flex items-center justify-between text-xs bg-blue-50 px-3 py-1.5 rounded-lg">
                  <span className="text-blue-700 font-medium">
                    {DAY_OPTIONS.find(d => d.value === s.day)?.label} — Period {s.periods.join(', ')}
                  </span>
                  <button onClick={() => removeDay(s.day)} className="text-red-400 hover:text-red-600">✕</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!name.trim() || !startDate || !endDate || schedule.length === 0}
          className="w-full py-2.5 bg-blue-500 disabled:opacity-40 hover:bg-blue-600 text-white rounded-xl text-sm font-medium transition-colors"
        >
          {isEditing ? 'Save Changes' : 'Add Subject'}
        </button>
      </div>
    </div>
  )
}