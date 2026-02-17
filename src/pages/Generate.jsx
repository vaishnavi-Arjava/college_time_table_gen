import React, { useState } from 'react';
import { Sparkles, Save, Download, AlertCircle, CheckCircle, TrendingUp } from 'lucide-react';
import { generateTimetable } from '../services/timetableService';
import { saveTimetable } from '../services/firebaseService';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const Generate = ({ appData, updateAppData, reloadData }) => {
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState(null);
  const [selectedClass, setSelectedClass] = useState('');

  const handleGenerate = async () => {
    setGenerating(true);
    setMessage(null);
    setResult(null);

    try {
      const generationResult = generateTimetable(
        appData.classes,
        appData.subjects,
        appData.teachers,
        appData.config
      );

      if (generationResult.success) {
        setResult(generationResult);
        setMessage({ type: 'success', text: 'Timetable generated successfully!' });
        if (appData.classes.length > 0) {
          setSelectedClass(appData.classes[0].name);
        }
      } else {
        setMessage({ type: 'error', text: generationResult.error });
      }
    } catch (error) {
      setMessage({ type: 'error', text: `Generation failed: ${error.message}` });
    }

    setGenerating(false);
  };

  const handleSave = async () => {
    if (!result) return;

    setSaving(true);
    setMessage(null);

    const timetableData = {
      timetables: result.timetables,
      teacherSchedule: result.teacherSchedule,
      stats: result.stats,
      config: appData.config,
      classes: appData.classes.map(c => c.name),
      timestamp: result.timestamp
    };

    const saveResult = await saveTimetable(timetableData);

    if (saveResult.success) {
      setMessage({ type: 'success', text: 'Timetable saved successfully!' });
      await reloadData();
    } else {
      setMessage({ type: 'error', text: `Save failed: ${saveResult.error}` });
    }

    setSaving(false);
  };

  const handleDownload = () => {
    if (!result) return;

    const data = JSON.stringify(result, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timetable_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderTimetable = () => {
    if (!result || !selectedClass) return null;

    const timetable = result.timetables[selectedClass];
    const days = DAYS.slice(0, appData.config.workingDays);

    return (
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-r from-primary-50 to-primary-100 px-6 py-4 border-b border-primary-200">
          <h3 className="text-lg font-semibold text-primary-900">
            Timetable for {selectedClass}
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
              {Array.from({ length: appData.config.periodsPerDay }).map((_, periodIdx) => (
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
    );
  };

  const canGenerate = appData.classes.length > 0 && appData.subjects.length > 0 && appData.teachers.length > 0;

  return (
    <div className="p-8 page-transition max-w-7xl">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-slate-900 mb-2 flex items-center gap-3">
          <Sparkles className="w-9 h-9 text-primary-600" />
          Generate Timetable
        </h1>
        <p className="text-slate-600">
          Automatically create optimized timetables using AI algorithms
        </p>
      </div>

      {/* Prerequisites Check */}
      {!canGenerate && (
        <div className="card p-6 mb-6 border-2 border-amber-300 bg-amber-50">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-amber-900 mb-2">Prerequisites Not Met</h3>
              <p className="text-amber-800 mb-3">
                Please complete the following before generating a timetable:
              </p>
              <ul className="space-y-1 text-sm text-amber-800">
                {appData.classes.length === 0 && <li>• Add at least one class</li>}
                {appData.teachers.length === 0 && <li>• Add at least one teacher</li>}
                {appData.subjects.length === 0 && <li>• Assign subjects to classes</li>}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Generation Controls */}
      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Algorithm Configuration</h2>
            <p className="text-sm text-slate-600">
              3-Phase Algorithm: Greedy Placement → Conflict Repair → Gap Optimization
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleGenerate}
              disabled={generating || !canGenerate}
              className="btn btn-primary flex items-center gap-2"
            >
              {generating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Timetable
                </>
              )}
            </button>
          </div>
        </div>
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

      {/* Results */}
      {result && (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="card p-4">
              <div className="text-sm text-slate-600 mb-1">Total Classes</div>
              <div className="text-2xl font-bold text-slate-900">{result.stats.totalClasses}</div>
            </div>
            <div className="card p-4">
              <div className="text-sm text-slate-600 mb-1">Total Slots</div>
              <div className="text-2xl font-bold text-slate-900">{result.stats.totalSlots}</div>
            </div>
            <div className="card p-4">
              <div className="text-sm text-slate-600 mb-1">Utilization</div>
              <div className="text-2xl font-bold text-green-600">{result.stats.utilizationRate}%</div>
            </div>
            <div className="card p-4">
              <div className="text-sm text-slate-600 mb-1">Avg Gaps/Day</div>
              <div className="text-2xl font-bold text-slate-900">{result.stats.averageGapsPerDay}</div>
            </div>
          </div>

          {/* Save Controls */}
          <div className="flex gap-3 mb-6">
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn btn-primary flex items-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Timetable
                </>
              )}
            </button>
            <button
              onClick={handleDownload}
              className="btn btn-secondary flex items-center gap-2"
            >
              <Download className="w-5 h-5" />
              Download JSON
            </button>
          </div>

          {/* Class Selector */}
          <div className="card p-6 mb-6">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              View Timetable for Class
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="input max-w-md"
            >
              {appData.classes.map(cls => (
                <option key={cls.id} value={cls.name}>{cls.name}</option>
              ))}
            </select>
          </div>

          {/* Timetable Display */}
          {renderTimetable()}
        </>
      )}
    </div>
  );
};

export default Generate;
