import React, { useState } from 'react';
import { Settings, Save, AlertCircle } from 'lucide-react';
import { saveConfig } from '../services/firebaseService';

const Setup = ({ appData, updateAppData, reloadData }) => {
  const [config, setConfig] = useState(appData.config);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    const result = await saveConfig(config);

    if (result.success) {
      setMessage({ type: 'success', text: 'Configuration saved successfully!' });
      updateAppData({ config });
      await reloadData();
    } else {
      setMessage({ type: 'error', text: `Error: ${result.error}` });
    }

    setSaving(false);
  };

  const totalSlots = config.workingDays * config.periodsPerDay;

  return (
    <div className="p-8 page-transition max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-slate-900 mb-2 flex items-center gap-3">
          <Settings className="w-9 h-9 text-primary-600" />
          Setup Configuration
        </h1>
        <p className="text-slate-600">
          Configure the basic parameters for your timetable generation
        </p>
      </div>

      <div className="card p-8">
        <div className="space-y-6">
          {/* Working Days */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Working Days Per Week
            </label>
            <input
              type="number"
              min="1"
              max="7"
              value={config.workingDays}
              onChange={(e) => setConfig({ ...config, workingDays: parseInt(e.target.value) || 1 })}
              className="input"
            />
            <p className="mt-2 text-sm text-slate-500">
              Typically 5 or 6 days (Monday to Friday/Saturday)
            </p>
          </div>

          {/* Periods Per Day */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Periods Per Day
            </label>
            <input
              type="number"
              min="1"
              max="12"
              value={config.periodsPerDay}
              onChange={(e) => setConfig({ ...config, periodsPerDay: parseInt(e.target.value) || 1 })}
              className="input"
            />
            <p className="mt-2 text-sm text-slate-500">
              Number of teaching periods each day (usually 6-8)
            </p>
          </div>

          {/* Calculated Info */}
          <div className="bg-gradient-to-br from-primary-50 to-primary-100 border border-primary-200 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-primary-900 mb-2">Calculated Weekly Slots</h3>
                <p className="text-primary-800 mb-3">
                  Total slots per class per week: <span className="font-bold text-2xl">{totalSlots}</span>
                </p>
                <p className="text-sm text-primary-700">
                  Each class must have subjects totaling exactly {totalSlots} hours per week when assigning subjects.
                </p>
              </div>
            </div>
          </div>

          {/* Message */}
          {message && (
            <div className={`rounded-lg p-4 ${
              message.type === 'success' 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message.text}
            </div>
          )}

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn btn-primary w-full flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Configuration
              </>
            )}
          </button>
        </div>
      </div>

      {/* Info Section */}
      <div className="mt-6 card p-6 bg-slate-50">
        <h3 className="font-semibold text-slate-900 mb-3">Important Notes</h3>
        <ul className="space-y-2 text-sm text-slate-700">
          <li className="flex items-start gap-2">
            <span className="text-primary-600 font-bold">•</span>
            <span>These settings affect all classes in your institution</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary-600 font-bold">•</span>
            <span>Changing these values after assigning subjects will require re-configuring subject hours</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary-600 font-bold">•</span>
            <span>The total weekly slots = working days × periods per day</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary-600 font-bold">•</span>
            <span>Standard configuration: 5 days × 6 periods = 30 slots per week</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Setup;
