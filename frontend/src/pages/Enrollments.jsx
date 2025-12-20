import { useState, useEffect } from 'react';
import api from '../utils/api';
import Table from '../components/Table';
import { formatDate } from '../utils/formatDate';
import './Page.css';

const Enrollments = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [creating, setCreating] = useState(false);
    const [form, setForm] = useState({
        userId: '',
        courseId: '',
        status: 'ACTIVE'
    });

    useEffect(() => {
        fetchEnrollments();
    }, []);

    const fetchEnrollments = async () => {
        try {
            setLoading(true);
            const response = await api.get('/enrollments');
            setEnrollments(response.data || []);
        } catch (error) {
            console.error('Error fetching enrollments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleCreateEnrollment = async (e) => {
        e.preventDefault();
        try {
            setCreating(true);
            const payload = {
                userId: Number(form.userId),
                courseId: Number(form.courseId),
                status: form.status || 'ACTIVE'
            };
            await api.post('/enrollments', payload);
            setShowCreateForm(false);
            setForm({
                userId: '',
                courseId: '',
                status: 'ACTIVE'
            });
            fetchEnrollments();
        } catch (error) {
            console.error('Error creating enrollment:', error);
            const message = error.response?.data?.message || 'Failed to create enrollment. Please check your input.';
            alert(message);
        } finally {
            setCreating(false);
        }
    };

    const columns = [
        {
            key: 'id',
            label: 'ID',
            sortable: true
        },
        {
            key: 'user',
            label: 'Student',
            sortable: false,
            render: (value) => value?.username || 'N/A'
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
            render: (value) => formatDate(value) || 'N/A'
        }
    ];

    if (loading && enrollments.length === 0) {
        return (
            <div className="page-loading">
                <div>Loading enrollments...</div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Enrollments Management</h1>
                <button
                    className="primary-button"
                    onClick={() => setShowCreateForm((prev) => !prev)}
                >
                    {showCreateForm ? 'Cancel' : 'Create Enrollment'}
                </button>
            </div>

            {showCreateForm && (
                <form className="inline-form" onSubmit={handleCreateEnrollment}>
                    <div className="inline-form-row">
                        <input
                            name="userId"
                            type="number"
                            value={form.userId}
                            onChange={handleInputChange}
                            placeholder="User ID"
                            required
                        />
                        <input
                            name="courseId"
                            type="number"
                            value={form.courseId}
                            onChange={handleInputChange}
                            placeholder="Course ID"
                            required
                        />
                        <select
                            name="status"
                            value={form.status}
                            onChange={handleInputChange}
                        >
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="COMPLETED">COMPLETED</option>
                            <option value="CANCELLED">CANCELLED</option>
                        </select>
                    </div>
                    <button
                        type="submit"
                        className="primary-button"
                        disabled={creating}
                    >
                        {creating ? 'Saving...' : 'Save Enrollment'}
                    </button>
                </form>
            )}

            <Table
                data={enrollments}
                columns={columns}
                searchable={true}
                searchPlaceholder="Search enrollments by student, course, status..."
            />
        </div>
    );
};

export default Enrollments;

