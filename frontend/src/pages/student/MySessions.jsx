import { useState, useEffect } from 'react';
import api from '../../utils/api';
import Table from '../../components/Table';
import { formatDate } from '../../utils/formatDate';
import '../Page.css';

const MySessions = () => {
    const [sessions, setSessions] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);

    useEffect(() => {
        fetchMySessions(currentPage);
    }, [currentPage]);

    const fetchMySessions = async (page) => {
        try {
            setLoading(true);
            const response = await api.get(`/sessions/enrolled?page=${page}&size=10`);
            setSessions(response.data.content || []);
            setPagination({
                number: response.data.number || 0,
                totalPages: response.data.totalPages || 0,
                totalElements: response.data.totalElements || 0,
                size: response.data.size || 10
            });
        } catch (error) {
            console.error('Error fetching my sessions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const columns = [
        { key: 'id', label: 'ID', sortable: true },
        { key: 'title', label: 'Title', sortable: true },
        {
            key: 'course',
            label: 'Course',
            sortable: false,
            render: (value) => value?.title || 'N/A'
        },
        {
            key: 'startTime',
            label: 'Start Time',
            sortable: true,
            render: (value) => formatDate(value)
        },
        {
            key: 'endTime',
            label: 'End Time',
            sortable: true,
            render: (value) => formatDate(value)
        },
        {
            key: 'status',
            label: 'Status',
            sortable: true,
            render: (value) => (
                <span className={`status-badge ${value?.toLowerCase()}`}>
                    {value}
                </span>
            )
        },
        {
            key: 'meetingLink',
            label: 'Meeting Link',
            sortable: false,
            render: (value) => value ? (
                <a href={value} target="_blank" rel="noopener noreferrer" className="link">
                    Join Meeting
                </a>
            ) : '-'
        }
    ];

    if (loading && sessions.length === 0) {
        return (
            <div className="page-loading">
                <div>Loading your sessions...</div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>My Sessions</h1>
            </div>

            {sessions.length === 0 && !loading && (
                <div className="info-banner warning">
                    No sessions available. Enroll in courses to see their sessions.
                </div>
            )}

            <Table
                data={sessions}
                columns={columns}
                pagination={pagination}
                onPageChange={handlePageChange}
                searchable={true}
                searchPlaceholder="Search your sessions..."
            />
        </div>
    );
};

export default MySessions;
