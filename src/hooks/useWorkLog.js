import { useState, useEffect } from 'react'

const STORAGE_KEY = 'worklog'

function getInitialData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return { settings: { hourlyRate: 1200 }, logs: {} }
}

export default function useWorkLog() {
  const [data, setData] = useState(getInitialData)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const today = new Date().toISOString().slice(0, 10) // "2026-06-03"

  function logHours(hours) {
    setData(prev => ({
      ...prev,
      logs: { ...prev.logs, [today]: hours }
    }))
  }

  function logHoursForDate(dateStr, hours) {
    setData(prev => ({
      ...prev,
      logs: { ...prev.logs, [dateStr]: hours }
    }))
  }

  function removeLog(dateStr) {
    setData(prev => {
      const logs = { ...prev.logs }
      delete logs[dateStr]
      return { ...prev, logs }
    })
  }

  function setHourlyRate(rate) {
    setData(prev => ({
      ...prev,
      settings: { ...prev.settings, hourlyRate: rate }
    }))
  }

  // Tính tổng giờ + lương trong 1 tháng
  function getMonthSummary(year, month) {
    let totalHours = 0
    Object.entries(data.logs).forEach(([date, hours]) => {
      const d = new Date(date)
      if (d.getFullYear() === year && d.getMonth() + 1 === month) {
        totalHours += hours
      }
    })
    return {
      totalHours,
      totalPay: totalHours * data.settings.hourlyRate
    }
  }

  return {
    logs: data.logs,
    hourlyRate: data.settings.hourlyRate,
    today,
    logHours,
    logHoursForDate,
    removeLog,
    setHourlyRate,
    getMonthSummary,
  }
}