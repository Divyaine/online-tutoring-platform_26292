import { useState, useEffect } from 'react';
import api from '../../utils/api';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import '../Page.css';

const BrowseCourses = () => {
    const [courses, setCourses] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [enrolledCourses, setEnrolledCourses] = useState(new Set());

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [enrolling, setEnrolling] = useState(false);

    useEffect(() => {
        fetchCourses(currentPage);
        fetchMyEnrollments();
    }, [currentPage]);

    const fetchCourses = async (page) => {
        try {
            setLoading(true);
            const response = await api.get(`/courses/active?page=${page}&size=10`);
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

    const fetchMyEnrollments = async () => {
        try {
            const response = await api.get('/enrollments/my-enrollments?size=100');
            const enrolledIds = new Set(
                (response.data.content || []).map(e => e.course?.id).filter(Boolean)
            );
            setEnrolledCourses(enrolledIds);
        } catch (error) {
            console.error('Error fetching enrollments:', error);
        }
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const openCourseDetails = (course) => {
        setSelectedCourse(course);
        setIsModalOpen(true);
    };

    const handleEnroll = async () => {
        if (!selectedCourse) return;

        setEnrolling(true);
        try {
            await api.post(`/enrollments/enroll/${selectedCourse.id}`);
            setEnrolledCourses(prev => new Set([...prev, selectedCourse.id]));
            setIsModalOpen(false);
            alert('Successfully enrolled in the course!');
        } catch (error) {
            console.error('Error enrolling:', error);
            const message = error.response?.data?.message || error.response?.data || 'Failed to enroll';
            alert(message);
        } finally {
            setEnrolling(false);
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
            key: 'tutor',
            label: 'Tutor',
            sortable: false,
            render: (value) => value?.username || 'N/A'
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (_, course) => (
                <div className="action-buttons">
                    {enrolledCourses.has(course.id) ? (
                        <span className="status-badge active">Enrolled</span>
                    ) : (
                        <button
                            className="primary-button"
                            onClick={() => openCourseDetails(course)}
                        >
                            View & Enroll
                        </button>
                    )}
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
                <h1>Browse Courses</h1>
            </div>

            <Table
                data={courses}
                columns={columns}
                pagination={pagination}
                onPageChange={handlePageChange}
                searchable={true}
                searchPlaceholder="Search courses by title, subject, tutor..."
            />

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Course Details"
            >
                {selectedCourse && (
                    <div className="course-details">
                        <h3>{selectedCourse.title}</h3>
                        <p className="course-description">
                            {selectedCourse.description || 'No description available'}
                        </p>

                        <div className="course-info-grid">
                            <div className="info-item">
                                <strong>Subject:</strong> {selectedCourse.subject}
                            </div>
                            <div className="info-item">
                                <strong>Level:</strong> {selectedCourse.level}
                            </div>
                            <div className="info-item">
                                <strong>Duration:</strong> {selectedCourse.duration} hours
                            </div>
                            <div className="info-item">
                                <strong>Price:</strong> ${selectedCourse.price?.toFixed(2)}
                            </div>
                            <div className="info-item">
                                <strong>Tutor:</strong> {selectedCourse.tutor?.username || 'N/A'}
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="modal-button secondary"
                                onClick={() => setIsModalOpen(false)}
                            >
                                Close
                            </button>
                            {!enrolledCourses.has(selectedCourse.id) && (
                                <button
                                    type="button"
                                    className="modal-button primary"
                                    onClick={handleEnroll}
                                    disabled={enrolling}
                                >
                                    {enrolling ? 'Enrolling...' : 'Enroll Now'}
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default BrowseCourses;
