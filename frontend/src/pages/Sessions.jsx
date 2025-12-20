import { useState, useEffect } from 'react';
import api from '../utils/api';
import Table from '../components/Table';
import { formatDate } from '../utils/formatDate';
import './Page.css';

const Sessions = () => {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [creating, setCreating] = useState(false);
    const [form, setForm] = useState({
        title: '',
        courseId: '',
        startTime: '',
        endTime: '',
        meetingLink: ''
    });

    useEffect(() => {
        fetchSessions();
    }, []);

    const fetchSessions = async () => {
        try {
            setLoading(true);
            const response = await api.get('/sessions');
            setSessions(response.data || []);
        } catch (error) {
            console.error('Error fetching sessions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleCreateSession = async (e) => {
        e.preventDefault();
        try {
            setCreating(true);
            const payload = {
                title: form.title,
                description: '',
                courseId: form.courseId ? Number(form.courseId) : null,
                startTime: form.startTime,
                endTime: form.endTime,
                meetingLink: form.meetingLink,
                status: 'SCHEDULED'
            };
            await api.post('/sessions', payload);
            setShowCreateForm(false);
            setForm({
                title: '',
                courseId: '',
                startTime: '',
                endTime: '',
                meetingLink: ''
            });
            fetchSessions();
        } catch (error) {
            console.error('Error creating session:', error);
            const message = error.response?.data?.message || 'Failed to create session. Please check your input.';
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
            key: 'title',
            label: 'Title',
            sortable: true
        },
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
            ) : 'N/A'
        },
        {
            key: 'createdAt',
            label: 'Created At',
            sortable: true,
            render: (value) => formatDate(value)
        }
    ];

    if (loading && sessions.length === 0) {
        return (
            <div className="page-loading">
                <div>Loading sessions...</div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Sessions Management</h1>
                <button
                    className="primary-button"
                    onClick={() => setShowCreateForm((prev) => !prev)}
                >
                    {showCreateForm ? 'Cancel' : 'Create Session'}
                </button>
            </div>

            {showCreateForm && (
                <form className="inline-form" onSubmit={handleCreateSession}>
                    <div className="inline-form-row">
                        <input
                            name="title"
                            value={form.title}
                            onChange={handleInputChange}
                            placeholder="Title"
                            required
                        />
                        <input
                            name="courseId"
                            type="number"
                            value={form.courseId}
                            onChange={handleInputChange}
                            placeholder="Course ID (optional)"
                        />
                    </div>
                    <div className="inline-form-row">
                        <input
                            name="startTime"
                            type="datetime-local"
                            value={form.startTime}
                            onChange={handleInputChange}
                            placeholder="Start Time"
                            required
                        />
                        <input
                            name="endTime"
                            type="datetime-local"
                            value={form.endTime}
                            onChange={handleInputChange}
                            placeholder="End Time"
                            required
                        />
                        <input
                            name="meetingLink"
                            value={form.meetingLink}
                            onChange={handleInputChange}
                            placeholder="Meeting Link (optional)"
                        />
                    </div>
                    <button
                        type="submit"
                        className="primary-button"
                        disabled={creating}
                    >
                        {creating ? 'Saving...' : 'Save Session'}
                    </button>
                </form>
            )}

            <Table
                data={sessions}
                columns={columns}
                searchable={true}
                searchPlaceholder="Search sessions by title, course, status..."
            />
        </div>
    );
};

export default Sessions;

