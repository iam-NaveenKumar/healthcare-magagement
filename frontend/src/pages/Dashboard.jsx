import { useState, useEffect } from 'react';
import api from '../api/axios';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    patients: 0,
    doctors: 0,
    appointments: 0,
    pending: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [patRes, docRes, aptRes] = await Promise.all([
          api.get('/patients'),
          api.get('/doctors'),
          api.get('/appointments')
        ]);
        
        const appointments = aptRes.data.data || [];
        const pendingCount = appointments.filter(a => a.status === 'Pending').length;

        setStats({
          patients: (patRes.data.data || []).length,
          doctors: (docRes.data.data || []).length,
          appointments: appointments.length,
          pending: pendingCount
        });
      } catch (error) {
        console.error("Error fetching dashboard stats", error);
      }
    };

    fetchStats();
  }, []);
  return (
    <div className="dashboard-container animate-fade-in">
      <div className="stats-grid">
        {/* Stat Cards */}
        {[
          { title: 'Total Patients', value: stats.patients, color: 'bg-blue' },
          { title: 'Total Doctors', value: stats.doctors, color: 'bg-green' },
          { title: 'Appointments Today', value: stats.appointments, color: 'bg-purple' },
          { title: 'Pending Reports', value: stats.pending, color: 'bg-orange' }
        ].map((stat, idx) => (
          <div key={idx} className="stat-card">
            <h3 className="stat-title">{stat.title}</h3>
            <p className="stat-value">{stat.value}</p>
            <div className={`stat-bar ${stat.color}`}></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
