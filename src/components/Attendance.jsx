import { useState } from 'react'
import useAttendance from '../hooks/useAttendance'
import AddSubjectModal from './AddSubjectModal'
import SubjectCard from './SubjectCard'

export default function Attendance() {
  const { subjects, today, addSubject, updateSubject, removeSubject, toggleAbsence, getSubjectStats, isTodayScheduled } = useAttendance()
  const [showModal, setShowModal] = useState(false)
  const [editingSubject, setEditingSubject] = useState(null)
  const todaySubjects = subjects.filter(s => isTodayScheduled(s))
  return (
    
    <div className="space-y-4">
      {todaySubjects.length > 0 && (
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
        <p className="text-xs text-blue-400 uppercase tracking-wide mb-2">Today's Classes</p>
        <div className="space-y-1">
          {todaySubjects.map(s => {
            const todayDay = new Date().getDay()
            const sched = s.schedule.find(sc => sc.day === todayDay)
            const isAbsent = s.absences.includes(today)
            return (
              <div key={s.id} className="flex items-center justify-between">
                <span className="text-sm font-medium text-blue-700">{s.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-blue-400">Period {sched?.periods.join(', ')}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                    ${isAbsent ? 'bg-red-100 text-red-500' : 'bg-green-100 text-green-600'}`}>
                    {isAbsent ? 'Absent' : 'Present'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )}
      {/* Header row */}
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-700">My Subjects</h2>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-sm font-medium transition-colors"
        >
          + Add Subject
        </button>
      </div>

      {/* Subject list */}
      {subjects.length === 0 ? (
        <div className="text-center text-gray-400 mt-20 space-y-2">
          <p className="text-4xl">📚</p>
          <p className="text-sm">No subjects yet. Add one to get started!</p>
        </div>
      ) : (
        subjects.map(subject => (
          <SubjectCard
            key={subject.id}
            subject={subject}
            stats={getSubjectStats(subject)}
            isScheduledToday={isTodayScheduled(subject)}
            today={today}
            onToggleAbsence={toggleAbsence}
            onRemove={removeSubject}
            onEdit={subjectToEdit => setEditingSubject(subjectToEdit)}
          />
        ))
      )}

      {showModal && (
        <AddSubjectModal
          onAdd={addSubject}
          onClose={() => setShowModal(false)}
        />
      )}

      {editingSubject && (
        <AddSubjectModal
          subject={editingSubject}
          onSave={updateSubject}
          onClose={() => setEditingSubject(null)}
        />
      )}
    </div>
  )
}