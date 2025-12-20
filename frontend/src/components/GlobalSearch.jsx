import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGlobalSearch } from '../contexts/GlobalSearchContext';
import { FiSearch, FiX, FiBook, FiUser, FiUsers, FiCalendar } from 'react-icons/fi';
import './GlobalSearch.css';

const GlobalSearch = () => {
    const navigate = useNavigate();
    const { searchQuery, searchResults, isSearching, performSearch, clearSearch } = useGlobalSearch();
    const [isOpen, setIsOpen] = useState(false);
    const searchRef = useRef(null);
    const debounceRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e) => {
        const query = e.target.value;

        // Debounce search
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            performSearch(query);
        }, 300);
    };

    const handleClear = () => {
        clearSearch();
        setIsOpen(false);
    };

    const handleResultClick = (result) => {
        navigate(result.link);
        setIsOpen(false);
        clearSearch();
    };

    const getIcon = (type) => {
        switch (type) {
            case 'Course': return <FiBook />;
            case 'User': return <FiUsers />;
            case 'Tutor': return <FiUser />;
            case 'Session': return <FiCalendar />;
            default: return <FiSearch />;
        }
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'Course': return '#10b981';
            case 'User': return '#3b82f6';
            case 'Tutor': return '#8b5cf6';
            case 'Session': return '#f59e0b';
            default: return '#6b7280';
        }
    };

    return (
        <div className="global-search" ref={searchRef}>
            <div className="search-input-wrapper">
                <FiSearch className="search-icon" />
                <input
                    type="text"
                    placeholder="Search courses, users, sessions..."
                    defaultValue={searchQuery}
                    onChange={handleSearch}
                    onFocus={() => setIsOpen(true)}
                    className="global-search-input"
                />
                {searchQuery && (
                    <button onClick={handleClear} className="clear-search-btn">
                        <FiX />
                    </button>
                )}
            </div>

            {isOpen && (searchQuery.length >= 2 || searchResults.length > 0) && (
                <div className="search-results-dropdown">
                    {isSearching ? (
                        <div className="search-loading">Searching...</div>
                    ) : searchResults.length > 0 ? (
                        <ul className="search-results-list">
                            {searchResults.map((result, index) => (
                                <li
                                    key={`${result.type}-${result.id}-${index}`}
                                    className="search-result-item"
                                    onClick={() => handleResultClick(result)}
                                >
                                    <span
                                        className="result-icon"
                                        style={{ color: getTypeColor(result.type) }}
                                    >
                                        {getIcon(result.type)}
                                    </span>
                                    <div className="result-content">
                                        <span className="result-title">{result.title}</span>
                                        <span className="result-subtitle">{result.subtitle}</span>
                                    </div>
                                    <span
                                        className="result-type-badge"
                                        style={{ backgroundColor: getTypeColor(result.type) }}
                                    >
                                        {result.type}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : searchQuery.length >= 2 ? (
                        <div className="no-results">No results found for "{searchQuery}"</div>
                    ) : (
                        <div className="search-hint">Type at least 2 characters to search</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default GlobalSearch;
