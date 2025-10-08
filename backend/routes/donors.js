const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const Donation = require('../models/Donation');
const Project = require('../models/Project');

const router = express.Router();

// @route   POST /api/donors/donate
// @desc    Create a new donation
// @access  Private (Donor)
router.post('/donate', auth, authorize('donor'), [
  body('amount').isNumeric().isFloat({ min: 1 }).withMessage('Amount must be a positive number'),
  body('cause').isIn(['education', 'healthcare', 'environment', 'poverty', 'disaster-relief', 'animal-welfare', 'other']).withMessage('Invalid cause'),
  body('paymentMethod').isIn(['credit-card', 'debit-card', 'bank-transfer', 'paypal', 'crypto']).withMessage('Invalid payment method')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, cause, paymentMethod, isAnonymous, message, currency } = req.body;

    const donation = new Donation({
      donorId: req.userId,
      amount,
      cause,
      paymentMethod,
      isAnonymous: isAnonymous || false,
      message,
      currency: currency || 'USD',
      status: 'completed' // In real app, this would be handled by payment gateway
    });

    await donation.save();

    res.status(201).json({
      message: 'Donation created successfully',
      donation: {
        id: donation._id,
        amount: donation.amount,
        cause: donation.cause,
        status: donation.status,
        donationDate: donation.donationDate
      }
    });
  } catch (error) {
    console.error('Donation creation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/donors/my-donations
// @desc    Get donor's donations
// @access  Private (Donor)
router.get('/my-donations', auth, authorize('donor'), async (req, res) => {
  try {
    const { page = 1, limit = 10, cause, status } = req.query;
    const filter = { donorId: req.userId };
    
    if (cause) filter.cause = cause;
    if (status) filter.status = status;

    const donations = await Donation.find(filter)
      .populate('allocatedProjects.projectId', 'title category')
      .sort({ donationDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Donation.countDocuments(filter);

    res.json({
      donations,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get donations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/donors/donation-stats
// @desc    Get donor's donation statistics
// @access  Private (Donor)
router.get('/donation-stats', auth, authorize('donor'), async (req, res) => {
  try {
    const totalDonations = await Donation.countDocuments({ donorId: req.userId });
    const totalAmount = await Donation.aggregate([
      { $match: { donorId: req.userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const donationsByCause = await Donation.aggregate([
      { $match: { donorId: req.userId, status: 'completed' } },
      { $group: { _id: '$cause', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);

    const monthlyDonations = await Donation.aggregate([
      { $match: { donorId: req.userId, status: 'completed' } },
      {
        $group: {
          _id: {
            year: { $year: '$donationDate' },
            month: { $month: '$donationDate' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } }
    ]);

    res.json({
      totalDonations,
      totalAmount: totalAmount[0]?.total || 0,
      donationsByCause,
      monthlyDonations
    });
  } catch (error) {
    console.error('Get donation stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/donors/available-projects
// @desc    Get available projects for donation
// @access  Private (Donor)
router.get('/available-projects', auth, authorize('donor'), async (req, res) => {
  try {
    const { category, limit = 20 } = req.query;
    const filter = { status: 'approved' };
    
    if (category) filter.category = category;

    const projects = await Project.find(filter)
      .populate('ngoId', 'name organizationName')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json(projects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
