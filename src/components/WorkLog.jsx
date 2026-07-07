import { useState } from 'react'
import useWorkLog from '../hooks/useWorkLog'

const QUICK_HOURS = [4, 5,5.5, 6, 7, 8]

function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate()
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month - 1, 1).getDay() // 0=Sun
}

export default function WorkLog() {
  const {
    logs, hourlyRate, today,
    logHours, logHoursForDate, removeLog,
    setHourlyRate, getMonthSummary
  } = useWorkLog()

  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1)
  const [editingRate, setEditingRate] = useState(false)
  const [rateInput, setRateInput] = useState(hourlyRate)
  const [selectedDate, setSelectedDate] = useState(null)
  const [customHours, setCustomHours] = useState('')

  const { totalHours, totalPay } = getMonthSummary(viewYear, viewMonth)
  const daysInMonth = getDaysInMonth(viewYear, viewMonth)
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth)

  const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const todayDate = new Date()
  todayDate.setHours(0, 0, 0, 0)
  
  function handleDayClick(dateStr) {
    const clicked = new Date(dateStr)
    clicked.setHours(0, 0, 0, 0)
    if (clicked > todayDate) return // block tương lai
    setSelectedDate(dateStr === selectedDate ? null : dateStr)
    setCustomHours('')
  }

  function prevMonth() {
    if (viewMonth === 1) { setViewYear(y => y - 1); setViewMonth(12) }
    else setViewMonth(m => m - 1)
  }

  function nextMonth() {
    if (viewMonth === 12) { setViewYear(y => y + 1); setViewMonth(1) }
    else setViewMonth(m => m + 1)
  }

  function handleDayClick(dateStr) {
    setSelectedDate(dateStr === selectedDate ? null : dateStr)
    setCustomHours('')
  }

  function handleQuickLog(hours) {
    if (!selectedDate) return
    logHoursForDate(selectedDate, hours)
    setSelectedDate(null)
  }

  function handleCustomLog() {
    const h = parseFloat(customHours)
    if (!selectedDate || isNaN(h) || h <= 0) return
    logHoursForDate(selectedDate, h)
    setSelectedDate(null)
    setCustomHours('')
  }

  function handleRemove() {
    if (!selectedDate) return
    removeLog(selectedDate)
    setSelectedDate(null)
  }

  function handleSaveRate() {
    const r = parseInt(rateInput)
    if (!isNaN(r) && r > 0) setHourlyRate(r)
    setEditingRate(false)
  }

  // Build calendar grid
  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  {cells.map((day, i) => {
    if (!day) return <div key={`empty-${i}`} />
    const dateStr = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const hours = logs[dateStr]
    const isToday = dateStr === today
    const isSelected = dateStr === selectedDate
    const isFuture = new Date(dateStr) > todayDate
  
    return (
      <button
        key={dateStr}
        onClick={() => handleDayClick(dateStr)}
        disabled={isFuture}
        className={`
          aspect-square rounded-lg flex flex-col items-center justify-center text-sm transition-all
          ${isFuture ? 'opacity-30 cursor-not-allowed' : ''}
          ${isSelected ? 'ring-2 ring-blue-400' : ''}
          ${isToday ? 'border-2 border-blue-400' : ''}
          ${hours && !isFuture ? 'bg-blue-500 text-white' : !isFuture ? 'hover:bg-gray-100 text-gray-700' : ''}
        `}
      >
        <span className="text-xs leading-none">{day}</span>
        {hours && <span className="text-[10px] leading-none mt-0.5">{hours}h</span>}
      </button>
    )
  })}

  return (
    <div className="space-y-4">

      {/* Summary bar */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex justify-between items-center">
        <div>
          <p className="text-xs text-blue-400 uppercase tracking-wide">Total Hours</p>
          <p className="text-2xl font-bold text-blue-700">{totalHours}h</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-blue-400 uppercase tracking-wide">Estimated Pay</p>
          <p className="text-2xl font-bold text-blue-700">¥{totalPay.toLocaleString()}</p>
        </div>
      </div>

      {/* Calendar header */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center justify-between mb-3">
          <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-lg">◀</button>
          <span className="font-semibold">
            {viewYear} / {String(viewMonth).padStart(2, '0')}
          </span>
          <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded-lg">▶</button>
        </div>

        {/* Day labels */}
        <div className="grid grid-cols-7 mb-1">
          {DAY_LABELS.map(d => (
            <div key={d} className="text-center text-xs text-gray-400 py-1">{d}</div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, i) => {
            if (!day) return <div key={`empty-${i}`} />
            const dateStr = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const hours = logs[dateStr]
            const isToday = dateStr === today
            const isSelected = dateStr === selectedDate

            return (
              <button
                key={dateStr}
                onClick={() => handleDayClick(dateStr)}
                className={`
                  aspect-square rounded-lg flex flex-col items-center justify-center text-sm transition-all
                  ${isSelected ? 'ring-2 ring-blue-400' : ''}
                  ${isToday ? 'border border-blue-300' : ''}
                  ${hours ? 'bg-blue-500 text-white' : 'hover:bg-gray-100 text-gray-700'}
                `}
              >
                <span className="text-xs leading-none">{day}</span>
                {hours && <span className="text-[10px] leading-none mt-0.5">{hours}h</span>}
              </button>
            )
          })}
        </div>
      </div>

      {/* Log panel — hiện khi chọn ngày */}
      {selectedDate && (
        <div className="bg-white rounded-xl shadow-sm p-4 space-y-3">
          <p className="text-sm font-medium text-gray-600">
            📅 {selectedDate} {logs[selectedDate] ? `— currently ${logs[selectedDate]}h` : '— not logged'}
          </p>

          {/* Quick select */}
          <div className="flex gap-2 flex-wrap">
            {QUICK_HOURS.map(h => (
              <button
                key={h}
                onClick={() => handleQuickLog(h)}
                className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-sm font-medium transition-colors"
              >
                {h}h
              </button>
            ))}
          </div>

          {/* Custom input */}
          <div className="flex gap-2">
            <input
              type="number"
              min="0.5"
              max="24"
              step="0.5"
              value={customHours}
              onChange={e => setCustomHours(e.target.value)}
              placeholder="Custom hours..."
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <button
              onClick={handleCustomLog}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Save
            </button>
          </div>

          {/* Remove */}
          {logs[selectedDate] && (
            <button
              onClick={handleRemove}
              className="text-xs text-red-400 hover:text-red-600 transition-colors"
            >
              ✕ Remove log for this day
            </button>
          )}
        </div>
      )}

      {/* Hourly rate setting */}
      <div className="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Hourly Rate</p>
          {editingRate ? (
            <div className="flex gap-2 mt-1">
              <input
                type="number"
                value={rateInput}
                onChange={e => setRateInput(e.target.value)}
                className="w-28 border border-gray-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              <button
                onClick={handleSaveRate}
                className="px-3 py-1 bg-blue-500 text-white rounded-lg text-sm"
              >
                Save
              </button>
            </div>
          ) : (
            <p className="text-lg font-semibold text-gray-700">¥{hourlyRate.toLocaleString()} / hr</p>
          )}
        </div>
        {!editingRate && (
          <button
            onClick={() => { setEditingRate(true); setRateInput(hourlyRate) }}
            className="text-sm text-blue-500 hover:text-blue-700"
          >
            Edit
          </button>
        )}
      </div>

      {/* Monthly log list */}
      {Object.keys(logs).filter(d => {
        const dt = new Date(d)
        return dt.getFullYear() === viewYear && dt.getMonth() + 1 === viewMonth
      }).sort().length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-4 space-y-2">
          <p className="text-xs text-gray-400 uppercase tracking-wide">Log Details — {viewYear}/{String(viewMonth).padStart(2, '0')}</p>
          <div className="space-y-1">
            {Object.entries(logs)
              .filter(([d]) => {
                const dt = new Date(d)
                return dt.getFullYear() === viewYear && dt.getMonth() + 1 === viewMonth
              })
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([d, h]) => {
                const dayName = new Date(d).toLocaleDateString('en-US', { weekday: 'short' })
                return (
                  <div key={d} className="flex items-center justify-between text-sm py-1 border-b border-gray-50 last:border-0">
                    <span className="text-gray-500">{dayName}, {d}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-gray-700">{h}h</span>
                      <span className="text-gray-400 text-xs">¥{(h * hourlyRate).toLocaleString()}</span>
                    </div>
                  </div>
                )
              })
            }
          </div>
        </div>
)}

    </div>
  )
}