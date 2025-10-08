const mongoose = require('mongoose');

const impactReportSchema = new mongoose.Schema({
  ngoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  reportTitle: {
    type: String,
    required: true
  },
  reportingPeriod: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    }
  },
  achievements: {
    type: String,
    required: true
  },
  challenges: {
    type: String,
    required: true
  },
  beneficiariesReached: {
    type: Number,
    required: true,
    min: 0
  },
  outcomes: [{
    metric: String,
    target: Number,
    achieved: Number,
    unit: String
  }],
  stories: [{
    title: String,
    description: String,
    beneficiaryName: String,
    age: Number,
    location: String
  }],
  photos: [String],
  videos: [String],
  documents: [String],
  financialReport: {
    totalSpent: Number,
    remainingBudget: Number,
    expenseBreakdown: [{
      category: String,
      amount: Number,
      description: String
    }]
  },
  lessonsLearned: String,
  recommendations: String,
  nextSteps: String,
  status: {
    type: String,
    enum: ['draft', 'submitted', 'under-review', 'approved', 'rejected'],
    default: 'draft'
  },
  adminFeedback: String,
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ImpactReport', impactReportSchema);
