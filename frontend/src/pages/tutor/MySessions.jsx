import { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import api from '../../utils/api';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import { formatDate } from '../../utils/formatDate';
import '../Page.css';

const MySessions = () => {
    const [sessions, setSessions] = useState([]);
    const [myCourses, setMyCourses] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [selectedSession, setSelectedSession] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        courseId: '',
        startTime: '',
        endTime: '',
        meetingLink: '',
        status: 'SCHEDULED'
    });

    useEffect(() => {
        fetchMySessions(currentPage);
        fetchMyCourses();
    }, [currentPage]);

    const fetchMySessions = async (page) => {
        try {
            setLoading(true);
            const response = await api.get(`/sessions/my-sessions?page=${page}&size=10`);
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

    const fetchMyCourses = async () => {
        try {
            const response = await api.get('/courses/my-courses?size=100');
            setMyCourses(response.data.content || []);
        } catch (error) {
            console.error('Error fetching my courses:', error);
        }
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const openCreateModal = () => {
        setModalMode('create');
        setFormData({
            title: '',
            description: '',
            courseId: myCourses.length > 0 ? myCourses[0].id : '',
            startTime: '',
            endTime: '',
            meetingLink: '',
            status: 'SCHEDULED'
        });
        setIsModalOpen(true);
    };

    const openEditModal = (session) => {
        setModalMode('edit');
        setSelectedSession(session);
        setFormData({
            title: session.title,
            description: session.description || '',
            courseId: session.course?.id || '',
            startTime: session.startTime ? session.startTime.substring(0, 16) : '',
            endTime: session.endTime ? session.endTime.substring(0, 16) : '',
            meetingLink: session.meetingLink || '',
            status: session.status || 'SCHEDULED'
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                title: formData.title,
                description: formData.description,
                courseId: Number(formData.courseId),
                startTime: formData.startTime,
                endTime: formData.endTime,
                meetingLink: formData.meetingLink,
                status: formData.status
            };

            if (modalMode === 'create') {
                await api.post('/sessions', payload);
            } else {
                await api.put(`/sessions/${selectedSession.id}`, payload);
            }
            setIsModalOpen(false);
            fetchMySessions(currentPage);
        } catch (error) {
            console.error('Error saving session:', error);
            const message = error.response?.data?.message || error.response?.data || error.message || 'Unknown error';
            alert(`Failed to save session: ${message}`);
        }
    };

    const handleDelete = async (sessionId) => {
        if (window.confirm('Are you sure you want to delete this session?')) {
            try {
                await api.delete(`/sessions/${sessionId}`);
                fetchMySessions(currentPage);
            } catch (error) {
                console.error('Error deleting session:', error);
                alert('Failed to delete session.');
            }
        }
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
            key: 'actions',
            label: 'Actions',
            render: (_, session) => (
                <div className="action-buttons">
                    <button className="icon-button edit" onClick={() => openEditModal(session)} title="Edit">
                        <FaEdit />
                    </button>
                    <button className="icon-button delete" onClick={() => handleDelete(session.id)} title="Delete">
                        <FaTrash />
                    </button>
                </div>
            )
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
                <button className="primary-button" onClick={openCreateModal} disabled={myCourses.length === 0}>
                    <FaPlus /> Create Session
                </button>
            </div>

            {myCourses.length === 0 && (
                <div className="info-banner warning">
                    You need to create a course first before adding sessions.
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

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={modalMode === 'create' ? 'Create New Session' : 'Edit Session'}
            >
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="modal-form-group">
                        <label>Title</label>
                        <input
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            rows="3"
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Course</label>
                        <select
                            name="courseId"
                            value={formData.courseId}
                            onChange={handleInputChange}
                            required
                        >
                            <option value="">Select a course</option>
                            {myCourses.map(course => (
                                <option key={course.id} value={course.id}>
                                    {course.title}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="modal-form-group">
                        <label>Start Time</label>
                        <input
                            type="datetime-local"
                            name="startTime"
                            value={formData.startTime}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>End Time</label>
                        <input
                            type="datetime-local"
                            name="endTime"
                            value={formData.endTime}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Meeting Link</label>
                        <input
                            type="url"
                            name="meetingLink"
                            value={formData.meetingLink}
                            onChange={handleInputChange}
                            placeholder="https://..."
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Status</label>
                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleInputChange}
                        >
                            <option value="SCHEDULED">Scheduled</option>
                            <option value="ONGOING">Ongoing</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="modal-button secondary" onClick={() => setIsModalOpen(false)}>
                            Cancel
                        </button>
                        <button type="submit" className="modal-button primary">
                            {modalMode === 'create' ? 'Create Session' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default MySessions;
