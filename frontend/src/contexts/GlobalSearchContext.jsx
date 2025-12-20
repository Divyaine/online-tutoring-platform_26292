import { createContext, useContext, useState, useCallback } from 'react';
import api from '../utils/api';

const GlobalSearchContext = createContext(null);

export const useGlobalSearch = () => {
    const context = useContext(GlobalSearchContext);
    if (!context) {
        throw new Error('useGlobalSearch must be used within GlobalSearchProvider');
    }
    return context;
};

export const GlobalSearchProvider = ({ children }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    const performSearch = useCallback(async (query) => {
        setSearchQuery(query);

        if (!query || query.trim() === '' || query.length < 2) {
            setSearchResults([]);
            return;
        }

        setIsSearching(true);

        try {
            const searchTerm = query.toLowerCase();
            const results = [];

            // Search courses
            try {
                const coursesRes = await api.get('/courses?page=0&size=100');
                const courses = coursesRes.data?.content || [];
                courses.forEach(course => {
                    if (
                        course.title?.toLowerCase().includes(searchTerm) ||
                        course.subject?.toLowerCase().includes(searchTerm) ||
                        course.description?.toLowerCase().includes(searchTerm)
                    ) {
                        results.push({
                            type: 'Course',
                            id: course.id,
                            title: course.title,
                            subtitle: course.subject || 'No subject',
                            link: '/courses'
                        });
                    }
                });
            } catch (e) { /* ignore */ }

            // Search users (admin only, will fail silently for non-admin)
            try {
                const usersRes = await api.get('/users?page=0&size=100');
                const users = usersRes.data?.content || [];
                users.forEach(user => {
                    if (
                        user.username?.toLowerCase().includes(searchTerm) ||
                        user.email?.toLowerCase().includes(searchTerm) ||
                        user.firstName?.toLowerCase().includes(searchTerm) ||
                        user.lastName?.toLowerCase().includes(searchTerm)
                    ) {
                        results.push({
                            type: 'User',
                            id: user.id,
                            title: user.username,
                            subtitle: `${user.firstName} ${user.lastName}`,
                            link: '/users'
                        });
                    }
                });
            } catch (e) { /* ignore - user may not have access */ }

            // Search tutor profiles
            try {
                const tutorsRes = await api.get('/tutor-profiles?page=0&size=100');
                const tutors = tutorsRes.data?.content || [];
                tutors.forEach(tutor => {
                    if (
                        tutor.specialization?.toLowerCase().includes(searchTerm) ||
                        tutor.user?.username?.toLowerCase().includes(searchTerm) ||
                        tutor.bio?.toLowerCase().includes(searchTerm)
                    ) {
                        results.push({
                            type: 'Tutor',
                            id: tutor.id,
                            title: tutor.user?.username || 'Unknown',
                            subtitle: tutor.specialization || 'No specialization',
                            link: '/tutor-profiles'
                        });
                    }
                });
            } catch (e) { /* ignore */ }

            // Search sessions
            try {
                const sessionsRes = await api.get('/sessions');
                const sessions = sessionsRes.data || [];
                sessions.forEach(session => {
                    if (
                        session.title?.toLowerCase().includes(searchTerm) ||
                        session.description?.toLowerCase().includes(searchTerm)
                    ) {
                        results.push({
                            type: 'Session',
                            id: session.id,
                            title: session.title,
                            subtitle: session.course?.title || 'No course',
                            link: '/sessions'
                        });
                    }
                });
            } catch (e) { /* ignore */ }

            setSearchResults(results.slice(0, 10)); // Limit to 10 results
        } catch (error) {
            console.error('Search error:', error);
            setSearchResults([]);
        } finally {
            setIsSearching(false);
        }
    }, []);

    const clearSearch = () => {
        setSearchQuery('');
        setSearchResults([]);
    };

    const value = {
        searchQuery,
        searchResults,
        isSearching,
        performSearch,
        clearSearch
    };

    return (
        <GlobalSearchContext.Provider value={value}>
            {children}
        </GlobalSearchContext.Provider>
    );
};
