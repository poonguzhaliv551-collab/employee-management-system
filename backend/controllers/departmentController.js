const Department = require('../models/Department');
const Employee = require('../models/Employee');
const mongoose = require('mongoose');

// @desc    Get all departments with employee counts
// @route   GET /api/departments
// @access  Public
const getDepartments = async (req, res) => {
  try {
    const departments = await Department.aggregate([
      {
        $lookup: {
          from: 'employees',
          localField: '_id',
          foreignField: 'department',
          as: 'employees',
        },
      },
      {
        $project: {
          name: 1,
          code: 1,
          description: 1,
          managerId: 1,
          location: 1,
          createdAt: 1,
          updatedAt: 1,
          employeeCount: { $size: '$employees' },
        },
      },
      {
        $sort: { name: 1 },
      },
    ]);
    res.status(200).json(departments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new department
// @route   POST /api/departments
// @access  Public
const createDepartment = async (req, res) => {
  try {
    const { name, code, description, managerId, location } = req.body;

    // Check if code or name already exists
    const codeExists = await Department.findOne({ code: code.toUpperCase() });
    if (codeExists) {
      return res.status(400).json({ message: 'Department code already exists' });
    }

    const nameExists = await Department.findOne({ name });
    if (nameExists) {
      return res.status(400).json({ message: 'Department name already exists' });
    }

    const department = new Department({
      name,
      code,
      description,
      managerId,
      location,
    });

    const savedDepartment = await department.save();
    res.status(201).json(savedDepartment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update an existing department
// @route   PUT /api/departments/:id
// @access  Public
const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, description, managerId, location } = req.body;

    const department = await Department.findById(id);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // Check code/name unique constraints if modified
    if (code && code.toUpperCase() !== department.code) {
      const codeExists = await Department.findOne({ code: code.toUpperCase() });
      if (codeExists) {
        return res.status(400).json({ message: 'Department code already exists' });
      }
      department.code = code.toUpperCase();
    }

    if (name && name !== department.name) {
      const nameExists = await Department.findOne({ name });
      if (nameExists) {
        return res.status(400).json({ message: 'Department name already exists' });
      }
      department.name = name;
    }

    if (description !== undefined) department.description = description;
    if (managerId !== undefined) department.managerId = managerId;
    if (location !== undefined) department.location = location;

    const updatedDepartment = await department.save();
    res.status(200).json(updatedDepartment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a department
// @route   DELETE /api/departments/:id
// @access  Public
const deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid department ID' });
    }

    // Check if any employees are assigned to this department
    const employeeExists = await Employee.findOne({ department: id });
    if (employeeExists) {
      return res.status(400).json({
        message: 'Cannot delete department: Active employees are currently assigned to it.',
      });
    }

    const department = await Department.findByIdAndDelete(id);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    res.status(200).json({ message: 'Department deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
