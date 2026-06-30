const Dashboard = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [empRes, deptRes] = await Promise.all([getEmployees(), getDepartments()]);
        setEmployees(empRes.data);
        setDepartments(deptRes.data);
      } catch (error) {
        console.error('Error fetching dashboard statistics:', error);
        addToast('Failed to load dashboard metrics. Check backend server connection.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [addToast]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div style={{ color: 'var(--text-muted)' }}>Loading system dashboard...</div>
      </div>
    );
  }

  // Calculate Metrics
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter((e) => e.isActive).length;
  const activeRatio = totalEmployees > 0 ? Math.round((activeEmployees / totalEmployees) * 100) : 0;
  const totalDepartments = departments.length;
  const avgSalary = totalEmployees > 0 
    ? Math.round(employees.reduce((sum, e) => sum + e.salary, 0) / totalEmployees)
    : 0;

  // Formatting Currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Get department distribution
  const deptDistribution = departments.map(dept => {
    const count = employees.filter(e => e.department && (e.department._id === dept._id || e.department === dept._id)).length;
    const percentage = totalEmployees > 0 ? (count / totalEmployees) * 100 : 0;
    return {
      name: dept.name,
      code: dept.code,
      count,
      percentage
    };
  }).sort((a, b) => b.count - a.count);

  // Get recent 5 hires
  const recentHires = [...employees]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Executive Dashboard</h1>
          <p className="page-subtitle">Overview of organizational personnel and department structures</p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon-wrapper indigo">
            <Users size={24} />
          </div>
          <div className="kpi-details">
            <span className="kpi-value">{totalEmployees}</span>
            <span className="kpi-label">Total Employees</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrapper emerald">
            <TrendingUp size={24} />
          </div>
          <div className="kpi-details">
            <span className="kpi-value">{activeRatio}%</span>
            <span className="kpi-label">Active Ratio ({activeEmployees})</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrapper amber">
            <Network size={24} />
          </div>
          <div className="kpi-details">
            <span className="kpi-value">{totalDepartments}</span>
            <span className="kpi-label">Departments</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrapper rose">
            <DollarSign size={24} />
          </div>
          <div className="kpi-details">
            <span className="kpi-value">{formatCurrency(avgSalary)}</span>
            <span className="kpi-label">Average Salary</span>
          </div>
        </div>
      </div>

      {/* Charts / Layout sections */}
      <div className="dashboard-layout">
        {/* Department breakdown */}
        <div className="dashboard-card">
          <h3 className="dashboard-card-title">
            Department Personnel Distribution
            <span style={{ fontSize: '12px', fontWeight: 'normal', color: 'var(--text-muted)' }}>Sorted by count</span>
          </h3>
          {deptDistribution.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
              No departments defined yet. Add departments to view breakdown.
            </div>
          ) : (
            <div className="dept-breakdown-list">
              {deptDistribution.map((dept, index) => (
                <div className="dept-breakdown-item" key={index}>
                  <div className="dept-name-tag" style={{ width: '120px' }}>
                    <span className="dept-title">{dept.name}</span>
                    <span className="dept-sub">{dept.code}</span>
                  </div>
                  <div className="dept-progress-bar">
                    <div 
                      className="dept-progress-fill" 
                      style={{ 
                        width: `${dept.percentage}%`,
                        background: index === 0 ? 'var(--primary)' : index === 1 ? 'var(--success)' : 'var(--warning)'
                      }}
                    />
                  </div>
                  <span className="dept-count-badge">{dept.count} {dept.count === 1 ? 'employee' : 'employees'}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent activity log */}
        <div className="dashboard-card">
          <h3 className="dashboard-card-title">Recent Hires</h3>
          {recentHires.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
              No employee records found.
            </div>
          ) : (
            <div className="activity-feed">
              {recentHires.map((emp, index) => (
                <div className="activity-item" key={emp._id}>
                  <div 
                    className="activity-dot" 
                    style={{ 
                      backgroundColor: index % 2 === 0 ? 'var(--primary-light)' : 'var(--success-light)',
                      color: index % 2 === 0 ? 'var(--primary)' : 'var(--success)',
                      fontWeight: 600
                    }}
                  >
                    {emp.name.charAt(0)}
                  </div>
                  <div className="activity-info">
                    <span className="activity-text">
                      <strong>{emp.name}</strong> joined as {emp.designation}
                    </span>
                    <span className="activity-time">
                      Dept: {emp.department?.name || 'Unassigned'} • Date: {new Date(emp.joiningDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { getEmployees, getDepartments } from '../services/api';
import { Users, Network, TrendingUp, DollarSign } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default Dashboard;
