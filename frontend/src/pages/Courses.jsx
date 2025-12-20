import { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import api from '../utils/api';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { formatDate } from '../utils/formatDate';
import { useAuth } from '../contexts/AuthContext';
import { ROLES } from '../constants';
import './Page.css';

const Courses = () => {
    const { user } = useAuth();
    const [courses, setCourses] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        subject: '',
        level: '',
        price: '',
        duration: '',
        tutorId: ''
    });

    const isTutor = user?.roles?.some(role => role.name === ROLES.TUTOR);

    useEffect(() => {
        fetchCourses(currentPage);
    }, [currentPage]);

    const fetchCourses = async (page) => {
        try {
            setLoading(true);
            const endpoint = isTutor
                ? `/courses/tutor/${user.id}` // If specific endpoint exists for viewing own courses, or filter by tutor logic
                : `/courses?page=${page}&size=10&sort=id`;

            // Note: The main GET /courses might be ADMIN only or return all. 
            // For now, let's stick to the main endpoint and see if it works for Tutors (Read usually allowed).
            // If Tutors only see their own courses, the backend might handle it.
            // Reverting to standard call for consistent pagination structure for now.
            const response = await api.get(`/courses?page=${page}&size=10&sort=id`);
            setCourses(response.data.content || []);
            setPagination({
                number: response.data.number || 0,
                totalPages: response.data.totalPages || 0,
                totalElements: response.data.totalElements || 0,
                size: response.data.size || 10
            });
        } catch (error) {
            console.error('Error fetching courses:', error);
        } finally {
            setLoading(false);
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
            subject: '',
            level: '',
            price: '',
            duration: '',
            tutorId: isTutor ? user?.id : ''
        });
        setIsModalOpen(true);
    };

    const openEditModal = (course) => {
        setModalMode('edit');
        setSelectedCourse(course);
        setFormData({
            title: course.title,
            description: course.description || '',
            subject: course.subject,
            level: course.level,
            price: course.price,
            duration: course.duration,
            tutorId: course.tutor ? course.tutor.id : (isTutor ? user?.id : '')
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                title: formData.title,
                description: formData.description,
                subject: formData.subject,
                level: formData.level,
                price: Number(formData.price) || 0,
                duration: Number(formData.duration) || 0,
                active: true,
                tutorId: formData.tutorId ? Number(formData.tutorId) : null
            };

            console.log('Sending payload:', payload);

            if (modalMode === 'create') {
                await api.post('/courses', payload);
            } else {
                await api.put(`/courses/${selectedCourse.id}`, payload);
            }
            setIsModalOpen(false);
            fetchCourses(currentPage);
        } catch (error) {
            console.error('Error saving course:', error);
            const message = error.response?.data?.message || error.response?.data || error.message || 'Unknown error';
            alert(`Failed to save course: ${message}`);
        }
    };

    const handleDelete = async (courseId) => {
        if (window.confirm('Are you sure you want to delete this course?')) {
            try {
                await api.delete(`/courses/${courseId}`);
                fetchCourses(currentPage);
            } catch (error) {
                console.error('Error deleting course:', error);
                alert('Failed to delete course.');
            }
        }
    };

    const columns = [
        { key: 'id', label: 'ID', sortable: true },
        { key: 'title', label: 'Title', sortable: true },
        { key: 'subject', label: 'Subject', sortable: true },
        { key: 'level', label: 'Level', sortable: true },
        {
            key: 'price',
            label: 'Price',
            sortable: true,
            render: (value) => `$${value?.toFixed(2) || '0.00'}`
        },
        { key: 'duration', label: 'Duration (hrs)', sortable: true },
        {
            key: 'active',
            label: 'Status',
            sortable: true,
            render: (value) => (
                <span className={`status-badge ${value ? 'active' : 'inactive'}`}>
                    {value ? 'Active' : 'Inactive'}
                </span>
            )
        },
        {
            key: 'tutor',
            label: 'Tutor',
            sortable: false,
            render: (value) => value?.username || 'N/A'
        },
        {
            key: 'createdAt',
            label: 'Created At',
            sortable: true,
            render: (value) => formatDate(value)
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (_, course) => (
                <div className="action-buttons">
                    <button className="icon-button edit" onClick={() => openEditModal(course)} title="Edit">
                        <FaEdit />
                    </button>
                    <button className="icon-button delete" onClick={() => handleDelete(course.id)} title="Delete">
                        <FaTrash />
                    </button>
                </div>
            )
        }
    ];

    if (loading && courses.length === 0) {
        return (
            <div className="page-loading">
                <div>Loading courses...</div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Courses Management</h1>
                <button className="primary-button" onClick={openCreateModal}>
                    <FaPlus /> Create Course
                </button>
            </div>

            <Table
                data={courses}
                columns={columns}
                pagination={pagination}
                onPageChange={handlePageChange}
                searchable={true}
                searchPlaceholder="Search courses by title, subject..."
            />

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={modalMode === 'create' ? 'Create New Course' : 'Edit Course'}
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
                        <label>Subject</label>
                        <input
                            name="subject"
                            value={formData.subject}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Level</label>
                        <input
                            name="level"
                            value={formData.level}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Price</label>
                        <input
                            type="number"
                            step="0.01"
                            name="price"
                            value={formData.price}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Duration (Hours)</label>
                        <input
                            type="number"
                            name="duration"
                            value={formData.duration}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Tutor ID</label>
                        <input
                            type="number"
                            name="tutorId"
                            value={formData.tutorId}
                            onChange={handleInputChange}
                            placeholder="Optional"
                            readOnly={isTutor} // Read-only for Tutors since it's auto-filled
                            disabled={isTutor} // Visually disabled
                        />
                        {isTutor && <small className="form-hint">Automatically set to your ID</small>}
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="modal-button secondary" onClick={() => setIsModalOpen(false)}>
                            Cancel
                        </button>
                        <button type="submit" className="modal-button primary">
                            {modalMode === 'create' ? 'Create Course' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Courses;

