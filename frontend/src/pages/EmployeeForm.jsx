import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getEmployee, createEmployee, updateEmployee, getDepartments } from '../services/api';
import { ArrowLeft, UserPlus, Save, AlertCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const EmployeeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const isEditMode = !!id;

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    employeeId: '',
    email: '',
    phone: '',
    designation: '',
    department: '',
    salary: '',
    joiningDate: '',
    isActive: true,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const initForm = async () => {
      try {
        setLoading(true);
        // Fetch departments first (needed for the dropdown)
        const deptRes = await getDepartments();
        setDepartments(deptRes.data);

        if (isEditMode) {
          // Fetch employee details
          const empRes = await getEmployee(id);
          const emp = empRes.data;
          
          // Format joining date to YYYY-MM-DD for the date input field
          let formattedDate = '';
          if (emp.joiningDate) {
            formattedDate = new Date(emp.joiningDate).toISOString().substring(0, 10);
          }

          setFormData({
            name: emp.name || '',
            employeeId: emp.employeeId || '',
            email: emp.email || '',
            phone: emp.phone || '',
            designation: emp.designation || '',
            department: emp.department?._id || emp.department || '',
            salary: emp.salary || '',
            joiningDate: formattedDate,
            isActive: emp.isActive !== undefined ? emp.isActive : true,
          });
        }
      } catch (error) {
        console.error('Error loading form data:', error);
        addToast(isEditMode ? 'Failed to fetch employee details.' : 'Failed to fetch departments list.', 'error');
      } finally {
        setLoading(false);
      }
    };

    initForm();
  }, [id, isEditMode, addToast]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
    // Clear validation error on change
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  const validateForm = () => {
    const tempErrors = {};
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;

    if (!formData.name.trim()) tempErrors.name = 'Full name is required';
    
    if (!formData.employeeId.trim()) {
      tempErrors.employeeId = 'Employee ID is required';
    } else if (formData.employeeId.trim().length < 3) {
      tempErrors.employeeId = 'Employee ID must be at least 3 characters';
    }

    if (!formData.email.trim()) {
      tempErrors.email = 'Email address is required';
    } else if (!emailRegex.test(formData.email)) {
      tempErrors.email = 'Please enter a valid email address';
    }

    if (!formData.phone.trim()) {
      tempErrors.phone = 'Phone number is required';
    } else if (formData.phone.trim().length < 8) {
      tempErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.designation.trim()) tempErrors.designation = 'Designation is required';
    if (!formData.department) tempErrors.department = 'Please select a department';
    
    if (formData.salary === '') {
      tempErrors.salary = 'Salary is required';
    } else if (isNaN(formData.salary) || Number(formData.salary) < 0) {
      tempErrors.salary = 'Salary must be a positive number';
    }

    if (!formData.joiningDate) tempErrors.joiningDate = 'Joining date is required';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      addToast('Please correct validation errors on the form.', 'error');
      return;
    }

    try {
      if (isEditMode) {
        await updateEmployee(id, formData);
        addToast(`Employee '${formData.name}' details updated successfully!`, 'success');
      } else {
        await createEmployee(formData);
        addToast(`Employee '${formData.name}' registered successfully!`, 'success');
      }
      navigate('/employees');
    } catch (error) {
      console.error('Error submitting employee form:', error);
      const errorMsg = error.response?.data?.message || 'Error occurred while saving employee record.';
      addToast(errorMsg, 'error');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div style={{ color: 'var(--text-muted)' }}>Loading workspace forms...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button className="btn-icon" onClick={() => navigate('/employees')} title="Back to directory">
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="page-title">{isEditMode ? 'Edit Employee Profile' : 'Register Employee'}</h1>
            <p className="page-subtitle">
              {isEditMode ? 'Modify system registry entry' : 'Input basic info to enroll a new team member'}
            </p>
          </div>
        </div>
      </div>

      {departments.length === 0 ? (
        <div className="form-card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <AlertCircle size={48} className="text-warning" style={{ margin: '0 auto 16px' }} />
          <h3>No Departments Available</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px', marginBottom: '24px' }}>
            You must register at least one Department before you can enroll employees.
          </p>
          <Link to="/departments" className="btn btn-primary">
            Manage Departments
          </Link>
        </div>
      ) : (
        <div className="form-card">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              {/* Full Name */}
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  className={`form-input ${errors.name ? 'error' : ''}`}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Poonguzhali"
                />
                {errors.name && <span className="error-text">{errors.name}</span>}
              </div>

              {/* Employee ID */}
              <div className="form-group">
                <label className="form-label">Employee ID *</label>
                <input
                  type="text"
                  name="employeeId"
                  className={`form-input ${errors.employeeId ? 'error' : ''}`}
                  value={formData.employeeId}
                  onChange={handleChange}
                  placeholder="e.g. EMP001"
                  disabled={isEditMode}
                  style={{ textTransform: 'uppercase' }}
                />
                {errors.employeeId && <span className="error-text">{errors.employeeId}</span>}
              </div>

              {/* Email Address */}
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                />
                {errors.email && <span className="error-text">{errors.email}</span>}
              </div>

              {/* Phone Number */}
              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input
                  type="text"
                  name="phone"
                  className={`form-input ${errors.phone ? 'error' : ''}`}
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. +91 9876543210"
                />
                {errors.phone && <span className="error-text">{errors.phone}</span>}
              </div>

              {/* Designation */}
              <div className="form-group">
                <label className="form-label">Designation / Role *</label>
                <input
                  type="text"
                  name="designation"
                  className={`form-input ${errors.designation ? 'error' : ''}`}
                  value={formData.designation}
                  onChange={handleChange}
                  placeholder="e.g. Senior Software Engineer"
                />
                {errors.designation && <span className="error-text">{errors.designation}</span>}
              </div>

              {/* Department */}
              <div className="form-group">
                <label className="form-label">Department *</label>
                <select
                  name="department"
                  className={`form-input ${errors.department ? 'error' : ''}`}
                  value={formData.department}
                  onChange={handleChange}
                  style={{ cursor: 'pointer' }}
                >
                  <option value="">-- Choose Department --</option>
                  {departments.map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
                {errors.department && <span className="error-text">{errors.department}</span>}
              </div>

              {/* Salary */}
              <div className="form-group">
                <label className="form-label">Salary (Monthly, INR) *</label>
                <input
                  type="number"
                  name="salary"
                  className={`form-input ${errors.salary ? 'error' : ''}`}
                  value={formData.salary}
                  onChange={handleChange}
                  placeholder="e.g. 75000"
                />
                {errors.salary && <span className="error-text">{errors.salary}</span>}
              </div>

              {/* Joining Date */}
              <div className="form-group">
                <label className="form-label">Joining Date *</label>
                <input
                  type="date"
                  name="joiningDate"
                  className={`form-input ${errors.joiningDate ? 'error' : ''}`}
                  value={formData.joiningDate}
                  onChange={handleChange}
                />
                {errors.joiningDate && <span className="error-text">{errors.joiningDate}</span>}
              </div>

              {/* Active Status Checkbox */}
              <div className="form-group form-grid-full checkbox-group">
                <input
                  type="checkbox"
                  id="isActive"
                  name="isActive"
                  className="checkbox-input"
                  checked={formData.isActive}
                  onChange={handleChange}
                />
                <label htmlFor="isActive" className="form-label" style={{ cursor: 'pointer', margin: 0 }}>
                  Active Employment Status (If unchecked, employee marked as Inactive)
                </label>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={() => navigate('/employees')}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                <Save size={16} />
                {isEditMode ? 'Update Record' : 'Enroll Employee'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default EmployeeForm;
