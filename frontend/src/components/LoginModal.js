import React, { useState } from 'react';

function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    business_type: 'street_vendor'
  });

  const API_URL = 'http://127.0.0.1:5000/api';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/login' : '/register';
      const url = `${API_URL}${endpoint}`;
      
      // Prepare data for API
      const apiData = isLogin 
        ? { email: formData.email, password: formData.password }
        : formData;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData)
      });

      const data = await response.json();

      if (response.ok) {
        // Success!
        console.log(`${isLogin ? 'Login' : 'Registration'} successful:`, data);
        
        // Call parent with user data
        if (onLoginSuccess) {
          onLoginSuccess(data.user);
        }
        
        onClose(); // Close modal
      } else {
        // Error from server
        setError(data.error || 'Something went wrong');
      }
    } catch (err) {
      console.error('API Error:', err);
      setError('Cannot connect to server. Please check if backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error when user types
    if (error) setError('');
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-btn" onClick={onClose} disabled={loading}>
          ×
        </button>
        
        <h2>{isLogin ? 'Login' : 'Register'}</h2>
        
        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <div className="form-group">
                <input
                  type="text"
                  name="name"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={handleChange}
                  required={!isLogin}
                  disabled={loading}
                />
              </div>
              
              <div className="form-group">
                <select
                  name="business_type"
                  value={formData.business_type}
                  onChange={handleChange}
                  disabled={loading}
                >
                  <option value="street_vendor">Street Vendor</option>
                  <option value="food_stall">Food Stall</option>
                  <option value="clothing">Clothing Seller</option>
                  <option value="service">Service Provider</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </>
          )}
          
          <div className="form-group">
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={loading}
              minLength="6"
            />
            {!isLogin && (
              <small className="password-hint">At least 6 characters</small>
            )}
          </div>
          
          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading}
          >
            {loading ? 'Processing...' : (isLogin ? 'Login' : 'Create Account')}
          </button>
        </form>
        
        <p className="toggle-text">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            className="toggle-btn"
            onClick={() => {
              setIsLogin(!isLogin);
              setError(''); // Clear error when switching
            }}
            disabled={loading}
          >
            {isLogin ? 'Register' : 'Login'}
          </button>
        </p>
        
        <p className="vendor-note">
          * Simple registration - No bank details needed
        </p>
      </div>
    </div>
  );
}

export default LoginModal;