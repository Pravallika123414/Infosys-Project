import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../../styles/Auth.css';
import logo from '../../assets/logo.jpg';

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'citizen',
    phoneNumber: ''
  });

  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSendOtp = async () => {
    if (!formData.phoneNumber) {
      setError('Please enter a phone number first');
      return;
    }

    setOtpLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:8080/api/auth/send-otp', {
        phoneNumber: formData.phoneNumber
      });

      console.log('OTP Response:', response.data);
      setOtpSent(true);
      alert(`OTP sent! (Check console for demo OTP: ${response.data.otp})`);
    } catch (err) {
      console.error('Error sending OTP:', err);
      setError(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      setError('Please enter the OTP');
      return;
    }

    setOtpLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:8080/api/auth/verify-otp', {
        phoneNumber: formData.phoneNumber,
        otp: otp
      });

      if (response.data.verified) {
        setOtpVerified(true);
        alert('Phone number verified successfully!');
      } else {
        setError('Invalid OTP');
      }
    } catch (err) {
      console.error('Error verifying OTP:', err);
      setError(err.response?.data?.error || 'Failed to verify OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!otpVerified) {
      setError('Please verify your phone number before registering');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('Sending registration data:', formData);

      const response = await axios.post('http://localhost:8080/api/auth/register', formData);

      console.log('Registration successful:', response.data);

      alert('Registration successful! Please login with your credentials.');
      navigate('/login');
    } catch (error) {
      console.error('Registration error:', error);
      setError(error.response?.data?.message || error.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <img src={logo} alt="CivicPulse Logo" className="auth-logo" />
        <h2>Register for CivicPulse</h2>
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter your password"
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                required
                placeholder="Enter phone number"
                disabled={otpVerified}
                style={{ flex: 1 }}
              />
              {!otpVerified && (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={otpLoading || !formData.phoneNumber}
                  style={{
                    padding: '8px 12px',
                    fontSize: '14px',
                    backgroundColor: otpSent ? '#10b981' : '#4f46e5',
                    whiteSpace: 'nowrap',
                    width: '100px',
                    cursor: (otpLoading || !formData.phoneNumber) ? 'not-allowed' : 'pointer'
                  }}
                >
                  {otpLoading ? 'Sending...' : otpSent ? 'Resend' : 'Send OTP'}
                </button>
              )}
              {otpVerified && (
                <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', fontWeight: 'bold' }}>
                  ✓ Verified
                </span>
              )}
            </div>
          </div>

          {otpSent && !otpVerified && (
            <div className="form-group">
              <label>Enter OTP</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  maxLength="6"
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={otpLoading || !otp}
                  style={{
                    padding: '8px 12px',
                    fontSize: '14px',
                    width: '100px'
                  }}
                >
                  {otpLoading ? 'Verifying...' : 'Verify'}
                </button>
              </div>
              <small style={{ color: '#6b7280', display: 'block', marginTop: '5px' }}>
                (Check the backend console for the OTP code)
              </small>
            </div>
          )}

          <div className="form-group">
            <label>Role</label>
            <select name="role" value={formData.role} onChange={handleChange}>
              <option value="citizen">Citizen</option>
              <option value="officer">Officer</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading || !otpVerified}
            style={{
              opacity: !otpVerified ? 0.7 : 1,
              cursor: !otpVerified ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <p className="auth-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;