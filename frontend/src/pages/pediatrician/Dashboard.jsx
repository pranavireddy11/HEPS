import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Users, AlertTriangle, Calendar, Activity, TrendingUp, Bell, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../config/firebase';
import { collection, query, onSnapshot, orderBy, limit } from 'firebase/firestore';

const Dashboard = () => {
  const { userData, currentUser } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    total: 0,
    highRisk: 0,
    avgScore: 0,
    recentAlerts: []
  });

  const displayName = userData?.username || currentUser?.displayName || 'Dr. Miller';

  useEffect(() => {
    if (!currentUser) return;

    const q = query(collection(db, 'children'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort in memory to avoid composite index requirement
      data.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setPatients(data);
      
      const total = data.length;
      const highRisk = data.filter(p => p.status === 'Needs Attention').length;
      const totalScore = data.reduce((acc, curr) => acc + (curr.score || 75), 0);
      const avgScore = total > 0 ? Math.round(totalScore / total) : 0;
      
      // Mocking some "alerts" based on real patient status
      const recentAlerts = data
        .filter(p => p.status === 'Needs Attention' || p.status === 'Moderate')
        .slice(0, 4)
        .map(p => ({
          id: p.id,
          emoji: p.emoji || '👶',
          name: p.name,
          issue: p.status === 'Needs Attention' ? 'High-risk deficiency detected' : 'Moderate growth slowing',
          time: 'Active',
          color: p.status === 'Needs Attention' ? 'var(--color-danger)' : 'var(--color-warning)'
        }));

      setMetrics({ total, highRisk, avgScore, recentAlerts });
      setLoading(false);
    });

    return unsubscribe;
  }, [currentUser]);

  if (loading) {
    return (
      <DashboardLayout role="pediatrician" userName={displayName}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
          <Loader2 className="animate-spin" size={48} color="var(--color-primary)" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="pediatrician" userName={displayName}>
      
      {/* Welcome Banner */}
      <div style={{ 
        background: 'linear-gradient(135deg, var(--color-lavender) 0%, var(--color-blue) 100%)', 
        borderRadius: 'var(--border-radius-card)', 
        padding: '2.5rem', 
        marginBottom: '2rem', 
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2.2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'white' }}>
            Welcome, {displayName} 👩‍⚕️
          </h1>
          <p style={{ margin: 0, fontSize: '1.2rem', opacity: 0.95, fontWeight: 600 }}>
            You have <span style={{ background: 'rgba(255,255,255,0.2)', padding: '0.1rem 0.5rem', borderRadius: '8px' }}>{metrics.highRisk} alerts</span> and monitoring <span style={{ background: 'rgba(255,255,255,0.2)', padding: '0.1rem 0.5rem', borderRadius: '8px' }}>{metrics.total} patients</span>.
          </p>
        </div>
        <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }}></div>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Metric 1 */}
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--color-lavender-light)' }}>
          <div>
            <div style={{ color: 'var(--color-text-light)', fontSize: '0.9rem', marginBottom: '0.35rem', fontWeight: 700 }}>Total Patients</div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-text-heading)', lineHeight: 1.1 }}>{metrics.total}</div>
            <div style={{ color: 'var(--color-lavender-deep)', fontSize: '0.8rem', fontWeight: 700, marginTop: '0.25rem' }}>Active cases</div>
          </div>
          <div style={{ width: 52, height: 52, borderRadius: '16px', background: 'var(--color-blue-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-blue-deep)' }}>
            <Users size={26} strokeWidth={2.5} />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--color-lavender-light)' }}>
          <div>
            <div style={{ color: 'var(--color-text-light)', fontSize: '0.9rem', marginBottom: '0.35rem', fontWeight: 700 }}>High-Risk</div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-danger)', lineHeight: 1.1 }}>{metrics.highRisk}</div>
            <div style={{ color: 'var(--color-text-light)', fontSize: '0.8rem', fontWeight: 700, marginTop: '0.25rem' }}>Need attention</div>
          </div>
          <div style={{ width: 52, height: 52, borderRadius: '16px', background: '#fff1f2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-danger)' }}>
            <AlertTriangle size={26} strokeWidth={2.5} />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--color-lavender-light)' }}>
          <div>
            <div style={{ color: 'var(--color-text-light)', fontSize: '0.9rem', marginBottom: '0.35rem', fontWeight: 700 }}>Appointments</div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-text-heading)', lineHeight: 1.1 }}>2</div>
            <div style={{ color: 'var(--color-lavender-deep)', fontSize: '0.8rem', fontWeight: 700, marginTop: '0.25rem' }}>Scheduled</div>
          </div>
          <div style={{ width: 52, height: 52, borderRadius: '16px', background: 'var(--color-lavender-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-lavender-deep)' }}>
            <Calendar size={26} strokeWidth={2.5} />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--color-lavender-light)' }}>
          <div>
            <div style={{ color: 'var(--color-text-light)', fontSize: '0.9rem', marginBottom: '0.35rem', fontWeight: 700 }}>Avg Health Score</div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-success)', lineHeight: 1.1 }}>{metrics.avgScore}</div>
            <div style={{ color: 'var(--color-text-light)', fontSize: '0.8rem', fontWeight: 700, marginTop: '0.25rem' }}>Pop. average</div>
          </div>
          <div style={{ width: 52, height: 52, borderRadius: '16px', background: 'var(--color-mint-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-success)' }}>
            <Activity size={26} strokeWidth={2.5} />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Recent Alerts */}
        <div className="card" style={{ gridColumn: 'span 6', border: '1px solid var(--color-lavender-light)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              <div style={{ width: 36, height: 36, borderRadius: '10px', background: '#fff1f2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bell size={20} color="var(--color-danger)" />
              </div>
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Recent Alerts</h3>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {metrics.recentAlerts.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-light)' }}>✨ All patients are stable!</div>
            ) : metrics.recentAlerts.map(alert => (
              <div key={alert.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--color-bg)', padding: '0.75rem 1rem', borderRadius: '14px' }}>
                 <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>{alert.emoji}</div>
                    <div>
                      <div style={{ fontWeight: 800, color: 'var(--color-text-heading)', fontSize: '1rem' }}>{alert.name}</div>
                      <div style={{ color: 'var(--color-text-light)', fontSize: '0.85rem', fontWeight: 600 }}>{alert.issue}</div>
                    </div>
                 </div>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                   <span style={{ width: 10, height: 10, borderRadius: '50%', background: alert.color, boxShadow: `0 0 8px ${alert.color}44` }}></span>
                   <span style={{ color: 'var(--color-text-light)', fontSize: '0.8rem', fontWeight: 700 }}>{alert.time}</span>
                 </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="card" style={{ gridColumn: 'span 6', border: '1px solid var(--color-lavender-light)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              <div style={{ width: 36, height: 36, borderRadius: '10px', background: 'var(--color-lavender-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Calendar size={20} color="var(--color-lavender-deep)" />
              </div>
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Today's Appts</h3>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
             {[
               { id: 1, name: 'Emma Johnson', detail: 'Nutrition Review', date: 'Apr 12', time: '10:00 AM', color: 'var(--color-pink-deep)' },
               { id: 2, name: 'Liam Johnson', detail: 'Follow-up', date: 'Apr 12', time: '2:30 PM', color: 'var(--color-blue-deep)' },
             ].map(apt => (
               <div key={apt.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--color-bg)', padding: '1rem', borderRadius: '16px', borderLeft: `4px solid ${apt.color}` }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                     <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: apt.color, boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                       <Calendar size={20} />
                     </div>
                     <div>
                       <div style={{ fontWeight: 800, color: 'var(--color-text-heading)', fontSize: '1rem' }}>{apt.name}</div>
                       <div style={{ color: 'var(--color-text-light)', fontSize: '0.85rem', fontWeight: 600 }}>{apt.detail}</div>
                     </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, color: 'var(--color-text-heading)', fontSize: '0.95rem' }}>{apt.date}</div>
                    <div style={{ color: apt.color, fontSize: '0.85rem', fontWeight: 700 }}>{apt.time}</div>
                  </div>
               </div>
             ))}
          </div>
        </div>

      </div>

      {/* Weekly Summary */}
      <div style={{ background: 'linear-gradient(135deg, var(--color-lavender-light), var(--color-blue-light))', padding: '1.5rem 2rem', borderRadius: '24px', display: 'flex', gap: '1.5rem', alignItems: 'center', border: '1px solid rgba(255,255,255,0.6)' }}>
         <div style={{ width: 52, height: 52, borderRadius: '16px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)' }}>
           <TrendingUp color="var(--color-lavender-deep)" size={28} />
         </div>
         <div>
           <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--color-text-heading)', marginBottom: '0.3rem', fontWeight: 800 }}>Weekly Health Pulse ✨</h4>
           <p style={{ margin: 0, color: 'var(--color-text-main)', fontSize: '0.95rem', fontWeight: 500, lineHeight: 1.6 }}>
             Population health is stable. {metrics.highRisk} patients require intervention. Recommend reviewing recent iron and calcium intake trajectories in the Nutrition Monitor.
           </p>
         </div>
      </div>

    </DashboardLayout>
  );
};

export default Dashboard;
