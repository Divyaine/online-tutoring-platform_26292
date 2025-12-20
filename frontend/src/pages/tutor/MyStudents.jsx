import { useState, useEffect } from 'react';
import api from '../../utils/api';
import Table from '../../components/Table';
import { formatDate } from '../../utils/formatDate';
import '../Page.css';

const MyStudents = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);

    useEffect(() => {
        fetchMyStudents(currentPage);
    }, [currentPage]);

    const fetchMyStudents = async (page) => {
        try {
            setLoading(true);
            const response = await api.get(`/enrollments/my-students?page=${page}&size=10`);
            setEnrollments(response.data.content || []);
            setPagination({
                number: response.data.number || 0,
                totalPages: response.data.totalPages || 0,
                totalElements: response.data.totalElements || 0,
                size: response.data.size || 10
            });
        } catch (error) {
            console.error('Error fetching my students:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const columns = [
        { key: 'id', label: 'ID', sortable: true },
        {
            key: 'user',
            label: 'Student',
            sortable: false,
            render: (value) => value?.username || 'N/A'
        },
        {
            key: 'userEmail',
            label: 'Email',
            sortable: false,
            render: (_, enrollment) => enrollment.user?.email || 'N/A'
        },
        {
            key: 'course',
            label: 'Course',
            sortable: false,
            render: (value) => value?.title || 'N/A'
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
        }
    ];

    if (loading && enrollments.length === 0) {
        return (
            <div className="page-loading">
                <div>Loading your students...</div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>My Students</h1>
            </div>

            {enrollments.length === 0 && !loading && (
                <div className="info-banner warning">
                    No students enrolled in your courses yet.
                </div>
            )}

            <Table
                data={enrollments}
                columns={columns}
                pagination={pagination}
                onPageChange={handlePageChange}
                searchable={true}
                searchPlaceholder="Search students by name, course..."
            />
        </div>
    );
};

export default MyStudents;
