import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Pencil, AlertTriangle, UserPlus, X, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { db, functions } from '../../config/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';

const ChildProfiles = () => {
  const { userData, currentUser } = useAuth();
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newChild, setNewChild] = useState({
    name: '',
    age: '',
    gender: 'Female',
    height: '',
    weight: '',
    diet: 'No restrictions',
    allergies: '',
    emoji: '👧',
    avatarBg: '#fef2f2'
  });

  const displayName = userData?.username || currentUser?.displayName || 'Caregiver';

  // Real-time listener for children
  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, 'children'),
      where('caregiverId', '==', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const childrenData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setChildren(childrenData);
      setLoading(false);
    });

    return unsubscribe;
  }, [currentUser]);

  const handleAddChild = async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const addChildFunction = httpsCallable(functions, 'addChild');
      await addChildFunction(newChild);
      setShowAddModal(false);
      setNewChild({
        name: '', age: '', gender: 'Female', height: '', weight: '', diet: 'No restrictions', allergies: '', emoji: '👧', avatarBg: '#fef2f2'
      });
    } catch (err) {
      console.error('Error adding child:', err);
      alert('Failed to add child profile.');
    }
  };

  return (
    <DashboardLayout role="caregiver" userName={displayName}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.25rem', background: 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-pink-deep))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Child Profiles</h2>
          <p style={{ color: 'var(--color-text-light)', margin: 0 }}>Manage and track your children's health journey ✨</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => setShowAddModal(true)}
          style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', width: 'auto', borderRadius: '30px', padding: '0.6rem 1.5rem' }}
        >
          <UserPlus size={18} />
          Add Child
        </button>
      </div>

      {/* Children List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <Loader2 className="animate-spin" size={32} color="var(--color-primary)" />
        </div>
      ) : children.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem', border: '2px dashed var(--color-lavender-light)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👋</div>
          <h3>No profiles yet</h3>
          <p style={{ color: 'var(--color-text-light)' }}>Click "Add Child" to start tracking your child's health.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {children.map((child) => (
            <div key={child.id} className="card" style={{ 
              display: 'flex', 
              alignItems: 'center',
              gap: '1.5rem',
              padding: '1.5rem',
              position: 'relative',
              border: '2px solid transparent',
              backgroundImage: 'linear-gradient(white, white), linear-gradient(135deg, var(--color-pink-light), var(--color-blue-light))',
              backgroundOrigin: 'border-box',
              backgroundClip: 'padding-box, border-box',
            }}>
              {/* Avatar */}
              <div style={{ 
                width: 72, 
                height: 72, 
                borderRadius: '20px', 
                background: child.avatarBg || '#f3f4f6', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '2.5rem',
                boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
              }}>
                {child.emoji || '👶'}
              </div>

              {/* Info */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.3rem' }}>{child.name}</h3>
                  <span style={{ 
                    background: child.statusColor || '#d1fae5', 
                    color: child.statusTextColor || '#059669', 
                    padding: '0.3rem 0.85rem', 
                    borderRadius: '999px', 
                    fontSize: '0.75rem', 
                    fontWeight: 800,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                  }}>
                    {child.status || 'On Track'}
                  </span>
                </div>
                
                <div style={{ color: 'var(--color-text-light)', fontSize: '0.95rem', marginBottom: '0.75rem', fontWeight: 500 }}>
                  {child.age} years • {child.gender}
                </div>

                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.9rem', color: 'var(--color-text-main)', marginBottom: child.allergies ? '0.75rem' : '0' }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--color-blue-light)', padding: '0.2rem 0.6rem', borderRadius: '8px', fontWeight: 600 }}>📏 {child.height} cm</div>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--color-pink-light)', padding: '0.2rem 0.6rem', borderRadius: '8px', fontWeight: 600 }}>⚖️ {child.weight} kg</div>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--color-mint-light)', padding: '0.2rem 0.6rem', borderRadius: '8px', fontWeight: 600 }}>🥦 {child.diet}</div>
                </div>

                {child.allergies && (
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-danger)', fontSize: '0.9rem', marginTop: '0.75rem', background: '#fff1f2', padding: '0.4rem 0.8rem', borderRadius: '8px', display: 'inline-flex', fontWeight: 600 }}>
                     <AlertTriangle size={16} /> Allergies: {child.allergies}
                   </div>
                )}
              </div>

              {/* Edit Button */}
              <button className="topbar-icon-btn" style={{ background: '#f9fafb' }}>
                 <Pencil size={18} color="var(--color-text-light)" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Child Modal */}
      {showAddModal && (
        <div className="modal-overlay" style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem', position: 'relative' }}>
            <button 
              onClick={() => setShowAddModal(false)}
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-light)' }}
            >
              <X size={24} />
            </button>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Add New Child 👶</h2>
            
            <form onSubmit={handleAddChild} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>Name</label>
                  <input 
                    type="text" required value={newChild.name}
                    onChange={e => setNewChild({...newChild, name: e.target.value})}
                    placeholder="Child's Name"
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--color-lavender-light)', outline: 'none' }}
                  />
                </div>
                <div style={{ width: '80px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>Emoji</label>
                  <select 
                    value={newChild.emoji}
                    onChange={e => setNewChild({...newChild, emoji: e.target.value})}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--color-lavender-light)', outline: 'none' }}
                  >
                    <option>👧</option><option>👶</option><option>👦</option><option>👧🏽</option><option>👦🏻</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>Age (Years)</label>
                  <input 
                    type="number" required value={newChild.age}
                    onChange={e => setNewChild({...newChild, age: e.target.value})}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--color-lavender-light)', outline: 'none' }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>Gender</label>
                  <select 
                    value={newChild.gender}
                    onChange={e => setNewChild({...newChild, gender: e.target.value})}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--color-lavender-light)', outline: 'none' }}
                  >
                    <option>Female</option><option>Male</option><option>Other</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>Height (cm)</label>
                  <input 
                    type="number" required value={newChild.height}
                    onChange={e => setNewChild({...newChild, height: e.target.value})}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--color-lavender-light)', outline: 'none' }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>Weight (kg)</label>
                  <input 
                    type="number" required value={newChild.weight}
                    onChange={e => setNewChild({...newChild, weight: e.target.value})}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--color-lavender-light)', outline: 'none' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>Allergies (Optional)</label>
                <input 
                  type="text" value={newChild.allergies}
                  onChange={e => setNewChild({...newChild, allergies: e.target.value})}
                  placeholder="e.g. Peanuts, Dairy"
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--color-lavender-light)', outline: 'none' }}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', padding: '1rem' }}>
                Save Profile ✨
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ChildProfiles;
