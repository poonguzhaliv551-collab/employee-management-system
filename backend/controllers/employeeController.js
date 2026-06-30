const Employee = require('../models/Employee');
const Department = require('../models/Department');
const mongoose = require('mongoose');

// @desc    Get all employees
// @route   GET /api/employees
// @access  Public
const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate('department', 'name code')
      .sort({ createdAt: -1 });
    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single employee details
// @route   GET /api/employees/:id
// @access  Public
const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid employee ID' });
    }

    const employee = await Employee.findById(id).populate('department', 'name code');
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.status(200).json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new employee
// @route   POST /api/employees
// @access  Public
const createEmployee = async (req, res) => {
  try {
    const {
      name,
      employeeId,
      email,
      phone,
      designation,
      department,
      salary,
      joiningDate,
      isActive,
    } = req.body;

    // Check unique employeeId
    const employeeIdExists = await Employee.findOne({ employeeId: employeeId.toUpperCase() });
    if (employeeIdExists) {
      return res.status(400).json({ message: 'Employee ID already exists' });
    }

    // Check unique email
    const emailExists = await Employee.findOne({ email: email.toLowerCase() });
    if (emailExists) {
      return res.status(400).json({ message: 'Email address already exists' });
    }

    // Check if department exists
    if (!mongoose.Types.ObjectId.isValid(department)) {
      return res.status(400).json({ message: 'Invalid Department ID' });
    }
    const deptExists = await Department.findById(department);
    if (!deptExists) {
      return res.status(400).json({ message: 'Department does not exist' });
    }

    const employee = new Employee({
      name,
      employeeId: employeeId.toUpperCase(),
      email: email.toLowerCase(),
      phone,
      designation,
      department,
      salary,
      joiningDate,
      isActive: isActive !== undefined ? isActive : true,
    });

    const savedEmployee = await employee.save();
    // Populate before sending back
    const populatedEmployee = await Employee.findById(savedEmployee._id).populate(
      'department',
      'name code'
    );

    res.status(201).json(populatedEmployee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update an existing employee
// @route   PUT /api/employees/:id
// @access  Public
const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      employeeId,
      email,
      phone,
      designation,
      department,
      salary,
      joiningDate,
      isActive,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid employee ID' });
    }

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Validate unique employeeId if changed
    if (employeeId && employeeId.toUpperCase() !== employee.employeeId) {
      const employeeIdExists = await Employee.findOne({ employeeId: employeeId.toUpperCase() });
      if (employeeIdExists) {
        return res.status(400).json({ message: 'Employee ID already exists' });
      }
      employee.employeeId = employeeId.toUpperCase();
    }

    // Validate unique email if changed
    if (email && email.toLowerCase() !== employee.email) {
      const emailExists = await Employee.findOne({ email: email.toLowerCase() });
      if (emailExists) {
        return res.status(400).json({ message: 'Email address already exists' });
      }
      employee.email = email.toLowerCase();
    }

    // Validate department if changed
    if (department && department !== employee.department.toString()) {
      if (!mongoose.Types.ObjectId.isValid(department)) {
        return res.status(400).json({ message: 'Invalid Department ID' });
      }
      const deptExists = await Department.findById(department);
      if (!deptExists) {
        return res.status(400).json({ message: 'Department does not exist' });
      }
      employee.department = department;
    }

    // Update other fields
    if (name !== undefined) employee.name = name;
    if (phone !== undefined) employee.phone = phone;
    if (designation !== undefined) employee.designation = designation;
    if (salary !== undefined) employee.salary = salary;
    if (joiningDate !== undefined) employee.joiningDate = joiningDate;
    if (isActive !== undefined) employee.isActive = isActive;

    const updatedEmployee = await employee.save();
    // Populate before sending back
    const populatedEmployee = await Employee.findById(updatedEmployee._id).populate(
      'department',
      'name code'
    );

    res.status(200).json(populatedEmployee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete an employee record
// @route   DELETE /api/employees/:id
// @access  Public
const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid employee ID' });
    }

    const employee = await Employee.findByIdAndDelete(id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.status(200).json({ message: 'Employee record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
