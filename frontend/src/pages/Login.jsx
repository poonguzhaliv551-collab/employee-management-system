import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Mail, Lock, User, Eye, EyeOff, LogIn, UserPlus, Briefcase } from 'lucide-react';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleToggleMode = () => {
    setIsLogin(!isLogin);
    setUsername('');
    setEmail('');
    setPassword('');
    setRole('user');
    setShowPassword(false);
  };

  const validateForm = () => {
    if (!isLogin && !username.trim()) {
      addToast('Username is required', 'error');
      return false;
    }
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      addToast('Please enter a valid email address', 'error');
      return false;
    }
    if (password.length < 6) {
      addToast('Password must be at least 6 characters long', 'error');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    if (isLogin) {
      const result = await login(email, password);
      setIsSubmitting(false);
      if (result.success) {
        addToast('Welcome back to EMS!', 'success');
        navigate('/');
      } else {
        addToast(result.error, 'error');
      }
    } else {
      const result = await register(username, email, password, role);
      setIsSubmitting(false);
      if (result.success) {
        addToast('Account created successfully! Welcome to EMS.', 'success');
        navigate('/');
      } else {
        addToast(result.error, 'error');
      }
    }
  };

  return (
    <div className="login-page-container">
      <style>{`
        .login-page-container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          background: radial-gradient(circle at 10% 20%, rgba(99, 102, 241, 0.08) 0%, transparent 45%),
                      radial-gradient(circle at 90% 80%, rgba(165, 180, 252, 0.08) 0%, transparent 45%),
                      var(--bg-app);
          font-family: var(--font-sans);
          padding: 20px;
        }

        .login-card {
          background-color: var(--bg-card);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg), 0 20px 25px -5px rgba(0, 0, 0, 0.05);
          width: 100%;
          max-width: 440px;
          padding: 40px;
          border: 1px solid var(--border);
          transition: transform var(--transition-normal), box-shadow var(--transition-normal);
        }

        .login-card:hover {
          box-shadow: 0 25px 30px -5px rgba(99, 102, 241, 0.07), var(--shadow-lg);
        }

        .brand-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .logo-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, var(--primary), #a5b4fc);
          color: white;
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          margin-bottom: 16px;
          box-shadow: 0 4px 10px rgba(99, 102, 241, 0.3);
        }

        .brand-title {
          font-size: 24px;
          font-weight: 700;
          color: var(--text-main);
          letter-spacing: -0.5px;
        }

        .brand-subtitle {
          font-size: 14px;
          color: var(--text-muted);
          margin-top: 4px;
        }

        .input-group {
          margin-bottom: 20px;
          position: relative;
        }

        .input-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: var(--text-main);
          margin-bottom: 6px;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 14px;
          color: var(--text-muted);
          pointer-events: none;
        }

        .login-input {
          width: 100%;
          padding: 12px 14px 12px 42px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border);
          outline: none;
          background-color: var(--bg-app);
          transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
          font-size: 14px;
        }

        .login-input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
          background-color: var(--bg-card);
        }

        .password-toggle {
          position: absolute;
          right: 14px;
          color: var(--text-muted);
          cursor: pointer;
          background: none;
          border: none;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .password-toggle:hover {
          color: var(--primary);
        }

        .role-selector {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
        }

        .role-option {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px;
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          cursor: pointer;
          background-color: var(--bg-app);
          transition: all var(--transition-fast);
          font-size: 14px;
          font-weight: 500;
        }

        .role-option.selected {
          border-color: var(--primary);
          background-color: var(--primary-light);
          color: var(--primary-hover);
          font-weight: 600;
        }

        .submit-btn {
          width: 100%;
          padding: 12px;
          background-color: var(--primary);
          color: white;
          border: none;
          border-radius: var(--radius-md);
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: background-color var(--transition-fast), transform var(--transition-fast);
          box-shadow: 0 4px 6px -1px rgba(99, 102, 241, 0.2);
          margin-top: 10px;
        }

        .submit-btn:hover:not(:disabled) {
          background-color: var(--primary-hover);
        }

        .submit-btn:active:not(:disabled) {
          transform: translateY(1px);
        }

        .submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .toggle-link-container {
          text-align: center;
          margin-top: 24px;
          font-size: 14px;
          color: var(--text-muted);
        }

        .toggle-link {
          color: var(--primary);
          font-weight: 600;
          cursor: pointer;
          background: none;
          border: none;
          padding: 0;
          margin-left: 4px;
        }

        .toggle-link:hover {
          text-decoration: underline;
          color: var(--primary-hover);
        }

        .spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>

      <div className="login-card">
        <div className="brand-header">
          <div className="logo-badge">
            <Briefcase size={24} />
          </div>
          <h1 className="brand-title">EMS Workspace</h1>
          <p className="brand-subtitle">
            {isLogin ? 'Sign in to access your dashboard' : 'Create an administrator or staff account'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="input-group">
              <label className="input-label" htmlFor="username">Username</label>
              <div className="input-wrapper">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  id="username"
                  className="login-input"
                  placeholder="John Doe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>
          )}

          <div className="input-group">
            <label className="input-label" htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                id="email"
                className="login-input"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="password">Password</label>
            <div className="input-wrapper">
              <Lock size={18} className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                className="login-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isSubmitting}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {!isLogin && (
            <div className="input-group">
              <label className="input-label">Workspace Role</label>
              <div className="role-selector">
                <div
                  className={`role-option ${role === 'user' ? 'selected' : ''}`}
                  onClick={() => !isSubmitting && setRole('user')}
                >
                  Staff Member
                </div>
                <div
                  className={`role-option ${role === 'admin' ? 'selected' : ''}`}
                  onClick={() => !isSubmitting && setRole('admin')}
                >
                  Administrator
                </div>
              </div>
            </div>
          )}

          <button type="submit" className="submit-btn" disabled={isSubmitting}>
            {isSubmitting ? (
              <div className="spinner" />
            ) : isLogin ? (
              <>
                <LogIn size={18} />
                <span>Sign In</span>
              </>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Register Account</span>
              </>
            )}
          </button>
        </form>

        <div className="toggle-link-container">
          {isLogin ? (
            <>
              New to EMS?
              <button type="button" className="toggle-link" onClick={handleToggleMode} disabled={isSubmitting}>
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?
              <button type="button" className="toggle-link" onClick={handleToggleMode} disabled={isSubmitting}>
                Sign in instead
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
