import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../css/Signupin.css';
import FireStoreService from '../firebasecommunicate/FireStore'; 
import Header from '../components/Header';

const SignIn = () => {
    const [identifier, setIdentifier] = useState(''); // email or phone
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
                setError(result.error || '❌ SignIn failed');
            }
        } catch (err) {
            setError(err.message || '❌ Unexpected error');
            console.error('❌ SignIn error:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
          <div className='header'>
            <Header />
        <div className="auth-page">
            <form className="auth-card" onSubmit={handleSignIn}>
                <h2>Sign In to Book Services</h2>
                {error && <div className="auth-error">{error}</div>}

                <input
                    className="auth-input"
                    type="text"
                    placeholder="Enter Email "
                    value={identifier}
                    onChange={e => setIdentifier(e.target.value.trim())}
                    required
                />
                <input
                    className="auth-input"
                    type="password"
                    placeholder="Enter Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                />

                <button className="auth-btn" type="submit" disabled={loading}>
                    {loading ? 'Signing in...' : 'Submit'}
                </button>

                <button
                    type="button"
                    className="auth-btn auth-btn-secondary mt-2"
                    onClick={() => navigate('/main')}
                    disabled={loading}
                >
                    Back to Home
                </button>

                <p className="text-center mt-3">
                    Don't have an account?{' '}
                    <span
                        className="auth-link"
                        style={{ cursor: 'pointer', color: '#2c5364' }}
                        onClick={() => navigate('/signup')}
                    >
                        Signup
                    </span>
                </p>
            </form>
        </div>
        </div>
    );
};

export default SignIn;
