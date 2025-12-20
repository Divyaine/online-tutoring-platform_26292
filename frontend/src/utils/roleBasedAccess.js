import { ROLES } from '../constants';

// Helper function to normalize role value
const normalizeRole = (role) => {
    // Handle different formats: { name: 'ROLE_STUDENT' }, { name: 'STUDENT' }, 'STUDENT', 'ROLE_STUDENT'
    const roleValue = typeof role === 'string' ? role : role?.name;
    if (!roleValue) return null;
    return roleValue.replace('ROLE_', '');
};

export const hasRole = (user, requiredRole) => {
    if (!user || !user.roles) return false;
    return user.roles.some(role => normalizeRole(role) === requiredRole);
};

export const hasAnyRole = (user, roles) => {
    if (!user || !user.roles) return false;
    return user.roles.some(role => {
        const normalizedRole = normalizeRole(role);
        return normalizedRole && roles.includes(normalizedRole);
    });
};

export const isAdmin = (user) => hasRole(user, ROLES.ADMIN);
export const isTutor = (user) => hasRole(user, ROLES.TUTOR);
export const isStudent = (user) => hasRole(user, ROLES.STUDENT);

export const canAccessRoute = (user, requiredRoles) => {
    if (!requiredRoles || requiredRoles.length === 0) return true;
    return hasAnyRole(user, requiredRoles);
};
