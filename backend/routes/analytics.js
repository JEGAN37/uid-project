const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const Donation = require('../models/Donation');
const Project = require('../models/Project');
const ImpactReport = require('../models/ImpactReport');
const User = require('../models/User');

const router = express.Router();

// @route   GET /api/analytics/donation-distribution
// @desc    Get donation distribution by cause
// @access  Private (Admin)
router.get('/donation-distribution', auth, authorize('admin'), async (req, res) => {
  try {
    const distribution = await Donation.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: '$cause', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);

    res.json(distribution);
  } catch (error) {
    console.error('Get donation distribution error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/monthly-trends
// @desc    Get monthly donation trends
// @access  Private (Admin)
router.get('/monthly-trends', auth, authorize('admin'), async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    
    const trends = await Donation.aggregate([
      {
        $match: {
          status: 'completed',
          donationDate: {
            $gte: new Date(`${year}-01-01`),
            $lt: new Date(`${parseInt(year) + 1}-01-01`)
          }
        }
      },
      {
        $group: {
          _id: { month: { $month: '$donationDate' } },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.month': 1 } }
    ]);

    // Fill in missing months with zero values
    const monthlyData = Array.from({ length: 12 }, (_, i) => {
      const monthData = trends.find(t => t._id.month === i + 1);
      return {
        month: i + 1,
        total: monthData?.total || 0,
        count: monthData?.count || 0
      };
    });

    res.json(monthlyData);
  } catch (error) {
    console.error('Get monthly trends error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/top-donors
// @desc    Get top donors by contribution
// @access  Private (Admin)
router.get('/top-donors', auth, authorize('admin'), async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const topDonors = await Donation.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: '$donorId',
          totalAmount: { $sum: '$amount' },
          donationCount: { $sum: 1 }
        }
      },
      { $sort: { totalAmount: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'donor'
        }
      },
      { $unwind: '$donor' },
      {
        $project: {
          donorName: '$donor.name',
          donorEmail: '$donor.email',
          totalAmount: 1,
          donationCount: 1
        }
      }
    ]);

    res.json(topDonors);
  } catch (error) {
    console.error('Get top donors error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/impact-reports-status
// @desc    Get impact reports status distribution
// @access  Private (Admin)
router.get('/impact-reports-status', auth, authorize('admin'), async (req, res) => {
  try {
    const statusDistribution = await ImpactReport.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json(statusDistribution);
  } catch (error) {
    console.error('Get impact reports status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/project-categories
// @desc    Get project distribution by category
// @access  Private (Admin)
router.get('/project-categories', auth, authorize('admin'), async (req, res) => {
  try {
    const categories = await Project.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json(categories);
  } catch (error) {
    console.error('Get project categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/ngo-performance
// @desc    Get NGO performance metrics
// @access  Private (Admin)
router.get('/ngo-performance', auth, authorize('admin'), async (req, res) => {
  try {
    const ngoPerformance = await Project.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'ngoId',
          foreignField: '_id',
          as: 'ngo'
        }
      },
      { $unwind: '$ngo' },
      {
        $group: {
          _id: '$ngoId',
          ngoName: { $first: '$ngo.organizationName' },
          totalProjects: { $sum: 1 },
          activeProjects: {
            $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
          },
          totalTargetAmount: { $sum: '$targetAmount' },
          totalCurrentAmount: { $sum: '$currentAmount' }
        }
      },
      {
        $addFields: {
          fundingProgress: {
            $multiply: [
              { $divide: ['$totalCurrentAmount', '$totalTargetAmount'] },
              100
            ]
          }
        }
      },
      { $sort: { totalProjects: -1 } }
    ]);

    res.json(ngoPerformance);
  } catch (error) {
    console.error('Get NGO performance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/overview
// @desc    Get comprehensive analytics overview
// @access  Private (Admin)
router.get('/overview', auth, authorize('admin'), async (req, res) => {
  try {
    const [
      totalDonations,
      totalAmount,
      donationDistribution,
      monthlyTrends,
      topDonors,
      projectCategories,
      impactReportsStatus
    ] = await Promise.all([
      Donation.countDocuments({ status: 'completed' }),
      Donation.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Donation.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: '$cause', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } }
      ]),
      Donation.aggregate([
        { $match: { status: 'completed' } },
        {
          $group: {
            _id: { month: { $month: '$donationDate' } },
            total: { $sum: '$amount' }
          }
        },
        { $sort: { '_id.month': 1 } }
      ]),
      Donation.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: '$donorId', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } },
        { $limit: 5 }
      ]),
      Project.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      ImpactReport.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ])
    ]);

    res.json({
      donations: {
        total: totalDonations,
        totalAmount: totalAmount[0]?.total || 0
      },
      distribution: donationDistribution,
      trends: monthlyTrends,
      topDonors,
      categories: projectCategories,
      impactReports: impactReportsStatus
    });
  } catch (error) {
    console.error('Get analytics overview error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
