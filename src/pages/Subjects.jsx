import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Trash2, AlertCircle, CheckCircle } from 'lucide-react';
import { addSubject, updateSubject, deleteSubject } from '../services/firebaseService';

const Subjects = ({ appData, reloadData }) => {
  const [selectedClass, setSelectedClass] = useState('');
  const [newSubject, setNewSubject] = useState({ subject: '', teacher: '', hours: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const totalSlots = appData.config.workingDays * appData.config.periodsPerDay;

  useEffect(() => {
    if (appData.classes.length > 0 && !selectedClass) {
      setSelectedClass(appData.classes[0].id);
    }
  }, [appData.classes]);

  const getClassSubjects = (classId) => {
    return appData.subjects.filter(s => s.classId === classId);
  };

  const getTotalHours = (classId) => {
    return getClassSubjects(classId).reduce((sum, s) => sum + parseInt(s.hours), 0);
  };

  const getSelectedClassName = () => {
    const cls = appData.classes.find(c => c.id === selectedClass);
    return cls ? cls.name : '';
  };

  const handleAdd = async () => {
    if (!selectedClass) {
      setMessage({ type: 'error', text: 'Please select a class' });
      return;
    }

    if (!newSubject.subject.trim() || !newSubject.teacher || !newSubject.hours) {
      setMessage({ type: 'error', text: 'Please fill all fields' });
      return;
    }

    const hours = parseInt(newSubject.hours);
    if (isNaN(hours) || hours <= 0) {
      setMessage({ type: 'error', text: 'Hours must be a positive number' });
      return;
    }

    const currentTotal = getTotalHours(selectedClass);
    if (currentTotal + hours > totalSlots) {
      setMessage({ 
        type: 'error', 
        text: `Cannot add ${hours} hours. Would exceed total slots (${totalSlots}). Current: ${currentTotal}, Remaining: ${totalSlots - currentTotal}` 
      });
      return;
    }

    setLoading(true);
    setMessage(null);

    const subjectData = {
      classId: selectedClass,
      className: getSelectedClassName(),
      subject: newSubject.subject.trim(),
      teacher: newSubject.teacher,
      hours: hours
    };

    const result = await addSubject(subjectData);

    if (result.success) {
      setMessage({ type: 'success', text: 'Subject added successfully!' });
      setNewSubject({ subject: '', teacher: '', hours: '' });
      await reloadData();
    } else {
      setMessage({ type: 'error', text: `Error: ${result.error}` });
    }

    setLoading(false);
  };

  const handleDelete = async (subjectId) => {
    if (!confirm('Are you sure you want to delete this subject?')) {
      return;
    }

    setLoading(true);
    setMessage(null);

    const result = await deleteSubject(subjectId);

    if (result.success) {
      setMessage({ type: 'success', text: 'Subject deleted successfully!' });
      await reloadData();
    } else {
      setMessage({ type: 'error', text: `Error: ${result.error}` });
    }

    setLoading(false);
  };

  if (appData.classes.length === 0) {
    return (
      <div className="p-8 page-transition max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-display font-bold text-slate-900 mb-2 flex items-center gap-3">
            <BookOpen className="w-9 h-9 text-primary-600" />
            Subject Assignment
          </h1>
        </div>
        <div className="card p-12 text-center">
          <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 text-lg mb-2">No classes available</p>
          <p className="text-slate-400 text-sm">Please add classes first before assigning subjects</p>
        </div>
      </div>
    );
  }

  const currentTotal = getTotalHours(selectedClass);
  const remaining = totalSlots - currentTotal;
  const isComplete = currentTotal === totalSlots;

  return (
    <div className="p-8 page-transition max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-slate-900 mb-2 flex items-center gap-3">
          <BookOpen className="w-9 h-9 text-primary-600" />
          Subject Assignment
        </h1>
        <p className="text-slate-600">
          Assign subjects to teachers for each class
        </p>
      </div>

      {/* Class Selector */}
      <div className="card p-6 mb-6">
        <label className="block text-sm font-semibold text-slate-700 mb-2">
          Select Class
        </label>
        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          className="input"
        >
          {appData.classes.map(cls => (
            <option key={cls.id} value={cls.id}>{cls.name}</option>
          ))}
        </select>
      </div>

      {/* Hours Status */}
      <div className={`card p-6 mb-6 border-2 ${
        isComplete 
          ? 'border-green-300 bg-green-50' 
          : remaining < 0 
            ? 'border-red-300 bg-red-50'
            : 'border-yellow-300 bg-yellow-50'
      }`}>
        <div className="flex items-start gap-3">
          {isComplete ? (
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
          ) : (
            <AlertCircle className={`w-6 h-6 flex-shrink-0 ${remaining < 0 ? 'text-red-600' : 'text-yellow-600'}`} />
          )}
          <div className="flex-1">
            <h3 className={`font-semibold mb-2 ${
              isComplete ? 'text-green-900' : remaining < 0 ? 'text-red-900' : 'text-yellow-900'
            }`}>
              {isComplete 
                ? '✓ Hours Configuration Complete' 
                : remaining < 0 
                  ? '⚠ Hours Exceed Limit'
                  : '⚠ Incomplete Configuration'
              }
            </h3>
            <div className="space-y-1 text-sm">
              <p className={isComplete ? 'text-green-800' : remaining < 0 ? 'text-red-800' : 'text-yellow-800'}>
                <strong>Total Assigned:</strong> {currentTotal} hours
              </p>
              <p className={isComplete ? 'text-green-800' : remaining < 0 ? 'text-red-800' : 'text-yellow-800'}>
                <strong>Required:</strong> {totalSlots} hours (weekly slots)
              </p>
              <p className={isComplete ? 'text-green-800' : remaining < 0 ? 'text-red-800' : 'text-yellow-800'}>
                <strong>Remaining:</strong> {remaining} hours
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Subject Form */}
      <div className="card p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Add New Subject</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Subject name"
            value={newSubject.subject}
            onChange={(e) => setNewSubject({ ...newSubject, subject: e.target.value })}
            className="input"
            disabled={loading}
          />
          <select
            value={newSubject.teacher}
            onChange={(e) => setNewSubject({ ...newSubject, teacher: e.target.value })}
            className="input"
            disabled={loading}
          >
            <option value="">Select Teacher</option>
            {appData.teachers.map(teacher => (
              <option key={teacher.id} value={teacher.name}>{teacher.name}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Hours/week"
            min="1"
            value={newSubject.hours}
            onChange={(e) => setNewSubject({ ...newSubject, hours: e.target.value })}
            className="input"
            disabled={loading}
          />
          <button
            onClick={handleAdd}
            disabled={loading || remaining <= 0}
            className="btn btn-primary flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add
          </button>
        </div>
        {appData.teachers.length === 0 && (
          <p className="mt-3 text-sm text-amber-600">
            ⚠ No teachers available. Please add teachers first.
          </p>
        )}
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

      {/* Subjects List */}
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            Assigned Subjects for {getSelectedClassName()} ({getClassSubjects(selectedClass).length})
          </h2>
        </div>

        {getClassSubjects(selectedClass).length === 0 ? (
          <div className="p-12 text-center">
            <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-lg mb-2">No subjects assigned yet</p>
            <p className="text-slate-400 text-sm">Add subjects using the form above</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">Subject</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">Teacher</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">Hours/Week</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {getClassSubjects(selectedClass).map((subject) => (
                  <tr key={subject.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{subject.subject}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-700">{subject.teacher}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-semibold">
                        {subject.hours}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleDelete(subject.id)}
                        disabled={loading}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete subject"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Subjects;
