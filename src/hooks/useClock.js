import { useState, useEffect } from 'react'

export default function useClock() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  const dayName = days[now.getDay()]
  const date = now.toLocaleDateString('en-GB') // DD/MM/YYYY
  const time = now.toLocaleTimeString('en-GB') // HH:MM:SS

  return { dayName, date, time }
}