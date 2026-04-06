# Hospitality Careers App - Setup Instructions

## 📦 Download
**ZIP File Location:** `/app/hospitality-careers-complete.zip` (1.1 MB)

## 🔑 Environment Variables

### Backend (.env)
```bash
MONGO_URL="mongodb://localhost:27017"
DB_NAME="hospitality_careers_db"
CLOUDINARY_CLOUD_NAME="doo0fbxj5"
CLOUDINARY_API_KEY="652489487579696"
CLOUDINARY_API_SECRET="hnMl2zQMYDaWbiBS0hjtA7AAr04"
```

### Frontend (.env)
```bash
# IMPORTANT: Replace with YOUR local URL
EXPO_PUBLIC_BACKEND_URL=http://localhost:8001
# For production, use your deployed URL
# EXPO_PUBLIC_BACKEND_URL=https://your-domain.com
```

## 🚀 Local Setup

### Prerequisites
- Node.js 18+ and Yarn
- Python 3.9+
- MongoDB 5.0+

### Backend Setup
```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Create .env file with the variables above

# Start MongoDB (if not running)
mongod --dbpath ./data

# Start backend server
uvicorn server:app --host 0.0.0.0 --port 8001 --reload

# Seed sample jobs (in another terminal)
curl -X POST http://localhost:8001/api/seed-jobs
```

### Frontend Setup
```bash
cd frontend

# Install dependencies
yarn install

# Create .env file with the variables above
# IMPORTANT: Set EXPO_PUBLIC_BACKEND_URL=http://localhost:8001

# Start Expo
npx expo start

# Options:
# - Press 'w' for web
# - Scan QR code for mobile (Expo Go app)
# - Press 'a' for Android emulator
# - Press 'i' for iOS simulator
```

## 🔐 Google OAuth Setup

### Important Auth Configuration

**Redirect URL Issue:** The app uses Emergent Auth which requires specific redirect URL format.

**For Local Development:**
1. Update `frontend/app/index.tsx` line 10:
   ```javascript
   // Change from production URL to your local URL
   const APP_URL = 'http://localhost:19006'; // or your Expo dev server URL
   ```

2. The OAuth flow will redirect to: `http://localhost:19006/auth-callback?session_id=XXX`

**For Production:**
1. Use your deployed URL:
   ```javascript
   const APP_URL = 'https://your-app.com';
   ```

## 📱 Testing Auth Flow

### Steps:
1. Start backend: `uvicorn server:app --port 8001`
2. Start frontend: `npx expo start`
3. Open web preview (usually http://localhost:19006)
4. Click "Continue with Google"
5. Complete OAuth
6. Should redirect to `/auth-callback` with session_id
7. Should then navigate to `/home`

### Debug Auth Issues:
- Open browser console (F12) for detailed logs
- Check Network tab for API calls
- Verify redirect URL matches exactly
- Check AsyncStorage in React DevTools

## 🗂️ Project Structure

```
frontend/
├── app/
│   ├── index.tsx              # Login screen
│   ├── auth-callback.tsx      # OAuth callback handler
│   ├── home.tsx               # Home screen with jobs
│   ├── jobs.tsx               # Jobs listing
│   ├── job-details/[id].tsx   # Job details & application
│   ├── post-job.tsx           # Post job form
│   ├── membership.tsx         # Membership payment
│   ├── candidates.tsx         # Candidate profiles
│   ├── dashboard.tsx          # User dashboard
│   ├── contact.tsx            # Contact page
│   ├── about.tsx              # About page
│   ├── context/
│   │   └── AuthContext.tsx    # Auth state management
│   ├── components/
│   │   └── Toast.tsx          # Toast notifications
│   └── utils/
│       └── cloudinary.ts      # File upload helper
├── assets/                    # Images and static files
├── package.json
└── app.json

backend/
├── server.py                  # FastAPI app with all endpoints
├── requirements.txt
└── .env
```

## 🔌 API Endpoints

### Public Endpoints
- `GET /api/jobs` - List all jobs
- `GET /api/jobs/{job_id}` - Get job details
- `POST /api/seed-jobs` - Seed sample jobs

### Auth Endpoints
- `POST /api/auth/session` - Exchange session_id for user data
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Protected Endpoints (Require Bearer token)
- `GET /api/cloudinary/signature` - Get upload signature
- `POST /api/jobs` - Create job
- `POST /api/applications` - Submit application
- `POST /api/memberships` - Submit membership payment
- `GET /api/candidates` - Get candidate profiles

## 📝 Key Features

✅ Google OAuth authentication (Emergent Auth)
✅ Job listings with search and filters
✅ Job application with CV upload (Cloudinary)
✅ Employer job posting
✅ Membership payment system (manual verification)
✅ Candidate profiles with access control
✅ User dashboard
✅ Contact & About pages
✅ Mobile-responsive design

## 🐛 Common Issues

### "Auth Loop" - Redirects back to login
**Fix:** Check redirect URL in `index.tsx` matches your current URL

### "Session token not saved"
**Fix:** Check browser console for AsyncStorage errors

### "CORS errors"
**Fix:** Backend CORS is configured for all origins. If issues persist, verify backend URL in frontend .env

### "Cloudinary upload fails"
**Fix:** Verify Cloudinary credentials in backend .env

## 📞 Support

For auth configuration help, refer to:
- `/app/auth_testing.md` - Testing playbook
- `/app/memory/test_credentials.md` - Test credentials

## 🎯 Production Deployment

1. Deploy backend to your server
2. Deploy frontend to Vercel/Netlify or build native apps
3. Update `EXPO_PUBLIC_BACKEND_URL` in frontend .env
4. Update `APP_URL` in `frontend/app/index.tsx`
5. Configure MongoDB connection string
6. Test OAuth flow with production URLs

---

**Built with:** Expo React Native, FastAPI, MongoDB, Cloudinary, Emergent Auth
