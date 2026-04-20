import React from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, Tooltip } from 'recharts';
import { useAuth } from '../../contexts/AuthContext';

const Analytics = () => {
  const { userData, currentUser } = useAuth();
  const displayName = userData?.username || currentUser?.displayName || 'Pranavi';

  // Mock Data for Weekly Meals
  const weeklyMealsData = [
    { name: 'Mon', meals: 4 },
    { name: 'Tue', meals: 4 },
    { name: 'Wed', meals: 2 },
    { name: 'Thu', meals: 4 },
    { name: 'Fri', meals: 3 },
    { name: 'Sat', meals: 4 },
    { name: 'Sun', meals: 4 },
  ];

  // Mock Data for Nutrition Breakdown
  const nutritionData = [
    { name: 'Protein', value: 30, color: 'var(--color-pink-deep)' },
    { name: 'Carbs', value: 45, color: 'var(--color-lavender-deep)' },
    { name: 'Fats', value: 15, color: 'var(--color-blue-deep)' },
    { name: 'Fiber', value: 10, color: 'var(--color-mint)' },
  ];

  // Mock Data for Growth Trends
  const growthData = [
    { month: 'Jan', weight: 17, height: 112 },
    { month: 'Feb', weight: 17.5, height: 113 },
    { month: 'Mar', weight: 18, height: 114 },
    { month: 'Apr', weight: 18, height: 115 },
    { month: 'May', weight: 18.2, height: 116 },
    { month: 'Jun', weight: 18.5, height: 118 },
  ];

  return (
    <DashboardLayout role="caregiver" userName={displayName}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.25rem', background: 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-pink-deep))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Analytics</h2>
          <p style={{ color: 'var(--color-text-light)', margin: 0 }}>Emma's nutrition and health insights ✨</p>
        </div>
        
        {/* Child Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'white', padding: '0.4rem', borderRadius: '30px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-lavender-light)' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--color-pink-light)', padding: '0.3rem 0.8rem', borderRadius: '999px', fontWeight: 700, color: 'var(--color-pink-deep)' }}>
             👧 Emma
           </div>
           <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--color-yellow-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', opacity: 0.5 }}>👶</div>
           <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--color-blue-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', opacity: 0.5 }}>👧🏽</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem', marginBottom: '1.5rem' }}>
        
        {/* Weekly Meals Chart */}
        <div className="card" style={{ border: '1px solid var(--color-lavender-light)' }}>
          <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem' }}>Weekly Meals</h3>
          <div style={{ height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyMealsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-lavender-light)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-text-light)', fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-text-light)', fontWeight: 600 }} />
                <Bar dataKey="meals" fill="var(--color-pink)" radius={[10, 10, 10, 10]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Nutrition Breakdown Chart */}
        <div className="card" style={{ border: '1px solid var(--color-lavender-light)' }}>
          <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem' }}>Nutrition Breakdown</h3>
          <div style={{ height: 200, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nutritionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {nutritionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legend */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem', marginTop: '1.25rem' }}>
            {nutritionData.map(item => (
              <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--color-text-main)', fontWeight: 700 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: item.color }}></span>
                {item.name}
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Growth Trends Chart */}
      <div className="card" style={{ border: '1px solid var(--color-lavender-light)' }}>
        <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem' }}>Growth Trends</h3>
        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={growthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-lavender-light)" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-text-light)', fontWeight: 600 }} />
              <YAxis yAxisId="left" orientation="left" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-text-light)', fontWeight: 600 }} domain={[0, 30]} />
              <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-text-light)', fontWeight: 600 }} domain={[90, 130]} />
              <Tooltip 
                contentStyle={{ borderRadius: '14px', border: 'none', boxShadow: 'var(--shadow-md)', padding: '0.75rem' }} 
              />
              <Line yAxisId="left" type="monotone" dataKey="weight" stroke="var(--color-lavender-deep)" strokeWidth={3} dot={{ r: 4, fill: 'white', strokeWidth: 2 }} activeDot={{ r: 6, strokeWidth: 0 }} />
              <Line yAxisId="right" type="monotone" dataKey="height" stroke="var(--color-pink-deep)" strokeWidth={3} dot={{ r: 4, fill: 'white', strokeWidth: 2 }} activeDot={{ r: 6, strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.85rem', color: 'var(--color-text-main)', fontWeight: 700 }}>
            <div style={{ width: 14, height: 4, background: 'var(--color-lavender-deep)', borderRadius: '2px' }}></div>
            Weight (kg)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.85rem', color: 'var(--color-text-main)', fontWeight: 700 }}>
            <div style={{ width: 14, height: 4, background: 'var(--color-pink-deep)', borderRadius: '2px' }}></div>
            Height (cm)
          </div>
        </div>
      </div>

    </DashboardLayout>
  );
};

export default Analytics;
