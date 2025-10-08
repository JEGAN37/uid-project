import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateAdminAllocationForm, setAdminAllocationFormStep, clearAdminAllocationForm } from '../store/slices/formSlice'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { DollarSign, ArrowLeft, ArrowRight, Check, Plus, Trash2 } from 'lucide-react'
import axios from 'axios'

const AdminAllocationForm = () => {
  const dispatch = useDispatch()
  const { adminAllocationForm } = useSelector((state) => state.form)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [donations, setDonations] = useState([])
  const [projects, setProjects] = useState([])

  const steps = [
    { title: 'Select Donation', description: 'Choose donation to allocate' },
    { title: 'Allocate Funds', description: 'Distribute funds to projects' },
    { title: 'Review & Approve', description: 'Review allocation details' }
  ]

  useEffect(() => {
    fetchDonations()
    fetchProjects()
  }, [])

  const fetchDonations = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get('http://localhost:5000/api/admin/donations', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setDonations(response.data)
    } catch (error) {
      console.error('Error fetching donations:', error)
    }
  }

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get('http://localhost:5000/api/admin/projects', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setProjects(response.data.projects)
    } catch (error) {
      console.error('Error fetching projects:', error)
    }
  }

  const handleInputChange = (field, value) => {
    dispatch(updateAdminAllocationForm({ [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleDonationSelect = (donationId) => {
    const donation = donations.find(d => d._id === donationId)
    dispatch(updateAdminAllocationForm({ 
      donationId,
      totalAmount: donation?.amount || 0
    }))
  }

  const addAllocation = () => {
    const newAllocation = { projectId: '', amount: '' }
    dispatch(updateAdminAllocationForm({
      allocations: [...adminAllocationForm.data.allocations, newAllocation]
    }))
  }

  const updateAllocation = (index, field, value) => {
    const updated = [...adminAllocationForm.data.allocations]
    updated[index] = { ...updated[index], [field]: value }
    dispatch(updateAdminAllocationForm({ allocations: updated }))
  }

  const removeAllocation = (index) => {
    const updated = adminAllocationForm.data.allocations.filter((_, i) => i !== index)
    dispatch(updateAdminAllocationForm({ allocations: updated }))
  }

  const validateStep = (step) => {
    const newErrors = {}
    
    if (step === 1) {
      if (!adminAllocationForm.data.donationId) newErrors.donationId = 'Please select a donation'
    }
    
    if (step === 2) {
      if (adminAllocationForm.data.allocations.length === 0) {
        newErrors.allocations = 'At least one allocation is required'
      }
      
      const totalAllocated = adminAllocationForm.data.allocations.reduce((sum, alloc) => 
        sum + (parseFloat(alloc.amount) || 0), 0
      )
      
      if (totalAllocated > adminAllocationForm.data.totalAmount) {
        newErrors.allocations = 'Total allocation exceeds donation amount'
      }
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(adminAllocationForm.step)) {
      dispatch(setAdminAllocationFormStep(adminAllocationForm.step + 1))
    }
  }

  const handlePrevious = () => {
    dispatch(setAdminAllocationFormStep(adminAllocationForm.step - 1))
  }

  const handleSubmit = async () => {
    if (!validateStep(adminAllocationForm.step)) return
    
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      await axios.post('http://localhost:5000/api/admin/fund-allocation', {
        donationId: adminAllocationForm.data.donationId,
        allocations: adminAllocationForm.data.allocations.map(alloc => ({
          projectId: alloc.projectId,
          amount: parseFloat(alloc.amount)
        }))
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      dispatch(clearAdminAllocationForm())
      alert('Fund allocation completed successfully!')
    } catch (error) {
      console.error('Error submitting allocation:', error)
      alert('Error submitting allocation. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const renderStepContent = () => {
    switch (adminAllocationForm.step) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Select Donation</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="donationId">Available Donations *</Label>
                  <Select 
                    value={adminAllocationForm.data.donationId} 
                    onValueChange={handleDonationSelect}
                  >
                    <SelectTrigger className={errors.donationId ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select a donation" />
                    </SelectTrigger>
                    <SelectContent>
                      {donations.map((donation) => (
                        <SelectItem key={donation._id} value={donation._id}>
                          ${donation.amount} - {donation.cause} - {new Date(donation.donationDate).toLocaleDateString()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.donationId && <p className="text-red-500 text-sm mt-1">{errors.donationId}</p>}
                </div>

                {adminAllocationForm.data.totalAmount > 0 && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-medium">Selected Donation Amount</p>
                        <p className="text-2xl font-bold text-blue-600">
                          ${adminAllocationForm.data.totalAmount.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Allocate Funds</h3>
              
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <Label className="text-base font-medium">Project Allocations</Label>
                  <Button type="button" onClick={addAllocation} size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Project
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {adminAllocationForm.data.allocations.map((allocation, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 border rounded-lg">
                      <div>
                        <Label>Project</Label>
                        <Select 
                          value={allocation.projectId} 
                          onValueChange={(value) => updateAllocation(index, 'projectId', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select project" />
                          </SelectTrigger>
                          <SelectContent>
                            {projects.map((project) => (
                              <SelectItem key={project._id} value={project._id}>
                                {project.title} - {project.category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Amount</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={allocation.amount}
                          onChange={(e) => updateAllocation(index, 'amount', e.target.value)}
                          placeholder="0.00"
                        />
                      </div>
                      <div className="flex items-end">
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeAllocation(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {errors.allocations && (
                  <p className="text-red-500 text-sm mt-2">{errors.allocations}</p>
                )}

                {adminAllocationForm.data.allocations.length > 0 && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Total Allocated:</span>
                      <span className="font-bold">
                        ${adminAllocationForm.data.allocations.reduce((sum, alloc) => 
                          sum + (parseFloat(alloc.amount) || 0), 0
                        ).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Remaining:</span>
                      <span className={`font-bold ${
                        (adminAllocationForm.data.totalAmount - 
                         adminAllocationForm.data.allocations.reduce((sum, alloc) => 
                           sum + (parseFloat(alloc.amount) || 0), 0
                         )) < 0 ? 'text-red-600' : 'text-green-600'
                      }`}>
                        ${(adminAllocationForm.data.totalAmount - 
                           adminAllocationForm.data.allocations.reduce((sum, alloc) => 
                             sum + (parseFloat(alloc.amount) || 0), 0
                           )).toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Review Allocation</h3>
              <div className="bg-gray-50 p-6 rounded-lg space-y-4">
                <div>
                  <p className="font-medium">Donation Amount:</p>
                  <p className="text-2xl font-bold text-blue-600">
                    ${adminAllocationForm.data.totalAmount.toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="font-medium mb-2">Allocations:</p>
                  <div className="space-y-2">
                    {adminAllocationForm.data.allocations.map((allocation, index) => {
                      const project = projects.find(p => p._id === allocation.projectId)
                      return (
                        <div key={index} className="flex justify-between items-center p-3 bg-white rounded border">
                          <div>
                            <p className="font-medium">{project?.title || 'Unknown Project'}</p>
                            <p className="text-sm text-gray-600">{project?.category || ''}</p>
                          </div>
                          <span className="font-bold">${parseFloat(allocation.amount || 0).toLocaleString()}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Total Allocated:</span>
                    <span className="font-bold">
                      ${adminAllocationForm.data.allocations.reduce((sum, alloc) => 
                        sum + (parseFloat(alloc.amount) || 0), 0
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Fund Allocation</h1>
        <p className="text-gray-600">Allocate donations to projects</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center space-x-4">
        {steps.map((step, index) => (
          <div key={index} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              adminAllocationForm.step > index + 1 ? 'bg-primary text-white' :
              adminAllocationForm.step === index + 1 ? 'bg-primary text-white' :
              'bg-gray-200 text-gray-600'
            }`}>
              {adminAllocationForm.step > index + 1 ? <Check className="h-4 w-4" /> : index + 1}
            </div>
            {index < steps.length - 1 && (
              <div className={`w-16 h-1 mx-2 ${
                adminAllocationForm.step > index + 1 ? 'bg-primary' : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{steps[adminAllocationForm.step - 1].title}</CardTitle>
          <CardDescription>{steps[adminAllocationForm.step - 1].description}</CardDescription>
        </CardHeader>
        <CardContent>
          {renderStepContent()}
          
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={adminAllocationForm.step === 1}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
            
            {adminAllocationForm.step < 3 ? (
              <Button onClick={handleNext}>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={loading}>
                {loading ? 'Processing...' : 'Approve Allocation'}
                <DollarSign className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AdminAllocationForm
