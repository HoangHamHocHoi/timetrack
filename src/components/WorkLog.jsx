import { useState } from 'react'
import useWorkLog from '../hooks/useWorkLog'

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate()
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month - 1, 1).getDay()
}

function formatDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function dateToMidnight(date) {
  return new Date(`${date}T00:00:00`)
}

function daysUntil(date) {
  return Math.ceil((dateToMidnight(date) - dateToMidnight(formatDate(new Date()))) / 86400000)
}

function getDefaultJobDates() {
  return { name: '', hourlyRate: 1200 }
}

export default function WorkLog() {
  const {
    jobs, selectedJobId, selectJob, addJob, updateJob, removeJob,
    payCycle, cycleDates, updatePayCycle, today, getDayShifts, addShift, removeShift, getSummary,
  } = useWorkLog()
  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1)
  const [selectedDate, setSelectedDate] = useState(null)
  const [shiftForm, setShiftForm] = useState({ jobId: selectedJobId, hours: '', location: '' })
  const [showJobForm, setShowJobForm] = useState(false)
  const [editingJob, setEditingJob] = useState(false)
  const [jobForm, setJobForm] = useState(getDefaultJobDates)
  const [showCycleForm, setShowCycleForm] = useState(false)
  const [cycleForm, setCycleForm] = useState(payCycle)

  const cycleSummary = getSummary(cycleDates.startDate, cycleDates.endDate)
  const daysToPay = daysUntil(cycleDates.payDate)
  const cells = []
  for (let index = 0; index < getFirstDayOfMonth(viewYear, viewMonth); index++) cells.push(null)
  for (let day = 1; day <= getDaysInMonth(viewYear, viewMonth); day++) cells.push(day)
  const selectedShifts = selectedDate ? getDayShifts(selectedDate) : []

  function openNewJob() {
    setJobForm(getDefaultJobDates())
    setEditingJob(false)
    setShowJobForm(true)
  }

  function openEditJob() {
    const job = jobs.find(item => item.id === selectedJobId) || jobs[0]
    setJobForm({ name: job.name, hourlyRate: job.hourlyRate })
    setEditingJob(true)
    setShowJobForm(true)
  }

  function saveJob() {
    if (!jobForm.name.trim() || Number(jobForm.hourlyRate) <= 0) return
    const details = { name: jobForm.name.trim(), hourlyRate: Number(jobForm.hourlyRate) }
    if (editingJob) updateJob(selectedJobId, details)
    else addJob(details)
    setShowJobForm(false)
  }

  function selectDate(date) {
    if (dateToMidnight(date) > dateToMidnight(today)) return
    setSelectedDate(date === selectedDate ? null : date)
    setShiftForm(prev => ({ ...prev, jobId: selectedJobId || jobs[0]?.id, hours: '', location: '' }))
  }

  function saveShift() {
    const hours = Number(shiftForm.hours)
    if (!selectedDate || !shiftForm.jobId || hours <= 0 || hours > 24) return
    addShift(selectedDate, shiftForm)
    setShiftForm(prev => ({ ...prev, hours: '', location: '' }))
  }

  function saveCycle() {
    updatePayCycle(cycleForm)
    setShowCycleForm(false)
  }

  function previousMonth() {
    if (viewMonth === 1) { setViewYear(year => year - 1); setViewMonth(12) }
    else setViewMonth(month => month - 1)
  }

  function nextMonth() {
    if (viewMonth === 12) { setViewYear(year => year + 1); setViewMonth(1) }
    else setViewMonth(month => month + 1)
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-sm p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div><p className="text-xs text-gray-400 uppercase tracking-wide">Jobs</p><select value={selectedJobId} onChange={event => selectJob(event.target.value)} className="mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm font-semibold text-gray-700">{jobs.map(job => <option key={job.id} value={job.id}>{job.name} · ¥{job.hourlyRate.toLocaleString()}/h</option>)}</select></div>
          <div className="flex gap-2"><button onClick={openEditJob} className="px-3 py-2 text-xs text-blue-600 bg-blue-50 rounded-lg">Edit</button><button onClick={openNewJob} className="px-3 py-2 text-xs text-white bg-blue-500 rounded-lg">+ Job</button></div>
        </div>
        {jobs.length > 1 && <button onClick={() => window.confirm('Remove this job?') && removeJob(selectedJobId)} className="text-xs text-red-400">Remove selected job</button>}
      </div>

      {showJobForm && <div className="bg-white rounded-xl shadow-sm p-4 space-y-3"><div className="flex justify-between"><h2 className="font-semibold">{editingJob ? 'Edit job' : 'Add a job'}</h2><button onClick={() => setShowJobForm(false)}>✕</button></div><input value={jobForm.name} onChange={event => setJobForm(prev => ({ ...prev, name: event.target.value }))} placeholder="Job name" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" /><label className="block text-xs text-gray-500">Hourly rate<input type="number" min="1" value={jobForm.hourlyRate} onChange={event => setJobForm(prev => ({ ...prev, hourlyRate: event.target.value }))} className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" /></label><div className="flex gap-2"><button onClick={saveJob} className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">Save</button><button onClick={() => setShowJobForm(false)} className="px-4 py-2 bg-gray-100 rounded-lg text-sm">Cancel</button></div></div>}

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 grid grid-cols-2 gap-4"><div><p className="text-xs text-blue-400 uppercase tracking-wide">Current pay period</p><p className="text-sm font-semibold text-blue-700">{cycleDates.startDate} to {cycleDates.endDate}</p><p className="text-2xl font-bold text-blue-700 mt-1">{cycleSummary.totalHours}h</p><p className="text-xs text-blue-500">¥{cycleSummary.totalPay.toLocaleString()} estimated</p></div><div className="text-right"><p className="text-xs text-blue-400 uppercase tracking-wide">Next pay date</p><p className="text-lg font-bold text-blue-700">{cycleDates.payDate}</p><p className="text-sm text-blue-600 mt-1">{daysToPay < 0 ? 'Pay date passed' : daysToPay === 0 ? 'Payment is due today' : `${daysToPay} days left`}</p></div></div>

      <div className="bg-white rounded-xl shadow-sm p-4"><div className="flex items-center justify-between mb-3"><button onClick={previousMonth} className="p-1 hover:bg-gray-100 rounded-lg">◀</button><span className="font-semibold">{viewYear} / {String(viewMonth).padStart(2, '0')}</span><button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded-lg">▶</button></div><div className="grid grid-cols-7 mb-1">{DAY_LABELS.map(day => <div key={day} className="text-center text-xs text-gray-400 py-1">{day}</div>)}</div><div className="grid grid-cols-7 gap-1">{cells.map((day, index) => { if (!day) return <div key={`empty-${index}`} />; const date = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`; const shifts = getDayShifts(date); const isFuture = dateToMidnight(date) > dateToMidnight(today); return <button key={date} disabled={isFuture} onClick={() => selectDate(date)} className={`min-h-16 rounded-lg p-1 flex flex-col items-center justify-start text-sm ${isFuture ? 'opacity-30' : 'hover:bg-gray-100 text-gray-700'} ${date === selectedDate ? 'ring-2 ring-blue-400 bg-blue-50' : ''} ${date === today ? 'border border-blue-300' : ''}`}><span className="text-xs">{day}</span>{shifts.map(shift => <span key={shift.id} className="w-full truncate mt-0.5 rounded bg-blue-500 px-1 text-[9px] text-white" title={`${shift.jobName} · ${shift.hours}h · ${shift.location || 'No location'}`}>{shift.hours}h {shift.location || shift.jobName}</span>)}</button> })}</div></div>

      {selectedDate && <div className="bg-white rounded-xl shadow-sm p-4 space-y-3"><div className="flex items-center justify-between"><p className="font-semibold text-gray-700">Shifts on {selectedDate}</p><span className="text-xs text-gray-400">{selectedShifts.length} shift{selectedShifts.length === 1 ? '' : 's'}</span></div>{selectedShifts.length > 0 && <div className="space-y-2">{selectedShifts.map(shift => <div key={shift.id} className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-sm"><div><p className="font-medium text-gray-700">{shift.jobName} · {shift.hours}h</p><p className="text-xs text-gray-400">{shift.location || 'No location'}</p></div><button onClick={() => removeShift(selectedDate, shift.id)} className="text-xs text-red-400">Remove</button></div>)}</div>}<div className="border-t pt-3 space-y-2"><p className="text-xs text-gray-500 uppercase tracking-wide">Add another shift</p><div className="grid grid-cols-1 sm:grid-cols-3 gap-2"><select value={shiftForm.jobId} onChange={event => setShiftForm(prev => ({ ...prev, jobId: event.target.value }))} className="border border-gray-200 rounded-lg px-2 py-2 text-sm">{jobs.map(job => <option key={job.id} value={job.id}>{job.name}</option>)}</select><input type="number" min="0.5" max="24" step="0.5" value={shiftForm.hours} onChange={event => setShiftForm(prev => ({ ...prev, hours: event.target.value }))} placeholder="Hours" className="border border-gray-200 rounded-lg px-2 py-2 text-sm" /><input value={shiftForm.location} onChange={event => setShiftForm(prev => ({ ...prev, location: event.target.value }))} placeholder="Work location" className="border border-gray-200 rounded-lg px-2 py-2 text-sm" /></div><button onClick={saveShift} className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">Add shift</button></div></div>}

      <div className="bg-white rounded-xl shadow-sm p-4"><div className="flex items-center justify-between"><div><p className="text-xs text-gray-400 uppercase tracking-wide">Recurring pay cycle</p><p className="text-sm text-gray-600">Start day {payCycle.startDay} · End day {payCycle.endDay} · Pay day {payCycle.payDay}</p></div><button onClick={() => { setCycleForm(payCycle); setShowCycleForm(value => !value) }} className="text-sm text-blue-500">Edit days</button></div>{showCycleForm && <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2"><label className="text-xs text-gray-500">Start day<input type="number" min="1" max="31" value={cycleForm.startDay} onChange={event => setCycleForm(prev => ({ ...prev, startDay: event.target.value }))} className="mt-1 w-full border border-gray-200 rounded-lg px-2 py-2" /></label><label className="text-xs text-gray-500">End day<input type="number" min="1" max="31" value={cycleForm.endDay} onChange={event => setCycleForm(prev => ({ ...prev, endDay: event.target.value }))} className="mt-1 w-full border border-gray-200 rounded-lg px-2 py-2" /></label><label className="text-xs text-gray-500">Pay day<input type="number" min="1" max="31" value={cycleForm.payDay} onChange={event => setCycleForm(prev => ({ ...prev, payDay: event.target.value }))} className="mt-1 w-full border border-gray-200 rounded-lg px-2 py-2" /></label><button onClick={saveCycle} className="sm:col-span-3 px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">Save pay cycle</button></div>}</div>
    </div>
  )
}
