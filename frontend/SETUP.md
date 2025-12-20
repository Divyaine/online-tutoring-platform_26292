# Setup Instructions

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure API Endpoint** (if needed)
   - Edit `src/constants/index.js`
   - Update `API_BASE_URL` if your backend runs on a different port

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Access the Application**
   - Open your browser and navigate to `http://localhost:3000`

## Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Layout.jsx       # Main application layout
│   │   ├── ProtectedRoute.jsx
│   │   ├── Table.jsx        # Data table with pagination & search
│   │   ├── GlobalSearch.jsx
│   │   └── *.css            # Component styles
│   ├── contexts/            # React Context providers
│   │   ├── AuthContext.jsx
│   │   └── GlobalSearchContext.jsx
│   ├── pages/               # Page components
│   │   ├── auth/            # Authentication pages
│   │   │   ├── Login.jsx
│   │   │   ├── SignUp.jsx
│   │   │   ├── ForgotPassword.jsx
│   │   │   ├── ResetPassword.jsx
│   │   │   └── Auth.css
│   │   ├── Dashboard.jsx
│   │   ├── Users.jsx
│   │   ├── Courses.jsx
│   │   ├── Enrollments.jsx
│   │   ├── Sessions.jsx
│   │   ├── TutorProfiles.jsx
│   │   ├── Locations.jsx
│   │   ├── Profile.jsx
│   │   ├── Dashboard.css
│   │   └── Page.css
│   ├── utils/               # Utility functions
│   │   ├── api.js           # Axios configuration
│   │   ├── roleBasedAccess.js
│   │   └── formatDate.js
│   ├── constants/           # App constants
│   │   └── index.js
│   ├── App.jsx              # Main app with routing
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── package.json
├── vite.config.js
└── README.md
```

## Features Implemented

### ✅ Authentication
- Login page with 2FA support
- Sign up page with role selection
- Forgot password flow
- Password reset with token
- Google OAuth button (ready for integration)

### ✅ Pages (5+ main pages)
1. **Dashboard** - Business information summary
2. **Users** - User management (Admin only)
3. **Courses** - Course management
4. **Enrollments** - Enrollment management
5. **Sessions** - Session management
6. **Tutor Profiles** - Tutor profile management
7. **Locations** - Location management
8. **Profile** - User profile page

### ✅ Features
- Role-based access control (Admin, Tutor, Student)
- Pagination for all table data
- Table search by column values
- Global search component (UI ready)
- Responsive design
- Modern, clean UI

## Next Steps for Integration

1. **Connect API Endpoints**
   - All API calls are structured but commented/ready
   - Update API calls in each page component
   - Handle API responses and errors

2. **Implement Google OAuth**
   - Add Google OAuth library
   - Connect to backend OAuth endpoint
   - Handle OAuth callback

3. **Global Search Integration**
   - Connect global search to backend search endpoint
   - Display search results

4. **Form Modals**
   - Add create/edit modals for all management pages
   - Connect form submissions to API

5. **Error Handling**
   - Add toast notifications
   - Improve error messages
   - Add loading states

## Development Notes

- The app uses localStorage for token storage
- All routes are protected except auth pages
- Role-based access is enforced at route level
- API base URL is configured in constants
- Vite proxy is set up for API requests

## Troubleshooting

**Port already in use:**
- Change port in `vite.config.js` or use `npm run dev -- --port 3001`

**API connection issues:**
- Ensure backend is running on `http://localhost:8080`
- Check CORS settings on backend
- Verify API_BASE_URL in constants

**Build errors:**
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version compatibility

