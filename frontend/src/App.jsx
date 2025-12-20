import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { GlobalSearchProvider } from './contexts/GlobalSearchContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import { ROUTES, ROLES } from './constants';

// Auth pages
import Login from './pages/auth/Login';
import SignUp from './pages/auth/SignUp';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Shared pages
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';

// Admin pages (existing - reused for admin)
import Users from './pages/Users';
import Courses from './pages/Courses';
import Enrollments from './pages/Enrollments';
import Sessions from './pages/Sessions';
import TutorProfiles from './pages/TutorProfiles';
import Locations from './pages/Locations';

// Tutor pages
import TutorMyCourses from './pages/tutor/MyCourses';
import TutorMySessions from './pages/tutor/MySessions';
import TutorMyStudents from './pages/tutor/MyStudents';
import TutorProfile from './pages/tutor/TutorProfile';

// Student pages
import BrowseCourses from './pages/student/BrowseCourses';
import MyEnrollments from './pages/student/MyEnrollments';
import StudentMySessions from './pages/student/MySessions';

// Component to handle root redirect
const RootRedirect = () => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh'
            }}>
                <div>Loading...</div>
            </div>
        );
    }

    return <Navigate to={isAuthenticated ? ROUTES.DASHBOARD : ROUTES.LOGIN} replace />;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <GlobalSearchProvider>
                    <Routes>
                        {/* Public routes */}
                        <Route path={ROUTES.LOGIN} element={<Login />} />
                        <Route path={ROUTES.SIGNUP} element={<SignUp />} />
                        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
                        <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />

                        {/* Shared protected routes */}
                        <Route
                            path={ROUTES.DASHBOARD}
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Dashboard />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path={ROUTES.PROFILE}
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Profile />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        {/* Admin routes */}
                        <Route
                            path={ROUTES.ADMIN_USERS}
                            element={
                                <ProtectedRoute requiredRoles={[ROLES.ADMIN]}>
                                    <Layout>
                                        <Users />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path={ROUTES.ADMIN_COURSES}
                            element={
                                <ProtectedRoute requiredRoles={[ROLES.ADMIN]}>
                                    <Layout>
                                        <Courses />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path={ROUTES.ADMIN_ENROLLMENTS}
                            element={
                                <ProtectedRoute requiredRoles={[ROLES.ADMIN]}>
                                    <Layout>
                                        <Enrollments />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path={ROUTES.ADMIN_SESSIONS}
                            element={
                                <ProtectedRoute requiredRoles={[ROLES.ADMIN]}>
                                    <Layout>
                                        <Sessions />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path={ROUTES.ADMIN_TUTOR_PROFILES}
                            element={
                                <ProtectedRoute requiredRoles={[ROLES.ADMIN]}>
                                    <Layout>
                                        <TutorProfiles />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path={ROUTES.ADMIN_LOCATIONS}
                            element={
                                <ProtectedRoute requiredRoles={[ROLES.ADMIN]}>
                                    <Layout>
                                        <Locations />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        {/* Tutor routes */}
                        <Route
                            path={ROUTES.TUTOR_MY_COURSES}
                            element={
                                <ProtectedRoute requiredRoles={[ROLES.TUTOR]}>
                                    <Layout>
                                        <TutorMyCourses />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path={ROUTES.TUTOR_MY_SESSIONS}
                            element={
                                <ProtectedRoute requiredRoles={[ROLES.TUTOR]}>
                                    <Layout>
                                        <TutorMySessions />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path={ROUTES.TUTOR_MY_STUDENTS}
                            element={
                                <ProtectedRoute requiredRoles={[ROLES.TUTOR]}>
                                    <Layout>
                                        <TutorMyStudents />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path={ROUTES.TUTOR_PROFILE}
                            element={
                                <ProtectedRoute requiredRoles={[ROLES.TUTOR]}>
                                    <Layout>
                                        <TutorProfile />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        {/* Student routes */}
                        <Route
                            path={ROUTES.BROWSE_COURSES}
                            element={
                                <ProtectedRoute requiredRoles={[ROLES.STUDENT]}>
                                    <Layout>
                                        <BrowseCourses />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path={ROUTES.MY_ENROLLMENTS}
                            element={
                                <ProtectedRoute requiredRoles={[ROLES.STUDENT]}>
                                    <Layout>
                                        <MyEnrollments />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path={ROUTES.MY_SESSIONS}
                            element={
                                <ProtectedRoute requiredRoles={[ROLES.STUDENT]}>
                                    <Layout>
                                        <StudentMySessions />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        {/* Default redirect */}
                        <Route path="/" element={<RootRedirect />} />
                        <Route path="*" element={<RootRedirect />} />
                    </Routes>
                </GlobalSearchProvider>
            </AuthProvider>
        </Router>
    );
}

export default App;
