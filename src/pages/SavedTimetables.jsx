import React, { useState } from 'react';
import { Save, Trash2, Calendar, Eye, X } from 'lucide-react';
import { deleteTimetable } from '../services/firebaseService';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const SavedTimetables = ({ appData, reloadData }) => {
  const [viewingTimetable, setViewingTimetable] = useState(null);
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleDelete = async (timetableId) => {
    if (!confirm('Are you sure you want to delete this timetable?')) {
      return;
    }

    setLoading(true);
    setMessage(null);

    const result = await deleteTimetable(timetableId);

    if (result.success) {
      setMessage({ type: 'success', text: 'Timetable deleted successfully!' });
      setViewingTimetable(null);
      await reloadData();
    } else {
      setMessage({ type: 'error', text: `Delete failed: ${result.error}` });
    }

    setLoading(false);
  };

  const handleView = (timetable) => {
    setViewingTimetable(timetable);
    if (timetable.classes && timetable.classes.length > 0) {
      setSelectedClass(timetable.classes[0]);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown date';
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderTimetableView = () => {
    if (!viewingTimetable || !selectedClass) return null;

    const timetable = viewingTimetable.timetables[selectedClass];
    const days = DAYS.slice(0, viewingTimetable.config.workingDays);

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
        <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-gradient-to-r from-primary-600 to-primary-500 text-white p-6 flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-display font-bold">Timetable Details</h2>
              <p className="text-primary-100 text-sm mt-1">
                Generated on {formatDate(viewingTimetable.timestamp)}
              </p>
            </div>
            <button
              onClick={() => setViewingTimetable(null)}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6">
            {/* Class Selector */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Select Class
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="input max-w-md"
              >
                {viewingTimetable.classes.map(className => (
                  <option key={className} value={className}>{className}</option>
                ))}
              </select>
            </div>

            {/* Timetable */}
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
                  {Array.from({ length: viewingTimetable.config.periodsPerDay }).map((_, periodIdx) => (
                    <tr key={periodIdx} className="hover:bg-slate-50">
                      <td className="border border-slate-300 px-4 py-3 font-semibold bg-slate-50">
                        Period {periodIdx + 1}
                      </td>
                      {days.map(day => {
                        const entry = timetable[day][periodIdx];
                        return (
                          <td key={day} className={`border border-slate-300 p-2 ${entry ? 'bg-gradient-to-br from-primary-50 to-primary-100' : 'bg-white'}`}>
                            {entry ? (
                              <div className="text-center">
                                <div className="font-semibold text-slate-900 text-sm mb-1">
                                  {entry.subject}
                                </div>
                                <div className="text-xs text-slate-600">
                                  {entry.teacher}
                                </div>
                              </div>
                            ) : (
                              <div className="text-center text-slate-400 text-sm">-</div>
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
        </div>
      </div>
    );
  };

  return (
    <div className="p-8 page-transition max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-slate-900 mb-2 flex items-center gap-3">
          <Save className="w-9 h-9 text-primary-600" />
          Saved Timetables
        </h1>
        <p className="text-slate-600">
          View and manage your generated timetables
        </p>
      </div>

      {/* Message */}
      {message && (
        <div className={`rounded-lg p-4 mb-6 ${
          message.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      {/* Timetables List */}
      {appData.savedTimetables.length === 0 ? (
        <div className="card p-12 text-center">
          <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 text-lg mb-2">No saved timetables yet</p>
          <p className="text-slate-400 text-sm">Generate and save your first timetable</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {appData.savedTimetables.map((timetable) => (
            <div key={timetable.id} className="card p-6 hover:shadow-lg transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Timetable #{timetable.id.slice(0, 8)}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {formatDate(timetable.timestamp)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(timetable.id)}
                  disabled={loading}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete timetable"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Classes:</span>
                  <span className="font-semibold text-slate-900">{timetable.stats?.totalClasses || 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Total Slots:</span>
                  <span className="font-semibold text-slate-900">{timetable.stats?.totalSlots || 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Utilization:</span>
                  <span className="font-semibold text-green-600">{timetable.stats?.utilizationRate || 0}%</span>
                </div>
              </div>

              <button
                onClick={() => handleView(timetable)}
                className="btn btn-primary w-full flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" />
                View Timetable
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {viewingTimetable && renderTimetableView()}
    </div>
  );
};

export default SavedTimetables;
