import React from 'react';
import { 
  GraduationCap, 
  Users, 
  BookOpen, 
  Calendar,
  TrendingUp,
  Clock,
  CheckCircle,
  ArrowRight
} from 'lucide-react';

const Dashboard = ({ appData, navigateTo }) => {
  const { classes, teachers, subjects, savedTimetables, latestTimetable, config } = appData;
  
  const totalSlots = config.workingDays * config.periodsPerDay;
  
  const stats = [
    {
      label: 'Total Classes',
      value: classes.length,
      icon: GraduationCap,
      color: 'from-blue-500 to-blue-600',
      action: () => navigateTo('classes')
    },
    {
      label: 'Total Teachers',
      value: teachers.length,
      icon: Users,
      color: 'from-purple-500 to-purple-600',
      action: () => navigateTo('teachers')
    },
    {
      label: 'Total Subjects',
      value: subjects.length,
      icon: BookOpen,
      color: 'from-green-500 to-green-600',
      action: () => navigateTo('subjects')
    },
    {
      label: 'Saved Timetables',
      value: savedTimetables.length,
      icon: Calendar,
      color: 'from-orange-500 to-orange-600',
      action: () => navigateTo('saved')
    }
  ];

  const quickActions = [
    {
      title: 'Configure Settings',
      description: 'Set working days and periods per day',
      icon: Calendar,
      color: 'bg-blue-50 text-blue-600',
      action: () => navigateTo('setup')
    },
    {
      title: 'Manage Classes',
      description: 'Add, edit, or remove classes',
      icon: GraduationCap,
      color: 'bg-purple-50 text-purple-600',
      action: () => navigateTo('classes')
    },
    {
      title: 'Assign Subjects',
      description: 'Map subjects to teachers and classes',
      icon: BookOpen,
      color: 'bg-green-50 text-green-600',
      action: () => navigateTo('subjects')
    },
    {
      title: 'Generate Timetable',
      description: 'Create optimized schedule automatically',
      icon: TrendingUp,
      color: 'bg-orange-50 text-orange-600',
      action: () => navigateTo('generate')
    }
  ];

  return (
    <div className="p-8 page-transition">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-slate-900 mb-2">
          Dashboard
        </h1>
        <p className="text-slate-600">
          Welcome to the automated timetable generation system
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              onClick={stat.action}
              className="stat-card cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-1 transition-all" />
              </div>
              <div className="text-3xl font-display font-bold text-slate-900 mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-slate-600 font-medium">
                {stat.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Configuration Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card p-6">
          <h2 className="text-lg font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary-600" />
            Current Configuration
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-600">Working Days</span>
              <span className="font-semibold text-slate-900">{config.workingDays} days/week</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-600">Periods Per Day</span>
              <span className="font-semibold text-slate-900">{config.periodsPerDay} periods</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-slate-600">Total Weekly Slots</span>
              <span className="font-semibold text-primary-600">{totalSlots} slots</span>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            System Status
          </h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3 py-2">
              <div className={`w-2 h-2 rounded-full ${classes.length > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-slate-600">Classes: {classes.length > 0 ? 'Configured' : 'Not Set'}</span>
            </div>
            <div className="flex items-center gap-3 py-2">
              <div className={`w-2 h-2 rounded-full ${teachers.length > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-slate-600">Teachers: {teachers.length > 0 ? 'Configured' : 'Not Set'}</span>
            </div>
            <div className="flex items-center gap-3 py-2">
              <div className={`w-2 h-2 rounded-full ${subjects.length > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-slate-600">Subjects: {subjects.length > 0 ? 'Configured' : 'Not Set'}</span>
            </div>
            <div className="flex items-center gap-3 py-2">
              <div className={`w-2 h-2 rounded-full ${latestTimetable ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
              <span className="text-slate-600">
                Latest Timetable: {latestTimetable ? 'Available' : 'Not Generated'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-display font-bold text-slate-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={index}
                onClick={action.action}
                className="card p-6 text-left hover:shadow-lg transition-all duration-200 group"
              >
                <div className={`w-12 h-12 rounded-lg ${action.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2 group-hover:text-primary-600 transition-colors">
                  {action.title}
                </h3>
                <p className="text-sm text-slate-600">
                  {action.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
