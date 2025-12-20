import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import GlobalSearch from './GlobalSearch';
import { ROUTES, ROLES } from '../constants';
import { FiMenu, FiX, FiHome, FiUsers, FiBook, FiCalendar, FiUser, FiMapPin, FiLogOut, FiSettings, FiBookOpen, FiUserCheck } from 'react-icons/fi';
import './Layout.css';

const Layout = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    const handleLogout = () => {
        logout();
        setDropdownOpen(false);
        navigate(ROUTES.LOGIN);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };

        if (dropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [dropdownOpen]);

    // Helper to check if user has a specific role - check multiple formats
    const hasRole = (roleName) => {
        if (!user || !user.roles) return false;
        return user.roles.some(role => {
            // Handle different role formats: { name: 'ROLE_STUDENT' }, { name: 'STUDENT' }, 'STUDENT', 'ROLE_STUDENT'
            const roleValue = typeof role === 'string' ? role : role.name;
            if (!roleValue) return false;
            const normalizedRole = roleValue.replace('ROLE_', '');
            return normalizedRole === roleName;
        });
    };

    // Get user's primary role for display
    const getPrimaryRole = () => {
        if (hasRole(ROLES.ADMIN)) return ROLES.ADMIN;
        if (hasRole(ROLES.TUTOR)) return ROLES.TUTOR;
        if (hasRole(ROLES.STUDENT)) return ROLES.STUDENT;
        return 'USER';
    };

    // Build menu items based on user role
    const getMenuItems = () => {
        const items = [];

        // Dashboard is always first
        items.push({ path: ROUTES.DASHBOARD, label: 'Dashboard', icon: FiHome });

        if (hasRole(ROLES.ADMIN)) {
            // Admin menu
            items.push({ path: ROUTES.ADMIN_USERS, label: 'Users', icon: FiUsers });
            items.push({ path: ROUTES.ADMIN_COURSES, label: 'All Courses', icon: FiBook });
            items.push({ path: ROUTES.ADMIN_ENROLLMENTS, label: 'All Enrollments', icon: FiCalendar });
            items.push({ path: ROUTES.ADMIN_SESSIONS, label: 'All Sessions', icon: FiCalendar });
            items.push({ path: ROUTES.ADMIN_TUTOR_PROFILES, label: 'Tutor Profiles', icon: FiUser });
            items.push({ path: ROUTES.ADMIN_LOCATIONS, label: 'Locations', icon: FiMapPin });
        } else if (hasRole(ROLES.TUTOR)) {
            // Tutor menu
            items.push({ path: ROUTES.TUTOR_MY_COURSES, label: 'My Courses', icon: FiBook });
            items.push({ path: ROUTES.TUTOR_MY_STUDENTS, label: 'My Students', icon: FiUserCheck });
            items.push({ path: ROUTES.TUTOR_MY_SESSIONS, label: 'My Sessions', icon: FiCalendar });
            items.push({ path: ROUTES.TUTOR_PROFILE, label: 'Tutor Profile', icon: FiUser });
        } else if (hasRole(ROLES.STUDENT)) {
            // Student menu
            items.push({ path: ROUTES.BROWSE_COURSES, label: 'Browse Courses', icon: FiBookOpen });
            items.push({ path: ROUTES.MY_ENROLLMENTS, label: 'My Enrollments', icon: FiBook });
            items.push({ path: ROUTES.MY_SESSIONS, label: 'My Sessions', icon: FiCalendar });
        }

        return items;
    };

    const menuItems = getMenuItems();

    return (
        <div className="layout">
            <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
                <div className="sidebar-header">
                    <h2 className="sidebar-logo">Tutor Platform</h2>
                    <button
                        className="sidebar-toggle"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                    >
                        {sidebarOpen ? <FiX /> : <FiMenu />}
                    </button>
                </div>

                <nav className="sidebar-nav">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`nav-item ${isActive ? 'active' : ''}`}
                            >
                                <Icon className="nav-icon" />
                                {sidebarOpen && <span>{item.label}</span>}
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            <div className="main-content">
                <header className="header">
                    <div className="header-left">
                        <GlobalSearch />
                    </div>
                    <div className="header-right">
                        <div className="user-menu" ref={dropdownRef}>
                            <button
                                className="user-name-btn"
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                            >
                                <div className="user-info-header">
                                    <span className="user-name">{user?.username || 'User'}</span>
                                    <span className="user-role-badge">{getPrimaryRole()}</span>
                                </div>
                            </button>
                            {dropdownOpen && (
                                <div className="user-dropdown">
                                    <Link
                                        to={ROUTES.PROFILE}
                                        className="dropdown-item"
                                        onClick={() => setDropdownOpen(false)}
                                    >
                                        <FiUser /> Profile
                                    </Link>
                                    <Link
                                        to="/settings"
                                        className="dropdown-item"
                                        onClick={() => setDropdownOpen(false)}
                                    >
                                        <FiSettings /> Settings
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="dropdown-item"
                                    >
                                        <FiLogOut /> Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="content">
                    {children}
                </main>

                <footer className="footer">
                    <div className="footer-content">
                        <p>&copy; {new Date().getFullYear()} Online Tutor Platform. All rights reserved.</p>
                        <div className="footer-links">
                            <a href="/privacy">Privacy Policy</a>
                            <a href="/terms">Terms of Service</a>
                            <a href="/contact">Contact Us</a>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default Layout;
