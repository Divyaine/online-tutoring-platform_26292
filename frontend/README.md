# Online Tutoring Platform - Frontend

A modern React.js frontend application for the Online Tutoring Platform, built with Vite.

## Features

- ✅ **Authentication System**
  - Login with username/password
  - Sign up with role selection (Student, Tutor)
  - Password reset via email
  - Two-factor authentication support
  - Google OAuth integration (ready for implementation)

- ✅ **Role-Based Access Control**
  - Admin, Tutor, and Student roles
  - Protected routes based on user roles
  - Role selection during signup

- ✅ **Dashboard**
  - Business information summary
  - Statistics cards (Users, Courses, Enrollments, Sessions, Tutors)
  - Quick actions section

- ✅ **Data Management Pages**
  - Users Management (Admin only)
  - Courses Management
  - Enrollments Management
  - Sessions Management
  - Tutor Profiles Management
  - Locations Management

- ✅ **Advanced Features**
  - Global search functionality
  - Table search by column values
  - Pagination for table data
  - Responsive design
  - Modern UI with clean design

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Routing
- **Axios** - HTTP client
- **React Icons** - Icon library

## Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable components
│   │   ├── Layout.jsx       # Main layout with sidebar and header
│   │   ├── ProtectedRoute.jsx  # Route protection
│   │   ├── Table.jsx        # Data table with pagination and search
│   │   └── GlobalSearch.jsx # Global search component
│   ├── contexts/            # React contexts
│   │   ├── AuthContext.jsx  # Authentication context
│   │   └── GlobalSearchContext.jsx  # Global search context
│   ├── pages/               # Page components
│   │   ├── auth/            # Authentication pages
│   │   ├── Dashboard.jsx    # Dashboard page
│   │   ├── Users.jsx        # Users management
│   │   ├── Courses.jsx      # Courses management
│   │   ├── Enrollments.jsx  # Enrollments management
│   │   ├── Sessions.jsx     # Sessions management
│   │   ├── TutorProfiles.jsx # Tutor profiles
│   │   ├── Locations.jsx    # Locations management
│   │   └── Profile.jsx      # User profile
│   ├── utils/               # Utility functions
│   │   ├── api.js           # API client configuration
│   │   ├── roleBasedAccess.js  # Role-based access utilities
│   │   └── formatDate.js    # Date formatting utilities
│   ├── constants/           # Constants
│   │   └── index.js        # App constants
│   ├── App.jsx              # Main app component with routing
│   ├── main.jsx             # Entry point
│   └── index.css           # Global styles
├── package.json
├── vite.config.js
└── README.md
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Configuration

The API base URL is configured in `src/constants/index.js`. By default, it points to:
```
http://localhost:8080/api
```

The Vite proxy is configured in `vite.config.js` to forward `/api` requests to the backend.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Pages Overview

### Authentication Pages
- **Login** (`/login`) - User login with 2FA support
- **Sign Up** (`/signup`) - User registration with role selection
- **Forgot Password** (`/forgot-password`) - Request password reset
- **Reset Password** (`/reset-password`) - Reset password with token

### Main Pages (Protected)
- **Dashboard** (`/dashboard`) - Business summary and statistics
- **Users** (`/users`) - User management (Admin only)
- **Courses** (`/courses`) - Course management
- **Enrollments** (`/enrollments`) - Enrollment management
- **Sessions** (`/sessions`) - Session management
- **Tutor Profiles** (`/tutor-profiles`) - Tutor profile management
- **Locations** (`/locations`) - Location management
- **Profile** (`/profile`) - User profile page

## Features Implementation Status

✅ **Completed:**
- Project structure and setup
- Authentication pages (Login, SignUp, Forgot Password, Reset Password)
- Role-based access control
- Dashboard with business summary
- All main pages with table components
- Pagination for table data
- Table search functionality
- Global search component (UI ready)
- Protected routes
- Responsive layout

⏳ **Ready for Integration:**
- API integration (structure is ready, endpoints need to be connected)
- Google OAuth (UI ready, needs backend integration)
- Global search functionality (needs backend search endpoint)
- Form submissions (forms are ready, need API calls)

## Next Steps

1. **API Integration**: Connect all pages to the backend API endpoints
2. **Google OAuth**: Implement Google authentication
3. **Global Search**: Connect global search to backend search endpoint
4. **Form Modals**: Add create/edit modals for all management pages
5. **Error Handling**: Enhance error handling and user feedback
6. **Loading States**: Add loading indicators for better UX
7. **Toast Notifications**: Add success/error notifications

## Notes

- All API calls are structured but not yet integrated (as requested)
- The application uses localStorage for token management
- Role-based access is implemented at the route level
- The UI is fully responsive and follows modern design principles
- All tables support pagination and search functionality

