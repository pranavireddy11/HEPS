import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Check, Plus, Loader2, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { db, functions } from '../../config/firebase';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  getDocs,
  Timestamp 
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';

const MealLogging = () => {
  const { userData, currentUser } = useAuth();
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [todayMeals, setTodayMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLogModal, setShowLogModal] = useState(false);
  const [activeMealType, setActiveMealType] = useState(null);
  const [mealForm, setMealForm] = useState({
    food: '',
    tags: ''
  });

  const displayName = userData?.username || currentUser?.displayName || 'Caregiver';

  // meal types constant
  const mealTypes = [
    { type: 'Breakfast', icon: '🥣', iconBg: 'var(--color-blue-light)', time: '7:30 AM' },
    { type: 'Lunch', icon: '🥗', iconBg: 'var(--color-mint-light)', time: '12:00 PM' },
    { type: 'Snack', icon: '🍎', iconBg: 'var(--color-pink-light)', time: '3:30 PM' },
    { type: 'Dinner', icon: '🍜', iconBg: 'var(--color-yellow-light)', time: '6:30 PM' }
  ];

  // Fetch children
  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, 'children'), where('caregiverId', '==', currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setChildren(data);
      if (data.length > 0 && !selectedChild) {
        setSelectedChild(data[0]);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [currentUser]);

  // Fetch today's meals for selected child
  useEffect(() => {
    if (!selectedChild) return;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    
    const q = query(
      collection(db, 'meals'),
      where('childId', '==', selectedChild.id)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allMeals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Filter for today's meals in memory to avoid composite index requirement
      const todayOnly = allMeals.filter(m => {
        const ts = m.createdAt?.toMillis ? m.createdAt.toMillis() : 0;
        return ts >= startOfDay.getTime();
      });
      setTodayMeals(todayOnly);
    });

    return unsubscribe;
  }, [selectedChild]);

  const handleLogMeal = async (e) => {
    e.preventDefault();
    if (!selectedChild || !activeMealType) return;

    try {
      // Pass derived nutrition values based on tags to trigger CF threshold logic if needed
      const hasProtein = mealForm.tags.toLowerCase().includes('protein');
      const hasCalories = mealForm.tags.toLowerCase().includes('calories');
      
      const mealDataPayload = {
        mealType: activeMealType.type,
        food: mealForm.food,
        tags: mealForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== ''),
        protein: hasProtein ? 20 : 3, // Mock data to test threshold logic: < 5 triggers alert
        calories: hasCalories ? 300 : 100 // Mock data to test threshold logic: < 150 triggers alert
      };

      const addMealFunction = httpsCallable(functions, 'addMeal');
      await addMealFunction({
        childId: selectedChild.id,
        mealData: mealDataPayload
      });
      setShowLogModal(false);
      setMealForm({ food: '', tags: '' });
    } catch (err) {
      console.error('Error logging meal:', err);
      alert('Failed to log meal.');
    }
  };

  const getMealForType = (type) => todayMeals.find(m => m.mealType === type || m.type === type);

  return (
    <DashboardLayout role="caregiver" userName={displayName}>
      
      {/* Header with Custom Inline Child Selector */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.25rem', background: 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-pink-deep))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Meal Logging</h2>
          <p style={{ color: 'var(--color-text-light)', margin: 0 }}>Log {selectedChild?.name || "your child"}'s daily meals ✨</p>
        </div>
        
        {/* Child Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'white', padding: '0.4rem', borderRadius: '30px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-lavender-light)' }}>
           {children.map(child => (
             <div 
               key={child.id}
               onClick={() => setSelectedChild(child)}
               style={{ 
                 display: 'flex', alignItems: 'center', gap: '0.5rem', 
                 background: selectedChild?.id === child.id ? 'var(--color-pink-light)' : 'transparent', 
                 padding: '0.3rem 0.8rem', borderRadius: '999px', 
                 fontWeight: 700, color: selectedChild?.id === child.id ? 'var(--color-pink-deep)' : 'var(--color-text-light)',
                 cursor: 'pointer', transition: 'all 0.2s'
               }}
             >
               {child.emoji} {child.name.split(' ')[0]}
             </div>
           ))}
           {children.length === 0 && !loading && (
             <button onClick={() => window.location.href='/caregiver/children'} style={{ fontSize: '0.8rem', padding: '0 1rem', color: 'var(--color-primary)', border: 'none', background: 'none', fontWeight: 600 }}>+ Add Child</button>
           )}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <Loader2 className="animate-spin" size={32} color="var(--color-primary)" />
        </div>
      ) : !selectedChild ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem', border: '2px dashed var(--color-lavender-light)' }}>
          <h3>No child selected</h3>
          <p style={{ color: 'var(--color-text-light)' }}>Please create a child profile first.</p>
        </div>
      ) : (
        <>
          {/* Today's Progress */}
          <div className="card" style={{ marginBottom: '2rem', border: '1px solid var(--color-lavender-light)' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
               <span style={{ fontWeight: 700, color: 'var(--color-text-heading)' }}>Today's Progress</span>
               <span style={{ color: 'var(--color-primary)', fontWeight: 800 }}>{todayMeals.length}/4 meals logged</span>
             </div>
             <div style={{ width: '100%', height: '14px', background: 'var(--color-bg)', borderRadius: '999px', overflow: 'hidden', border: '1px solid var(--color-lavender-light)' }}>
               <div style={{ width: `${(todayMeals.length / 4) * 100}%`, height: '100%', background: 'linear-gradient(90deg, var(--color-pink-deep), var(--color-lavender-deep))', borderRadius: '999px', transition: 'width 0.5s ease' }}></div>
             </div>
          </div>

          {/* Meals List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {mealTypes.map((mealType) => {
              const loggedMeal = getMealForType(mealType.type);
              return (
                <div key={mealType.type} className="card" style={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1.25rem 1.5rem',
                  border: loggedMeal ? '2px solid var(--color-lavender-light)' : '2px solid transparent',
                  background: loggedMeal ? 'white' : 'rgba(255, 255, 255, 0.6)',
                }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                     <div style={{ width: 64, height: 64, borderRadius: '18px', background: mealType.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)' }}>
                       {mealType.icon}
                     </div>

                     <div>
                       <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                         <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--color-text-heading)' }}>{mealType.type}</h3>
                         {loggedMeal && <div style={{ background: 'var(--color-primary)', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={12} color="white" strokeWidth={4} /></div>}
                       </div>
                       <div style={{ color: 'var(--color-text-light)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: loggedMeal?.tags?.length > 0 ? '0.6rem' : '0', fontWeight: 500 }}>
                         🕒 {mealType.time} {loggedMeal && ` • ${loggedMeal.food}`}
                       </div>
                       {loggedMeal?.tags?.length > 0 && (
                         <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                           {loggedMeal.tags.map(tag => (
                             <span key={tag} style={{ background: 'var(--color-lavender-light)', color: 'var(--color-lavender-deep)', padding: '0.2rem 0.7rem', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700 }}>
                               {tag}
                             </span>
                           ))}
                         </div>
                       )}
                     </div>
                   </div>

                   <button 
                     onClick={() => {
                        setActiveMealType(mealType);
                        setShowLogModal(true);
                     }}
                     className={loggedMeal ? 'btn btn-outline' : 'btn btn-primary'} 
                     style={{ 
                       width: 'auto', 
                       padding: '0.6rem 1.5rem', 
                       borderRadius: '30px',
                       fontSize: '0.9rem'
                     }}
                   >
                     {loggedMeal ? 'Edit Record' : (
                       <>
                         <Plus size={18} style={{ marginRight: '0.4rem' }} /> Log Meal
                       </>
                     )}
                   </button>
                </div>
              );
            })}
          </div>
        </>
      )}



      {showLogModal && (
        <div className="modal-overlay" style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '450px', padding: '2rem', position: 'relative' }}>
            <button 
              onClick={() => setShowLogModal(false)}
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-light)' }}
            >
              <X size={24} />
            </button>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Log {activeMealType.type} {activeMealType.icon}</h2>
            
            <form onSubmit={handleLogMeal} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>What did {selectedChild.name} eat?</label>
                <input 
                  type="text" required value={mealForm.food}
                  onChange={e => setMealForm({...mealForm, food: e.target.value})}
                  placeholder="e.g. Scrambled eggs and toast"
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--color-lavender-light)', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>Nutrients / Tags (comma separated)</label>
                <input 
                  type="text" value={mealForm.tags}
                  onChange={e => setMealForm({...mealForm, tags: e.target.value})}
                  placeholder="e.g. Protein, Fiber, Healthy Fats"
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--color-lavender-light)', outline: 'none' }}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem', padding: '1rem' }}>
                Save Meal Record ✨
              </button>
            </form>
          </div>
        </div>
      )}
      
    </DashboardLayout>
  );
};

export default MealLogging;
