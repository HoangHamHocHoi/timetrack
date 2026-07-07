import { useState } from 'react'
import useClock from './hooks/useClock'
import WorkLog from './components/WorkLog'
import Attendance from './components/Attendance'

export default function App() {
  const [activeTab, setActiveTab] = useState('work')
  const { dayName, date, time } = useClock()

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="bg-white shadow-sm px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-0 justify-between">
        <h1 className="text-lg font-bold tracking-tight">⏱ TimeTrack</h1>
        <div className="text-xs sm:text-sm text-gray-400 sm:text-gray-500">
          📅 {dayName}, {date} — {time}
        </div>
      </header>

      <div className="flex border-b bg-white">
        <button
          onClick={() => setActiveTab('work')}
          className={`flex-1 py-3 text-sm font-medium transition-colors
            ${activeTab === 'work'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
            }`}
        >
          💼 Work Log
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex-1 py-3 text-sm font-medium transition-colors
            ${activeTab === 'attendance'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
            }`}
        >
          📚 Attendance
        </button>
      </div>

      <main className="max-w-2xl mx-auto p-4">
        {activeTab === 'work' && <WorkLog />}
        {activeTab === 'attendance' && <Attendance />}
      </main>
    </div>
  )
}