import { useState, useEffect } from 'react';
import { FaTrash } from 'react-icons/fa';
import api from '../../utils/api';
import Table from '../../components/Table';
import { formatDate } from '../../utils/formatDate';
import '../Page.css';

const MyEnrollments = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);

    useEffect(() => {
        fetchMyEnrollments(currentPage);
    }, [currentPage]);

    const fetchMyEnrollments = async (page) => {
        try {
            setLoading(true);
            const response = await api.get(`/enrollments/my-enrollments?page=${page}&size=10`);
            setEnrollments(response.data.content || []);
            setPagination({
                number: response.data.number || 0,
                totalPages: response.data.totalPages || 0,
                totalElements: response.data.totalElements || 0,
                size: response.data.size || 10
            });
        } catch (error) {
            console.error('Error fetching my enrollments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const handleUnenroll = async (courseId, courseName) => {
        if (window.confirm(`Are you sure you want to unenroll from "${courseName}"?`)) {
            try {
                await api.delete(`/enrollments/unenroll/${courseId}`);
                fetchMyEnrollments(currentPage);
            } catch (error) {
                console.error('Error unenrolling:', error);
                alert('Failed to unenroll from course.');
            }
        }
    };

    const columns = [
        { key: 'id', label: 'ID', sortable: true },
        {
            key: 'course',
            label: 'Course',
            sortable: false,
            render: (value) => value?.title || 'N/A'
        },
        {
            key: 'courseSubject',
            label: 'Subject',
            sortable: false,
            render: (_, enrollment) => enrollment.course?.subject || 'N/A'
        },
        {
            key: 'tutor',
            label: 'Tutor',
            sortable: false,
            render: (_, enrollment) => enrollment.course?.tutor?.username || 'N/A'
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
            key: 'enrolledAt',
            label: 'Enrolled At',
            sortable: true,
            render: (value) => formatDate(value)
        },
        {
            key: 'completedAt',
            label: 'Completed At',
            sortable: true,
            render: (value) => value ? formatDate(value) : '-'
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (_, enrollment) => (
                <div className="action-buttons">
                    {enrollment.status === 'ACTIVE' && (
                        <button
                            className="icon-button delete"
                            onClick={() => handleUnenroll(enrollment.course?.id, enrollment.course?.title)}
                            title="Unenroll"
                        >
                            <FaTrash />
                        </button>
                    )}
                </div>
            )
        }
    ];

    if (loading && enrollments.length === 0) {
        return (
            <div className="page-loading">
                <div>Loading your enrollments...</div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>My Enrollments</h1>
            </div>

            {enrollments.length === 0 && !loading && (
                <div className="info-banner warning">
                    You are not enrolled in any courses yet. Browse courses to get started!
                </div>
            )}

            <Table
                data={enrollments}
                columns={columns}
                pagination={pagination}
                onPageChange={handlePageChange}
                searchable={true}
                searchPlaceholder="Search your enrollments..."
            />
        </div>
    );
};

export default MyEnrollments;
