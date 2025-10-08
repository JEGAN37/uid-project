import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  donorForm: {
    step: 1,
    data: JSON.parse(localStorage.getItem('donorFormData')) || {
      // Personal Information
      name: '',
      email: '',
      phone: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
      },
      // Donation Information
      amount: '',
      currency: 'USD',
      cause: '',
      paymentMethod: '',
      isAnonymous: false,
      message: '',
      // Preferences
      newsletter: false,
      updates: false
    }
  },
  ngoProjectForm: {
    step: 1,
    data: JSON.parse(localStorage.getItem('ngoProjectFormData')) || {
      // Project Basic Information
      title: '',
      description: '',
      category: '',
      targetAmount: '',
      startDate: '',
      endDate: '',
      // Location
      location: {
        country: '',
        state: '',
        city: '',
        coordinates: {
          lat: '',
          lng: ''
        }
      },
      // Project Details
      beneficiaries: '',
      priority: 'medium',
      // Budget Breakdown
      budgetBreakdown: [],
      // Timeline
      timeline: [],
      // Impact Metrics
      impactMetrics: {
        expectedOutcomes: [],
        successIndicators: [],
        measurementMethods: []
      },
      // Documents
      images: [],
      documents: []
    }
  },
  adminAllocationForm: {
    step: 1,
    data: JSON.parse(localStorage.getItem('adminAllocationFormData')) || {
      // Donation Selection
      donationId: '',
      totalAmount: 0,
      // Allocations
      allocations: [],
      // Review
      notes: '',
      approvedBy: ''
    }
  },
  ngoImpactReportForm: {
    step: 1,
    data: JSON.parse(localStorage.getItem('ngoImpactReportFormData')) || {
      // Report Basic Information
      projectId: '',
      reportTitle: '',
      reportingPeriod: {
        startDate: '',
        endDate: ''
      },
      // Achievements and Challenges
      achievements: '',
      challenges: '',
      beneficiariesReached: '',
      // Outcomes
      outcomes: [],
      // Stories
      stories: [],
      // Media
      photos: [],
      videos: [],
      documents: [],
      // Financial Report
      financialReport: {
        totalSpent: '',
        remainingBudget: '',
        expenseBreakdown: []
      },
      // Analysis
      lessonsLearned: '',
      recommendations: '',
      nextSteps: ''
    }
  }
}

const formSlice = createSlice({
  name: 'form',
  initialState,
  reducers: {
    updateDonorForm: (state, action) => {
      state.donorForm.data = { ...state.donorForm.data, ...action.payload }
      localStorage.setItem('donorFormData', JSON.stringify(state.donorForm.data))
    },
    setDonorFormStep: (state, action) => {
      state.donorForm.step = action.payload
    },
    clearDonorForm: (state) => {
      state.donorForm = {
        step: 1,
        data: {
          name: '',
          email: '',
          phone: '',
          address: {
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: ''
          },
          amount: '',
          currency: 'USD',
          cause: '',
          paymentMethod: '',
          isAnonymous: false,
          message: '',
          newsletter: false,
          updates: false
        }
      }
      localStorage.removeItem('donorFormData')
    },
    updateNgoProjectForm: (state, action) => {
      state.ngoProjectForm.data = { ...state.ngoProjectForm.data, ...action.payload }
      localStorage.setItem('ngoProjectFormData', JSON.stringify(state.ngoProjectForm.data))
    },
    setNgoProjectFormStep: (state, action) => {
      state.ngoProjectForm.step = action.payload
    },
    clearNgoProjectForm: (state) => {
      state.ngoProjectForm = {
        step: 1,
        data: {
          title: '',
          description: '',
          category: '',
          targetAmount: '',
          startDate: '',
          endDate: '',
          location: {
            country: '',
            state: '',
            city: '',
            coordinates: {
              lat: '',
              lng: ''
            }
          },
          beneficiaries: '',
          priority: 'medium',
          budgetBreakdown: [],
          timeline: [],
          impactMetrics: {
            expectedOutcomes: [],
            successIndicators: [],
            measurementMethods: []
          },
          images: [],
          documents: []
        }
      }
      localStorage.removeItem('ngoProjectFormData')
    },
    updateAdminAllocationForm: (state, action) => {
      state.adminAllocationForm.data = { ...state.adminAllocationForm.data, ...action.payload }
      localStorage.setItem('adminAllocationFormData', JSON.stringify(state.adminAllocationForm.data))
    },
    setAdminAllocationFormStep: (state, action) => {
      state.adminAllocationForm.step = action.payload
    },
    clearAdminAllocationForm: (state) => {
      state.adminAllocationForm = {
        step: 1,
        data: {
          donationId: '',
          totalAmount: 0,
          allocations: [],
          notes: '',
          approvedBy: ''
        }
      }
      localStorage.removeItem('adminAllocationFormData')
    },
    updateNgoImpactReportForm: (state, action) => {
      state.ngoImpactReportForm.data = { ...state.ngoImpactReportForm.data, ...action.payload }
      localStorage.setItem('ngoImpactReportFormData', JSON.stringify(state.ngoImpactReportForm.data))
    },
    setNgoImpactReportFormStep: (state, action) => {
      state.ngoImpactReportForm.step = action.payload
    },
    clearNgoImpactReportForm: (state) => {
      state.ngoImpactReportForm = {
        step: 1,
        data: {
          projectId: '',
          reportTitle: '',
          reportingPeriod: {
            startDate: '',
            endDate: ''
          },
          achievements: '',
          challenges: '',
          beneficiariesReached: '',
          outcomes: [],
          stories: [],
          photos: [],
          videos: [],
          documents: [],
          financialReport: {
            totalSpent: '',
            remainingBudget: '',
            expenseBreakdown: []
          },
          lessonsLearned: '',
          recommendations: '',
          nextSteps: ''
        }
      }
      localStorage.removeItem('ngoImpactReportFormData')
    }
  }
})

export const {
  updateDonorForm,
  setDonorFormStep,
  clearDonorForm,
  updateNgoProjectForm,
  setNgoProjectFormStep,
  clearNgoProjectForm,
  updateAdminAllocationForm,
  setAdminAllocationFormStep,
  clearAdminAllocationForm,
  updateNgoImpactReportForm,
  setNgoImpactReportFormStep,
  clearNgoImpactReportForm
} = formSlice.actions

export default formSlice.reducer
