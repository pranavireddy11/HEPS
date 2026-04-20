import React from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Check, X, RefreshCw, Calendar, Clock, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Appointments = () => {
  const { userData, currentUser } = useAuth();
  const displayName = userData?.username || currentUser?.displayName || 'Dr. Miller';

  const appointments = [
    {
      id: 1,
      patient: 'Emma Johnson',
      status: 'Pending',
      statusBg: 'var(--color-yellow-light)',
      statusColor: '#d97706',
      detail: 'Nutrition Review',
      caregiver: 'Sarah Johnson',
      datetime: 'Mar 28, 2026 at 10:00 AM',
      emoji: '👧',
      bg: 'var(--color-pink-light)',
      actions: true
    },
    {
      id: 2,
      patient: 'Liam Johnson',
      status: 'Pending',
      statusBg: 'var(--color-yellow-light)',
      statusColor: '#d97706',
      detail: 'General Checkup',
      caregiver: 'Sarah Johnson',
      datetime: 'Apr 2, 2026 at 2:30 PM',
      emoji: '👶',
      bg: 'var(--color-blue-light)',
      actions: true
    },
    {
      id: 3,
      patient: 'Aisha Khan',
      status: 'Approved',
      statusBg: 'var(--color-mint-light)',
      statusColor: '#059669',
      detail: 'Growth Assessment',
      caregiver: 'Fatima Khan',
      datetime: 'Apr 5, 2026 at 11:00 AM',
      emoji: '👧🏽',
      bg: '#fca5a5',
      actions: false
    },
    {
      id: 4,
      patient: 'Noah Smith',
      status: 'Completed',
      statusBg: 'var(--color-lavender-light)',
      statusColor: 'var(--color-lavender-deep)',
      detail: 'Follow-up',
      caregiver: 'Emily Smith',
      datetime: 'Mar 15, 2026 at 9:00 AM',
      emoji: '👦🏻',
      bg: 'var(--color-blue-light)',
      actions: false
    },
    {
      id: 5,
      patient: 'Sofia Martinez',
      status: 'Rejected',
      statusBg: '#fff1f2',
      statusColor: 'var(--color-danger)',
      detail: 'Nutrition Review',
      caregiver: 'Maria Martinez',
      datetime: 'Mar 20, 2026 at 3:00 PM',
      emoji: '👧🏽',
      bg: 'var(--color-lavender-light)',
      actions: false
    }
  ];

  return (
    <DashboardLayout role="pediatrician" userName={displayName}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.25rem', background: 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-pink-deep))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Appointment Requests</h2>
          <p style={{ color: 'var(--color-text-light)', margin: 0 }}>Review and manage upcoming patient visits ✨</p>
        </div>
      </div>

      {/* Requests List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {appointments.map((appt) => (
          <div key={appt.id} className="card" style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1.5rem 2rem',
            border: '1px solid var(--color-lavender-light)',
            position: 'relative',
          }}>
             
             <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <div style={{ 
                  width: 64, 
                  height: 64, 
                  borderRadius: '20px', 
                  background: appt.bg, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '2.5rem',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
                }}>
                  {appt.emoji}
                </div>

                <div>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.4rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1.3rem', color: 'var(--color-text-heading)' }}>{appt.patient}</h3>
                      <span style={{ 
                        background: appt.statusBg, 
                        color: appt.statusColor, 
                        padding: '0.3rem 0.8rem', 
                        borderRadius: '999px', 
                        fontSize: '0.75rem', 
                        fontWeight: 800 
                      }}>
                        {appt.status}
                      </span>
                   </div>

                   <div style={{ color: 'var(--color-text-light)', fontSize: '0.92rem', marginBottom: '0.75rem', fontWeight: 600 }}>
                     {appt.detail} • Parent: {appt.caregiver}
                   </div>

                   <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.88rem', color: 'var(--color-text-main)', fontWeight: 700 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--color-lavender-light)', padding: '0.2rem 0.6rem', borderRadius: '8px' }}>
                        <Clock size={16} color="var(--color-lavender-deep)" /> {appt.datetime}
                      </div>
                   </div>
                </div>
             </div>

             {appt.actions ? (
               <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                 <button className="btn btn-primary" style={{ background: 'var(--color-mint-light)', color: '#065f46', padding: '0.6rem 1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderRadius: '12px', width: 'auto', fontWeight: 800 }}>
                    <Check size={18} /> Accept
                 </button>
                 <button className="btn btn-outline" style={{ background: '#fff1f2', color: 'var(--color-danger)', border: 'none', padding: '0.6rem 1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderRadius: '12px', width: 'auto', fontWeight: 800 }}>
                    <X size={18} /> Reject
                 </button>
                 <button className="topbar-icon-btn" style={{ background: 'var(--color-bg)' }}>
                    <RefreshCw size={18} color="var(--color-text-light)" />
                 </button>
               </div>
             ) : (
               <div style={{ background: 'var(--color-bg)', padding: '0.5rem 1rem', borderRadius: '12px', color: 'var(--color-text-light)', fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <User size={16} /> Viewed by Dr.
               </div>
             )}

          </div>
        ))}
      </div>

    </DashboardLayout>
  );
};

export default Appointments;
