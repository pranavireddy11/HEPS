import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, User, LogOut, Settings, ChevronDown, Calendar, Apple, Heart, MessageSquare } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../config/firebase';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';

const Topbar = ({ userName, role }) => {
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const profileRef = useRef(null);
  const notifRef = useRef(null);
  const navigate = useNavigate();
  const { logout, currentUser } = useAuth();

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfile(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Listen for real-time notifications
  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let notifs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Sort in memory (newest first) and limit to 10
      notifs.sort((a, b) => {
        const timeA = a.timestamp?.toMillis() || a.createdAt?.toMillis() || 0;
        const timeB = b.timestamp?.toMillis() || b.createdAt?.toMillis() || 0;
        return timeB - timeA;
      });
      setNotifications(notifs.slice(0, 10));
    });

    return unsubscribe;
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const displayName = userName || currentUser?.displayName || 'User';
  const initials = displayName.charAt(0).toUpperCase();

  const getIcon = (type) => {
    switch (type) {
      case 'appointment': return { icon: Calendar, bg: '#dbeafe', color: '#60a5fa' };
      case 'meal': return { icon: Apple, bg: '#d1fae5', color: '#34d399' };
      case 'health': return { icon: Heart, bg: '#fde2ef', color: '#e891b9' };
      default: return { icon: Bell, bg: '#f3f4f6', color: '#9ca3af' };
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return date.toLocaleDateString();
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="topbar">
      {/* Search */}
      <div className="topbar-search">
        <Search size={18} color="var(--color-text-light)" />
        <input type="text" placeholder="Search anything..." />
      </div>

      {/* Actions */}
      <div className="topbar-actions">
        {/* Notification Bell */}
        <div style={{ position: 'relative' }} ref={notifRef}>
          <button 
            className="topbar-icon-btn"
            onClick={() => { setShowNotifications(!showNotifications); setShowProfile(false); }}
          >
            <Bell size={20} color="var(--color-text-main)" />
            {unreadCount > 0 && <span className="topbar-badge">{unreadCount}</span>}
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <div className="notification-dropdown-header">
                <h4>Notifications</h4>
                <span>Mark all read</span>
              </div>
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-light)' }}>
                    <p style={{ fontSize: '0.9rem' }}>No new notifications</p>
                  </div>
                ) : (
                  notifications.map((n) => {
                    const { icon: Icon, bg, color } = getIcon(n.type);
                    return (
                      <div key={n.id} className={`notification-item ${!n.read ? 'unread' : ''}`} style={{ opacity: n.read ? 0.7 : 1 }}>
                        <div className="notification-item-icon" style={{ background: bg }}>
                          <Icon size={18} color={color} />
                        </div>
                        <div className="notification-item-content">
                          <h5>{n.title || 'System Alert'}</h5>
                          <p>{n.message || n.description}</p>
                          <p style={{ color: 'var(--color-lavender-deep)', fontSize: '0.72rem', marginTop: '0.2rem' }}>
                            {formatTime(n.timestamp || n.createdAt)}
                          </p>
                        </div>
                        {!n.read && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-primary)', alignSelf: 'center', marginLeft: '0.5rem' }}></div>}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div style={{ position: 'relative' }} ref={profileRef}>
          <div 
            className="topbar-profile"
            onClick={() => { setShowProfile(!showProfile); setShowNotifications(false); }}
          >
            <div className="topbar-profile-info">
              <p>{displayName}</p>
              <span>{role === 'caregiver' ? 'Caregiver' : 'Doctor'}</span>
            </div>
            <div className="topbar-profile-avatar">
              {initials}
            </div>
            <ChevronDown size={14} color="var(--color-text-light)" style={{ transition: 'var(--transition)', transform: showProfile ? 'rotate(180deg)' : 'rotate(0)' }} />
          </div>

          {showProfile && (
            <div className="profile-dropdown">
              <button 
                className="profile-dropdown-item"
                onClick={() => { navigate(`/${role}/profile`); setShowProfile(false); }}
              >
                <User size={18} /> My Profile
              </button>
              <button className="profile-dropdown-item">
                <Settings size={18} /> Settings
              </button>
              <div className="profile-dropdown-divider"></div>
              <button className="profile-dropdown-item danger" onClick={handleLogout}>
                <LogOut size={18} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
