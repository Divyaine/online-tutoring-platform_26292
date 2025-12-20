import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');

        if (storedUser && token) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (error) {
                console.error('Error parsing user data:', error);
                localStorage.removeItem('user');
                localStorage.removeItem('token');
            }
        }
        setLoading(false);
    }, []);

    const login = async (username, password, twoFactorCode = null) => {
        try {
            const response = await api.post('/auth/login', {
                username,
                password,
                twoFactorCode
            });

            const { token, id, username: userUsername, email, firstName, lastName, roles, requiresTwoFactor } = response.data;

            if (requiresTwoFactor && !twoFactorCode) {
                return { requiresTwoFactor: true };
            }

            localStorage.setItem('token', token);

            // Store user info with roles from login response
            const currentUser = {
                id,
                username: userUsername,
                email,
                firstName,
                lastName,
                roles: roles ? roles.map(r => ({ name: r })) : []
            };
            localStorage.setItem('user', JSON.stringify(currentUser));
            setUser(currentUser);

            return { success: true, user: currentUser };
        } catch (error) {
            throw error;
        }
    };

    const register = async (userData) => {
        try {
            const response = await api.post('/auth/register', userData);
            const { token, id, username, email, firstName, lastName, roles, requiresTwoFactor } = response.data;

            localStorage.setItem('token', token);

            // Store user info with roles from register response
            const currentUser = {
                id,
                username,
                email,
                firstName,
                lastName,
                roles: roles ? roles.map(r => ({ name: r })) : []
            };
            localStorage.setItem('user', JSON.stringify(currentUser));
            setUser(currentUser);

            return { success: true, user: currentUser, requiresTwoFactor };
        } catch (error) {
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const requestPasswordReset = async (email) => {
        try {
            await api.post('/auth/password-reset/request', { email });
            return { success: true };
        } catch (error) {
            throw error;
        }
    };

    const confirmPasswordReset = async (token, newPassword) => {
        try {
            await api.post('/auth/password-reset/confirm', { token, newPassword });
            return { success: true };
        } catch (error) {
            throw error;
        }
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        requestPasswordReset,
        confirmPasswordReset,
        isAuthenticated: !!user
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

