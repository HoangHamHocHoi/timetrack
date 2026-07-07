import { useState, useEffect } from 'react'

const STORAGE_KEY = 'attendance'

function getInitialData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return { subjects: [] }
}

export default function useAttendance() {
  const [data, setData] = useState(getInitialData)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const today = new Date().toISOString().slice(0, 10)

  function addSubject(subject) {
    const newSubject = {
      ...subject,
      id: `sub_${Date.now()}`,
      absences: []
    }
    setData(prev => ({ subjects: [...prev.subjects, newSubject] }))
  }

  function removeSubject(id) {
    setData(prev => ({ subjects: prev.subjects.filter(s => s.id !== id) }))
  }

  function toggleAbsence(subjectId, dateStr) {
    setData(prev => ({
      subjects: prev.subjects.map(s => {
        if (s.id !== subjectId) return s
        const already = s.absences.includes(dateStr)
        return {
          ...s,
          absences: already
            ? s.absences.filter(d => d !== dateStr)
            : [...s.absences, dateStr]
        }
      })
    }))
  }

  // Tính số buổi học trong khoảng startDate - endDate theo schedule
  function countTotalSessions(subject) {
    const start = new Date(subject.startDate)
    const end = new Date(subject.endDate)
    let count = 0
    const cur = new Date(start)
    const scheduledDays = subject.schedule.map(s => s.day)
    while (cur <= end) {
      if (scheduledDays.includes(cur.getDay())) count++
      cur.setDate(cur.getDate() + 1)
    }
    return count
  }

  function getSubjectStats(subject) {
    const totalSessions = countTotalSessions(subject)
    const absenceCount = subject.absences.length
    const attendanceCount = totalSessions - absenceCount
    const attendanceRate = totalSessions > 0
      ? Math.round((attendanceCount / totalSessions) * 100)
      : 100
    const remainingAbsences = subject.maxAbsent - absenceCount

    return { totalSessions, absenceCount, attendanceCount, attendanceRate, remainingAbsences }
  }

  // Hôm nay có lịch môn này không
  function isTodayScheduled(subject) {
    const todayDay = new Date().getDay()
    return subject.schedule.some(s => s.day === todayDay)
  }

  return {
    subjects: data.subjects,
    today,
    addSubject,
    removeSubject,
    toggleAbsence,
    getSubjectStats,
    isTodayScheduled,
  }
}