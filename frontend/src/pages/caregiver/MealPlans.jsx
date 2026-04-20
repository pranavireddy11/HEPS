import React from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { ChevronRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const MealPlans = () => {
  const { userData, currentUser } = useAuth();
  const displayName = userData?.username || currentUser?.displayName || 'Pranavi';
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  const plannedMeals = [
    {
      id: 1,
      type: 'BREAKFAST',
      food: 'Oatmeal with Berries',
      calories: '280 kcal',
      tags: ['Fiber', 'Vitamin C'],
      icon: '🥣',
      iconBg: 'var(--color-yellow-light)',
      color: '#d97706',
    },
    {
      id: 2,
      type: 'LUNCH',
      food: 'Grilled Chicken Salad',
      calories: '420 kcal',
      tags: ['Protein', 'Iron'],
      icon: '🥗',
      iconBg: 'var(--color-mint-light)',
      color: '#059669',
    },
    {
      id: 3,
      type: 'SNACK',
      food: 'Apple & Peanut Butter',
      calories: '180 kcal',
      tags: ['Healthy Fats'],
      icon: '🍎',
      iconBg: 'var(--color-pink-light)',
      color: 'var(--color-pink-deep)',
    },
    {
      id: 4,
      type: 'DINNER',
      food: 'Pasta with Veggies',
      calories: '380 kcal',
      tags: ['Carbs', 'Vitamin A'],
      icon: '🍜',
      iconBg: 'var(--color-blue-light)',
      color: 'var(--color-blue-deep)',
    }
  ];

  return (
    <DashboardLayout role="caregiver" userName={displayName}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.25rem', background: 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-pink-deep))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Meal Plans</h2>
          <p style={{ color: 'var(--color-text-light)', margin: 0 }}>AI-powered nutrition for Emma ✨</p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {/* Child Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'white', padding: '0.4rem', borderRadius: '30px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-lavender-light)' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--color-pink-light)', padding: '0.3rem 0.8rem', borderRadius: '999px', fontWeight: 700, color: 'var(--color-pink-deep)' }}>
               👧 Emma
             </div>
             <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--color-yellow-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', cursor: 'pointer' }}>👶</div>
             <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--color-blue-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', cursor: 'pointer' }}>👧🏽</div>
          </div>

          <button className="btn btn-primary" style={{ width: 'auto', display: 'flex', gap: '0.5rem', alignItems: 'center', borderRadius: '30px', padding: '0.6rem 1.5rem' }}>
            <Sparkles size={18} />
            Generate Plan
          </button>
        </div>
      </div>

      {/* Days Selector */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', background: 'white', padding: '0.5rem', borderRadius: '30px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-lavender-light)' }}>
        {days.map(day => (
           <div key={day} style={{ 
             padding: '0.7rem 2.2rem', 
             borderRadius: '24px', 
             fontWeight: 800,
             cursor: 'pointer',
             background: day === 'Wed' ? 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-primary))' : 'transparent',
             color: day === 'Wed' ? 'white' : 'var(--color-text-light)',
             transition: 'var(--transition)',
             fontSize: '0.95rem'
           }}>
             {day}
           </div>
        ))}
      </div>

      {/* Planned Meals List */}
      <div className="card" style={{ padding: '0.75rem', border: '1px solid var(--color-lavender-light)' }}>
        {plannedMeals.map((meal, index) => (
          <div key={meal.id} style={{ 
            padding: '1.25rem', 
            display: 'flex', 
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: index !== plannedMeals.length - 1 ? '1px solid var(--color-lavender-light)' : 'none',
            cursor: 'pointer',
            transition: 'var(--transition-fast)',
            borderRadius: '16px',
          }}
          className="meal-item-hover"
          >
             <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
               <div style={{ width: 64, height: 64, borderRadius: '18px', background: meal.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
                 {meal.icon}
               </div>

               <div>
                 <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--color-text-light)', letterSpacing: '0.1em', marginBottom: '0.2rem' }}>{meal.type}</div>
                 <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--color-text-heading)', marginBottom: '0.3rem' }}>{meal.food}</h3>
                 
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-light)', fontWeight: 600 }}>{meal.calories}</span>
                    <div style={{ display: 'flex', gap: '0.6rem' }}>
                      {meal.tags.map(tag => (
                        <span key={tag} style={{ color: meal.color, fontSize: '0.82rem', fontWeight: 700, background: meal.iconBg, padding: '0.1rem 0.5rem', borderRadius: '6px' }}>{tag}</span>
                      ))}
                    </div>
                 </div>
               </div>
             </div>

             <div style={{ background: 'var(--color-lavender-light)', width: 36, height: 36, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ChevronRight size={20} color="var(--color-lavender-deep)" />
             </div>
          </div>
        ))}

        {/* AI Suggestion Alert */}
        <div style={{ margin: '1rem', background: 'linear-gradient(135deg, var(--color-lavender-light), var(--color-blue-light))', padding: '1.5rem', borderRadius: '20px', display: 'flex', gap: '1.25rem', alignItems: 'flex-start', border: '1px solid rgba(255,255,255,0.6)' }}>
           <div style={{ padding: '0.6rem', background: 'white', borderRadius: '14px', boxShadow: 'var(--shadow-sm)' }}>
              <Sparkles size={24} color="var(--color-lavender-deep)" />
           </div>
           <div>
             <h4 style={{ margin: 0, color: 'var(--color-text-heading)', fontSize: '1.05rem', marginBottom: '0.4rem', fontWeight: 800 }}>AI Nutrition Suggestion</h4>
             <p style={{ margin: 0, color: 'var(--color-text-main)', fontSize: '0.92rem', lineHeight: '1.6', fontWeight: 500 }}>
               Based on Emma's recent diet activity, consider adding more iron-rich foods like spinach or lentils to tomorrow's meals for optimal growth! 🚀
             </p>
           </div>
        </div>

      </div>

    </DashboardLayout>
  );
};

export default MealPlans;
