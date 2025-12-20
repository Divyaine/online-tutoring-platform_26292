import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import './Page.css';

const Profile = () => {
    const { user } = useAuth();
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    useEffect(() => {
        fetchTwoFactorStatus();
    }, []);

    const fetchTwoFactorStatus = async () => {
        try {
            const response = await api.get('/auth/2fa/status');
            setTwoFactorEnabled(response.data);
        } catch (error) {
            console.error('Error fetching 2FA status:', error);
        }
    };

    const toggleTwoFactor = async () => {
        setLoading(true);
        setMessage({ text: '', type: '' });
        try {
            if (twoFactorEnabled) {
                await api.post('/auth/2fa/disable');
                setTwoFactorEnabled(false);
                setMessage({ text: 'Two-factor authentication disabled successfully', type: 'success' });
            } else {
                await api.post('/auth/2fa/enable');
                setTwoFactorEnabled(true);
                setMessage({ text: 'Two-factor authentication enabled successfully. You will receive an OTP via email on your next login.', type: 'success' });
            }
        } catch (error) {
            setMessage({ text: error.response?.data || 'Failed to update 2FA settings', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>My Profile</h1>
            </div>

            <div className="profile-container">
                <div className="profile-card">
                    <h2>User Information</h2>
                    <div className="profile-info">
                        <div className="info-row">
                            <span className="info-label">Username:</span>
                            <span className="info-value">{user?.username || 'N/A'}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Email:</span>
                            <span className="info-value">{user?.email || 'N/A'}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">First Name:</span>
                            <span className="info-value">{user?.firstName || 'N/A'}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Last Name:</span>
                            <span className="info-value">{user?.lastName || 'N/A'}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Phone Number:</span>
                            <span className="info-value">{user?.phoneNumber || 'N/A'}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Roles:</span>
                            <div className="roles-list">
                                {user?.roles?.map((role, idx) => {
                                    const roleName = typeof role === 'string' ? role : role.name;
                                    return (
                                        <span key={idx} className="role-badge">
                                            {roleName?.replace('ROLE_', '')}
                                        </span>
                                    );
                                }) || 'N/A'}
                            </div>
                        </div>
                    </div>
                    <button className="primary-button" style={{ marginTop: '1.5rem' }}>
                        Edit Profile
                    </button>
                </div>

                <div className="profile-card" style={{ marginTop: '1.5rem' }}>
                    <h2>Security Settings</h2>
                    <div className="profile-info">
                        <div className="info-row">
                            <span className="info-label">Two-Factor Authentication:</span>
                            <span className={`status-badge ${twoFactorEnabled ? 'active' : 'inactive'}`}>
                                {twoFactorEnabled ? 'Enabled' : 'Disabled'}
                            </span>
                        </div>
                        <p style={{ color: '#666', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                            {twoFactorEnabled
                                ? 'When you login, an OTP will be sent to your email for verification.'
                                : 'Enable two-factor authentication to add an extra layer of security to your account.'}
                        </p>
                    </div>
                    {message.text && (
                        <div className={`message ${message.type}`} style={{
                            padding: '0.75rem',
                            borderRadius: '4px',
                            marginTop: '1rem',
                            backgroundColor: message.type === 'success' ? '#d1fae5' : '#fee2e2',
                            color: message.type === 'success' ? '#065f46' : '#991b1b'
                        }}>
                            {message.text}
                        </div>
                    )}
                    <button
                        className={twoFactorEnabled ? 'secondary-button' : 'primary-button'}
                        style={{ marginTop: '1rem' }}
                        onClick={toggleTwoFactor}
                        disabled={loading}
                    >
                        {loading ? 'Processing...' : (twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Profile;
