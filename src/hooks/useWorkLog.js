import { useEffect, useState } from 'react'

const STORAGE_KEY = 'worklog'

function getToday() {
  return new Date().toISOString().slice(0, 10)
}

function formatLocalDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function getMonthStart(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`
}

function getMonthEnd(date = new Date()) {
  return formatLocalDate(new Date(date.getFullYear(), date.getMonth() + 1, 0))
}

function createJob({ name = 'Main job', hourlyRate = 1200, logs = {}, payCycle } = {}) {
  const now = new Date()
  return {
    id: `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name,
    hourlyRate,
    logs,
    payCycle: payCycle || {
      startDate: getMonthStart(now),
      endDate: getMonthEnd(now),
      payDate: getMonthEnd(now),
    },
  }
}

function normalizeJob(job) {
  return {
    ...job,
    id: job.id || `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: job.name || 'Untitled job',
    hourlyRate: Number(job.hourlyRate) > 0 ? Number(job.hourlyRate) : 1200,
    logs: job.logs && typeof job.logs === 'object' && !Array.isArray(job.logs) ? job.logs : {},
    payCycle: {
      startDate: job.payCycle?.startDate || getMonthStart(),
      endDate: job.payCycle?.endDate || getMonthEnd(),
      payDate: job.payCycle?.payDate || getMonthEnd(),
    },
  }
}

function getInitialData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null

    if (parsed && Array.isArray(parsed.jobs)) {
      const jobs = parsed.jobs.map(normalizeJob)
      return { jobs: jobs.length ? jobs : [createJob()] }
    }

    if (parsed && typeof parsed === 'object') {
      return {
        jobs: [createJob({
          name: 'Main job',
          hourlyRate: parsed.settings?.hourlyRate,
          logs: parsed.logs,
        })],
      }
    }
  } catch {
    return { jobs: [createJob()] }
  }

  return { jobs: [createJob()] }
}

export default function useWorkLog() {
  const [data, setData] = useState(getInitialData)
  const [selectedJobId, setSelectedJobId] = useState(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const jobs = data.jobs
  const selectedJob = jobs.find(job => job.id === selectedJobId) || jobs[0]
  const today = getToday()

  function addJob(details) {
    const newJob = createJob(details)
    setData(prev => ({ jobs: [...prev.jobs, newJob] }))
    setSelectedJobId(newJob.id)
  }

  function updateJob(jobId, details) {
    setData(prev => ({
      jobs: prev.jobs.map(job => job.id === jobId ? normalizeJob({ ...job, ...details }) : job),
    }))
  }

  function removeJob(jobId) {
    if (jobs.length === 1) return
    if (jobId === selectedJob?.id) {
      const nextJob = jobs.find(job => job.id !== jobId)
      setSelectedJobId(nextJob?.id)
    }
    setData(prev => ({ jobs: prev.jobs.filter(job => job.id !== jobId) }))
  }

  function logHoursForDate(dateStr, hours) {
    setData(prev => ({
      jobs: prev.jobs.map(job => job.id === selectedJob.id
        ? { ...job, logs: { ...job.logs, [dateStr]: hours } }
        : job),
    }))
  }

  function removeLog(dateStr) {
    setData(prev => ({
      jobs: prev.jobs.map(job => {
        if (job.id !== selectedJob.id) return job
        const logs = { ...job.logs }
        delete logs[dateStr]
        return { ...job, logs }
      }),
    }))
  }

  function setHourlyRate(rate) {
    updateJob(selectedJob.id, { hourlyRate: rate })
  }

  function updatePayCycle(payCycle) {
    updateJob(selectedJob.id, { payCycle })
  }

  function getSummary(job, startDate, endDate) {
    let totalHours = 0
    Object.entries(job.logs).forEach(([date, hours]) => {
      if (date >= startDate && date <= endDate) totalHours += Number(hours) || 0
    })
    return { totalHours, totalPay: totalHours * job.hourlyRate }
  }

  function getMonthSummary(year, month) {
    return getSummary(
      selectedJob,
      `${year}-${String(month).padStart(2, '0')}-01`,
      getMonthEnd(new Date(year, month - 1, 1)),
    )
  }

  return {
    jobs,
    selectedJob,
    selectedJobId: selectedJob?.id,
    selectJob: setSelectedJobId,
    addJob,
    updateJob,
    removeJob,
    logs: selectedJob?.logs || {},
    hourlyRate: selectedJob?.hourlyRate || 0,
    payCycle: selectedJob?.payCycle,
    today,
    logHoursForDate,
    removeLog,
    setHourlyRate,
    updatePayCycle,
    getSummary,
    getMonthSummary,
  }
}
