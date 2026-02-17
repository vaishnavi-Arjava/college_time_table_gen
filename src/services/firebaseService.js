import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc,
  query,
  orderBy,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../firebase';

// Collection names - THIS WAS MISSING!
const COLLECTIONS = {
  CLASSES: 'classes',
  TEACHERS: 'teachers',
  SUBJECTS: 'subjects',
  CONFIG: 'config',
  TIMETABLES: 'timetables'
};

// ============ CONFIG ============
export const saveConfig = async (configData) => {
  try {
    const configRef = collection(db, COLLECTIONS.CONFIG);
    const snapshot = await getDocs(configRef);
    
    if (snapshot.empty) {
      await addDoc(configRef, {
        ...configData,
        updatedAt: serverTimestamp()
      });
    } else {
      const docRef = doc(db, COLLECTIONS.CONFIG, snapshot.docs[0].id);
      await updateDoc(docRef, {
        ...configData,
        updatedAt: serverTimestamp()
      });
    }
    return { success: true };
  } catch (error) {
    console.error('Error saving config:', error);
    return { success: false, error: error.message };
  }
};

export const getConfig = async () => {
  try {
    const configRef = collection(db, COLLECTIONS.CONFIG);
    const snapshot = await getDocs(configRef);
    
    if (snapshot.empty) {
      return { workingDays: 5, periodsPerDay: 6 };
    }
    
    const data = snapshot.docs[0].data();
    return {
      workingDays: data.workingDays || 5,
      periodsPerDay: data.periodsPerDay || 6
    };
  } catch (error) {
    console.error('Error getting config:', error);
    return { workingDays: 5, periodsPerDay: 6 };
  }
};

// ============ CLASSES ============
export const addClass = async (className) => {
  try {
    await addDoc(collection(db, COLLECTIONS.CLASSES), {
      name: className,
      createdAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error adding class:', error);
    return { success: false, error: error.message };
  }
};

export const getClasses = async () => {
  try {
    const snapshot = await getDocs(collection(db, COLLECTIONS.CLASSES));
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting classes:', error);
    return [];
  }
};

export const updateClass = async (classId, className) => {
  try {
    const classRef = doc(db, COLLECTIONS.CLASSES, classId);
    await updateDoc(classRef, {
      name: className,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating class:', error);
    return { success: false, error: error.message };
  }
};

export const deleteClass = async (classId) => {
  try {
    // Delete the class
    await deleteDoc(doc(db, COLLECTIONS.CLASSES, classId));
    
    // Delete associated subjects
    const subjectsSnapshot = await getDocs(collection(db, COLLECTIONS.SUBJECTS));
    const deletePromises = subjectsSnapshot.docs
      .filter(doc => doc.data().classId === classId)
      .map(doc => deleteDoc(doc.ref));
    
    await Promise.all(deletePromises);
    
    return { success: true };
  } catch (error) {
    console.error('Error deleting class:', error);
    return { success: false, error: error.message };
  }
};

// ============ TEACHERS ============
export const addTeacher = async (teacherName) => {
  try {
    await addDoc(collection(db, COLLECTIONS.TEACHERS), {
      name: teacherName,
      createdAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error adding teacher:', error);
    return { success: false, error: error.message };
  }
};

export const getTeachers = async () => {
  try {
    const snapshot = await getDocs(collection(db, COLLECTIONS.TEACHERS));
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting teachers:', error);
    return [];
  }
};

export const updateTeacher = async (teacherId, teacherName) => {
  try {
    const teacherRef = doc(db, COLLECTIONS.TEACHERS, teacherId);
    await updateDoc(teacherRef, {
      name: teacherName,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating teacher:', error);
    return { success: false, error: error.message };
  }
};

export const deleteTeacher = async (teacherId) => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.TEACHERS, teacherId));
    return { success: true };
  } catch (error) {
    console.error('Error deleting teacher:', error);
    return { success: false, error: error.message };
  }
};

// ============ SUBJECTS ============
export const addSubject = async (subjectData) => {
  try {
    await addDoc(collection(db, COLLECTIONS.SUBJECTS), {
      ...subjectData,
      createdAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error adding subject:', error);
    return { success: false, error: error.message };
  }
};

export const getSubjects = async () => {
  try {
    const snapshot = await getDocs(collection(db, COLLECTIONS.SUBJECTS));
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting subjects:', error);
    return [];
  }
};

export const updateSubject = async (subjectId, subjectData) => {
  try {
    const subjectRef = doc(db, COLLECTIONS.SUBJECTS, subjectId);
    await updateDoc(subjectRef, {
      ...subjectData,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating subject:', error);
    return { success: false, error: error.message };
  }
};

export const deleteSubject = async (subjectId) => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.SUBJECTS, subjectId));
    return { success: true };
  } catch (error) {
    console.error('Error deleting subject:', error);
    return { success: false, error: error.message };
  }
};

// ============ TIMETABLES ============
export const saveTimetable = async (timetableData) => {
  try {
    await addDoc(collection(db, COLLECTIONS.TIMETABLES), {
      ...timetableData,
      createdAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error saving timetable:', error);
    return { success: false, error: error.message };
  }
};

export const getTimetables = async () => {
  try {
    const q = query(collection(db, COLLECTIONS.TIMETABLES), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting timetables:', error);
    return [];
  }
};

export const deleteTimetable = async (timetableId) => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.TIMETABLES, timetableId));
    return { success: true };
  } catch (error) {
    console.error('Error deleting timetable:', error);
    return { success: false, error: error.message };
  }
};