import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Calendar, ClipboardList, Utensils, BarChart, Apple, MessageSquare } from 'lucide-react';

const Sidebar = ({ role }) => {
  const caregiverLinks = [
    { name: 'Dashboard', path: '/caregiver/dashboard', icon: LayoutDashboard },
    { name: 'Child Profiles', path: '/caregiver/children', icon: Users },
    { name: 'Meal Logging', path: '/caregiver/meal-logging', icon: ClipboardList },
    { name: 'Meal Plans', path: '/caregiver/meal-plans', icon: Utensils },
    { name: 'Analytics', path: '/caregiver/analytics', icon: BarChart },
    { name: 'Appointments', path: '/caregiver/appointments', icon: Calendar },
  ];

  const pediatricianLinks = [
    { name: 'Dashboard', path: '/pediatrician/dashboard', icon: LayoutDashboard },
    { name: 'Patient Profiles', path: '/pediatrician/patients', icon: Users },
    { name: 'Nutrition Monitor', path: '/pediatrician/nutrition', icon: Apple },
    { name: 'Appointments', path: '/pediatrician/appointments', icon: Calendar },
    { name: 'Analytics', path: '/pediatrician/analytics', icon: BarChart },
  ];

  const communicationLinks = [
    { name: 'Messages', path: `/${role}/messages`, icon: MessageSquare },
  ];

  const links = role === 'caregiver' ? caregiverLinks : pediatricianLinks;
  const roleDisplay = role === 'caregiver' ? 'Caregiver' : 'Pediatrician';

  const roleGradient = role === 'caregiver' 
    ? 'linear-gradient(135deg, #f8c8dc, #fde2ef)' 
    : 'linear-gradient(135deg, #d8b4fe, #ede9fe)';
  
  const roleColor = role === 'caregiver' ? '#e891b9' : '#a78bfa';
  const activeBg = role === 'caregiver' ? '#fde2ef' : '#ede9fe';

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon" style={{ background: roleGradient }}>
          🌱
        </div>
        <div>
          <h2>HEPS</h2>
          <span>{role === 'caregiver' ? 'Healthy Eating' : 'Doctor Panel'}</span>
        </div>
      </div>

      {/* Role Pill */}
      <div className="sidebar-role-pill">
        <div style={{ background: activeBg, color: roleColor }}>
          <span style={{ fontSize: '1rem' }}>{role === 'caregiver' ? '👩‍👧' : '👩‍⚕️'}</span> {roleDisplay}
        </div>
      </div>

      {/* Navigation */}
      <div className="sidebar-nav">
        <span className="sidebar-section-label">Menu</span>
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className="sidebar-link"
            style={({ isActive }) => ({
              color: isActive ? roleColor : 'var(--color-text-light)',
              background: isActive ? activeBg : 'transparent',
              fontWeight: isActive ? 700 : 500,
            })}
          >
            <link.icon size={18} />
            {link.name}
          </NavLink>
        ))}

        <span className="sidebar-section-label" style={{ marginTop: '1.25rem' }}>Communication</span>
        {communicationLinks.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className="sidebar-link"
            style={({ isActive }) => ({
              color: isActive ? roleColor : 'var(--color-text-light)',
              background: isActive ? activeBg : 'transparent',
              fontWeight: isActive ? 700 : 500,
            })}
          >
            <link.icon size={18} />
            {link.name}
          </NavLink>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
