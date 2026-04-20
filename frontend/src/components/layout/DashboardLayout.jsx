import React from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const DashboardLayout = ({ children, role, userName }) => {
  return (
    <div className="layout">
      <Sidebar role={role} />
      <main className="main-content">
        <Topbar userName={userName} role={role} />
        <div className="page-content" style={{ backgroundColor: 'var(--color-bg)' }}>
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
