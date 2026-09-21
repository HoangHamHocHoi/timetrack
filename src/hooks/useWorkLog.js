import { useEffect, useState } from 'react'

const STORAGE_KEY = 'worklog'
const DEFAULT_CYCLE = { startDay: 1, endDay: 31, payDay: 5 }

function formatDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

function clampDay(day) {
  return Math.min(31, Math.max(1, Number(day) || 1))
}

function normalizeCycle(cycle) {
  return {
    startDay: clampDay(cycle?.startDay ?? DEFAULT_CYCLE.startDay),
    endDay: clampDay(cycle?.endDay ?? DEFAULT_CYCLE.endDay),
    payDay: clampDay(cycle?.payDay ?? DEFAULT_CYCLE.payDay),
  }
}

function createShift(jobId, hours, location = '') {
  return {
    id: `shift_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    jobId,
    hours: Number(hours) || 0,
    location: location.trim(),
  }
}

function normalizeLogs(logs, jobId) {
  if (!logs || typeof logs !== 'object' || Array.isArray(logs)) return {}
  return Object.fromEntries(Object.entries(logs).map(([date, value]) => [
    date,
    Array.isArray(value)
      ? value.map(shift => ({ ...shift, jobId: shift.jobId || jobId, hours: Number(shift.hours) || 0 }))
      : [createShift(jobId, value)],
  ]))
}

function normalizeJob(job) {
  return {
    ...job,
    id: job.id || `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: job.name || 'Untitled job',
    hourlyRate: Number(job.hourlyRate) > 0 ? Number(job.hourlyRate) : 1200,
    logs: normalizeLogs(job.logs, job.id),
  }
}

function createJob({ name = 'Main job', hourlyRate = 1200, logs = {} } = {}) {
  const id = `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
  return { id, name, hourlyRate: Number(hourlyRate) || 1200, logs: normalizeLogs(logs, id) }
}

function getInitialData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (parsed && Array.isArray(parsed.jobs)) {
      const jobs = parsed.jobs.map(normalizeJob)
      return { jobs: jobs.length ? jobs : [createJob()], payCycle: normalizeCycle(parsed.payCycle) }
    }
    if (parsed && typeof parsed === 'object') {
      return {
        jobs: [createJob({ name: 'Main job', hourlyRate: parsed.settings?.hourlyRate, logs: parsed.logs })],
        payCycle: { ...DEFAULT_CYCLE },
      }
    }
  } catch {
    return { jobs: [createJob()], payCycle: { ...DEFAULT_CYCLE } }
  }
  return { jobs: [createJob()], payCycle: { ...DEFAULT_CYCLE } }
}

function getCycleDates(cycle, reference = new Date()) {
  const year = reference.getFullYear()
  const month = reference.getMonth()
  const startDay = Math.min(cycle.startDay, daysInMonth(year, month))
  const endDay = Math.min(cycle.endDay, daysInMonth(year, month))
  let start = new Date(year, month, startDay)
  let end = new Date(year, month, endDay)

  if (cycle.startDay <= cycle.endDay) {
    if (reference.getDate() < startDay) {
      start = new Date(year, month - 1, Math.min(cycle.startDay, daysInMonth(year, month - 1)))
      end = new Date(year, month - 1, Math.min(cycle.endDay, daysInMonth(year, month - 1)))
    }
  } else if (reference.getDate() >= startDay) {
    end = new Date(year, month + 1, Math.min(cycle.endDay, daysInMonth(year, month + 1)))
  } else {
    start = new Date(year, month - 1, Math.min(cycle.startDay, daysInMonth(year, month - 1)))
  }

  let payDate = new Date(end.getFullYear(), end.getMonth(), Math.min(cycle.payDay, daysInMonth(end.getFullYear(), end.getMonth())))
  if (payDate <= end) payDate = new Date(end.getFullYear(), end.getMonth() + 1, Math.min(cycle.payDay, daysInMonth(end.getFullYear(), end.getMonth() + 1)))

  return { startDate: formatDate(start), endDate: formatDate(end), payDate: formatDate(payDate) }
}

export default function useWorkLog() {
  const [data, setData] = useState(getInitialData)
  const [selectedJobId, setSelectedJobId] = useState(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const jobs = data.jobs
  const selectedJob = jobs.find(job => job.id === selectedJobId) || jobs[0]
  const today = formatDate(new Date())
  const cycle = normalizeCycle(data.payCycle)

  function addJob(details) {
    const newJob = createJob(details)
    setData(prev => ({ ...prev, jobs: [...prev.jobs, newJob] }))
    setSelectedJobId(newJob.id)
  }

  function updateJob(jobId, details) {
    setData(prev => ({ ...prev, jobs: prev.jobs.map(job => job.id === jobId ? normalizeJob({ ...job, ...details }) : job) }))
  }

  function removeJob(jobId) {
    if (jobs.length === 1) return
    if (jobId === selectedJob?.id) setSelectedJobId(jobs.find(job => job.id !== jobId)?.id)
    setData(prev => ({ ...prev, jobs: prev.jobs.filter(job => job.id !== jobId) }))
  }

  function updatePayCycle(nextCycle) {
    setData(prev => ({ ...prev, payCycle: normalizeCycle(nextCycle) }))
  }

  function getDayShifts(date) {
    return jobs.flatMap(job => (job.logs[date] || []).map(shift => ({ ...shift, jobId: job.id, jobName: job.name, hourlyRate: job.hourlyRate })))
  }

  function addShift(date, { jobId, hours, location }) {
    const shift = createShift(jobId, hours, location)
    setData(prev => ({
      ...prev,
      jobs: prev.jobs.map(job => job.id === jobId ? { ...job, logs: { ...job.logs, [date]: [...(job.logs[date] || []), shift] } } : job),
    }))
  }

  function removeShift(date, shiftId) {
    setData(prev => ({
      ...prev,
      jobs: prev.jobs.map(job => ({ ...job, logs: { ...job.logs, [date]: (job.logs[date] || []).filter(shift => shift.id !== shiftId) } })),
    }))
  }

  function getSummary(startDate, endDate) {
    return getAllShifts().reduce((summary, shift) => {
      if (shift.date >= startDate && shift.date <= endDate) {
        summary.totalHours += shift.hours
        summary.totalPay += shift.hours * shift.hourlyRate
      }
      return summary
    }, { totalHours: 0, totalPay: 0 })
  }

  function getAllShifts() {
    return jobs.flatMap(job => Object.entries(job.logs).flatMap(([date, shifts]) => shifts.map(shift => ({ ...shift, date, jobName: job.name, hourlyRate: job.hourlyRate }))))
  }

  return {
    jobs,
    selectedJob,
    selectedJobId: selectedJob?.id,
    selectJob: setSelectedJobId,
    addJob,
    updateJob,
    removeJob,
    payCycle: cycle,
    cycleDates: getCycleDates(cycle),
    updatePayCycle,
    today,
    getDayShifts,
    addShift,
    removeShift,
    getSummary,
  }
}
