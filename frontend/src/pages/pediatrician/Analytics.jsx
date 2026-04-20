import React from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, Legend, Tooltip, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { useAuth } from '../../contexts/AuthContext';

const Analytics = () => {
  const { userData, currentUser } = useAuth();
  const displayName = userData?.username || currentUser?.displayName || 'Dr. Miller';

  // Mock Data for Patient Health Scores
  const healthScoresData = [
    { name: 'Emma', score: 82, color: 'var(--color-pink)' },
    { name: 'Liam', score: 65, color: 'var(--color-blue)' },
    { name: 'Aisha', score: 74, color: 'var(--color-lavender)' },
    { name: 'Noah', score: 88, color: 'var(--color-mint)' },
    { name: 'Sofia', score: 79, color: 'var(--color-yellow-deep)' },
    { name: 'Oliver', score: 71, color: 'var(--color-primary)' },
  ];

  // Mock Data for Deficiency Trends
  const deficiencyTrendsData = [
    { month: 'Jan', iron: 12, calcium: 8, vitaminD: 5 },
    { month: 'Feb', iron: 10, calcium: 9, vitaminD: 4 },
    { month: 'Mar', iron: 8, calcium: 7, vitaminD: 6 },
    { month: 'Apr', iron: 11, calcium: 6, vitaminD: 3 },
    { month: 'May', iron: 9, calcium: 5, vitaminD: 4 },
    { month: 'Jun', iron: 7, calcium: 4, vitaminD: 3 },
  ];

  // Mock Data for Nutrient Compliance
  const nutrientComplianceData = [
    { subject: 'Iron', A: 60, fullMark: 100 },
    { subject: 'Calcium', A: 50, fullMark: 100 },
    { subject: 'Vitamin D', A: 45, fullMark: 100 },
    { subject: 'Protein', A: 85, fullMark: 100 },
    { subject: 'Fiber', A: 70, fullMark: 100 },
    { subject: 'Vitamin C', A: 80, fullMark: 100 },
  ];

  return (
    <DashboardLayout role="pediatrician" userName={displayName}>
      
      {/* Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '0.25rem', background: 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-pink-deep))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Health Analytics</h2>
        <p style={{ color: 'var(--color-text-light)', margin: 0 }}>Cross-patient nutrition trends and population health ✨</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        
        {/* Patient Health Scores */}
        <div className="card" style={{ padding: '1.75rem', border: '1px solid var(--color-lavender-light)' }}>
          <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.15rem' }}>Case Health Scores</h3>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={healthScoresData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-lavender-light)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: 'var(--color-text-light)', fontWeight: 700 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: 'var(--color-text-light)', fontWeight: 700 }} domain={[0, 100]} />
                <Tooltip 
                  cursor={{fill: 'var(--color-bg)', radius: [10, 10, 10, 10]}} 
                  contentStyle={{ borderRadius: '14px', border: 'none', boxShadow: 'var(--shadow-md)' }}
                />
                <Bar dataKey="score" radius={[10, 10, 10, 10]} barSize={32}>
                  {healthScoresData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Nutrient Compliance Overview */}
        <div className="card" style={{ padding: '1.75rem', border: '1px solid var(--color-lavender-light)' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.15rem' }}>Strategic Nutrition Radar</h3>
          <div style={{ height: 280, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={nutrientComplianceData}>
                <PolarGrid stroke="var(--color-lavender-light)" strokeWidth={2} />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-text-light)', fontSize: 12, fontWeight: 700 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar 
                  name="Compliance" 
                  dataKey="A" 
                  stroke="var(--color-lavender-deep)" 
                  fill="var(--color-lavender)" 
                  fillOpacity={0.4} 
                  strokeWidth={3}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Deficiency Trends */}
      <div className="card" style={{ padding: '2rem', border: '1px solid var(--color-lavender-light)' }}>
        <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.15rem' }}>Deficiency Trends (Patients Affected)</h3>
        <div style={{ height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={deficiencyTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-lavender-light)" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: 'var(--color-text-light)', fontWeight: 700 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: 'var(--color-text-light)', fontWeight: 700 }} domain={[0, 12]} ticks={[0, 3, 6, 9, 12]} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: 'var(--shadow-lg)' }}
              />
              <Legend 
                verticalAlign="bottom" 
                height={40} 
                iconType="circle" 
                wrapperStyle={{ fontSize: '13px', color: 'var(--color-text-main)', fontWeight: 700, paddingTop: '1rem' }} 
              />
              <Line name="Iron Cases" type="monotone" dataKey="iron" stroke="var(--color-pink-deep)" strokeWidth={4} activeDot={{ r: 8, strokeWidth: 0 }} dot={{ strokeWidth: 3, r: 5, fill: "white" }} />
              <Line name="Calcium Cases" type="monotone" dataKey="calcium" stroke="var(--color-blue-deep)" strokeWidth={4} activeDot={{ r: 8, strokeWidth: 0 }} dot={{ strokeWidth: 3, r: 5, fill: "white" }} />
              <Line name="Vitamin D Cases" type="monotone" dataKey="vitaminD" stroke="var(--color-yellow-deep)" strokeWidth={4} activeDot={{ r: 8, strokeWidth: 0 }} dot={{ strokeWidth: 3, r: 5, fill: "white" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

    </DashboardLayout>
  );
};

export default Analytics;
