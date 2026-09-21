import { useState } from 'react'
import useWorkLog from '../hooks/useWorkLog'

const QUICK_HOURS = [4, 5, 5.5, 6, 7, 8]
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate()
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month - 1, 1).getDay()
}

function dateToMidnight(date) {
  return new Date(`${date}T00:00:00`)
}

function daysUntil(date) {
  return Math.ceil((dateToMidnight(date) - dateToMidnight(new Date().toISOString().slice(0, 10))) / 86400000)
}

function getDefaultDates() {
  const now = new Date()
  const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  const formatDate = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  return {
    startDate: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`,
    endDate: formatDate(endDate),
    payDate: formatDate(endDate),
  }
}

export default function WorkLog() {
  const {
    jobs, selectedJob, selectedJobId, selectJob, addJob, updateJob, removeJob,
    logs, hourlyRate, today, logHoursForDate, removeLog, getSummary,
  } = useWorkLog()
  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1)
  const [selectedDate, setSelectedDate] = useState(null)
  const [customHours, setCustomHours] = useState('')
  const [showJobForm, setShowJobForm] = useState(false)
  const [editingJob, setEditingJob] = useState(false)
  const [jobForm, setJobForm] = useState({ name: '', hourlyRate: 1200, ...getDefaultDates() })

  const cycle = selectedJob.payCycle
  const cycleSummary = getSummary(selectedJob, cycle.startDate, cycle.endDate)
  const daysToPay = daysUntil(cycle.payDate)
  const daysInMonth = getDaysInMonth(viewYear, viewMonth)
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth)
  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let day = 1; day <= daysInMonth; day++) cells.push(day)

  function updateForm(field, value) {
    setJobForm(prev => ({ ...prev, [field]: value }))
  }

  function openNewJob() {
    setJobForm({ name: '', hourlyRate: 1200, ...getDefaultDates() })
    setShowJobForm(true)
    setEditingJob(false)
  }

  function openEditJob() {
    setJobForm({ name: selectedJob.name, hourlyRate: selectedJob.hourlyRate, ...selectedJob.payCycle })
    setEditingJob(true)
    setShowJobForm(true)
  }

  function saveJob() {
    if (!jobForm.name.trim() || Number(jobForm.hourlyRate) <= 0) return
    const details = {
      name: jobForm.name.trim(),
      hourlyRate: Number(jobForm.hourlyRate),
      payCycle: { startDate: jobForm.startDate, endDate: jobForm.endDate, payDate: jobForm.payDate },
    }
    if (editingJob) updateJob(selectedJob.id, details)
    else addJob(details)
    setShowJobForm(false)
  }

  function prevMonth() {
    if (viewMonth === 1) { setViewYear(year => year - 1); setViewMonth(12) }
    else setViewMonth(month => month - 1)
  }

  function nextMonth() {
    if (viewMonth === 12) { setViewYear(year => year + 1); setViewMonth(1) }
    else setViewMonth(month => month + 1)
  }

  function handleDayClick(dateStr) {
    if (dateToMidnight(dateStr) > dateToMidnight(today)) return
    setSelectedDate(dateStr === selectedDate ? null : dateStr)
    setCustomHours('')
  }

  function saveHours(hours) {
    if (!selectedDate) return
    logHoursForDate(selectedDate, hours)
    setSelectedDate(null)
    setCustomHours('')
  }

  function handleCustomLog() {
    const hours = parseFloat(customHours)
    if (hours > 0 && hours <= 24) saveHours(hours)
  }

  function handleRemove() {
    if (!selectedDate) return
    removeLog(selectedDate)
    setSelectedDate(null)
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-sm p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide">Work</p>
            <select
              value={selectedJobId}
              onChange={event => selectJob(event.target.value)}
              className="mt-1 max-w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-semibold text-gray-700"
            >
              {jobs.map(job => <option key={job.id} value={job.id}>{job.name}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={openEditJob} className="px-3 py-2 text-xs text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100">Edit</button>
            <button onClick={openNewJob} className="px-3 py-2 text-xs text-white bg-blue-500 rounded-lg hover:bg-blue-600">+ Job</button>
          </div>
        </div>
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>Hourly rate</span>
          <strong className="text-gray-700">¥{hourlyRate.toLocaleString()} / hr</strong>
        </div>
        {jobs.length > 1 && (
          <button
            onClick={() => window.confirm(`Remove "${selectedJob.name}"?`) && removeJob(selectedJob.id)}
            className="text-xs text-red-400 hover:text-red-600"
          >
            Remove this job
          </button>
        )}
      </div>

      {showJobForm && (
        <div className="bg-white rounded-xl shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-700">{editingJob ? 'Edit job and pay cycle' : 'Add a job'}</h2>
            <button onClick={() => setShowJobForm(false)} className="text-gray-400">✕</button>
          </div>
          <input value={jobForm.name} onChange={event => updateForm('name', event.target.value)} placeholder="Job name" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          <label className="block text-xs text-gray-500">Hourly rate
            <input type="number" min="1" value={jobForm.hourlyRate} onChange={event => updateForm('hourlyRate', event.target.value)} className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <label className="text-xs text-gray-500">Pay period starts<input type="date" value={jobForm.startDate} onChange={event => updateForm('startDate', event.target.value)} className="mt-1 w-full border border-gray-200 rounded-lg px-2 py-2 text-xs" /></label>
            <label className="text-xs text-gray-500">Pay period ends<input type="date" value={jobForm.endDate} onChange={event => updateForm('endDate', event.target.value)} className="mt-1 w-full border border-gray-200 rounded-lg px-2 py-2 text-xs" /></label>
            <label className="text-xs text-gray-500">Pay date<input type="date" value={jobForm.payDate} onChange={event => updateForm('payDate', event.target.value)} className="mt-1 w-full border border-gray-200 rounded-lg px-2 py-2 text-xs" /></label>
          </div>
          <div className="flex gap-2">
            <button onClick={saveJob} className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">Save</button>
            <button onClick={() => setShowJobForm(false)} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 grid grid-cols-2 gap-4">
        <div><p className="text-xs text-blue-400 uppercase tracking-wide">Current pay period</p><p className="text-sm font-semibold text-blue-700">{cycle.startDate} to {cycle.endDate}</p><p className="text-2xl font-bold text-blue-700 mt-1">{cycleSummary.totalHours}h</p><p className="text-xs text-blue-500">¥{cycleSummary.totalPay.toLocaleString()} estimated</p></div>
        <div className="text-right"><p className="text-xs text-blue-400 uppercase tracking-wide">Next pay date</p><p className="text-lg font-bold text-blue-700">{cycle.payDate}</p><p className="text-sm text-blue-600 mt-1">{daysToPay < 0 ? 'Pay date passed' : daysToPay === 0 ? 'Payment is due today' : `${daysToPay} day${daysToPay === 1 ? '' : 's'} left`}</p></div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center justify-between mb-3">
          <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-lg">◀</button>
          <span className="font-semibold">{viewYear} / {String(viewMonth).padStart(2, '0')}</span>
          <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded-lg">▶</button>
        </div>
        <div className="grid grid-cols-7 mb-1">{DAY_LABELS.map(day => <div key={day} className="text-center text-xs text-gray-400 py-1">{day}</div>)}</div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, index) => {
            if (!day) return <div key={`empty-${index}`} />
            const dateStr = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const hours = logs[dateStr]
            const isFuture = dateToMidnight(dateStr) > dateToMidnight(today)
            return <button key={dateStr} disabled={isFuture} onClick={() => handleDayClick(dateStr)} className={`aspect-square rounded-lg flex flex-col items-center justify-center text-sm ${isFuture ? 'opacity-30' : hours ? 'bg-blue-500 text-white' : 'hover:bg-gray-100 text-gray-700'} ${dateStr === selectedDate ? 'ring-2 ring-blue-400' : ''} ${dateStr === today ? 'border border-blue-300' : ''}`}><span className="text-xs">{day}</span>{hours && <span className="text-[10px]">{hours}h</span>}</button>
          })}
        </div>
      </div>

      {selectedDate && <div className="bg-white rounded-xl shadow-sm p-4 space-y-3"><p className="text-sm font-medium text-gray-600">{selectedDate} {logs[selectedDate] ? `- currently ${logs[selectedDate]}h` : '- not logged'}</p><div className="flex gap-2 flex-wrap">{QUICK_HOURS.map(hours => <button key={hours} onClick={() => saveHours(hours)} className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-sm">{hours}h</button>)}</div><div className="flex gap-2"><input type="number" min="0.5" max="24" step="0.5" value={customHours} onChange={event => setCustomHours(event.target.value)} placeholder="Custom hours..." className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm" /><button onClick={handleCustomLog} className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">Save</button></div>{logs[selectedDate] && <button onClick={handleRemove} className="text-xs text-red-400">✕ Remove log for this day</button>}</div>}

      <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Pay cycle settings</p><div className="flex items-center justify-between text-sm"><span className="text-gray-500">{cycle.startDate} - {cycle.endDate}</span><button onClick={openEditJob} className="text-blue-500">Edit dates</button></div></div>
    </div>
  )
}
