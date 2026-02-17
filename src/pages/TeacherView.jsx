import React, { useState } from 'react';
import { Eye, User } from 'lucide-react';
import { getTeacherTimetable } from '../services/timetableService';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const TeacherView = ({ appData }) => {
  const [selectedTeacher, setSelectedTeacher] = useState('');

  const latestTimetable = appData.latestTimetable;

  const getTeacherSchedule = () => {
    if (!selectedTeacher || !latestTimetable) return null;

    const teacherSchedule = getTeacherTimetable(
      selectedTeacher,
      latestTimetable.timetables,
      latestTimetable.config.workingDays,
      latestTimetable.config.periodsPerDay
    );

    return teacherSchedule;
  };

  const renderTimetable = () => {
    const schedule = getTeacherSchedule();
    if (!schedule || !latestTimetable) return null;

    const days = DAYS.slice(0, latestTimetable.config.workingDays);

    return (
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-r from-purple-50 to-purple-100 px-6 py-4 border-b border-purple-200">
          <h3 className="text-lg font-semibold text-purple-900">
            Weekly Schedule for {selectedTeacher}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 px-4 py-3 text-left font-semibold text-slate-700">
                  Period
                </th>
                {days.map(day => (
                  <th key={day} className="border border-slate-300 px-4 py-3 text-center font-semibold text-slate-700">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: latestTimetable.config.periodsPerDay }).map((_, periodIdx) => (
                <tr key={periodIdx} className="hover:bg-slate-50">
                  <td className="border border-slate-300 px-4 py-3 font-semibold bg-slate-50">
                    Period {periodIdx + 1}
                  </td>
                  {days.map(day => {
                    const entry = schedule[day][periodIdx];
                    return (
                      <td key={day} className={`border border-slate-300 p-2 ${entry ? 'bg-gradient-to-br from-purple-50 to-purple-100' : 'bg-white'}`}>
                        {entry ? (
                          <div className="text-center">
                            <div className="font-semibold text-slate-900 text-sm mb-1">
                              {entry.subject}
                            </div>
                            <div className="text-xs text-purple-700 font-medium">
                              {entry.className}
                            </div>
                          </div>
                        ) : (
                          <div className="text-center text-slate-400 text-sm">Free</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // Calculate statistics
  const getTeacherStats = () => {
    const schedule = getTeacherSchedule();
    if (!schedule) return null;

    let totalPeriods = 0;
    let busyPeriods = 0;
    const classesTaught = new Set();

    for (const day in schedule) {
      schedule[day].forEach(entry => {
        totalPeriods++;
        if (entry) {
          busyPeriods++;
          classesTaught.add(entry.className);
        }
      });
    }

    return {
      totalPeriods,
      busyPeriods,
      freePeriods: totalPeriods - busyPeriods,
      utilizationRate: ((busyPeriods / totalPeriods) * 100).toFixed(1),
      classesTaught: classesTaught.size
    };
  };

  const stats = getTeacherStats();

  return (
    <div className="p-8 page-transition max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-slate-900 mb-2 flex items-center gap-3">
          <Eye className="w-9 h-9 text-primary-600" />
          Teacher View
        </h1>
        <p className="text-slate-600">
          View individual teacher schedules across all classes
        </p>
      </div>

      {!latestTimetable ? (
        <div className="card p-12 text-center">
          <Eye className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 text-lg mb-2">No timetable available</p>
          <p className="text-slate-400 text-sm">Generate a timetable first to view teacher schedules</p>
        </div>
      ) : appData.teachers.length === 0 ? (
        <div className="card p-12 text-center">
          <User className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 text-lg mb-2">No teachers available</p>
          <p className="text-slate-400 text-sm">Add teachers to view their schedules</p>
        </div>
      ) : (
        <>
          {/* Teacher Selector */}
          <div className="card p-6 mb-6">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Select Teacher
            </label>
            <select
              value={selectedTeacher}
              onChange={(e) => setSelectedTeacher(e.target.value)}
              className="input max-w-md"
            >
              <option value="">-- Select a teacher --</option>
              {appData.teachers.map(teacher => (
                <option key={teacher.id} value={teacher.name}>{teacher.name}</option>
              ))}
            </select>
          </div>

          {selectedTeacher && stats && (
            <>
              {/* Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="card p-4">
                  <div className="text-sm text-slate-600 mb-1">Total Periods</div>
                  <div className="text-2xl font-bold text-slate-900">{stats.totalPeriods}</div>
                </div>
                <div className="card p-4">
                  <div className="text-sm text-slate-600 mb-1">Busy Periods</div>
                  <div className="text-2xl font-bold text-purple-600">{stats.busyPeriods}</div>
                </div>
                <div className="card p-4">
                  <div className="text-sm text-slate-600 mb-1">Free Periods</div>
                  <div className="text-2xl font-bold text-green-600">{stats.freePeriods}</div>
                </div>
                <div className="card p-4">
                  <div className="text-sm text-slate-600 mb-1">Classes Taught</div>
                  <div className="text-2xl font-bold text-slate-900">{stats.classesTaught}</div>
                </div>
              </div>

              {/* Timetable */}
              {renderTimetable()}
            </>
          )}
        </>
      )}
    </div>
  );
};

export default TeacherView;
