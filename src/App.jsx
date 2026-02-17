import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Setup from './pages/Setup';
import Classes from './pages/Classes';
import Teachers from './pages/Teachers';
import Subjects from './pages/Subjects';
import Generate from './pages/Generate';
import SavedTimetables from './pages/SavedTimetables';
import TeacherView from './pages/TeacherView';
import { 
  getClasses, 
  getTeachers, 
  getSubjects, 
  getConfig,
  getTimetables 
} from './services/firebaseService';

function App() {
  const [appData, setAppData] = useState({
    currentPage: 'dashboard',
    config: { workingDays: 5, periodsPerDay: 6 },
    classes: [],
    teachers: [],
    subjects: [],
    savedTimetables: [],
    latestTimetable: null,
    loading: true
  });

  // Load initial data from Firebase
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setAppData(prev => ({ ...prev, loading: true }));
    
    try {
      const [config, classes, teachers, subjects, timetables] = await Promise.all([
        getConfig(),
        getClasses(),
        getTeachers(),
        getSubjects(),
        getTimetables()
      ]);

      setAppData(prev => ({
        ...prev,
        config,
        classes,
        teachers,
        subjects,
        savedTimetables: timetables,
        latestTimetable: timetables[0] || null,
        loading: false
      }));
    } catch (error) {
      console.error('Error loading data:', error);
      setAppData(prev => ({ ...prev, loading: false }));
    }
  };

  const updateAppData = (updates) => {
    setAppData(prev => ({ ...prev, ...updates }));
  };

  const navigateTo = (page) => {
    setAppData(prev => ({ ...prev, currentPage: page }));
  };

  const renderPage = () => {
    const pageProps = {
      appData,
      updateAppData,
      navigateTo,
      reloadData: loadData
    };

    switch (appData.currentPage) {
      case 'dashboard':
        return <Dashboard {...pageProps} />;
      case 'setup':
        return <Setup {...pageProps} />;
      case 'classes':
        return <Classes {...pageProps} />;
      case 'teachers':
        return <Teachers {...pageProps} />;
      case 'subjects':
        return <Subjects {...pageProps} />;
      case 'generate':
        return <Generate {...pageProps} />;
      case 'saved':
        return <SavedTimetables {...pageProps} />;
      case 'teacherView':
        return <TeacherView {...pageProps} />;
      default:
        return <Dashboard {...pageProps} />;
    }
  };

  if (appData.loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading Timetable System...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar 
        currentPage={appData.currentPage} 
        navigateTo={navigateTo}
        stats={{
          classes: appData.classes.length,
          teachers: appData.teachers.length,
          subjects: appData.subjects.length
        }}
      />
      <main className="flex-1 overflow-auto">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
