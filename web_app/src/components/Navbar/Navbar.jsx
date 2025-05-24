import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

// Placeholder icons styled to match your design
const CartIcon = () => (
  <span style={{ fontSize: '1.2rem', color: '#EAE2B7', marginRight: '4px' }}>🛒</span>
); // Replace with actual cart icon
const UserIcon = () => (
  <span style={{ fontSize: '1.1rem', color: '#003049' }}>👤</span>
); // Replace with actual user icon
const MenuIcon = () => (
  <span style={{ fontSize: '1.5rem', color: '#EAE2B7' }}>☰</span>
); // Replace with actual menu icon
const RupeeIcon = () => (
  <span style={{ fontSize: '1.2rem', color: '#EAE2B7', marginRight: '4px' }}>₹</span>
); // Rupee icon

const Navbar = () => {
  const { currentUser, logout, isSyncingProfile } = useAuth();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const mobileMenuRef = useRef(null);
  
  const isAuthenticated = !!currentUser;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setShowProfileDropdown(false);
      setMobileMenuOpen(false);
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  const getProfileDisplayName = () => {
    if (isSyncingProfile && !currentUser?.username) return "Loading...";
    if (currentUser?.username) return currentUser.username;
    if (currentUser?.email) return currentUser.email.split('@')[0];
    return "Profile";
  };
  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <a href="/">
          <img src="/logo-icon.svg" alt="Marketplace Logo"  />
        </a>
      </div>

      <button className="mobile-menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
        <MenuIcon />
      </button>

      <div className="navbar-search">
        <input type="text" placeholder="Search for products..." />
      </div>      <div className={`navbar-actions ${mobileMenuOpen ? 'mobile-open' : ''}`} ref={mobileMenuRef}>
        <a href="/sell" className="navbar-sell-link">
          <RupeeIcon />
          <span>Sell</span>
        </a>
        <a href="/cart" className="navbar-cart-icon">
          <CartIcon />
          <span>Cart</span>
        </a>

        {isAuthenticated ? (
          <div className="navbar-profile" ref={dropdownRef}>            <button 
              onClick={() => setShowProfileDropdown(!showProfileDropdown)} 
              className="navbar-profile-icon"
              title={currentUser?.username || currentUser?.email?.split('@')[0] || "Profile"}
            >
              {currentUser?.photoURL ? (
                <img 
                  src={currentUser.photoURL} 
                  alt="Profile" 
                  onError={(e) => {
                    e.target.onerror = null; 
                    e.target.style.display = 'none';
                    e.target.parentNode.appendChild(
                      document.createTextNode(getProfileDisplayName().charAt(0).toUpperCase())
                    );
                  }} 
                />
              ) : (
                <UserIcon />
              )}
            </button>
            {showProfileDropdown && (
              <div className="profile-dropdown">
                <ul>
                  <li>Hi, {getProfileDisplayName()}</li>
                  <li><a href="/profile">My Profile</a></li>
                  <li><a href="/my-listings">My Listings</a></li>
                  <li><a href="/settings">Settings</a></li>
                  <li><button onClick={handleLogout}>Logout</button></li>
                </ul>
              </div>
            )}
          </div>
        ) : (
          <a href="/auth">Login</a>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
