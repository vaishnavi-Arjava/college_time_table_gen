import React, { useState } from 'react';
import { GraduationCap, Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { addClass, updateClass, deleteClass } from '../services/firebaseService';

const Classes = ({ appData, reloadData }) => {
  const [newClassName, setNewClassName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleAdd = async () => {
    if (!newClassName.trim()) {
      setMessage({ type: 'error', text: 'Please enter a class name' });
      return;
    }

    setLoading(true);
    setMessage(null);

    const result = await addClass(newClassName.trim());

    if (result.success) {
      setMessage({ type: 'success', text: 'Class added successfully!' });
      setNewClassName('');
      await reloadData();
    } else {
      setMessage({ type: 'error', text: `Error: ${result.error}` });
    }

    setLoading(false);
  };

  const handleUpdate = async (classId) => {
    if (!editingName.trim()) {
      setMessage({ type: 'error', text: 'Please enter a class name' });
      return;
    }

    setLoading(true);
    setMessage(null);

    const result = await updateClass(classId, editingName.trim());

    if (result.success) {
      setMessage({ type: 'success', text: 'Class updated successfully!' });
      setEditingId(null);
      setEditingName('');
      await reloadData();
    } else {
      setMessage({ type: 'error', text: `Error: ${result.error}` });
    }

    setLoading(false);
  };

  const handleDelete = async (classId, className) => {
    if (!confirm(`Are you sure you want to delete "${className}"? This will also delete all associated subjects.`)) {
      return;
    }

    setLoading(true);
    setMessage(null);

    const result = await deleteClass(classId);

    if (result.success) {
      setMessage({ type: 'success', text: 'Class deleted successfully!' });
      await reloadData();
    } else {
      setMessage({ type: 'error', text: `Error: ${result.error}` });
    }

    setLoading(false);
  };

  const startEdit = (cls) => {
    setEditingId(cls.id);
    setEditingName(cls.name);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  return (
    <div className="p-8 page-transition max-w-5xl">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-slate-900 mb-2 flex items-center gap-3">
          <GraduationCap className="w-9 h-9 text-primary-600" />
          Classes Management
        </h1>
        <p className="text-slate-600">
          Add, edit, or remove classes for your institution
        </p>
      </div>

      {/* Add New Class */}
      <div className="card p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Add New Class</h2>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Enter class name (e.g., MSC, BSC, BCA)"
            value={newClassName}
            onChange={(e) => setNewClassName(e.target.value)}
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
            Add Class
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

      {/* Classes List */}
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            All Classes ({appData.classes.length})
          </h2>
        </div>

        {appData.classes.length === 0 ? (
          <div className="p-12 text-center">
            <GraduationCap className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-lg mb-2">No classes added yet</p>
            <p className="text-slate-400 text-sm">Add your first class using the form above</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {appData.classes.map((cls) => (
              <div key={cls.id} className="p-4 hover:bg-slate-50 transition-colors">
                {editingId === cls.id ? (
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
                      onClick={() => handleUpdate(cls.id)}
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
                      <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center">
                        <GraduationCap className="w-5 h-5 text-primary-700" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{cls.name}</h3>
                        <p className="text-sm text-slate-500">
                          {appData.subjects.filter(s => s.classId === cls.id).length} subjects assigned
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEdit(cls)}
                        disabled={loading}
                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Edit class"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(cls.id, cls.name)}
                        disabled={loading}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete class"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Classes;
