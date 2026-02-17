import React, { useState } from 'react';
import { Users, Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { addTeacher, updateTeacher, deleteTeacher } from '../services/firebaseService';

const Teachers = ({ appData, reloadData }) => {
  const [newTeacherName, setNewTeacherName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleAdd = async () => {
    if (!newTeacherName.trim()) {
      setMessage({ type: 'error', text: 'Please enter a teacher name' });
      return;
    }

    setLoading(true);
    setMessage(null);

    const result = await addTeacher(newTeacherName.trim());

    if (result.success) {
      setMessage({ type: 'success', text: 'Teacher added successfully!' });
      setNewTeacherName('');
      await reloadData();
    } else {
      setMessage({ type: 'error', text: `Error: ${result.error}` });
    }

    setLoading(false);
  };

  const handleUpdate = async (teacherId) => {
    if (!editingName.trim()) {
      setMessage({ type: 'error', text: 'Please enter a teacher name' });
      return;
    }

    setLoading(true);
    setMessage(null);

    const result = await updateTeacher(teacherId, editingName.trim());

    if (result.success) {
      setMessage({ type: 'success', text: 'Teacher updated successfully!' });
      setEditingId(null);
      setEditingName('');
      await reloadData();
    } else {
      setMessage({ type: 'error', text: `Error: ${result.error}` });
    }

    setLoading(false);
  };

  const handleDelete = async (teacherId, teacherName) => {
    const assignedSubjects = appData.subjects.filter(s => s.teacher === teacherName);
    
    if (assignedSubjects.length > 0) {
      alert(`Cannot delete "${teacherName}" - they are assigned to ${assignedSubjects.length} subject(s). Please reassign those subjects first.`);
      return;
    }

    if (!confirm(`Are you sure you want to delete teacher "${teacherName}"?`)) {
      return;
    }

    setLoading(true);
    setMessage(null);

    const result = await deleteTeacher(teacherId);

    if (result.success) {
      setMessage({ type: 'success', text: 'Teacher deleted successfully!' });
      await reloadData();
    } else {
      setMessage({ type: 'error', text: `Error: ${result.error}` });
    }

    setLoading(false);
  };

  const startEdit = (teacher) => {
    setEditingId(teacher.id);
    setEditingName(teacher.name);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  return (
    <div className="p-8 page-transition max-w-5xl">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-slate-900 mb-2 flex items-center gap-3">
          <Users className="w-9 h-9 text-primary-600" />
          Teachers Management
        </h1>
        <p className="text-slate-600">
          Add, edit, or remove teachers from your institution
        </p>
      </div>

      {/* Add New Teacher */}
      <div className="card p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Add New Teacher</h2>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Enter teacher name"
            value={newTeacherName}
            onChange={(e) => setNewTeacherName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
            className="input flex-1"
            disabled={loading}
          />
          <button
            onClick={handleAdd}
            disabled={loading}
            className="btn btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Teacher
          </button>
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

      {/* Teachers List */}
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            All Teachers ({appData.teachers.length})
          </h2>
        </div>

        {appData.teachers.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-lg mb-2">No teachers added yet</p>
            <p className="text-slate-400 text-sm">Add your first teacher using the form above</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {appData.teachers.map((teacher) => {
              const assignedSubjects = appData.subjects.filter(s => s.teacher === teacher.name);
              
              return (
                <div key={teacher.id} className="p-4 hover:bg-slate-50 transition-colors">
                  {editingId === teacher.id ? (
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="input flex-1"
                        autoFocus
                        disabled={loading}
                      />
                      <button
                        onClick={() => handleUpdate(teacher.id)}
                        disabled={loading}
                        className="btn btn-primary flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        disabled={loading}
                        className="btn btn-secondary"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg flex items-center justify-center">
                          <Users className="w-5 h-5 text-purple-700" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">{teacher.name}</h3>
                          <p className="text-sm text-slate-500">
                            {assignedSubjects.length} subject{assignedSubjects.length !== 1 ? 's' : ''} assigned
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(teacher)}
                          disabled={loading}
                          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Edit teacher"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(teacher.id, teacher.name)}
                          disabled={loading}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete teacher"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Teachers;
