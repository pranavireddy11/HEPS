import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Sparkles, AlertTriangle, CheckCircle, Search, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../config/firebase';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';

const ProgressBar = ({ label, current, max, color, isWarning }) => {
  const percentage = Math.max(0, Math.min(100, (current / max) * 100));
  
  return (
    <div style={{ 
      flex: 1, 
      background: 'white',
      padding: '1.25rem', 
      borderRadius: '20px',
      border: `2px solid ${isWarning ? '#fff1f2' : 'var(--color-bg)'}`,
      boxShadow: 'var(--shadow-sm)',
    }}>
       <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
         <span style={{ fontWeight: 800, color: 'var(--color-text-heading)', fontSize: '0.95rem' }}>{label}</span>
         {isWarning ? 
           <div style={{ background: '#fff1f2', padding: '0.2rem', borderRadius: '50%' }}><AlertTriangle size={18} color="var(--color-danger)" /></div> : 
           <div style={{ background: 'var(--color-mint-light)', padding: '0.2rem', borderRadius: '50%' }}><CheckCircle size={18} color="var(--color-success)" strokeWidth={3} /></div>
         }
       </div>
       <div style={{ width: '100%', height: '10px', background: 'var(--color-bg)', borderRadius: '999px', overflow: 'hidden', border: '1px solid var(--color-lavender-light)' }}>
         <div style={{ 
           width: `${percentage}%`, 
           height: '100%', 
           background: isWarning ? 'linear-gradient(90deg, var(--color-danger), #fda4af)' : `linear-gradient(90deg, ${color}, var(--color-blue))`, 
           borderRadius: '999px' 
         }}></div>
       </div>
       <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--color-text-light)', fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
         <span>{current} units</span>
         <span>Goal: {max}</span>
       </div>
    </div>
  );
};

const NutritionMonitor = () => {
  const { userData, currentUser } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const displayName = userData?.username || currentUser?.displayName || 'Dr. Miller';

  useEffect(() => {
    if (!currentUser) return;

    const q = query(collection(db, 'children'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      data.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setPatients(data);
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
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.25rem', background: 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-pink-deep))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Nutrition Monitor</h2>
          <p style={{ color: 'var(--color-text-light)', margin: 0 }}>Patient Deficiency Analysis ✨</p>
        </div>
        
        <div style={{ position: 'relative' }}>
           <Search size={18} color="var(--color-text-light)" style={{ position: 'absolute', left: 14, top: 12 }} />
           <input 
             type="text" 
             placeholder="Search patient..." 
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

      {/* AI Summary */}
      <div style={{ 
        background: 'linear-gradient(135deg, var(--color-lavender-light), var(--color-blue-light))', 
        padding: '1.75rem', 
        borderRadius: '24px', 
        display: 'flex', 
        gap: '1.25rem', 
        alignItems: 'center', 
        marginBottom: '2rem',
        border: '1px solid rgba(255,255,255,0.6)'
      }}>
         <div style={{ background: 'white', padding: '0.75rem', borderRadius: '16px', boxShadow: 'var(--shadow-sm)' }}>
           <Sparkles color="var(--color-lavender-deep)" size={28} />
         </div>
         <div>
           <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--color-text-heading)', marginBottom: '0.3rem', fontWeight: 800 }}>Population Health Insight</h4>
           <p style={{ margin: 0, color: 'var(--color-text-main)', fontSize: '0.95rem', lineHeight: '1.6', fontWeight: 500 }}>
             Currently monitoring <strong>{patients.length}</strong> active cases. {patients.filter(p => p.status === 'Needs Attention').length} patients show nutrient deficiencies. Average health score across patients is 76%.
           </p>
         </div>
      </div>

      {/* Patients Monitoring List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <Loader2 className="animate-spin" size={32} color="var(--color-primary)" />
        </div>
      ) : filteredPatients.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem', border: '2px dashed var(--color-lavender-light)' }}>
          <p style={{ color: 'var(--color-text-light)' }}>No patient data available.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {filteredPatients.map((patient) => (
            <div key={patient.id} className="card" style={{ 
              border: '2px solid transparent', 
              backgroundImage: 'linear-gradient(white, white), linear-gradient(135deg, var(--color-pink-light), var(--color-blue-light))', 
              backgroundOrigin: 'border-box', 
              backgroundClip: 'padding-box, border-box' 
            }}>
               <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginBottom: '2rem' }}>
                  <div style={{ 
                    width: 64, height: 64, borderRadius: '18px', 
                    background: patient.avatarBg || 'var(--color-pink-light)', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center', 
                    fontSize: '2.2rem', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)' 
                  }}>
                    {patient.emoji || '👶'}
                  </div>
                  <div>
                     <h3 style={{ margin: 0, fontSize: '1.3rem', color: 'var(--color-text-heading)' }}>{patient.name}</h3>
                     <span style={{ color: 'var(--color-text-light)', fontSize: '0.9rem', fontWeight: 700 }}>
                       Age: {patient.age} years • Parent: {patient.caregiver || 'Caregiver'}
                     </span>
                  </div>
               </div>

               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                  <ProgressBar label="Iron" current={patient.iron || 45} max={70} color="var(--color-danger)" isWarning={(patient.iron || 45) < 50} />
                  <ProgressBar label="Calcium" current={patient.calcium || 40} max={80} color="var(--color-danger)" isWarning={(patient.calcium || 40) < 50} />
                  <ProgressBar label="Protein" current={patient.protein || 60} max={55} color="var(--color-primary)" isWarning={false} />
                  <ProgressBar label="Vitamin C" current={patient.vitaminC || 85} max={90} color="var(--color-yellow-deep)" isWarning={false} />
               </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default NutritionMonitor;
