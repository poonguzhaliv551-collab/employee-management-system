import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getEmployees, deleteEmployee } from '../services/api';
import { Plus, Edit2, Trash2, Search, Mail, Phone, Calendar, IndianRupee, Users } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const { addToast } = useToast();
  const navigate = useNavigate();

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await getEmployees();
      setEmployees(res.data);
      setFilteredEmployees(res.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
      addToast('Failed to load employees list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [addToast]);

  // Handle Search Filtering
  useEffect(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) {
      setFilteredEmployees(employees);
      return;
    }

    const filtered = employees.filter((emp) => {
      const nameMatch = emp.name?.toLowerCase().includes(term);
      const idMatch = emp.employeeId?.toLowerCase().includes(term);
      const designMatch = emp.designation?.toLowerCase().includes(term);
      const deptMatch = emp.department?.name?.toLowerCase().includes(term);
      return nameMatch || idMatch || designMatch || deptMatch;
    });
    setFilteredEmployees(filtered);
  }, [searchTerm, employees]);

  const handleDeleteClick = (id) => {
    setConfirmDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteEmployee(confirmDeleteId);
      addToast('Employee record deleted successfully!', 'success');
      setConfirmDeleteId(null);
      fetchEmployees();
    } catch (error) {
      console.error('Error deleting employee:', error);
      addToast('Failed to delete employee record.', 'error');
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div style={{ color: 'var(--text-muted)' }}>Loading employee database...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">Search, view and manage all corporate employee directory files</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/employees/new')}>
          <Plus size={18} />
          Add Employee
        </button>
      </div>

      {/* Controls Card */}
      <div className="controls-card">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="form-control"
            placeholder="Search by name, ID, designation, or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
          Showing {filteredEmployees.length} of {employees.length} records
        </div>
      </div>

      {filteredEmployees.length === 0 ? (
        <div className="table-card" style={{ padding: '60px 0' }}>
          <div className="empty-state">
            <div className="empty-state-icon">
              <Users size={48} />
            </div>
            <h3>No Employees Found</h3>
            <p style={{ marginTop: '8px', marginBottom: '20px' }}>
              {employees.length === 0 
                ? 'Create a department first, then register your first employee.' 
                : 'No employee matches your current search criteria.'}
            </p>
            {employees.length === 0 && (
              <button className="btn btn-primary" onClick={() => navigate('/employees/new')}>
                Add Employee
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="table-card">
          <div className="table-wrapper">
            <table className="ems-table">
              <thead>
                <tr>
                  <th>Employee Info</th>
                  <th>Contact Info</th>
                  <th>Designation</th>
                  <th>Department</th>
                  <th>Salary</th>
                  <th>Joining Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp) => (
                  <tr key={emp._id}>
                    <td>
                      <div className="employee-profile-cell">
                        <div className="employee-avatar-tag">
                          {emp.name.charAt(0)}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <strong style={{ color: 'var(--text-main)' }}>{emp.name}</strong>
                          <span className="employee-id-sub">{emp.employeeId}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '13px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Mail size={13} className="text-muted" />
                          {emp.email}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Phone size={13} className="text-muted" />
                          {emp.phone}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: 500 }}>{emp.designation}</span>
                    </td>
                    <td>
                      {emp.department ? (
                        <span className="badge badge-neutral" style={{ fontWeight: 500 }}>
                          {emp.department.name}
                        </span>
                      ) : (
                        <span className="text-muted" style={{ fontStyle: 'italic' }}>Unassigned</span>
                      )}
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', fontWeight: 600 }}>
                        {formatCurrency(emp.salary)}
                      </span>
                    </td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                        <Calendar size={13} className="text-muted" />
                        {new Date(emp.joiningDate).toLocaleDateString()}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${emp.isActive ? 'badge-success' : 'badge-danger'}`}>
                        {emp.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-buttons" style={{ justifyContent: 'flex-end' }}>
                        <button
                          className="btn-icon edit"
                          onClick={() => navigate(`/employees/edit/${emp._id}`)}
                          title="Edit Employee"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          className="btn-icon delete"
                          onClick={() => handleDeleteClick(emp._id)}
                          title="Delete Employee"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header" style={{ borderBottom: 'none' }}>
              <h3 className="modal-title">Delete Employee Record</h3>
            </div>
            <div className="modal-body" style={{ paddingTop: '0' }}>
              <p>Are you sure you want to permanently delete this employee record? This action cannot be undone.</p>
            </div>
            <div className="modal-footer" style={{ borderTop: 'none', backgroundColor: 'transparent' }}>
              <button className="btn btn-outline" onClick={() => setConfirmDeleteId(null)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleConfirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeList;
