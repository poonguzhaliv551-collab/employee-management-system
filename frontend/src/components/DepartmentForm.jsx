import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const DepartmentForm = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    managerId: '',
    location: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        code: initialData.code || '',
        description: initialData.description || '',
        managerId: initialData.managerId || '',
        location: initialData.location || '',
      });
    } else {
      setFormData({
        name: '',
        code: '',
        description: '',
        managerId: '',
        location: '',
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear error
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  const validateForm = () => {
    const tempErrors = {};
    if (!formData.name.trim()) tempErrors.name = 'Department Name is required';
    if (!formData.code.trim()) {
      tempErrors.code = 'Department Code is required';
    } else if (formData.code.trim().length > 10) {
      tempErrors.code = 'Code must be 10 characters or less';
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '550px' }}>
        <div className="modal-header">
          <h3 className="modal-title">
            {initialData ? 'Edit Department Details' : 'Register New Department'}
          </h3>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleFormSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Department Name */}
            <div className="form-group">
              <label className="form-label">Department Name *</label>
              <input
                type="text"
                name="name"
                className={`form-input ${errors.name ? 'error' : ''}`}
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Engineering, Human Resources"
              />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>

            {/* Department Code */}
            <div className="form-group">
              <label className="form-label">Department Code *</label>
              <input
                type="text"
                name="code"
                className={`form-input ${errors.code ? 'error' : ''}`}
                value={formData.code}
                onChange={handleChange}
                placeholder="e.g. ENG, HR, MKT"
                style={{ textTransform: 'uppercase' }}
                disabled={!!initialData} // Usually codes shouldn't change
              />
              {errors.code && <span className="error-text">{errors.code}</span>}
            </div>

            {/* Manager ID */}
            <div className="form-group">
              <label className="form-label">Manager ID (Employee ID)</label>
              <input
                type="text"
                name="managerId"
                className="form-input"
                value={formData.managerId}
                onChange={handleChange}
                placeholder="e.g. EMP004"
              />
            </div>

            {/* Location */}
            <div className="form-group">
              <label className="form-label">Location / Floor</label>
              <input
                type="text"
                name="location"
                className="form-input"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Building A, 4th Floor"
              />
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                className="form-input"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the department responsibilities..."
                rows={3}
                style={{ resize: 'vertical' }}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {initialData ? 'Save Changes' : 'Create Department'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DepartmentForm;
