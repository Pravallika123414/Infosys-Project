import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './OfficerStatus.css';

const OfficerStatus = ({ userId }) => {
    const [status, setStatus] = useState('Offline');
    const [officer, setOfficer] = useState(null);
    const [location, setLocation] = useState(null);

    const statuses = [
        { value: 'Active', icon: '🟢', color: '#22c55e' },
        { value: 'Busy', icon: '🟡', color: '#eab308' },
        { value: 'On-Field', icon: '🔵', color: '#3b82f6' },
        { value: 'Offline', icon: '⚫', color: '#64748b' }
    ];

    useEffect(() => {
        fetchOfficerData();
        startLocationTracking();
    }, [userId]);

    const fetchOfficerData = async () => {
        try {
            const response = await axios.get(`http://localhost:8080/api/officers/${userId}`);
            setOfficer(response.data);
            setStatus(response.data.status || 'Offline');
        } catch (error) {
            console.error('Error fetching officer data:', error);
        }
    };

    const startLocationTracking = () => {
        if (navigator.geolocation) {
            // Update location every 5 minutes
            const interval = setInterval(() => {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        updateLocation(position.coords.latitude, position.coords.longitude);
                    },
                    (error) => console.error('Location error:', error)
                );
            }, 300000); // 5 minutes

            // Initial location update
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    updateLocation(position.coords.latitude, position.coords.longitude);
                }
            );

            return () => clearInterval(interval);
        }
    };

    const updateLocation = async (lat, lng) => {
        try {
            // Reverse geocode
            const geoResponse = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
            );
            const geoData = await geoResponse.json();
            const locationName = geoData.display_name || `${lat}, ${lng}`;

            await axios.put(`http://localhost:8080/api/officers/${userId}/location`, null, {
                params: {
                    latitude: lat,
                    longitude: lng,
                    location: locationName
                }
            });

            setLocation({ lat, lng, name: locationName });
        } catch (error) {
            console.error('Error updating location:', error);
        }
    };

    const handleStatusChange = async (newStatus) => {
        try {
            await axios.put(`http://localhost:8080/api/officers/${userId}/status`, null, {
                params: { status: newStatus }
            });
            setStatus(newStatus);
            fetchOfficerData(); // Refresh data
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status');
        }
    };

    return (
        <div className="officer-status-widget">
            <div className="status-header">
                <h3>👮 Duty Status</h3>
                <div className="current-status">
                    <span className="status-indicator" style={{
                        backgroundColor: statuses.find(s => s.value === status)?.color
                    }}></span>
                    <span className="status-text">{status}</span>
                </div>
            </div>

            <div className="status-selector">
                {statuses.map((s) => (
                    <button
                        key={s.value}
                        className={`status-btn ${status === s.value ? 'active' : ''}`}
                        style={{
                            borderColor: status === s.value ? s.color : '#e2e8f0',
                            backgroundColor: status === s.value ? `${s.color}15` : 'white'
                        }}
                        onClick={() => handleStatusChange(s.value)}
                    >
                        <span className="status-icon">{s.icon}</span>
                        <span className="status-label">{s.value}</span>
                    </button>
                ))}
            </div>

            {location && (
                <div className="location-info">
                    <p className="location-label">📍 Current Location:</p>
                    <p className="location-text">{location.name}</p>
                    <small className="location-coords">
                        {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                    </small>
                </div>
            )}

            {officer && (
                <div className="quick-stats">
                    <div className="stat-item">
                        <span className="stat-value">{officer.assignedComplaintsCount || 0}</span>
                        <span className="stat-label">Assigned</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value">{officer.resolvedToday || 0}</span>
                        <span className="stat-label">Today</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value">{officer.totalPoints || 0}</span>
                        <span className="stat-label">Points</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OfficerStatus;
