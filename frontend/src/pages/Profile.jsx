import React from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { Mail, User, Shield, Calendar, Heart, Baby, Star } from 'lucide-react';

const Profile = ({ role }) => {
  const { currentUser, userData } = useAuth();

  const displayName = userData?.username || currentUser?.displayName || 'User';
  const email = userData?.email || currentUser?.email || 'N/A';
  const userRole = userData?.role || role;
  const joinDate = userData?.createdAt 
    ? new Date(userData.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'N/A';
  const initials = displayName.charAt(0).toUpperCase();

  const stats = role === 'caregiver' 
    ? [
        { icon: Baby, label: 'Children', value: '1', bg: '#fde2ef', color: '#e891b9' },
        { icon: Heart, label: 'Meals Logged', value: '47', bg: '#d1fae5', color: '#34d399' },
        { icon: Star, label: 'Streak', value: '5 days', bg: '#fef9c3', color: '#f59e0b' },
      ]
    : [
        { icon: User, label: 'Patients', value: '24', bg: '#ede9fe', color: '#a78bfa' },
        { icon: Calendar, label: 'Appointments', value: '12', bg: '#dbeafe', color: '#60a5fa' },
        { icon: Star, label: 'Rating', value: '4.9', bg: '#fef9c3', color: '#f59e0b' },
      ];

  return (
    <DashboardLayout role={role} userName={displayName}>
      <div className="profile-page">
        {/* Header Card */}
        <div className="profile-header-card">
          <div className="profile-avatar-large">
            {initials}
          </div>
          <h2>{displayName}</h2>
          <p style={{ fontSize: '0.95rem' }}>
            {userRole === 'caregiver' ? '👩‍👧 Caregiver' : '👩‍⚕️ Pediatrician'} • Member since {joinDate}
          </p>
        </div>

        {/* Stats */}
        <div className="profile-stats">
          {stats.map((stat, i) => (
            <div key={i} className="profile-stat-card">
              <div className="stat-icon" style={{ background: stat.bg }}>
                <stat.icon size={22} color={stat.color} />
              </div>
              <h3 style={{ color: stat.color }}>{stat.value}</h3>
              <p>{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Info Card */}
        <div className="profile-info-card">
          <h3><User size={20} color="var(--color-lavender-deep)" /> Account Details</h3>

          <div className="profile-info-row">
            <label><User size={16} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />Username</label>
            <span>{displayName}</span>
          </div>

          <div className="profile-info-row">
            <label><Mail size={16} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />Email</label>
            <span>{email}</span>
          </div>

          <div className="profile-info-row">
            <label><Shield size={16} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />Role</label>
            <span style={{ 
              background: role === 'caregiver' ? '#fde2ef' : '#ede9fe',
              color: role === 'caregiver' ? '#e891b9' : '#a78bfa',
              padding: '0.25rem 0.75rem',
              borderRadius: '999px',
              fontSize: '0.85rem'
            }}>
              {userRole === 'caregiver' ? 'Caregiver' : 'Pediatrician'}
            </span>
          </div>

          <div className="profile-info-row">
            <label><Calendar size={16} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />Joined</label>
            <span>{joinDate}</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
