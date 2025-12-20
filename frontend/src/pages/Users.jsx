import { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import api from '../utils/api';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { formatDate } from '../utils/formatDate';
import './Page.css';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
    const [selectedUser, setSelectedUser] = useState(null);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        email: '',
        firstName: '',
        lastName: '',
        phoneNumber: '',
        locationId: '',
        enabled: true
    });

    useEffect(() => {
        fetchUsers(currentPage);
    }, [currentPage]);

    const fetchUsers = async (page) => {
        try {
            setLoading(true);
            const response = await api.get(`/users?page=${page}&size=10&sort=id`);
            setUsers(response.data.content || []);
            setPagination({
                number: response.data.number || 0,
                totalPages: response.data.totalPages || 0,
                totalElements: response.data.totalElements || 0,
                size: response.data.size || 10
            });
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const openCreateModal = () => {
        setModalMode('create');
        setFormData({
            username: '',
            password: '',
            email: '',
            firstName: '',
            lastName: '',
            phoneNumber: '',
            locationId: '',
            enabled: true
        });
        setIsModalOpen(true);
    };

    const openEditModal = (user) => {
        setModalMode('edit');
        setSelectedUser(user);
        setFormData({
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phoneNumber: user.phoneNumber || '',
            locationId: user.location ? user.location.id : '',
            // Note: Username and Password usually not editable directly here or managed differently
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalMode === 'create') {
                await api.post('/users', formData);
            } else {
                await api.put(`/users/${selectedUser.id}`, {
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    phoneNumber: formData.phoneNumber,
                    locationId: formData.locationId
                });
            }
            setIsModalOpen(false);
            fetchUsers(currentPage);
        } catch (error) {
            console.error('Error saving user:', error);
            alert('Failed to save user. Please check your inputs.');
        }
    };

    const handleDelete = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/users/${userId}`);
                fetchUsers(currentPage);
            } catch (error) {
                console.error('Error deleting user:', error);
                alert('Failed to delete user.');
            }
        }
    };

    const columns = [
        { key: 'id', label: 'ID', sortable: true },
        { key: 'username', label: 'Username', sortable: true },
        { key: 'email', label: 'Email', sortable: true },
        { key: 'firstName', label: 'First Name', sortable: true },
        { key: 'lastName', label: 'Last Name', sortable: true },
        {
            key: 'enabled',
            label: 'Status',
            sortable: true,
            render: (value) => (
                <span className={`status-badge ${value ? 'active' : 'inactive'}`}>
                    {value ? 'Active' : 'Inactive'}
                </span>
            )
        },
        {
            key: 'roles',
            label: 'Roles',
            render: (value) => (
                <div className="roles-list">
                    {value?.map((role, idx) => (
                        <span key={idx} className="role-badge">{role.name}</span>
                    ))}
                </div>
            )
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
            render: (_, user) => (
                <div className="action-buttons">
                    <button className="icon-button edit" onClick={() => openEditModal(user)} title="Edit">
                        <FaEdit />
                    </button>
                    <button className="icon-button delete" onClick={() => handleDelete(user.id)} title="Delete">
                        <FaTrash />
                    </button>
                </div>
            )
        }
    ];

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Users Management</h1>
                <button className="primary-button" onClick={openCreateModal}>
                    <FaPlus /> Add User
                </button>
            </div>

            <Table
                data={users}
                columns={columns}
                pagination={pagination}
                onPageChange={handlePageChange}
                searchable={true}
                searchPlaceholder="Search users..."
            />

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={modalMode === 'create' ? 'Create New User' : 'Edit User'}
            >
                <form onSubmit={handleSubmit} className="modal-form">
                    {modalMode === 'create' && (
                        <>
                            <div className="modal-form-group">
                                <label>Username</label>
                                <input
                                    name="username"
                                    value={formData.username}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div className="modal-form-group">
                                <label>Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                        </>
                    )}

                    <div className="modal-form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>First Name</label>
                        <input
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Last Name</label>
                        <input
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Phone Number</label>
                        <input
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleInputChange}
                            placeholder="Optional"
                        />
                    </div>

                    {modalMode === 'create' && (
                        <div className="modal-form-group">
                            <label>Location ID</label>
                            <input
                                type="number"
                                name="locationId"
                                value={formData.locationId}
                                onChange={handleInputChange}
                                placeholder="Optional"
                            />
                        </div>
                    )}

                    <div className="modal-actions">
                        <button type="button" className="modal-button secondary" onClick={() => setIsModalOpen(false)}>
                            Cancel
                        </button>
                        <button type="submit" className="modal-button primary">
                            {modalMode === 'create' ? 'Create User' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Users;

