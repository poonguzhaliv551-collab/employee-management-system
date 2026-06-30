import React, { useEffect, useState } from 'react';
import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from '../services/api';
import { Plus, Edit2, Trash2, MapPin, User, FolderPlus } from 'lucide-react';
import DepartmentForm from '../components/DepartmentForm';
import { useToast } from '../context/ToastContext';

const DepartmentList = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const { addToast } = useToast();

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const res = await getDepartments();
      setDepartments(res.data);
    } catch (error) {
      console.error('Error fetching departments:', error);
      addToast('Failed to load departments.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, [addToast]);

  const handleOpenAddModal = () => {
    setEditingDept(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (dept) => {
    setEditingDept(dept);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (editingDept) {
        // Update
        await updateDepartment(editingDept._id, formData);
        addToast(`Department '${formData.name}' updated successfully!`, 'success');
      } else {
        // Create
        await createDepartment(formData);
        addToast(`Department '${formData.name}' created successfully!`, 'success');
      }
      setIsModalOpen(false);
      fetchDepartments();
    } catch (error) {
      console.error('Error saving department:', error);
      const errorMsg = error.response?.data?.message || 'Error occurred while saving department.';
      addToast(errorMsg, 'error');
    }
  };

  const handleDeleteClick = (dept) => {
    if (dept.employeeCount > 0) {
      addToast(
        `Cannot delete '${dept.name}': there are ${dept.employeeCount} active employee(s) assigned to this department.`,
        'error'
      );
      return;
    }
    setConfirmDeleteId(dept._id);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteDepartment(confirmDeleteId);
      addToast('Department deleted successfully!', 'success');
      setConfirmDeleteId(null);
      fetchDepartments();
    } catch (error) {
      console.error('Error deleting department:', error);
      const errorMsg = error.response?.data?.message || 'Failed to delete department.';
      addToast(errorMsg, 'error');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div style={{ color: 'var(--text-muted)' }}>Loading departments data...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Departments</h1>
          <p className="page-subtitle">Manage organizational units and their location locations</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <Plus size={18} />
          Add Department
        </button>
      </div>

      {departments.length === 0 ? (
        <div className="table-card" style={{ padding: '60px 0' }}>
          <div className="empty-state">
            <div className="empty-state-icon">
              <FolderPlus size={48} />
            </div>
            <h3>No Departments Created</h3>
            <p style={{ marginTop: '8px', marginBottom: '20px' }}>
              Departments must be created before employees can be assigned.
            </p>
            <button className="btn btn-primary" onClick={handleOpenAddModal}>
              Create Department
            </button>
          </div>
        </div>
      ) : (
        <div className="table-card">
          <div className="table-wrapper">
            <table className="ems-table">
              <thead>
                <tr>
                  <th>Dept Code</th>
                  <th>Department Name</th>
                  <th>Manager ID</th>
                  <th>Location</th>
                  <th style={{ textAlign: 'center' }}>Employee Count</th>
                  <th>Description</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept) => (
                  <tr key={dept._id}>
                    <td>
                      <span className="badge badge-neutral" style={{ letterSpacing: '0.5px' }}>
                        {dept.code}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--text-main)' }}>{dept.name}</strong>
                    </td>
                    <td>
                      {dept.managerId ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <User size={14} className="text-muted" />
                          {dept.managerId}
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      {dept.location ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <MapPin size={14} className="text-muted" />
                          {dept.location}
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span
                        className={`badge ${
                          dept.employeeCount > 0 ? 'badge-success' : 'badge-neutral'
                        }`}
                        style={{ minWidth: '32px', justifyContent: 'center' }}
                      >
                        {dept.employeeCount}
                      </span>
                    </td>
                    <td style={{ maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      <span className="text-muted" title={dept.description}>{dept.description || '—'}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-buttons" style={{ justifyContent: 'flex-end' }}>
                        <button
                          className="btn-icon edit"
                          onClick={() => handleOpenEditModal(dept)}
                          title="Edit Department"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          className="btn-icon delete"
                          onClick={() => handleDeleteClick(dept)}
                          title="Delete Department"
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

      {/* Add / Edit Modal */}
      <DepartmentForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editingDept}
      />

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header" style={{ borderBottom: 'none' }}>
              <h3 className="modal-title">Delete Department</h3>
            </div>
            <div className="modal-body" style={{ paddingTop: '0' }}>
              <p>Are you sure you want to permanently delete this department? This operation cannot be undone.</p>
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

export default DepartmentList;
