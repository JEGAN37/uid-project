const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Project = require('../models/Project');
const ImpactReport = require('../models/ImpactReport');
const Donation = require('../models/Donation');

const router = express.Router();

// @route   GET /api/admin/users
// @desc    Get all users with pagination
// @access  Private (Admin)
router.get('/users', auth, authorize('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10, role, isApproved } = req.query;
    const filter = {};
    
    if (role) filter.role = role;
    if (isApproved !== undefined) filter.isApproved = isApproved === 'true';

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(filter);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/users/:id/approve
// @desc    Approve/reject a user
// @access  Private (Admin)
router.put('/users/:id/approve', auth, authorize('admin'), [
  body('isApproved').isBoolean().withMessage('isApproved must be a boolean'),
  body('adminNotes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { isApproved, adminNotes } = req.body;
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isApproved = isApproved;
    if (adminNotes) user.adminNotes = adminNotes;
    user.updatedAt = new Date();

    await user.save();

    res.json({
      message: `User ${isApproved ? 'approved' : 'rejected'} successfully`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isApproved: user.isApproved
      }
    });
  } catch (error) {
    console.error('User approval error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/projects
// @desc    Get all projects with pagination
// @access  Private (Admin)
router.get('/projects', auth, authorize('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status, category } = req.query;
    const filter = {};
    
    if (status) filter.status = status;
    if (category) filter.category = category;

    const projects = await Project.find(filter)
      .populate('ngoId', 'name organizationName email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Project.countDocuments(filter);

    res.json({
      projects,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/projects/:id/approve
// @desc    Approve/reject a project
// @access  Private (Admin)
router.put('/projects/:id/approve', auth, authorize('admin'), [
  body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected'),
  body('adminNotes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, adminNotes } = req.body;
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    project.status = status;
    project.approvedBy = req.userId;
    project.approvedAt = new Date();
    if (adminNotes) project.adminNotes = adminNotes;
    project.updatedAt = new Date();

    await project.save();

    res.json({
      message: `Project ${status} successfully`,
      project: {
        id: project._id,
        title: project.title,
        status: project.status,
        approvedAt: project.approvedAt
      }
    });
  } catch (error) {
    console.error('Project approval error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/impact-reports
// @desc    Get all impact reports with pagination
// @access  Private (Admin)
router.get('/impact-reports', auth, authorize('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const filter = {};
    
    if (status) filter.status = status;

    const reports = await ImpactReport.find(filter)
      .populate('ngoId', 'name organizationName')
      .populate('projectId', 'title category')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await ImpactReport.countDocuments(filter);

    res.json({
      reports,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get impact reports error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/impact-reports/:id/review
// @desc    Review an impact report
// @access  Private (Admin)
router.put('/impact-reports/:id/review', auth, authorize('admin'), [
  body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected'),
  body('adminFeedback').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, adminFeedback } = req.body;
    const report = await ImpactReport.findById(req.params.id);
    
    if (!report) {
      return res.status(404).json({ message: 'Impact report not found' });
    }

    report.status = status;
    report.reviewedBy = req.userId;
    report.reviewedAt = new Date();
    if (adminFeedback) report.adminFeedback = adminFeedback;
    report.updatedAt = new Date();

    await report.save();

    res.json({
      message: `Impact report ${status} successfully`,
      report: {
        id: report._id,
        reportTitle: report.reportTitle,
        status: report.status,
        reviewedAt: report.reviewedAt
      }
    });
  } catch (error) {
    console.error('Impact report review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/fund-allocation
// @desc    Allocate funds to projects
// @access  Private (Admin)
router.post('/fund-allocation', auth, authorize('admin'), [
  body('donationId').isMongoId().withMessage('Valid donation ID required'),
  body('allocations').isArray({ min: 1 }).withMessage('At least one allocation required'),
  body('allocations.*.projectId').isMongoId().withMessage('Valid project ID required'),
  body('allocations.*.amount').isNumeric().isFloat({ min: 1 }).withMessage('Amount must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { donationId, allocations } = req.body;

    // Verify donation exists and is completed
    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    if (donation.status !== 'completed') {
      return res.status(400).json({ message: 'Donation must be completed to allocate funds' });
    }

    // Verify total allocation doesn't exceed donation amount
    const totalAllocated = allocations.reduce((sum, alloc) => sum + alloc.amount, 0);
    if (totalAllocated > donation.amount) {
      return res.status(400).json({ message: 'Total allocation exceeds donation amount' });
    }

    // Update donation with allocations
    donation.allocatedProjects = allocations.map(alloc => ({
      projectId: alloc.projectId,
      allocatedAmount: alloc.amount,
      allocatedDate: new Date()
    }));

    await donation.save();

    // Update project funding
    for (const alloc of allocations) {
      await Project.findByIdAndUpdate(alloc.projectId, {
        $inc: { currentAmount: alloc.amount }
      });
    }

    res.json({
      message: 'Fund allocation completed successfully',
      donation: {
        id: donation._id,
        amount: donation.amount,
        allocatedProjects: donation.allocatedProjects
      }
    });
  } catch (error) {
    console.error('Fund allocation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/dashboard-stats
// @desc    Get admin dashboard statistics
// @access  Private (Admin)
router.get('/dashboard-stats', auth, authorize('admin'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalDonors = await User.countDocuments({ role: 'donor' });
    const totalNGOs = await User.countDocuments({ role: 'ngo' });
    const pendingApprovals = await User.countDocuments({ isApproved: false, role: 'ngo' });

    const totalProjects = await Project.countDocuments();
    const pendingProjects = await Project.countDocuments({ status: 'pending' });
    const activeProjects = await Project.countDocuments({ status: 'active' });

    const totalDonations = await Donation.countDocuments({ status: 'completed' });
    const totalAmount = await Donation.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const pendingReports = await ImpactReport.countDocuments({ status: 'submitted' });

    res.json({
      users: {
        total: totalUsers,
        donors: totalDonors,
        ngos: totalNGOs,
        pendingApprovals
      },
      projects: {
        total: totalProjects,
        pending: pendingProjects,
        active: activeProjects
      },
      donations: {
        total: totalDonations,
        totalAmount: totalAmount[0]?.total || 0
      },
      reports: {
        pending: pendingReports
      }
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
