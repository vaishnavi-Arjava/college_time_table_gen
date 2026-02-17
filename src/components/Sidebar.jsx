import React from 'react';
import { 
  LayoutDashboard, 
  Settings, 
  Users, 
  GraduationCap, 
  BookOpen, 
  Sparkles, 
  Save,
  Eye,
  Calendar
} from 'lucide-react';

const Sidebar = ({ currentPage, navigateTo, stats }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'setup', label: 'Setup Config', icon: Settings },
    { id: 'classes', label: 'Classes', icon: GraduationCap, badge: stats.classes },
    { id: 'teachers', label: 'Teachers', icon: Users, badge: stats.teachers },
    { id: 'subjects', label: 'Subjects', icon: BookOpen, badge: stats.subjects },
    { id: 'generate', label: 'Generate', icon: Sparkles },
    { id: 'saved', label: 'Saved Timetables', icon: Save },
    { id: 'teacherView', label: 'Teacher View', icon: Eye }
  ];

  return (
    <aside className="w-72 bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col shadow-2xl">
      {/* Header */}
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold">SmartSchedule</h1>
            <p className="text-xs text-slate-400">Automated Timetable System</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => navigateTo(item.id)}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-lg
                transition-all duration-200 group
                ${isActive 
                  ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-lg shadow-primary-500/30' 
                  : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                }
              `}
            >
              <Icon className={`w-5 h-5 ${isActive ? '' : 'group-hover:scale-110 transition-transform'}`} />
              <span className="flex-1 text-left font-medium">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`
                  px-2 py-0.5 rounded-full text-xs font-semibold
                  ${isActive 
                    ? 'bg-white/20 text-white' 
                    : 'bg-primary-500/20 text-primary-400'
                  }
                `}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700">
        <div className="bg-slate-700/50 rounded-lg p-3 text-xs text-slate-400">
          <p className="font-semibold text-slate-300 mb-1">Final Year Project</p>
          <p>Automated College Timetable Generator</p>
          <p className="mt-2 text-slate-500">v1.0.0</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
