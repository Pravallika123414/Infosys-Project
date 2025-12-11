import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './GamificationDashboard.css';

const GamificationDashboard = ({ userId, userRole = 'officer' }) => {
    const [officer, setOfficer] = useState(null);
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (userRole === 'officer') {
            fetchOfficerData();
        }
        fetchLeaderboard();
    }, [userId, userRole]);

    const fetchOfficerData = async () => {
        try {
            const response = await axios.get(`http://localhost:8080/api/officers/${userId}`);
            setOfficer(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching officer data:', error);
            setLoading(false);
        }
    };

    const fetchLeaderboard = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/officers/leaderboard?type=monthly');
            setLeaderboard(response.data);
        } catch (error) {
            console.error('Error fetching leaderboard:', error);
        }
    };

    const getRankColor = (rank) => {
        switch (rank) {
            case 'Platinum': return '#e5e7eb';
            case 'Gold': return '#fbbf24';
            case 'Silver': return '#9ca3af';
            default: return '#cd7f32';
        }
    };

    const getRankIcon = (rank) => {
        switch (rank) {
            case 'Platinum': return '💎';
            case 'Gold': return '🥇';
            case 'Silver': return '🥈';
            default: return '🥉';
        }
    };

    const getBadgeIcon = (badge) => {
        switch (badge) {
            case 'Speed Demon': return '⚡';
            case '5-Star Officer': return '⭐';
            case 'Century Club': return '💯';
            case 'Monthly Champion': return '🏆';
            case 'Emergency Hero': return '🚨';
            default: return '🎖️';
        }
    };

    const getProgressToNextLevel = () => {
        if (!officer) return 0;
        const currentLevelPoints = (officer.level - 1) * 100;
        const nextLevelPoints = officer.level * 100;
        const progress = ((officer.totalPoints - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100;
        return Math.min(progress, 100);
    };

    if (loading && userRole === 'officer') {
        return <div className="gamification-loading">Loading...</div>;
    }

    return (
        <div className="gamification-dashboard">
            {userRole === 'officer' && officer && (
                <div className="officer-rewards-section">
                    <div className="rewards-header">
                        <h2>🎮 Your Performance & Rewards</h2>
                    </div>

                    <div className="rewards-grid">
                        {/* Rank Card */}
                        <div className="reward-card rank-card" style={{ borderColor: getRankColor(officer.rank) }}>
                            <div className="card-icon" style={{ fontSize: '3rem' }}>
                                {getRankIcon(officer.rank)}
                            </div>
                            <h3 style={{ color: getRankColor(officer.rank) }}>{officer.rank}</h3>
                            <p className="card-subtitle">Current Rank</p>
                        </div>

                        {/* Points Card */}
                        <div className="reward-card points-card">
                            <div className="card-icon">🏅</div>
                            <h3>{officer.totalPoints}</h3>
                            <p className="card-subtitle">Total Points</p>
                            <small className="monthly-points">+{officer.monthlyPoints} this month</small>
                        </div>

                        {/* Level Card */}
                        <div className="reward-card level-card">
                            <div className="card-icon">📊</div>
                            <h3>Level {officer.level}</h3>
                            <p className="card-subtitle">Experience Level</p>
                            <div className="level-progress">
                                <div
                                    className="progress-bar"
                                    style={{ width: `${getProgressToNextLevel()}%` }}
                                ></div>
                            </div>
                            <small className="progress-text">
                                {Math.round(getProgressToNextLevel())}% to Level {officer.level + 1}
                            </small>
                        </div>

                        {/* Performance Score Card */}
                        <div className="reward-card performance-card">
                            <div className="card-icon">📈</div>
                            <h3>{officer.performanceScore?.toFixed(1)}/100</h3>
                            <p className="card-subtitle">Performance Score</p>
                            <div className="score-breakdown">
                                <small>⭐ Rating: {officer.averageRating?.toFixed(1)}/5</small>
                                <small>⚡ Avg Time: {officer.averageResolutionTimeHours?.toFixed(1)}h</small>
                            </div>
                        </div>
                    </div>

                    {/* Badges Section */}
                    {officer.badges && officer.badges.length > 0 && (
                        <div className="badges-section">
                            <h3>🎖️ Earned Badges</h3>
                            <div className="badges-grid">
                                {officer.badges.map((badge, index) => (
                                    <div key={index} className="badge-item">
                                        <span className="badge-icon">{getBadgeIcon(badge)}</span>
                                        <span className="badge-name">{badge}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Stats Grid */}
                    <div className="stats-grid">
                        <div className="stat-box">
                            <span className="stat-number">{officer.totalResolved}</span>
                            <span className="stat-label">Total Resolved</span>
                        </div>
                        <div className="stat-box">
                            <span className="stat-number">{officer.resolvedThisMonth}</span>
                            <span className="stat-label">This Month</span>
                        </div>
                        <div className="stat-box">
                            <span className="stat-number">{officer.resolvedThisWeek}</span>
                            <span className="stat-label">This Week</span>
                        </div>
                        <div className="stat-box">
                            <span className="stat-number">{officer.resolvedToday}</span>
                            <span className="stat-label">Today</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Leaderboard Section */}
            <div className="leaderboard-section">
                <h2>🏆 Monthly Leaderboard</h2>
                <div className="leaderboard-list">
                    {leaderboard.map((officer, index) => (
                        <div
                            key={officer.id}
                            className={`leaderboard-item ${index < 3 ? 'top-three' : ''}`}
                        >
                            <div className="rank-badge">
                                {index === 0 && '🥇'}
                                {index === 1 && '🥈'}
                                {index === 2 && '🥉'}
                                {index > 2 && `#${index + 1}`}
                            </div>
                            <div className="officer-info">
                                <span className="officer-name">{officer.name}</span>
                                <span className="officer-rank">{getRankIcon(officer.rank)} {officer.rank}</span>
                            </div>
                            <div className="officer-stats">
                                <span className="points">{officer.monthlyPoints} pts</span>
                                <span className="resolved">{officer.resolvedThisMonth} resolved</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default GamificationDashboard;
