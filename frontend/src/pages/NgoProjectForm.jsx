import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateNgoProjectForm, setNgoProjectFormStep, clearNgoProjectForm } from '../store/slices/formSlice'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Building2, ArrowLeft, ArrowRight, Check, Plus, Trash2 } from 'lucide-react'
import axios from 'axios'

const NgoProjectForm = () => {
  const dispatch = useDispatch()
  const { ngoProjectForm } = useSelector((state) => state.form)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const steps = [
    { title: 'Project Information', description: 'Basic project details' },
    { title: 'Location & Timeline', description: 'Where and when' },
    { title: 'Budget & Impact', description: 'Financial planning and metrics' },
    { title: 'Review & Submit', description: 'Review your project' }
  ]

  const handleInputChange = (field, value) => {
    dispatch(updateNgoProjectForm({ [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleLocationChange = (field, value) => {
    dispatch(updateNgoProjectForm({
      location: {
        ...ngoProjectForm.data.location,
        [field]: value
      }
    }))
  }

  const handleCoordinatesChange = (field, value) => {
    dispatch(updateNgoProjectForm({
      location: {
        ...ngoProjectForm.data.location,
        coordinates: {
          ...ngoProjectForm.data.location.coordinates,
          [field]: value
        }
      }
    }))
  }

  const addBudgetItem = () => {
    const newItem = { category: '', amount: '', description: '' }
    dispatch(updateNgoProjectForm({
      budgetBreakdown: [...ngoProjectForm.data.budgetBreakdown, newItem]
    }))
  }

  const updateBudgetItem = (index, field, value) => {
    const updated = [...ngoProjectForm.data.budgetBreakdown]
    updated[index] = { ...updated[index], [field]: value }
    dispatch(updateNgoProjectForm({ budgetBreakdown: updated }))
  }

  const removeBudgetItem = (index) => {
    const updated = ngoProjectForm.data.budgetBreakdown.filter((_, i) => i !== index)
    dispatch(updateNgoProjectForm({ budgetBreakdown: updated }))
  }

  const addTimelineItem = () => {
    const newItem = { phase: '', startDate: '', endDate: '', description: '' }
    dispatch(updateNgoProjectForm({
      timeline: [...ngoProjectForm.data.timeline, newItem]
    }))
  }

  const updateTimelineItem = (index, field, value) => {
    const updated = [...ngoProjectForm.data.timeline]
    updated[index] = { ...updated[index], [field]: value }
    dispatch(updateNgoProjectForm({ timeline: updated }))
  }

  const removeTimelineItem = (index) => {
    const updated = ngoProjectForm.data.timeline.filter((_, i) => i !== index)
    dispatch(updateNgoProjectForm({ timeline: updated }))
  }

  const addImpactMetric = (type) => {
    const newItem = ''
    dispatch(updateNgoProjectForm({
      impactMetrics: {
        ...ngoProjectForm.data.impactMetrics,
        [type]: [...ngoProjectForm.data.impactMetrics[type], newItem]
      }
    }))
  }

  const updateImpactMetric = (type, index, value) => {
    const updated = [...ngoProjectForm.data.impactMetrics[type]]
    updated[index] = value
    dispatch(updateNgoProjectForm({
      impactMetrics: {
        ...ngoProjectForm.data.impactMetrics,
        [type]: updated
      }
    }))
  }

  const removeImpactMetric = (type, index) => {
    const updated = ngoProjectForm.data.impactMetrics[type].filter((_, i) => i !== index)
    dispatch(updateNgoProjectForm({
      impactMetrics: {
        ...ngoProjectForm.data.impactMetrics,
        [type]: updated
      }
    }))
  }

  const validateStep = (step) => {
    const newErrors = {}
    
    if (step === 1) {
      if (!ngoProjectForm.data.title) newErrors.title = 'Project title is required'
      if (!ngoProjectForm.data.description) newErrors.description = 'Description is required'
      if (!ngoProjectForm.data.category) newErrors.category = 'Category is required'
      if (!ngoProjectForm.data.targetAmount) newErrors.targetAmount = 'Target amount is required'
      if (!ngoProjectForm.data.beneficiaries) newErrors.beneficiaries = 'Number of beneficiaries is required'
    }
    
    if (step === 2) {
      if (!ngoProjectForm.data.startDate) newErrors.startDate = 'Start date is required'
      if (!ngoProjectForm.data.endDate) newErrors.endDate = 'End date is required'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(ngoProjectForm.step)) {
      dispatch(setNgoProjectFormStep(ngoProjectForm.step + 1))
    }
  }

  const handlePrevious = () => {
    dispatch(setNgoProjectFormStep(ngoProjectForm.step - 1))
  }

  const handleSubmit = async () => {
    if (!validateStep(ngoProjectForm.step)) return
    
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      console.log('Submitting project data:', ngoProjectForm.data)
      console.log('Token:', token)
      await axios.post('http://localhost:5000/api/ngos/projects', ngoProjectForm.data, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      dispatch(clearNgoProjectForm())
      alert('Project submitted successfully!')
    } catch (error) {
      console.error('Error submitting project:', error)
      const errorMessage = error.response?.data?.errors?.[0]?.msg || error.response?.data?.message || 'Error submitting project. Please try again.'
      alert(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const renderStepContent = () => {
    switch (ngoProjectForm.step) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Project Information</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Project Title *</Label>
                  <Input
                    id="title"
                    value={ngoProjectForm.data.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className={errors.title ? 'border-red-500' : ''}
                  />
                  {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
                </div>

                <div>
                  <Label htmlFor="description">Project Description *</Label>
                  <textarea
                    id="description"
                    className={`w-full p-3 border border-input rounded-md resize-none ${errors.description ? 'border-red-500' : ''}`}
                    rows="4"
                    value={ngoProjectForm.data.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                  />
                  {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Select value={ngoProjectForm.data.category} onValueChange={(value) => handleInputChange('category', value)}>
                      <SelectTrigger className={errors.category ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="education">Education</SelectItem>
                        <SelectItem value="healthcare">Healthcare</SelectItem>
                        <SelectItem value="environment">Environment</SelectItem>
                        <SelectItem value="poverty">Poverty Alleviation</SelectItem>
                        <SelectItem value="disaster-relief">Disaster Relief</SelectItem>
                        <SelectItem value="animal-welfare">Animal Welfare</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}
                  </div>

                  <div>
                    <Label htmlFor="targetAmount">Target Amount *</Label>
                    <Input
                      id="targetAmount"
                      type="number"
                      min="1"
                      value={ngoProjectForm.data.targetAmount}
                      onChange={(e) => handleInputChange('targetAmount', e.target.value)}
                      className={errors.targetAmount ? 'border-red-500' : ''}
                    />
                    {errors.targetAmount && <p className="text-red-500 text-sm mt-1">{errors.targetAmount}</p>}
                  </div>

                  <div>
                    <Label htmlFor="beneficiaries">Number of Beneficiaries *</Label>
                    <Input
                      id="beneficiaries"
                      type="number"
                      min="1"
                      value={ngoProjectForm.data.beneficiaries}
                      onChange={(e) => handleInputChange('beneficiaries', e.target.value)}
                      className={errors.beneficiaries ? 'border-red-500' : ''}
                    />
                    {errors.beneficiaries && <p className="text-red-500 text-sm mt-1">{errors.beneficiaries}</p>}
                  </div>

                  <div>
                    <Label htmlFor="priority">Priority Level</Label>
                    <Select value={ngoProjectForm.data.priority} onValueChange={(value) => handleInputChange('priority', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Location & Timeline</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">Start Date *</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={ngoProjectForm.data.startDate}
                      onChange={(e) => handleInputChange('startDate', e.target.value)}
                      className={errors.startDate ? 'border-red-500' : ''}
                    />
                    {errors.startDate && <p className="text-red-500 text-sm mt-1">{errors.startDate}</p>}
                  </div>

                  <div>
                    <Label htmlFor="endDate">End Date *</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={ngoProjectForm.data.endDate}
                      onChange={(e) => handleInputChange('endDate', e.target.value)}
                      className={errors.endDate ? 'border-red-500' : ''}
                    />
                    {errors.endDate && <p className="text-red-500 text-sm mt-1">{errors.endDate}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="country">Country</Label>
                    <Input
                      id="country"
                      value={ngoProjectForm.data.location.country}
                      onChange={(e) => handleLocationChange('country', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="state">State/Province</Label>
                    <Input
                      id="state"
                      value={ngoProjectForm.data.location.state}
                      onChange={(e) => handleLocationChange('state', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={ngoProjectForm.data.location.city}
                      onChange={(e) => handleLocationChange('city', e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="lat">Latitude</Label>
                    <Input
                      id="lat"
                      type="number"
                      step="any"
                      value={ngoProjectForm.data.location.coordinates.lat}
                      onChange={(e) => handleCoordinatesChange('lat', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="lng">Longitude</Label>
                    <Input
                      id="lng"
                      type="number"
                      step="any"
                      value={ngoProjectForm.data.location.coordinates.lng}
                      onChange={(e) => handleCoordinatesChange('lng', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Budget & Impact</h3>
              
              {/* Budget Breakdown */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <Label className="text-base font-medium">Budget Breakdown</Label>
                  <Button type="button" onClick={addBudgetItem} size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Item
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {ngoProjectForm.data.budgetBreakdown.map((item, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 border rounded-lg">
                      <Input
                        placeholder="Category"
                        value={item.category}
                        onChange={(e) => updateBudgetItem(index, 'category', e.target.value)}
                      />
                      <Input
                        placeholder="Amount"
                        type="number"
                        value={item.amount}
                        onChange={(e) => updateBudgetItem(index, 'amount', e.target.value)}
                      />
                      <Input
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => updateBudgetItem(index, 'description', e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeBudgetItem(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Impact Metrics */}
              <div className="space-y-4">
                <Label className="text-base font-medium">Impact Metrics</Label>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Expected Outcomes</Label>
                    <Button type="button" onClick={() => addImpactMetric('expectedOutcomes')} size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add
                    </Button>
                  </div>
                  {ngoProjectForm.data.impactMetrics.expectedOutcomes.map((outcome, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <Input
                        value={outcome}
                        onChange={(e) => updateImpactMetric('expectedOutcomes', index, e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeImpactMetric('expectedOutcomes', index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Success Indicators</Label>
                    <Button type="button" onClick={() => addImpactMetric('successIndicators')} size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add
                    </Button>
                  </div>
                  {ngoProjectForm.data.impactMetrics.successIndicators.map((indicator, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <Input
                        value={indicator}
                        onChange={(e) => updateImpactMetric('successIndicators', index, e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeImpactMetric('successIndicators', index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Review Your Project</h3>
              <div className="bg-gray-50 p-6 rounded-lg space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-medium">Title:</p>
                    <p>{ngoProjectForm.data.title}</p>
                  </div>
                  <div>
                    <p className="font-medium">Category:</p>
                    <p className="capitalize">{ngoProjectForm.data.category}</p>
                  </div>
                  <div>
                    <p className="font-medium">Target Amount:</p>
                    <p>${ngoProjectForm.data.targetAmount}</p>
                  </div>
                  <div>
                    <p className="font-medium">Beneficiaries:</p>
                    <p>{ngoProjectForm.data.beneficiaries}</p>
                  </div>
                  <div>
                    <p className="font-medium">Start Date:</p>
                    <p>{ngoProjectForm.data.startDate}</p>
                  </div>
                  <div>
                    <p className="font-medium">End Date:</p>
                    <p>{ngoProjectForm.data.endDate}</p>
                  </div>
                </div>
                
                <div>
                  <p className="font-medium">Description:</p>
                  <p>{ngoProjectForm.data.description}</p>
                </div>

                {ngoProjectForm.data.budgetBreakdown.length > 0 && (
                  <div>
                    <p className="font-medium">Budget Breakdown:</p>
                    <div className="mt-2 space-y-2">
                      {ngoProjectForm.data.budgetBreakdown.map((item, index) => (
                        <div key={index} className="text-sm">
                          {item.category}: ${item.amount} - {item.description}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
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
        <h1 className="text-3xl font-bold text-gray-900">Submit Project</h1>
        <p className="text-gray-600">Create a new project for funding</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center space-x-4">
        {steps.map((step, index) => (
          <div key={index} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              ngoProjectForm.step > index + 1 ? 'bg-primary text-white' :
              ngoProjectForm.step === index + 1 ? 'bg-primary text-white' :
              'bg-gray-200 text-gray-600'
            }`}>
              {ngoProjectForm.step > index + 1 ? <Check className="h-4 w-4" /> : index + 1}
            </div>
            {index < steps.length - 1 && (
              <div className={`w-16 h-1 mx-2 ${
                ngoProjectForm.step > index + 1 ? 'bg-primary' : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{steps[ngoProjectForm.step - 1].title}</CardTitle>
          <CardDescription>{steps[ngoProjectForm.step - 1].description}</CardDescription>
        </CardHeader>
        <CardContent>
          {renderStepContent()}
          
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={ngoProjectForm.step === 1}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
            
            {ngoProjectForm.step < 4 ? (
              <Button onClick={handleNext}>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Project'}
                <Building2 className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default NgoProjectForm
