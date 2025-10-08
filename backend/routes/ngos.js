const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const Project = require('../models/Project');
const ImpactReport = require('../models/ImpactReport');
const Donation = require('../models/Donation');

const router = express.Router();

// @route   POST /api/ngos/projects
// @desc    Create a new project
// @access  Private (NGO)
router.post('/projects', auth, authorize('ngo'), [
  body('title').trim().isLength({ min: 5 }).withMessage('Title must be at least 5 characters'),
  body('description').trim().isLength({ min: 20 }).withMessage('Description must be at least 20 characters'),
  body('category').isIn(['education', 'healthcare', 'environment', 'poverty', 'disaster-relief', 'animal-welfare', 'other']).withMessage('Invalid category'),
  body('targetAmount').isNumeric().withMessage('Target amount must be a number'),
  body('startDate').notEmpty().withMessage('Start date is required'),
  body('endDate').notEmpty().withMessage('End date is required'),
  body('beneficiaries').isNumeric().withMessage('Beneficiaries must be a number')
], async (req, res) => {
  try {
    console.log('Project submission data:', req.body);
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const projectData = {
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      targetAmount: parseFloat(req.body.targetAmount),
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      beneficiaries: parseInt(req.body.beneficiaries),
      priority: req.body.priority || 'medium',
      location: req.body.location || {},
      budgetBreakdown: req.body.budgetBreakdown || [],
      timeline: req.body.timeline || [],
      impactMetrics: req.body.impactMetrics || {},
      images: req.body.images || [],
      documents: req.body.documents || [],
      ngoId: req.userId,
      status: 'pending' // Needs admin approval
    };

    const project = new Project(projectData);
    await project.save();

    res.status(201).json({
      message: 'Project submitted successfully',
      project: {
        id: project._id,
        title: project.title,
        category: project.category,
        targetAmount: project.targetAmount,
        status: project.status
      }
    });
  } catch (error) {
    console.error('Project creation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/ngos/projects
// @desc    Get NGO's projects
// @access  Private (NGO)
router.get('/projects', auth, authorize('ngo'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const filter = { ngoId: req.userId };
    
    if (status) filter.status = status;

    const projects = await Project.find(filter)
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

// @route   PUT /api/ngos/projects/:id
// @desc    Update a project
// @access  Private (NGO)
router.put('/projects/:id', auth, authorize('ngo'), async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, ngoId: req.userId });
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.status === 'approved' || project.status === 'active') {
      return res.status(400).json({ message: 'Cannot edit approved or active projects' });
    }

    Object.assign(project, req.body);
    project.updatedAt = new Date();
    await project.save();

    res.json({
      message: 'Project updated successfully',
      project
    });
  } catch (error) {
    console.error('Project update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/ngos/impact-reports
// @desc    Create an impact report
// @access  Private (NGO)
router.post('/impact-reports', auth, authorize('ngo'), [
  body('projectId').isMongoId().withMessage('Valid project ID required'),
  body('reportTitle').trim().isLength({ min: 5 }).withMessage('Report title must be at least 5 characters'),
  body('achievements').trim().isLength({ min: 20 }).withMessage('Achievements must be at least 20 characters'),
  body('beneficiariesReached').isInt({ min: 0 }).withMessage('Beneficiaries reached must be a non-negative integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Verify project belongs to NGO
    const project = await Project.findOne({ _id: req.body.projectId, ngoId: req.userId });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const reportData = {
      ...req.body,
      ngoId: req.userId,
      status: 'submitted'
    };

    const report = new ImpactReport(reportData);
    await report.save();

    res.status(201).json({
      message: 'Impact report submitted successfully',
      report: {
        id: report._id,
        reportTitle: report.reportTitle,
        projectId: report.projectId,
        status: report.status
      }
    });
  } catch (error) {
    console.error('Impact report creation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/ngos/impact-reports
// @desc    Get NGO's impact reports
// @access  Private (NGO)
router.get('/impact-reports', auth, authorize('ngo'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const filter = { ngoId: req.userId };
    
    if (status) filter.status = status;

    const reports = await ImpactReport.find(filter)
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

// @route   GET /api/ngos/dashboard-stats
// @desc    Get NGO dashboard statistics
// @access  Private (NGO)
router.get('/dashboard-stats', auth, authorize('ngo'), async (req, res) => {
  try {
    const totalProjects = await Project.countDocuments({ ngoId: req.userId });
    const activeProjects = await Project.countDocuments({ ngoId: req.userId, status: 'active' });
    const totalReports = await ImpactReport.countDocuments({ ngoId: req.userId });
    
    const totalFunding = await Donation.aggregate([
      { $match: { 'allocatedProjects.projectId': { $exists: true } } },
      { $unwind: '$allocatedProjects' },
      { $lookup: { from: 'projects', localField: 'allocatedProjects.projectId', foreignField: '_id', as: 'project' } },
      { $match: { 'project.ngoId': req.userId } },
      { $group: { _id: null, total: { $sum: '$allocatedProjects.allocatedAmount' } } }
    ]);

    const projectStats = await Project.aggregate([
      { $match: { ngoId: req.userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      totalProjects,
      activeProjects,
      totalReports,
      totalFunding: totalFunding[0]?.total || 0,
      projectStats
    });
  } catch (error) {
    console.error('Get NGO stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
