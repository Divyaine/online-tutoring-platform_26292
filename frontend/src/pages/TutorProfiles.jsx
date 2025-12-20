import { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import Table from '../components/Table';
import './Page.css';

const TutorProfiles = () => {
    const { user } = useAuth();
    const [profiles, setProfiles] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [creating, setCreating] = useState(false);
    const [hasProfile, setHasProfile] = useState(false);
    const [form, setForm] = useState({
        specialization: '',
        hourlyRate: '',
        yearsOfExperience: '',
        education: '',
        bio: ''
    });

    useEffect(() => {
        fetchProfiles(currentPage);
    }, [currentPage]);

    useEffect(() => {
        // Check if current user already has a profile
        if (user?.id && profiles.length > 0) {
            const userProfile = profiles.find(p => p.user?.id === user.id);
            setHasProfile(!!userProfile);
        }
    }, [user, profiles]);

    const fetchProfiles = async (page) => {
        try {
            setLoading(true);
            const response = await api.get(`/tutor-profiles?page=${page}&size=10`);
            setProfiles(response.data.content || []);
            setPagination({
                number: response.data.number || 0,
                totalPages: response.data.totalPages || 0,
                totalElements: response.data.totalElements || 0,
                size: response.data.size || 10
            });
        } catch (error) {
            console.error('Error fetching tutor profiles:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleCreateProfile = async (e) => {
        e.preventDefault();
        try {
            setCreating(true);
            const payload = {
                // userId will be null, backend will use current user
                specialization: form.specialization,
                hourlyRate: Number(form.hourlyRate) || 0,
                yearsOfExperience: Number(form.yearsOfExperience) || 0,
                education: form.education,
                bio: form.bio
            };
            await api.post('/tutor-profiles', payload);
            setShowCreateForm(false);
            setForm({
                specialization: '',
                hourlyRate: '',
                yearsOfExperience: '',
                education: '',
                bio: ''
            });
            fetchProfiles(currentPage);
            alert('Tutor profile created successfully!');
        } catch (error) {
            console.error('Error creating tutor profile:', error);
            const message = error.response?.data?.message || 'Failed to create tutor profile. Please check your input.';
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
            label: 'Tutor',
            sortable: false,
            render: (value) => value?.username || 'N/A'
        },
        {
            key: 'specialization',
            label: 'Specialization',
            sortable: true
        },
        {
            key: 'hourlyRate',
            label: 'Hourly Rate',
            sortable: true,
            render: (value) => `$${value?.toFixed(2) || '0.00'}`
        },
        {
            key: 'yearsOfExperience',
            label: 'Experience (Years)',
            sortable: true
        },
        {
            key: 'education',
            label: 'Education',
            sortable: false
        },
        {
            key: 'bio',
            label: 'Bio',
            sortable: false,
            render: (value) => value ? (value.length > 50 ? `${value.substring(0, 50)}...` : value) : 'N/A'
        }
    ];

    if (loading && profiles.length === 0) {
        return (
            <div className="page-loading">
                <div>Loading tutor profiles...</div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Tutor Profiles</h1>
                {!hasProfile && (
                    <button
                        className="primary-button"
                        onClick={() => setShowCreateForm((prev) => !prev)}
                    >
                        {showCreateForm ? 'Cancel' : 'Create My Profile'}
                    </button>
                )}
            </div>

            {!hasProfile && showCreateForm && (
                <form className="inline-form" onSubmit={handleCreateProfile}>
                    <p className="form-info">
                        Creating profile for: <strong>{user?.username}</strong>
                    </p>
                    <div className="inline-form-row">
                        <input
                            name="specialization"
                            value={form.specialization}
                            onChange={handleInputChange}
                            placeholder="Specialization (e.g., Mathematics, Physics)"
                            required
                        />
                        <input
                            name="hourlyRate"
                            type="number"
                            step="0.01"
                            value={form.hourlyRate}
                            onChange={handleInputChange}
                            placeholder="Hourly Rate ($)"
                            required
                        />
                        <input
                            name="yearsOfExperience"
                            type="number"
                            value={form.yearsOfExperience}
                            onChange={handleInputChange}
                            placeholder="Years of Experience"
                            required
                        />
                    </div>
                    <div className="inline-form-row">
                        <input
                            name="education"
                            value={form.education}
                            onChange={handleInputChange}
                            placeholder="Education (e.g., PhD in Computer Science)"
                            required
                        />
                        <input
                            name="bio"
                            value={form.bio}
                            onChange={handleInputChange}
                            placeholder="Short Bio"
                        />
                    </div>
                    <button
                        type="submit"
                        className="primary-button"
                        disabled={creating}
                    >
                        {creating ? 'Creating...' : 'Create Profile'}
                    </button>
                </form>
            )}

            {hasProfile && (
                <div className="info-banner success">
                    You already have a tutor profile. You can now create courses!
                </div>
            )}

            <Table
                data={profiles}
                columns={columns}
                pagination={pagination}
                onPageChange={handlePageChange}
                searchable={true}
                searchPlaceholder="Search profiles by tutor, specialization..."
            />
        </div>
    );
};

export default TutorProfiles;
