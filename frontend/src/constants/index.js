export const API_BASE_URL = 'http://localhost:8080/api';

export const ROLES = {
    ADMIN: 'ADMIN',
    TUTOR: 'TUTOR',
    STUDENT: 'STUDENT'
};

export const ROUTES = {
    // Auth routes
    LOGIN: '/login',
    SIGNUP: '/signup',
    FORGOT_PASSWORD: '/forgot-password',
    RESET_PASSWORD: '/reset-password',

    // Shared routes
    DASHBOARD: '/dashboard',
    PROFILE: '/profile',

    // Admin only routes
    ADMIN_USERS: '/admin/users',
    ADMIN_COURSES: '/admin/courses',
    ADMIN_ENROLLMENTS: '/admin/enrollments',
    ADMIN_SESSIONS: '/admin/sessions',
    ADMIN_TUTOR_PROFILES: '/admin/tutor-profiles',
    ADMIN_LOCATIONS: '/admin/locations',

    // Tutor routes
    TUTOR_MY_COURSES: '/tutor/courses',
    TUTOR_MY_STUDENTS: '/tutor/students',
    TUTOR_MY_SESSIONS: '/tutor/sessions',
    TUTOR_PROFILE: '/tutor/profile',

    // Student routes
    BROWSE_COURSES: '/courses',
    MY_ENROLLMENTS: '/my-enrollments',
    MY_SESSIONS: '/my-sessions',

    // Legacy routes (for backward compatibility - redirect to new)
    USERS: '/admin/users',
    COURSES: '/courses',
    ENROLLMENTS: '/admin/enrollments',
    SESSIONS: '/admin/sessions',
    TUTOR_PROFILES: '/admin/tutor-profiles',
    LOCATIONS: '/admin/locations'
};

export const ENROLLMENT_STATUS = {
    ACTIVE: 'ACTIVE',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED'
};

export const SESSION_STATUS = {
    SCHEDULED: 'SCHEDULED',
    ONGOING: 'ONGOING',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED'
};

export const PAGINATION_DEFAULT = {
    page: 0,
    size: 10
};
