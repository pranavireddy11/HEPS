import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Plus, User, Clock, MapPin, ChevronRight, Loader2, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { db, functions } from '../../config/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';

const Appointments = () => {
  const { userData, currentUser } = useAuth();
  const displayName = userData?.username || currentUser?.displayName || 'Caregiver';
  
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBookModal, setShowBookModal] = useState(false);
  const [children, setChildren] = useState([]);
  
  const [bookingForm, setBookingForm] = useState({
    childId: '',
    forChild: '',
    datetime: '',
    doctorId: 'pediatrician_123', // hardcoded or future dynamic
    doctor: 'Dr. Sarah Miller',
    specialty: 'Pediatric Nutrition'
  });

  useEffect(() => {
    if (!currentUser) return;
    const qChildren = query(collection(db, 'children'), where('caregiverId', '==', currentUser.uid));
    const unsubChildren = onSnapshot(qChildren, snap => {
      const docs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setChildren(docs);
      if (docs.length > 0) {
        setBookingForm(prev => ({ ...prev, childId: docs[0].id, forChild: 'For ' + docs[0].name }));
      }
    });
    return unsubChildren;
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, 'appointments'), where('caregiverId', '==', currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAppointments(data);
      setLoading(false);
    });
    return unsubscribe;
  }, [currentUser]);

  const handleBookVisit = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    
    try {
      const bookApptFn = httpsCallable(functions, 'bookAppointment');
      await bookApptFn({
        patientId: bookingForm.childId,
        forChild: bookingForm.forChild,
        datetime: bookingForm.datetime,
        pediatricianId: bookingForm.doctorId,
        doctor: bookingForm.doctor,
        specialty: bookingForm.specialty,
        statusBg: 'var(--color-yellow-light)',
        statusColor: '#d97706',
      });
      setShowBookModal(false);
      setBookingForm(prev => ({ ...prev, datetime: '' }));
    } catch (err) {
      console.error(err);
      alert('Failed to book appointment.');
    }
  };

  return (
    <DashboardLayout role="caregiver" userName={displayName}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.25rem', background: 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-pink-deep))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Appointments</h2>
          <p style={{ color: 'var(--color-text-light)', margin: 0 }}>Schedule and manage your visits ✨</p>
        </div>
        
        <button 
          onClick={() => setShowBookModal(true)}
          className="btn btn-primary" 
          style={{ width: 'auto', display: 'flex', gap: '0.5rem', alignItems: 'center', borderRadius: '30px', padding: '0.6rem 1.5rem' }}
        >
          <Plus size={18} />
          Book Visit
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <Loader2 className="animate-spin" size={32} color="var(--color-primary)" />
        </div>
      ) : appointments.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem', border: '2px dashed var(--color-lavender-light)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</div>
          <h3>No Appointments found</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {appointments.map((appt) => (
            <div key={appt.id} className="card" style={{ 
              display: 'flex', 
              alignItems: 'flex-start',
              gap: '1.5rem',
              padding: '1.5rem',
              border: '1px solid var(--color-lavender-light)'
            }}>
              <div style={{ 
                width: 56, height: 56, borderRadius: '16px', background: 'var(--color-lavender-light)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-lavender-deep)',
                boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
              }}>
                <User size={28} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--color-text-heading)' }}>{appt.doctor}</h3>
                  <span style={{ 
                    background: appt.statusBg || 'var(--color-yellow-light)', 
                    color: appt.statusColor || '#d97706', 
                    padding: '0.3rem 0.8rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 800 
                  }}>
                    {appt.status || 'Pending'}
                  </span>
                </div>
                <div style={{ color: 'var(--color-text-light)', fontSize: '0.92rem', marginBottom: '1.25rem', fontWeight: 600 }}>
                  {appt.specialty}
                </div>
                <div style={{ display: 'flex', gap: '2rem', fontSize: '0.88rem', color: 'var(--color-text-main)', fontWeight: 600 }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--color-blue-light)', padding: '0.3rem 0.8rem', borderRadius: '8px' }}>
                     <Clock size={16} color="var(--color-blue-deep)" /> {appt.datetime}
                   </div>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--color-pink-light)', padding: '0.3rem 0.8rem', borderRadius: '8px' }}>
                     <MapPin size={16} color="var(--color-pink-deep)" /> {appt.forChild}
                   </div>
                </div>
              </div>
              <button className="topbar-icon-btn" style={{ background: 'var(--color-bg)' }}>
                 <ChevronRight size={18} color="var(--color-text-light)" />
              </button>
            </div>
          ))}
        </div>
      )}

      {showBookModal && (
        <div className="modal-overlay" style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '400px', padding: '2rem', position: 'relative' }}>
            <button onClick={() => setShowBookModal(false)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-light)' }}>
              <X size={24} />
            </button>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Book Visit</h2>
            
            <form onSubmit={handleBookVisit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>For which child?</label>
                <select 
                  value={bookingForm.childId} 
                  onChange={e => {
                    const c = children.find(ch => ch.id === e.target.value);
                    setBookingForm({...bookingForm, childId: e.target.value, forChild: 'For ' + c.name});
                  }}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--color-lavender-light)', outline: 'none' }}
                >
                  {children.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>When?</label>
                <input 
                  type="datetime-local" required
                  value={bookingForm.datetime}
                  onChange={e => setBookingForm({...bookingForm, datetime: e.target.value})}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--color-lavender-light)', outline: 'none' }}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', padding: '1rem' }}>
                Request Appointment
              </button>
            </form>
          </div>
        </div>
      )}

    </DashboardLayout>
  );
};

export default Appointments;
