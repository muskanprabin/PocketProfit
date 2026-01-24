import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Sales from './pages/Sales';
import Expense from './pages/Expense';
import Inventory from './pages/Inventory';
import Report from './pages/Report';
import Navigation from './components/Navigation';
import LoginModal from './components/LoginModal';
import './App.css';

function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Check if user was already logged in (from localStorage)
  useEffect(() => {
    const savedUser = localStorage.getItem('pocketprofit_user');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Error parsing saved user:', e);
      }
    }
  }, []);

  const handleLoginSuccess = (userData) => {
    setCurrentUser(userData);
    localStorage.setItem('pocketprofit_user', JSON.stringify(userData));
    setShowLogin(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('pocketprofit_user');
  };

  return (
    <Router>
      <div className="App">
        <header className="App-header">
          <div className="header-left">
            <h1>PocketProfit</h1>
            <p>Business Assistant for Street Vendors</p>
          </div>
          
          <div className="header-right">
            {currentUser ? (
              <div className="user-info">
                <span className="user-name">Hi, {currentUser.name}</span>
                <button className="logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            ) : (
              <button 
                className="login-btn"
                onClick={() => setShowLogin(true)}
              >
                Login
              </button>
            )}
          </div>
        </header>
        
        <main className="main-content">
          {currentUser ? (
            <>
              <Routes>
                <Route path="/" element={<Dashboard user={currentUser} />} />
                <Route path="/sales" element={<Sales user={currentUser} />} />
                <Route path="/expense" element={<Expense user={currentUser} />} />
                <Route path="/inventory" element={<Inventory user={currentUser} />} />
                <Route path="/report" element={<Report user={currentUser} />} />
              </Routes>
              <Navigation />
            </>
          ) : (
            <div className="welcome-screen">
              <h2>Welcome to PocketProfit</h2>
              <p>Track sales, expenses, and inventory for your small business.</p>
              <div className="features">
                <div className="feature">
                  <h3>📊 Sales Tracking</h3>
                  <p>Record daily sales easily</p>
                </div>
                <div className="feature">
                  <h3>💰 Expense Management</h3>
                  <p>Track all business costs</p>
                </div>
                <div className="feature">
                  <h3>📦 Inventory Alerts</h3>
                  <p>Get notified when stock is low</p>
                </div>
              </div>
              <button 
                className="get-started-btn"
                onClick={() => setShowLogin(true)}
              >
                Get Started - It's Free
              </button>
            </div>
          )}
        </main>
        
        <LoginModal 
          isOpen={showLogin} 
          onClose={() => setShowLogin(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </div>
    </Router>
  );
}

export default App;