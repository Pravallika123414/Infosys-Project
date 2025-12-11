import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './EmergencySOS.css';

const EmergencySOS = ({ userId, userName, userPhone, onClose }) => {
    const [emergencyType, setEmergencyType] = useState('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [latitude, setLatitude] = useState(null);
    const [longitude, setLongitude] = useState(null);
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [gettingLocation, setGettingLocation] = useState(false);

    const emergencyTypes = [
        { value: 'Electric Pole', icon: '⚡', color: '#f59e0b' },
        { value: 'Road Accident', icon: '🚗', color: '#ef4444' },
        { value: 'Fire', icon: '🔥', color: '#dc2626' },
        { value: 'Water Burst', icon: '💧', color: '#3b82f6' }
    ];

    useEffect(() => {
        // Auto-capture location on mount
        getCurrentLocation();
    }, []);

    const getCurrentLocation = () => {
        setGettingLocation(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLatitude(position.coords.latitude);
                    setLongitude(position.coords.longitude);
                    // Reverse geocode to get address
                    reverseGeocode(position.coords.latitude, position.coords.longitude);
                    setGettingLocation(false);
                },
                (error) => {
                    console.error('Error getting location:', error);
                    alert('Unable to get your location. Please enter manually.');
                    setGettingLocation(false);
                }
            );
        } else {
            alert('Geolocation is not supported by your browser.');
            setGettingLocation(false);
        }
    };

    const reverseGeocode = async (lat, lng) => {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
            );
            const data = await response.json();
            setLocation(data.display_name || `${lat}, ${lng}`);
        } catch (error) {
            console.error('Error reverse geocoding:', error);
            setLocation(`${lat}, ${lng}`);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!emergencyType) {
            alert('Please select an emergency type');
            return;
        }

        if (!latitude || !longitude) {
            alert('Location is required for emergency alerts');
            return;
        }

        setLoading(true);

        const formData = new FormData();
        formData.append('emergencyType', emergencyType);
        formData.append('description', description || `Emergency: ${emergencyType}`);
        formData.append('location', location);
        formData.append('latitude', latitude);
        formData.append('longitude', longitude);
        formData.append('userId', userId);
        formData.append('userName', userName);
        formData.append('userPhone', userPhone || 'Not provided');

        if (image) {
            formData.append('file', image);
        }

        try {
            await axios.post('http://localhost:8080/api/emergency/sos', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            alert('🚨 EMERGENCY ALERT SENT! Help is on the way.');
            onClose();
        } catch (error) {
            console.error('Error sending SOS:', error);
            alert('Failed to send emergency alert. Please try again or call emergency services.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="sos-modal-overlay">
            <div className="sos-modal">
                <div className="sos-header">
                    <h2>🚨 EMERGENCY SOS</h2>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <div className="sos-warning">
                    ⚠️ This will send an immediate alert to authorities. Use only for genuine emergencies.
                </div>

                <form onSubmit={handleSubmit} className="sos-form">
                    <div className="emergency-types">
                        <label>Select Emergency Type: *</label>
                        <div className="type-grid">
                            {emergencyTypes.map((type) => (
                                <button
                                    key={type.value}
                                    type="button"
                                    className={`type-btn ${emergencyType === type.value ? 'selected' : ''}`}
                                    style={{ borderColor: emergencyType === type.value ? type.color : '#e2e8f0' }}
                                    onClick={() => setEmergencyType(type.value)}
                                >
                                    <span className="type-icon" style={{ fontSize: '2rem' }}>{type.icon}</span>
                                    <span className="type-label">{type.value}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Location: *</label>
                        <div className="location-input">
                            <input
                                type="text"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="Getting your location..."
                                required
                            />
                            <button
                                type="button"
                                className="refresh-location-btn"
                                onClick={getCurrentLocation}
                                disabled={gettingLocation}
                            >
                                {gettingLocation ? '📍 Getting...' : '📍 Refresh'}
                            </button>
                        </div>
                        {latitude && longitude && (
                            <small className="location-coords">
                                Coordinates: {latitude.toFixed(6)}, {longitude.toFixed(6)}
                            </small>
                        )}
                    </div>

                    <div className="form-group">
                        <label>Additional Details (Optional):</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Provide any additional information that might help..."
                            rows="3"
                        />
                    </div>

                    <div className="form-group">
                        <label>Photo (Optional):</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setImage(e.target.files[0])}
                            className="file-input"
                        />
                    </div>

                    <div className="sos-actions">
                        <button
                            type="submit"
                            className="send-sos-btn"
                            disabled={loading || !emergencyType || !latitude}
                        >
                            {loading ? '🚨 SENDING ALERT...' : '🚨 SEND EMERGENCY ALERT'}
                        </button>
                        <button type="button" className="cancel-btn" onClick={onClose}>
                            Cancel
                        </button>
                    </div>
                </form>

                <div className="sos-footer">
                    <p>📞 For immediate life-threatening emergencies, call:</p>
                    <div className="emergency-numbers">
                        <span>Police: 100</span>
                        <span>Fire: 101</span>
                        <span>Ambulance: 108</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmergencySOS;
