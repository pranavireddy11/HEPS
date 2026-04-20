import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { FileEdit, TrendingUp, AlertTriangle, Search, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../config/firebase';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';

const PatientProfiles = () => {
  const { userData, currentUser } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const displayName = userData?.username || currentUser?.displayName || 'Dr. Miller';

  // Fetch all patients (children) for the pediatrician
  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, 'children')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const childrenData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Sort in memory to avoid index requirement
      childrenData.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setPatients(childrenData);
      setLoading(false);
    });

    return unsubscribe;
  }, [currentUser]);

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout role="pediatrician" userName={displayName}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.25rem', background: 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-pink-deep))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Patient Profiles</h2>
          <p style={{ color: 'var(--color-text-light)', margin: 0 }}>Monitor and add notes for your patients ✨</p>
        </div>
        
        <div style={{ position: 'relative' }}>
           <Search size={18} color="var(--color-text-light)" style={{ position: 'absolute', left: 14, top: 12 }} />
           <input 
             type="text" 
             placeholder="Search cases..." 
             value={searchTerm}
             onChange={e => setSearchTerm(e.target.value)}
             style={{ 
               padding: '0.7rem 1rem 0.7rem 2.8rem', 
               borderRadius: '30px', 
               border: '1px solid var(--color-lavender-light)', 
               outline: 'none', 
               width: '280px',
               boxShadow: 'var(--shadow-sm)',
               fontSize: '0.9rem',
               fontWeight: 600
             }}
           />
        </div>
      </div>

      {/* Patient List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <Loader2 className="animate-spin" size={32} color="var(--color-primary)" />
        </div>
      ) : filteredPatients.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem', border: '2px dashed var(--color-lavender-light)' }}>
          <p style={{ color: 'var(--color-text-light)' }}>No patients found.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {filteredPatients.map(patient => (
            <div key={patient.id} className="card" style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1.5rem 2rem',
              border: '1px solid var(--color-lavender-light)',
              position: 'relative',
              backgroundImage: 'linear-gradient(white, white), linear-gradient(135deg, var(--color-pink-light), var(--color-blue-light))',
              backgroundOrigin: 'border-box',
              backgroundClip: 'padding-box, border-box',
            }}>
               
               <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                  <div style={{ 
                    width: 72, 
                    height: 72, 
                    borderRadius: '20px', 
                    background: patient.avatarBg || 'var(--color-bg)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontSize: '2.5rem',
                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
                  }}>
                    {patient.emoji || '👶'}
                  </div>

                  <div>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.4rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1.3rem', color: 'var(--color-text-heading)' }}>{patient.name}</h3>
                        <span style={{ 
                          background: patient.statusColor || 'var(--color-mint-light)', 
                          color: patient.statusTextColor || '#059669', 
                          padding: '0.3rem 0.8rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 800 
                        }}>
                          {patient.status || 'On Track'}
                        </span>
                     </div>

                     <div style={{ color: 'var(--color-text-light)', fontSize: '0.92rem', marginBottom: '1rem', fontWeight: 600 }}>
                       {patient.age} years • {patient.gender} • Parent: {patient.caregiver || 'Caregiver'}
                     </div>

                     <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.9rem', color: 'var(--color-text-main)', marginBottom: (patient.deficiencies || patient.allergies) ? '0.75rem' : '0' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, background: 'var(--color-blue-light)', padding: '0.2rem 0.6rem', borderRadius: '8px' }}>📏 {patient.height} cm</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, background: 'var(--color-pink-light)', padding: '0.2rem 0.6rem', borderRadius: '8px' }}>⚖️ {patient.weight} kg</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, background: 'var(--color-lavender-light)', padding: '0.2rem 0.6rem', borderRadius: '8px' }}>💬 {patient.diet || 'Regular Diet'}</span>
                     </div>

                     {(patient.deficiencies || patient.allergies) && (
                       <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem' }}>
                         {patient.deficiencies && (
                           <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-warning)', fontSize: '0.85rem', fontWeight: 800, background: 'var(--color-yellow-light)', padding: '0.25rem 0.6rem', borderRadius: '8px' }}>
                             <AlertTriangle size={14} /> deficiency: {patient.deficiencies}
                           </div>
                         )}
                         {patient.allergies && (
                           <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-danger)', fontSize: '0.85rem', fontWeight: 800, background: '#fff1f2', padding: '0.25rem 0.6rem', borderRadius: '8px' }}>
                             <AlertTriangle size={14} /> allergy: {patient.allergies}
                           </div>
                         )}
                       </div>
                     )}
                  </div>
               </div>

               <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                 <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem', fontSize: '0.85rem', whiteSpace: 'nowrap', borderRadius: '12px' }}>
                   <FileEdit size={16} /> Patient Note
                 </button>
                 <button className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem', fontSize: '0.85rem', whiteSpace: 'nowrap', borderRadius: '12px', border: '2px solid var(--color-lavender-light)' }}>
                   <TrendingUp size={16} /> Growth View
                 </button>
               </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default PatientProfiles;
