import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../css/Signupin.css';
import FireStoreService from '../firebasecommunicate/FireStore';
import Header from '../components/Header';
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaPhoneAlt,
  FaHome,
  FaUserPlus,
  FaPaperPlane,
  FaSignInAlt
} from 'react-icons/fa';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !phone || !password || !confirmPassword) {
      setError('⚠️ All fields are required');
      return;
    }
    if (password !== confirmPassword) {
      setError('❌ Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('❌ Password must be at least 6 characters');
      return;
    }
    if (!/^\d{10}$/.test(phone)) {
      setError('❌ Phone number must be 10 digits');
      return;
    }

    try {
      setLoading(true);
      const result = await FireStoreService.createUser({
        name,
        email,
        phone,
        password,
        role: 'user'
      });

      if (result.success) {
        alert('Signup successful!');
        setName('');
        setEmail('');
        setPhone('');
        setPassword('');
        setConfirmPassword('');
        navigate('/services');
      } else {
        setError(result.error || '❌ Signup failed');
      }
    } catch (err) {
      setError(err.message || '❌ Unexpected error');
      console.error('❌ Signup error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="header">
      <Header />
      <div className="auth-page">
        <form className="auth-card" onSubmit={handleSubmit}>
         
          <h2 className="auth-heading" style={{color:"gold",}}>
            <FaUserPlus className="auth-heading-icon" style={{marginRight:"5px"}} /> 
            Sign Up to Book Services
          </h2>

          {error && <div className="auth-error">{error}</div>}

          {/* Name */}
          <label className="auth-label">
            <FaUser className="label-icon" /> Name :
          </label>
          <div className="auth-input-group">
            
            <input
              className="auth-input"
              placeholder="Enter Name"
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
            />
          </div>

          {/* Email */}
          <label className="auth-label">
            <FaEnvelope className="label-icon" /> Email :
          </label>
          <div className="auth-input-group">
            <input
              className="auth-input"
              type="email"
              placeholder="Enter Email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(''); }}
            />
          </div>

          {/* Password */}
          <label className="auth-label">
            <FaLock className="label-icon" /> Password :
          </label>
          <div className="auth-input-group">
            <input
              className="auth-input"
              type="password"
              placeholder="Enter Password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(''); }}
            />
          </div>

          {/* Confirm Password */}
          <label className="auth-label">
            <FaLock className="label-icon" /> Confirm Password :
          </label>
          <div className="auth-input-group">
            <input
              className="auth-input"
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={e => { setConfirmPassword(e.target.value); setError(''); }}
            />
          </div>

          {/* Phone */}
          <label className="auth-label">
            <FaPhoneAlt className="label-icon" /> Phone Number :
          </label>
          <div className="auth-input-group">
            <input
              className="auth-input"
              type="text"
              placeholder="Enter Phone Number"
              maxLength={10}
              value={phone}
              onChange={e => { setPhone(e.target.value); setError(''); }}
            />
          </div>
          <button className="auth-btn" type="submit" disabled={loading}>
            <FaPaperPlane style={{ marginRight: '6px' }} />
            {loading ? 'Signing Up...' : 'Submit'}
          </button>

        
          <button
            type="button"
            className="auth-btn auth-btn-secondary mt-2"
            onClick={() => navigate('/main')}
            disabled={loading}
          >
            <FaHome style={{ marginRight: '6px' }} />
            Back to Home
          </button>

          <p className="text-center mt-3" style={{color:"white",}}>
            Already have an account?{' '}
            <FaSignInAlt style={{ marginRight: "0px",color:"gold" }} /> <Link to="/signin" className="auth-link" style={{color:"gold",}}>Sign In</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;
