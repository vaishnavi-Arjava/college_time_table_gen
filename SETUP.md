# 🚀 Quick Start Guide

## Complete Setup in 5 Minutes

### Step 1: Install Dependencies (1 min)
```bash
npm install
```

### Step 2: Firebase Setup (3 min)

#### A. Create Firebase Project
1. Visit https://console.firebase.google.com/
2. Click **Add Project**
3. Name it: `timetable-generator`
4. Disable Google Analytics → **Create Project**

#### B. Enable Firestore
1. In left sidebar → **Firestore Database**
2. Click **Create database**
3. Select **Start in test mode**
4. Choose your region → **Enable**

#### C. Get Your Config
1. Click ⚙️ (Settings) → **Project settings**
2. Scroll to **Your apps** section
3. Click web icon (`</>`)
4. Register app name: `Timetable Web`
5. **Copy the firebaseConfig object**

#### D. Add Config to App
1. Open `src/firebase.js`
2. Replace lines 6-11 with your config:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",                    // ← Your API key
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123:web:abc..."
};
```

### Step 3: Run the App (30 sec)
```bash
npm run dev
```

Open http://localhost:3000 🎉

---

## 📱 First Time User Flow

### 1. Setup Configuration
- Go to **Setup Config** in sidebar
- Set: Working Days = 5, Periods Per Day = 6
- Click **Save Configuration**
- ✅ This gives 30 weekly slots per class

### 2. Add Classes
- Go to **Classes**
- Add: MSC, BSC, BCA (or your classes)
- ✅ Each class is a container for subjects

### 3. Add Teachers
- Go to **Teachers**
- Add: Santhosh, Nithya, Raj (your staff)
- ✅ Teachers will teach subjects

### 4. Assign Subjects
- Go to **Subjects**
- Select class: MSC
- Add subjects:
  - Python → Santhosh → 6 hours
  - Data Structures → Nithya → 5 hours
  - Database → Raj → 6 hours
  - ... (continue until total = 30 hours)
- ✅ Must total exactly 30 hours (5 days × 6 periods)
- Repeat for other classes

### 5. Generate Timetable
- Go to **Generate**
- Click **Generate Timetable**
- View results for each class
- Click **Save Timetable** to store in Firebase
- ✅ Algorithm automatically optimizes schedules

### 6. View Results
- **Saved Timetables**: See all generated timetables
- **Teacher View**: Check individual teacher schedules
- ✅ Download as JSON or view online

---

## 🎯 Key Validation Rules

1. **Total Hours Must Match**: Each class needs exactly (workingDays × periodsPerDay) hours
   - Example: 5 days × 6 periods = 30 hours needed
   
2. **Teacher Conflicts Prevented**: Algorithm ensures no teacher is in two places at once

3. **Gap Minimization**: Automatically reduces free periods in schedules

---

## 🔒 Production Security

### Update Firestore Rules (Important!)

1. Go to Firebase Console → **Firestore Database** → **Rules**
2. Replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      // For production: require authentication
      allow read, write: if request.auth != null;
      
      // For testing only: open access
      // allow read, write: if true;
    }
  }
}
```

3. Click **Publish**

---

## 📊 Sample Data

Try this quick setup for testing:

**Configuration:**
- Working Days: 5
- Periods Per Day: 6
- Total Slots: 30

**Classes:**
- MSC
- BSC

**Teachers:**
- Santhosh
- Nithya
- Raj

**Subjects for MSC (30 hours total):**
- Python Programming → Santhosh → 6 hrs
- Data Structures → Nithya → 5 hrs
- Database Management → Raj → 6 hrs
- Web Development → Santhosh → 5 hrs
- Operating Systems → Nithya → 4 hrs
- Computer Networks → Raj → 4 hrs

**Subjects for BSC (30 hours total):**
- Mathematics → Nithya → 8 hrs
- Physics → Raj → 8 hrs
- Chemistry → Santhosh → 7 hrs
- Biology → Nithya → 7 hrs

---

## 🐛 Common Issues

### "Cannot generate timetable"
- ✅ Check all classes have subjects assigned
- ✅ Verify total hours = weekly slots for each class
- ✅ Ensure teachers exist

### "Hours exceed limit"
- ✅ Reduce subject hours to match weekly slots
- ✅ Weekly slots = working days × periods per day

### "Firebase permission denied"
- ✅ Check Firestore rules (allow read/write in test mode)
- ✅ Verify firebase.js has correct credentials

### Data not saving
- ✅ Open browser console (F12) and check for errors
- ✅ Verify internet connection
- ✅ Check Firebase credentials

---

## 🚀 Deploy to Production

### Option 1: Firebase Hosting (Recommended)
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Build production version
npm run build

# Initialize (first time only)
firebase init hosting

# Deploy
firebase deploy
```

### Option 2: Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Option 3: Netlify
1. Push code to GitHub
2. Go to https://app.netlify.com/
3. Click "New site from Git"
4. Select your repository
5. Build command: `npm run build`
6. Publish directory: `dist`
7. Deploy!

---

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section in README.md
2. Verify all prerequisites are installed
3. Check browser console for error messages
4. Ensure Firebase is properly configured

---

**Happy Timetable Generating! 🎓**
