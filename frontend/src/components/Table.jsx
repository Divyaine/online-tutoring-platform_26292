import { useState, useMemo } from 'react';
import './Table.css';

const Table = ({
    data = [],
    columns = [],
    onPageChange,
    pagination = null,
    onSearch,
    searchable = true,
    searchPlaceholder = 'Search...'
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

    const filteredData = useMemo(() => {
        if (!searchTerm || !searchable) return data;

        return data.filter(item =>
            columns.some(column => {
                const value = item[column.key];
                if (value === null || value === undefined) return false;
                return String(value).toLowerCase().includes(searchTerm.toLowerCase());
            })
        );
    }, [data, searchTerm, columns, searchable]);

    const handleSort = (key) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        if (onSearch) {
            onSearch(value);
        }
    };

    return (
        <div className="table-container">
            {searchable && (
                <div className="table-search">
                    <input
                        type="text"
                        placeholder={searchPlaceholder}
                        value={searchTerm}
                        onChange={handleSearch}
                        className="search-input"
                    />
                </div>
            )}

            <div className="table-wrapper">
                <table className="data-table">
                    <thead>
                        <tr>
                            {columns.map((column) => (
                                <th
                                    key={column.key}
                                    onClick={() => column.sortable && handleSort(column.key)}
                                    className={column.sortable ? 'sortable' : ''}
                                >
                                    {column.label}
                                    {sortConfig.key === column.key && (
                                        <span className="sort-indicator">
                                            {sortConfig.direction === 'asc' ? ' ↑' : ' ↓'}
                                        </span>
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length} className="no-data">
                                    No data available
                                </td>
                            </tr>
                        ) : (
                            filteredData.map((row, index) => (
                                <tr key={row.id || index}>
                                    {columns.map((column) => (
                                        <td key={column.key}>
                                            {column.render
                                                ? column.render(row[column.key], row)
                                                : row[column.key] ?? 'N/A'}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {pagination && (
                <div className="pagination">
                    <button
                        onClick={() => onPageChange(pagination.number - 1)}
                        disabled={pagination.number === 0}
                        className="pagination-btn"
                    >
                        Previous
                    </button>
                    <span className="pagination-info">
                        Page {pagination.number + 1} of {pagination.totalPages}
                        ({pagination.totalElements} total items)
                    </span>
                    <button
                        onClick={() => onPageChange(pagination.number + 1)}
                        disabled={pagination.number >= pagination.totalPages - 1}
                        className="pagination-btn"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default Table;

