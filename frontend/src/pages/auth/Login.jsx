import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Mail, Lock, Baby, Stethoscope } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('caregiver'); // For new Google users
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, signInWithGoogle } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { role: userRole } = await login(email, password);
      if (userRole) {
        navigate(`/${userRole}/dashboard`);
      } else {
        setError('User profile not found. Please register first.');
      }
    } catch (err) {
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Invalid email or password.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);

    try {
      // Passes selected role in case this is a new registration via Google
      const { role: userRole } = await signInWithGoogle(role);
      navigate(`/${userRole}/dashboard`);
    } catch (err) {
      setError('Google login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: '420px' }}>
        <div className="auth-header">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👋</div>
          <h1 style={{ background: 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-pink-deep))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: '2.2rem' }}>Welcome Back</h1>
          <p style={{ color: 'var(--color-text-light)', fontWeight: 600 }}>Login to your HEPS dashboard ✨</p>
        </div>

        {error && (
          <div style={{ 
            background: '#fff1f2', 
            color: 'var(--color-danger)', 
            padding: '1rem', 
            borderRadius: '16px', 
            marginBottom: '1.5rem',
            fontSize: '0.85rem',
            fontWeight: 700,
            border: '1px solid #fda4af'
          }}>
            {error}
          </div>
        )}

        {/* Role Selector for Google/New accounts */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', background: 'var(--color-bg)', padding: '0.4rem', borderRadius: '24px' }}>
            <button 
              type="button"
              onClick={() => setRole('caregiver')}
              style={{
                flex: 1,
                padding: '0.6rem',
                borderRadius: '18px',
                border: 'none',
                background: role === 'caregiver' ? 'white' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                cursor: 'pointer',
                boxShadow: role === 'caregiver' ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              <Baby size={18} color={role === 'caregiver' ? 'var(--color-pink-deep)' : 'var(--color-text-light)'} />
              <span style={{ fontWeight: 800, fontSize: '0.8rem', color: role === 'caregiver' ? 'var(--color-pink-deep)' : 'var(--color-text-light)' }}>Caregiver</span>
            </button>
            <button 
              type="button"
              onClick={() => setRole('pediatrician')}
              style={{
                flex: 1,
                padding: '0.6rem',
                borderRadius: '18px',
                border: 'none',
                background: role === 'pediatrician' ? 'white' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                cursor: 'pointer',
                boxShadow: role === 'pediatrician' ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              <Stethoscope size={18} color={role === 'pediatrician' ? 'var(--color-blue-deep)' : 'var(--color-text-light)'} />
              <span style={{ fontWeight: 800, fontSize: '0.8rem', color: role === 'pediatrician' ? 'var(--color-blue-deep)' : 'var(--color-text-light)' }}>Pediatrician</span>
            </button>
          </div>
        </div>

        <button className="google-btn" onClick={handleGoogleLogin} disabled={loading} style={{ borderRadius: '16px', border: '1px solid var(--color-lavender-light)' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </button>

        <div className="divider" style={{ margin: '1.5rem 0' }}>Or login with email</div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="input-group">
            <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Mail size={14} /> Email Address
            </label>
            <input 
              type="email" 
              className="input-control" 
              placeholder="you@email.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ padding: '0.8rem 1rem', borderRadius: '12px' }}
            />
          </div>
          
          <div className="input-group">
            <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Lock size={14} /> Password
            </label>
            <input 
              type="password" 
              className="input-control" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ padding: '0.8rem 1rem', borderRadius: '12px' }}
            />
          </div>

          <div style={{ textAlign: 'right', marginBottom: '0.5rem' }}>
            <a href="#" style={{ color: 'var(--color-text-light)', fontSize: '0.85rem', fontWeight: 600 }}>Forgot Password?</a>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '1rem', borderRadius: '16px', fontWeight: 800, fontSize: '1rem' }}>
            {loading ? 'Logging in...' : 'Login ✨'}
          </button>
        </form>

        <p style={{ marginTop: '1.5rem', color: 'var(--color-text-light)', textAlign: 'center', fontWeight: 600 }}>
          Don't have an account? <Link to="/register" style={{ color: 'var(--color-primary)', fontWeight: 800 }}>Create one</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
