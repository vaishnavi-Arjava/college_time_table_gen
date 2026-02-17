# 🎓 Smart Timetable Generator

An automated college timetable generation system built with React, Vite, and Firebase. Final year college project designed to help college staff create optimized semester timetables without manual conflicts.

## ✨ Features

### Core Functionality
- **🤖 3-Phase AI Algorithm**: Greedy Placement → Conflict Repair → Gap Optimization
- **📚 Complete CRUD Operations**: Manage classes, teachers, and subjects
- **⚡ Real-time Validation**: Ensures hours match weekly slots before generation
- **💾 Firebase Integration**: Cloud storage for all data and generated timetables
- **👨‍🏫 Teacher View**: See individual teacher schedules across all classes
- **📊 Statistics Dashboard**: View utilization rates, gaps, and performance metrics

### 8 Main Pages
1. **Dashboard** - Overview with stats and quick actions
2. **Setup Config** - Configure working days and periods per day
3. **Classes** - Add/edit/delete classes (e.g., MSC, BSC)
4. **Teachers** - Manage teaching staff
5. **Subjects** - Assign subjects to teachers and classes with hours
6. **Generate** - Run the algorithm and view results
7. **Saved Timetables** - History of all generated timetables
8. **Teacher View** - Individual teacher schedule display

## 🏗️ Architecture

```
Frontend: React 18 + Vite + Tailwind CSS
Backend/Database: Firebase Firestore
State Management: Single appData object (prop drilling)
Routing: Custom state-based navigation
Algorithm: 3-phase optimization (Greedy → Repair → Optimize)
```

## 📋 Prerequisites

- Node.js 18+ and npm
- Firebase account
- Modern web browser

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd timetable-generator
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Firebase Setup

#### Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name (e.g., "timetable-generator")
4. Disable Google Analytics (optional)
5. Click "Create Project"

#### Enable Firestore Database
1. In Firebase Console, go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" for development
4. Select a location close to your users
5. Click "Enable"

#### Get Firebase Credentials
1. In Firebase Console, click the gear icon → "Project settings"
2. Scroll down to "Your apps"
3. Click the web icon (`</>`) to add a web app
4. Register app with a nickname (e.g., "Timetable Web")
5. Copy the firebaseConfig object

#### Configure the App
1. Open `src/firebase.js`
2. Replace the placeholder config with your Firebase credentials:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 4. Run Development Server
```bash
npm run dev
```

The app will open at `http://localhost:3000`

## 📖 Usage Guide

### Getting Started

1. **Configure Settings** (Setup Config)
   - Set working days (default: 5)
   - Set periods per day (default: 6)
   - Total weekly slots = days × periods (e.g., 5 × 6 = 30)

2. **Add Classes** (Classes page)
   - Add your classes: MSC, BSC, BCA, etc.
   - Each class can have unique subject assignments

3. **Add Teachers** (Teachers page)
   - Add all teaching staff
   - Teachers will be assigned to subjects later

4. **Assign Subjects** (Subjects page)
   - For each class, assign subjects with:
     - Subject name
     - Teacher
     - Weekly hours
   - **Important**: Total hours must equal weekly slots

5. **Generate Timetable** (Generate page)
   - Click "Generate Timetable"
   - Algorithm runs automatically
   - View results for each class
   - Save to Firebase or download as JSON

6. **View Results**
   - **Saved Timetables**: See all generated timetables
   - **Teacher View**: Check individual teacher schedules

## 🧮 Algorithm Explanation

### Phase 1: Greedy Placement
- Distributes subjects evenly across the week
- Prioritizes subjects with more hours
- Ensures teachers aren't double-booked

### Phase 2: Conflict Repair
- Identifies any unplaced subject hours
- Fills gaps while avoiding conflicts
- Validates total hours match requirements

### Phase 3: Gap Optimization
- Minimizes free periods in daily schedules
- Consolidates classes for better continuity
- Improves overall schedule quality

## 🗂️ Data Structure

### Configuration
```javascript
{
  workingDays: 5,
  periodsPerDay: 6
}
```

### Classes
```javascript
[
  { id: "abc123", name: "MSC" },
  { id: "def456", name: "BSC" }
]
```

### Teachers
```javascript
[
  { id: "xyz789", name: "Santhosh" },
  { id: "uvw012", name: "Nithya" }
]
```

### Subjects
```javascript
[
  {
    id: "sub001",
    classId: "abc123",
    className: "MSC",
    subject: "Python Programming",
    teacher: "Santhosh",
    hours: 6
  }
]
```

### Generated Timetable
```javascript
{
  timetables: {
    "MSC": {
      "Monday": [
        { subject: "Python", teacher: "Santhosh", className: "MSC" },
        // ... more periods
      ],
      // ... more days
    }
  },
  stats: {
    totalClasses: 2,
    totalSlots: 60,
    utilizationRate: "100.0",
    averageGapsPerDay: "0.5"
  }
}
```

## 🎨 Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Firebase Firestore** - NoSQL cloud database
- **Lucide React** - Icon library

## 📁 Project Structure

```
timetable-generator/
├── src/
│   ├── components/
│   │   └── Sidebar.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Setup.jsx
│   │   ├── Classes.jsx
│   │   ├── Teachers.jsx
│   │   ├── Subjects.jsx
│   │   ├── Generate.jsx
│   │   ├── SavedTimetables.jsx
│   │   └── TeacherView.jsx
│   ├── services/
│   │   ├── firebaseService.js
│   │   └── timetableService.js
│   ├── App.jsx
│   ├── main.jsx
│   ├── firebase.js
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🔧 Configuration

### Firestore Security Rules (for production)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null; // Require authentication
    }
  }
}
```

For testing purposes, you can use:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // Open access (testing only!)
    }
  }
}
```

## 🚀 Build for Production

```bash
npm run build
```

The production build will be in the `dist/` folder.

### Deploy to Firebase Hosting (Optional)

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize hosting
firebase init hosting

# Deploy
firebase deploy
```

## 🐛 Troubleshooting

### Firebase Connection Issues
- Verify your Firebase config in `src/firebase.js`
- Check Firestore rules allow read/write
- Ensure internet connection is active

### Generation Errors
- Verify all classes have subjects assigned
- Check total hours = weekly slots for each class
- Ensure teachers and subjects are properly configured

### Missing Data After Refresh
- Data is persisted in Firebase
- Check browser console for errors
- Verify Firebase credentials are correct

## 📝 License

This project is created as a final year college project. Feel free to use and modify as needed.

## 👥 Contributors

- [Your Name] - Final Year Student
- [Institution Name]

## 🙏 Acknowledgments

- React and Firebase teams for excellent documentation
- Tailwind CSS for the utility-first approach
- College faculty for guidance and support

---

**Made with ❤️ for automating college timetable generation**
