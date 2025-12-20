import { useState, useEffect } from 'react';
import { FaEdit } from 'react-icons/fa';
import api from '../../utils/api';
import Modal from '../../components/Modal';
import '../Page.css';

const TutorProfile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        specialization: '',
        hourlyRate: '',
        yearsOfExperience: '',
        education: '',
        bio: ''
    });

    useEffect(() => {
        fetchMyProfile();
    }, []);

    const fetchMyProfile = async () => {
        try {
            setLoading(true);
            const response = await api.get('/tutor-profiles/my-profile');
            setProfile(response.data);
        } catch (error) {
            if (error.response?.status === 404) {
                setProfile(null);
            } else {
                console.error('Error fetching tutor profile:', error);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const openEditModal = () => {
        if (profile) {
            setFormData({
                specialization: profile.specialization || '',
                hourlyRate: profile.hourlyRate || '',
                yearsOfExperience: profile.yearsOfExperience || '',
                education: profile.education || '',
                bio: profile.bio || ''
            });
        } else {
            setFormData({
                specialization: '',
                hourlyRate: '',
                yearsOfExperience: '',
                education: '',
                bio: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                specialization: formData.specialization,
                hourlyRate: Number(formData.hourlyRate) || 0,
                yearsOfExperience: Number(formData.yearsOfExperience) || 0,
                education: formData.education,
                bio: formData.bio
            };

            if (profile) {
                await api.put(`/tutor-profiles/${profile.id}`, payload);
            } else {
                await api.post('/tutor-profiles', payload);
            }
            setIsModalOpen(false);
            fetchMyProfile();
        } catch (error) {
            console.error('Error saving tutor profile:', error);
            const message = error.response?.data?.message || error.response?.data || error.message || 'Unknown error';
            alert(`Failed to save profile: ${message}`);
        }
    };

    if (loading) {
        return (
            <div className="page-loading">
                <div>Loading your profile...</div>
            </div>
        );
    }

    return (
        <div className="page-container profile-container">
            <div className="page-header">
                <h1>My Tutor Profile</h1>
                <button className="primary-button" onClick={openEditModal}>
                    <FaEdit /> {profile ? 'Edit Profile' : 'Create Profile'}
                </button>
            </div>

            {!profile ? (
                <div className="info-banner warning">
                    You haven't created your tutor profile yet. Click "Create Profile" to get started.
                </div>
            ) : (
                <div className="profile-card">
                    <h2>Profile Information</h2>
                    <div className="profile-info">
                        <div className="info-row">
                            <span className="info-label">Specialization</span>
                            <span className="info-value">{profile.specialization || 'Not specified'}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Hourly Rate</span>
                            <span className="info-value">${profile.hourlyRate?.toFixed(2) || '0.00'}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Years of Experience</span>
                            <span className="info-value">{profile.yearsOfExperience || 0} years</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Education</span>
                            <span className="info-value">{profile.education || 'Not specified'}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Bio</span>
                            <span className="info-value">{profile.bio || 'No bio provided'}</span>
                        </div>
                    </div>
                </div>
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={profile ? 'Edit Tutor Profile' : 'Create Tutor Profile'}
            >
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="modal-form-group">
                        <label>Specialization</label>
                        <input
                            name="specialization"
                            value={formData.specialization}
                            onChange={handleInputChange}
                            placeholder="e.g., Mathematics, Physics, Programming"
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Hourly Rate ($)</label>
                        <input
                            type="number"
                            step="0.01"
                            name="hourlyRate"
                            value={formData.hourlyRate}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Years of Experience</label>
                        <input
                            type="number"
                            name="yearsOfExperience"
                            value={formData.yearsOfExperience}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Education</label>
                        <input
                            name="education"
                            value={formData.education}
                            onChange={handleInputChange}
                            placeholder="e.g., PhD in Computer Science"
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label>Bio</label>
                        <textarea
                            name="bio"
                            value={formData.bio}
                            onChange={handleInputChange}
                            rows="4"
                            placeholder="Tell students about yourself..."
                        />
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="modal-button secondary" onClick={() => setIsModalOpen(false)}>
                            Cancel
                        </button>
                        <button type="submit" className="modal-button primary">
                            {profile ? 'Save Changes' : 'Create Profile'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default TutorProfile;
