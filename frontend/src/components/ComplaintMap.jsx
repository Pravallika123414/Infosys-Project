import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import './ComplaintMap.css';

// Fix for default marker icons in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Custom marker icons based on status
const createCustomIcon = (status) => {
    let color = '#ef4444'; // red for pending
    if (status === 'Assigned' || status === 'In Progress') {
        color = '#eab308'; // yellow for assigned/in progress
    } else if (status === 'Resolved') {
        color = '#22c55e'; // green for resolved
    }

    return L.divIcon({
        className: 'custom-marker',
        html: `<div style="background-color: ${color}; width: 25px; height: 25px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>`,
        iconSize: [25, 25],
        iconAnchor: [12, 12],
    });
};

const ComplaintMap = ({ userRole = 'citizen' }) => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [center, setCenter] = useState([17.385044, 78.486671]); // Default: Hyderabad

    useEffect(() => {
        fetchComplaints();
        // Auto-refresh every 30 seconds for real-time updates
        const interval = setInterval(fetchComplaints, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchComplaints = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/complaints');
            const complaintsWithLocation = response.data.filter(
                c => c.latitude && c.longitude
            );
            setComplaints(complaintsWithLocation);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching complaints:', error);
            setLoading(false);
        }
    };

    const filteredComplaints = complaints.filter(c => {
        if (filter === 'all') return true;
        return c.status === filter;
    });

    const MapUpdater = () => {
        const map = useMap();
        useEffect(() => {
            if (filteredComplaints.length > 0) {
                const bounds = filteredComplaints.map(c => [c.latitude, c.longitude]);
                map.fitBounds(bounds, { padding: [50, 50] });
            }
        }, [map]);
        return null;
    };

    if (loading) {
        return <div className="map-loading">Loading map...</div>;
    }

    return (
        <div className="complaint-map-container">
            <div className="map-header">
                <h3>🗺️ Real-Time Complaint Map</h3>
                <div className="map-filters">
                    <button
                        className={filter === 'all' ? 'active' : ''}
                        onClick={() => setFilter('all')}
                    >
                        All ({complaints.length})
                    </button>
                    <button
                        className={filter === 'Pending' ? 'active pending' : 'pending'}
                        onClick={() => setFilter('Pending')}
                    >
                        🔴 Pending ({complaints.filter(c => c.status === 'Pending').length})
                    </button>
                    <button
                        className={filter === 'Assigned' ? 'active assigned' : 'assigned'}
                        onClick={() => setFilter('Assigned')}
                    >
                        🟡 Assigned ({complaints.filter(c => c.status === 'Assigned' || c.status === 'In Progress').length})
                    </button>
                    <button
                        className={filter === 'Resolved' ? 'active resolved' : 'resolved'}
                        onClick={() => setFilter('Resolved')}
                    >
                        🟢 Resolved ({complaints.filter(c => c.status === 'Resolved').length})
                    </button>
                </div>
            </div>

            <MapContainer
                center={center}
                zoom={12}
                style={{ height: '500px', width: '100%', borderRadius: '10px' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapUpdater />
                {filteredComplaints.map((complaint) => (
                    <Marker
                        key={complaint.id}
                        position={[complaint.latitude, complaint.longitude]}
                        icon={createCustomIcon(complaint.status)}
                    >
                        <Popup>
                            <div className="complaint-popup">
                                <h4>{complaint.title}</h4>
                                <p><strong>Category:</strong> {complaint.category}</p>
                                <p><strong>Status:</strong> <span className={`status-badge ${complaint.status.toLowerCase()}`}>{complaint.status}</span></p>
                                <p><strong>Priority:</strong> {complaint.priority}</p>
                                <p><strong>Location:</strong> {complaint.location}</p>
                                <p><strong>Created:</strong> {new Date(complaint.createdAt).toLocaleDateString()}</p>
                                {complaint.description && (
                                    <p className="description">{complaint.description.substring(0, 100)}...</p>
                                )}
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>

            <div className="map-legend">
                <h4>Legend</h4>
                <div className="legend-item">
                    <span className="legend-dot pending"></span>
                    <span>Pending - Awaiting Assignment</span>
                </div>
                <div className="legend-item">
                    <span className="legend-dot assigned"></span>
                    <span>Assigned/In Progress - Officer Working</span>
                </div>
                <div className="legend-item">
                    <span className="legend-dot resolved"></span>
                    <span>Resolved - Issue Fixed</span>
                </div>
            </div>
        </div>
    );
};

export default ComplaintMap;
