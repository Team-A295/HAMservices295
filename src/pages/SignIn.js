import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import '../css/Signupin.css';
import FireStoreService from '../firebasecommunicate/FireStore';
import Header from '../components/Header';
import {
  FaEnvelope,
  FaLock,
  FaHome,
  FaPaperPlane,
  FaSignInAlt,
  FaUserPlus
} from 'react-icons/fa';

const SignIn = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/services';

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');

    if (!identifier || !password) {
      setError('⚠️ Please fill in both fields');
      return;
    }

    try {
      setLoading(true);
      const result = await FireStoreService.loginUser(identifier, password);

      if (result.success) {
        console.log('✅ SignIn successful:', result.uid);
        navigate(from, { replace: true });
      } else {
        setError(result.error || '❌ Sign In failed');
      }
    } catch (err) {
      setError(err.message || '❌ Unexpected error');
      console.error('❌ SignIn error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="header">
      <Header />
      <div className="auth-page">
        <form className="auth-card" onSubmit={handleSignIn}>

          <h2 className="auth-heading" style={{ color: "gold" }}>
            <FaSignInAlt className="auth-heading-icon" style={{marginRight:"5px"}} />
            Sign In to Book Services
          </h2>

          {error && <div className="auth-error">{error}</div>}

          {/* Email / Username */}
          <label className="auth-label">
            <FaEnvelope className="label-icon" /> Email :
          </label>
          <div className="auth-input-group">
            <input
              className="auth-input"
              type="text"
              placeholder="Enter Email"
              value={identifier}
              onChange={e => { setIdentifier(e.target.value.trim()); setError(''); }}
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

          <button className="auth-btn" type="submit" disabled={loading}>
            <FaPaperPlane style={{ marginRight: '6px' }} />
            {loading ? 'Signing In...' : 'Submit'}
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

          <p className="text-center mt-3" style={{ color: "white" }}>
            Don't have an account?{' '}
            <FaUserPlus style={{ marginRight: "0px", color: "gold" }} />{' '}
            <Link to="/signup" className="auth-link" style={{ color: "gold" }}>
              Sign Up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default SignIn;
