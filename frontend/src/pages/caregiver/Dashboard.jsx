import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Activity, Droplets, Apple, Bell, Sparkles, Loader2, Plus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { db, functions } from '../../config/firebase';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
  limit,
  Timestamp 
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { useNavigate } from 'react-router-dom';

const CaregiverDashboard = () => {
  const [mealPlanLoading, setMealPlanLoading] = useState(false);
  const [mealPlan, setMealPlan] = useState(null);
  const { userData, currentUser } = useAuth();
  const [child, setChild] = useState(null);
  const [todayMealsCount, setTodayMealsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const displayName = userData?.username || currentUser?.displayName || 'User';

  // Fetch the first child and today's meals
  useEffect(() => {
    if (!currentUser) return;

    // Get the first child
    const childQuery = query(
      collection(db, 'children'),
      where('caregiverId', '==', currentUser.uid)
    );

    const unsubscribeChild = onSnapshot(childQuery, (snapshot) => {
      if (!snapshot.empty) {
        // Sort in memory to avoid composite index requirement
        const docs = [...snapshot.docs].sort((a, b) => {
          const tA = a.data().createdAt?.toMillis() || 0;
          const tB = b.data().createdAt?.toMillis() || 0;
          return tB - tA;
        });
        const childDoc = docs[0];
        const childData = { id: childDoc.id, ...childDoc.data() };
        setChild(childData);

        // Fetch today's meals for this child
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        
        const mealsQuery = query(
          collection(db, 'meals'),
          where('childId', '==', childDoc.id)
        );

        const unsubscribeMeals = onSnapshot(mealsQuery, (mealSnapshot) => {
          // Filter by today's date in memory
          const todayMeals = mealSnapshot.docs.filter(doc => {
            const time = doc.data().createdAt?.toMillis() || 0;
            return time >= startOfDay.getTime();
          });
          setTodayMealsCount(todayMeals.length);
          setLoading(false);
        });

        return () => unsubscribeMeals();
      } else {
        setChild(null);
        setLoading(false);
      }
    });

    return () => unsubscribeChild();
  }, [currentUser]);

  const generateMealPlan = async () => {
    if (!child) return;
    setMealPlanLoading(true);
    try {
      const getPlan = httpsCallable(functions, 'generateMealSuggestions');
      const response = await getPlan({ childId: child.id });
      if (response.data.success && response.data.plan) {
         setMealPlan(response.data.plan);
      } else {
         console.error('Failed or empty response from AI:', response.data);
      }
    } catch (error) {
      console.error('Error generating AI meal plan:', error);
      alert('Unable to generate AI meal plan at this time.');
    } finally {
      setMealPlanLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout role="caregiver" userName={displayName}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
          <Loader2 className="animate-spin" size={48} color="var(--color-primary)" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="caregiver" userName={displayName}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem' }}>
        
        {/* Child Snapshot */}
        {child ? (
          <div className="card" style={{ gridColumn: 'span 8', display: 'flex', alignItems: 'center', gap: '2rem', background: 'linear-gradient(135deg, var(--color-pink-light) 0%, #fff 100%)' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-md)', fontSize: '2.5rem' }}>
               {child.emoji || '👶'}
            </div>
            <div>
              <h2 style={{ margin: 0, background: 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-pink-deep))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{child.name}'s Summary</h2>
              <p style={{ color: 'var(--color-text-main)', margin: '0.5rem 0' }}>Age: {child.age} years | Weight: {child.weight}kg | {child.status} 🌟</p>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem' }}>
                <span style={{ background: 'var(--color-lavender-light)', padding: '0.3rem 0.85rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-lavender-deep)' }}>
                  {child.allergies ? `Allergies: ${child.allergies}` : 'No allergies'}
                </span>
                <span style={{ background: 'var(--color-pink-light)', padding: '0.3rem 0.85rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-pink-deep)' }}>
                  Diet: {child.diet}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="card" style={{ gridColumn: 'span 8', display: 'flex', alignItems: 'center', gap: '2rem', background: 'linear-gradient(135deg, var(--color-blue-light) 0%, #fff 100%)' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-md)', fontSize: '2.5rem' }}>
               👋
            </div>
            <div>
              <h2 style={{ margin: 0, color: 'var(--color-blue-deep)' }}>Welcome to HEPS!</h2>
              <p style={{ color: 'var(--color-text-main)', margin: '0.5rem 0' }}>Please add a child profile to see health insights.</p>
              <button 
                className="btn btn-primary" 
                onClick={() => navigate('/caregiver/children')}
                style={{ marginTop: '0.5rem', width: 'auto', padding: '0.5rem 1rem' }}
              >
                + Create Profile
              </button>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="card" style={{ gridColumn: 'span 4' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Quick Actions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
             <button 
               className="btn btn-outline" 
               onClick={() => navigate('/caregiver/meal-logging')}
               style={{ display: 'flex', flexDirection: 'column', padding: '1rem', gap: '0.5rem', background: 'var(--color-pink-light)', borderColor: 'transparent' }}
             >
               <Apple size={24} color="var(--color-pink-deep)" />
               <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Log Meal</span>
             </button>
             <button className="btn btn-outline" style={{ display: 'flex', flexDirection: 'column', padding: '1rem', gap: '0.5rem', background: 'var(--color-blue-light)', borderColor: 'transparent' }}>
               <Activity size={24} color="var(--color-blue-deep)" />
               <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Update Vitals</span>
             </button>
          </div>
        </div>

        {/* AI Meal Planner */}
        <div className="card" style={{ gridColumn: 'span 6', minHeight: '350px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: 36, height: 36, borderRadius: '10px', background: 'var(--color-lavender-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={20} color="var(--color-lavender-deep)" />
              </div>
              <h3 style={{ margin: 0 }}>Smart Meal Planner</h3>
            </div>
            {child && !mealPlan && (
              <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', width: 'auto' }} onClick={generateMealPlan}>
                {mealPlanLoading ? 'Generating...' : 'Generate Plan'}
              </button>
            )}
          </div>
          
          {!child ? (
             <div style={{ display: 'flex', height: '200px', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-light)', textAlign: 'center' }}>
               <p>Add a child to unlock AI meal planning!</p>
             </div>
          ) : mealPlanLoading ? (
            <div style={{ display: 'flex', height: '200px', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'var(--color-text-light)' }}>
              <div style={{ padding: '1rem', animation: 'spin 2s linear infinite' }}>
                <Sparkles size={32} color="var(--color-lavender-deep)" />
              </div>
              <p>Analyzing {child.name}'s growth and preferences...</p>
            </div>
          ) : mealPlan ? (
             <div>
               <h4 style={{ color: 'var(--color-text-main)', marginBottom: '1rem' }}>{mealPlan.day}</h4>
               <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                 {mealPlan.meals.map((m, i) => (
                   <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--color-bg)', padding: '0.75rem 1rem', borderRadius: '12px' }}>
                     <div>
                       <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem' }}>{m.type}</p>
                       <p style={{ margin: 0, color: 'var(--color-text-light)', fontSize: '0.85rem' }}>{m.food}</p>
                     </div>
                     <span style={{ background: 'var(--color-mint-light)', color: '#059669', padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                       {m.nut}
                     </span>
                   </div>
                 ))}
               </div>
               <button className="btn btn-outline" style={{ marginTop: '1rem', width: '100%', borderStyle: 'dashed' }} onClick={() => setMealPlan(null)}>
                 Regenerate Plan
               </button>
             </div>
          ) : (
            <div style={{ display: 'flex', height: '200px', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-light)', textAlign: 'center' }}>
              <p>Generate an AI-powered meal plan based on<br/>{child.name}'s current needs and preferences!</p>
            </div>
          )}
        </div>

        {/* Daily Progress */}
        <div className="card" style={{ gridColumn: 'span 6' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Today's Progress</h3>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Apple size={18} color="var(--color-pink-deep)" /> Meals</span>
              <span style={{ color: 'var(--color-text-light)' }}>{todayMealsCount} / 4 logged</span>
            </div>
            <div style={{ width: '100%', height: '10px', background: 'var(--color-pink-light)', borderRadius: '5px', overflow: 'hidden' }}>
              <div style={{ width: `${(todayMealsCount / 4) * 100}%`, height: '100%', background: 'linear-gradient(90deg, var(--color-pink-deep), var(--color-lavender-deep))', borderRadius: '5px', transition: 'width 0.5s ease' }}></div>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Droplets size={18} color="var(--color-blue-deep)" /> Water Intake</span>
              <span style={{ color: 'var(--color-text-light)' }}>400 / 800 ml</span>
            </div>
            <div style={{ width: '100%', height: '10px', background: 'var(--color-blue-light)', borderRadius: '5px', overflow: 'hidden' }}>
              <div style={{ width: '50%', height: '100%', background: 'linear-gradient(90deg, var(--color-blue-deep), var(--color-lavender-deep))', borderRadius: '5px' }}></div>
            </div>
          </div>

          <div style={{ marginTop: '2.5rem' }}>
             <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Bell size={18} color="var(--color-text-light)" /> Reminders</h4>
             <div style={{ background: 'linear-gradient(135deg, var(--color-lavender-light), var(--color-pink-light))', padding: '1rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p style={{ margin: 0, fontWeight: 600, color: 'var(--color-text-heading)' }}>Upcoming Appointment: Dr. Smith</p>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-lavender-deep)', fontWeight: 600 }}>Tomorrow, 10 AM</span>
             </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default CaregiverDashboard;
