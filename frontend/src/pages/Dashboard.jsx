import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { FiUsers, FiBook, FiCalendar, FiUser, FiMapPin, FiUserCheck, FiBookOpen } from 'react-icons/fi';
import { ROUTES, ROLES } from '../constants';
import './Dashboard.css';

const Dashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    // Determine user's primary role - check multiple formats
    const hasRole = (roleName) => {
        if (!user || !user.roles) return false;
        const result = user.roles.some(role => {
            // Handle different role formats: { name: 'ROLE_STUDENT' }, { name: 'STUDENT' }, 'STUDENT', 'ROLE_STUDENT'
            const roleValue = typeof role === 'string' ? role : role.name;
            if (!roleValue) return false;
            const normalizedRole = roleValue.replace('ROLE_', '');
            return normalizedRole === roleName;
        });
        return result;
    };

    const isAdmin = hasRole(ROLES.ADMIN);
    const isTutor = hasRole(ROLES.TUTOR);
    const isStudent = hasRole(ROLES.STUDENT);

    useEffect(() => {
        if (user) {
            fetchDashboardData();
        }
    }, [isAdmin, isTutor, isStudent, user]);

    const fetchDashboardData = async () => {
        try {
            let response;
            if (isAdmin) {
                response = await api.get('/dashboard/admin');
            } else if (isTutor) {
                response = await api.get('/dashboard/tutor');
            } else if (isStudent) {
                response = await api.get('/dashboard/student');
            }
            setStats(response?.data || null);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Admin stat cards
    const getAdminStatCards = () => [
        { title: 'Total Users', value: stats?.totalUsers || 0, icon: FiUsers, color: '#3b82f6', bgColor: '#dbeafe' },
        { title: 'Total Courses', value: stats?.totalCourses || 0, icon: FiBook, color: '#10b981', bgColor: '#d1fae5' },
        { title: 'Active Courses', value: stats?.activeCourses || 0, icon: FiBook, color: '#059669', bgColor: '#d1fae5' },
        { title: 'Total Enrollments', value: stats?.totalEnrollments || 0, icon: FiCalendar, color: '#f59e0b', bgColor: '#fef3c7' },
        { title: 'Total Sessions', value: stats?.totalSessions || 0, icon: FiCalendar, color: '#8b5cf6', bgColor: '#ede9fe' },
        { title: 'Total Tutors', value: stats?.totalTutors || 0, icon: FiUser, color: '#ef4444', bgColor: '#fee2e2' },
        { title: 'Total Locations', value: stats?.totalLocations || 0, icon: FiMapPin, color: '#06b6d4', bgColor: '#cffafe' }
    ];

    // Tutor stat cards
    const getTutorStatCards = () => [
        { title: 'My Courses', value: stats?.myCourses || 0, icon: FiBook, color: '#10b981', bgColor: '#d1fae5' },
        { title: 'My Students', value: stats?.myStudents || 0, icon: FiUserCheck, color: '#3b82f6', bgColor: '#dbeafe' },
        { title: 'My Sessions', value: stats?.mySessions || 0, icon: FiCalendar, color: '#8b5cf6', bgColor: '#ede9fe' },
        { title: 'Upcoming Sessions', value: stats?.upcomingSessions || 0, icon: FiCalendar, color: '#f59e0b', bgColor: '#fef3c7' }
    ];

    // Student stat cards
    const getStudentStatCards = () => [
        { title: 'My Enrollments', value: stats?.myEnrollments || 0, icon: FiBook, color: '#10b981', bgColor: '#d1fae5' },
        { title: 'Active Enrollments', value: stats?.activeEnrollments || 0, icon: FiBookOpen, color: '#3b82f6', bgColor: '#dbeafe' },
        { title: 'Upcoming Sessions', value: stats?.upcomingSessions || 0, icon: FiCalendar, color: '#f59e0b', bgColor: '#fef3c7' },
        { title: 'Available Courses', value: stats?.availableCourses || 0, icon: FiBook, color: '#8b5cf6', bgColor: '#ede9fe' }
    ];

    const getStatCards = () => {
        if (isAdmin) return getAdminStatCards();
        if (isTutor) return getTutorStatCards();
        if (isStudent) return getStudentStatCards();
        return [];
    };

    // Admin quick actions
    const renderAdminQuickActions = () => (
        <div className="quick-actions">
            <button className="action-btn" onClick={() => navigate(ROUTES.ADMIN_USERS)}>
                Manage Users
            </button>
            <button className="action-btn" onClick={() => navigate(ROUTES.ADMIN_COURSES)}>
                View All Courses
            </button>
            <button className="action-btn" onClick={() => navigate(ROUTES.ADMIN_LOCATIONS)}>
                Manage Locations
            </button>
        </div>
    );

    // Tutor quick actions
    const renderTutorQuickActions = () => (
        <div className="quick-actions">
            <button className="action-btn" onClick={() => navigate(ROUTES.TUTOR_MY_COURSES)}>
                Create Course
            </button>
            <button className="action-btn" onClick={() => navigate(ROUTES.TUTOR_MY_SESSIONS)}>
                Schedule Session
            </button>
            <button className="action-btn" onClick={() => navigate(ROUTES.TUTOR_PROFILE)}>
                Edit Profile
            </button>
        </div>
    );

    // Student quick actions
    const renderStudentQuickActions = () => (
        <div className="quick-actions">
            <button className="action-btn" onClick={() => navigate(ROUTES.BROWSE_COURSES)}>
                Browse Courses
            </button>
            <button className="action-btn" onClick={() => navigate(ROUTES.MY_ENROLLMENTS)}>
                My Enrollments
            </button>
            <button className="action-btn" onClick={() => navigate(ROUTES.MY_SESSIONS)}>
                View Sessions
            </button>
        </div>
    );

    const renderQuickActions = () => {
        if (isAdmin) return renderAdminQuickActions();
        if (isTutor) return renderTutorQuickActions();
        if (isStudent) return renderStudentQuickActions();
        return null;
    };

    // Get role name for display
    const getRoleName = () => {
        if (isAdmin) return 'Admin';
        if (isTutor) return 'Tutor';
        if (isStudent) return 'Student';
        return 'User';
    };

    // Welcome message based on role
    const getWelcomeMessage = () => {
        if (isAdmin) return 'System Overview - Manage the entire platform';
        if (isTutor) return 'Manage your courses, sessions, and students';
        if (isStudent) return 'Browse courses and track your learning progress';
        return 'Welcome to Tutor Platform';
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div>Loading dashboard data...</div>
            </div>
        );
    }

    const statCards = getStatCards();

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h1>{getRoleName()} Dashboard</h1>
                <p>{getWelcomeMessage()}</p>
            </div>

            <div className="stats-grid">
                {statCards.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div key={index} className="stat-card">
                            <div className="stat-icon" style={{ backgroundColor: stat.bgColor, color: stat.color }}>
                                <Icon />
                            </div>
                            <div className="stat-content">
                                <h3 className="stat-value">{stat.value}</h3>
                                <p className="stat-title">{stat.title}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="dashboard-sections">
                {/* Recent Activity / Items Section */}
                {isTutor && stats?.recentCourses?.length > 0 && (
                    <div className="dashboard-section">
                        <h2>Recent Courses</h2>
                        <div className="recent-items">
                            {stats.recentCourses.map(course => (
                                <div key={course.id} className="recent-item">
                                    <span className="item-title">{course.title}</span>
                                    <span className="item-meta">{course.subject}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {isStudent && stats?.recentEnrollments?.length > 0 && (
                    <div className="dashboard-section">
                        <h2>Recent Enrollments</h2>
                        <div className="recent-items">
                            {stats.recentEnrollments.map(enrollment => (
                                <div key={enrollment.id} className="recent-item">
                                    <span className="item-title">{enrollment.course?.title}</span>
                                    <span className={`status-badge ${enrollment.status?.toLowerCase()}`}>
                                        {enrollment.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Quick Actions Section */}
                <div className="dashboard-section">
                    <h2>Quick Actions</h2>
                    {renderQuickActions()}
                </div>

                {/* Upcoming Sessions Section */}
                {(isTutor || isStudent) && stats?.upcomingSessionsList?.length > 0 && (
                    <div className="dashboard-section">
                        <h2>Upcoming Sessions</h2>
                        <div className="recent-items">
                            {stats.upcomingSessionsList.map(session => (
                                <div key={session.id} className="recent-item">
                                    <span className="item-title">{session.title}</span>
                                    <span className="item-meta">
                                        {new Date(session.startTime).toLocaleDateString()} at{' '}
                                        {new Date(session.startTime).toLocaleTimeString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
