import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateNgoImpactReportForm, setNgoImpactReportFormStep, clearNgoImpactReportForm } from '../store/slices/formSlice'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { FileText, ArrowLeft, ArrowRight, Check, Plus, Trash2 } from 'lucide-react'
import axios from 'axios'

const NgoImpactReportForm = () => {
  const dispatch = useDispatch()
  const { ngoImpactReportForm } = useSelector((state) => state.form)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [projects, setProjects] = useState([])

  const steps = [
    { title: 'Report Information', description: 'Basic report details' },
    { title: 'Achievements & Impact', description: 'What was accomplished' },
    { title: 'Stories & Media', description: 'Share success stories' },
    { title: 'Financial & Analysis', description: 'Financial report and lessons' },
    { title: 'Review & Submit', description: 'Review your report' }
  ]

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get('http://localhost:5000/api/ngos/projects', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setProjects(response.data.projects)
    } catch (error) {
      console.error('Error fetching projects:', error)
    }
  }

  const handleInputChange = (field, value) => {
    dispatch(updateNgoImpactReportForm({ [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handlePeriodChange = (field, value) => {
    dispatch(updateNgoImpactReportForm({
      reportingPeriod: {
        ...ngoImpactReportForm.data.reportingPeriod,
        [field]: value
      }
    }))
  }

  const handleFinancialChange = (field, value) => {
    dispatch(updateNgoImpactReportForm({
      financialReport: {
        ...ngoImpactReportForm.data.financialReport,
        [field]: value
      }
    }))
  }

  const addOutcome = () => {
    const newOutcome = { metric: '', target: '', achieved: '', unit: '' }
    dispatch(updateNgoImpactReportForm({
      outcomes: [...ngoImpactReportForm.data.outcomes, newOutcome]
    }))
  }

  const updateOutcome = (index, field, value) => {
    const updated = [...ngoImpactReportForm.data.outcomes]
    updated[index] = { ...updated[index], [field]: value }
    dispatch(updateNgoImpactReportForm({ outcomes: updated }))
  }

  const removeOutcome = (index) => {
    const updated = ngoImpactReportForm.data.outcomes.filter((_, i) => i !== index)
    dispatch(updateNgoImpactReportForm({ outcomes: updated }))
  }

  const addStory = () => {
    const newStory = { title: '', description: '', beneficiaryName: '', age: '', location: '' }
    dispatch(updateNgoImpactReportForm({
      stories: [...ngoImpactReportForm.data.stories, newStory]
    }))
  }

  const updateStory = (index, field, value) => {
    const updated = [...ngoImpactReportForm.data.stories]
    updated[index] = { ...updated[index], [field]: value }
    dispatch(updateNgoImpactReportForm({ stories: updated }))
  }

  const removeStory = (index) => {
    const updated = ngoImpactReportForm.data.stories.filter((_, i) => i !== index)
    dispatch(updateNgoImpactReportForm({ stories: updated }))
  }

  const addExpense = () => {
    const newExpense = { category: '', amount: '', description: '' }
    dispatch(updateNgoImpactReportForm({
      financialReport: {
        ...ngoImpactReportForm.data.financialReport,
        expenseBreakdown: [...ngoImpactReportForm.data.financialReport.expenseBreakdown, newExpense]
      }
    }))
  }

  const updateExpense = (index, field, value) => {
    const updated = [...ngoImpactReportForm.data.financialReport.expenseBreakdown]
    updated[index] = { ...updated[index], [field]: value }
    dispatch(updateNgoImpactReportForm({
      financialReport: {
        ...ngoImpactReportForm.data.financialReport,
        expenseBreakdown: updated
      }
    }))
  }

  const removeExpense = (index) => {
    const updated = ngoImpactReportForm.data.financialReport.expenseBreakdown.filter((_, i) => i !== index)
    dispatch(updateNgoImpactReportForm({
      financialReport: {
        ...ngoImpactReportForm.data.financialReport,
        expenseBreakdown: updated
      }
    }))
  }

  const validateStep = (step) => {
    const newErrors = {}
    
    if (step === 1) {
      if (!ngoImpactReportForm.data.projectId) newErrors.projectId = 'Project is required'
      if (!ngoImpactReportForm.data.reportTitle) newErrors.reportTitle = 'Report title is required'
      if (!ngoImpactReportForm.data.reportingPeriod.startDate) newErrors.startDate = 'Start date is required'
      if (!ngoImpactReportForm.data.reportingPeriod.endDate) newErrors.endDate = 'End date is required'
    }
    
    if (step === 2) {
      if (!ngoImpactReportForm.data.achievements) newErrors.achievements = 'Achievements are required'
      if (!ngoImpactReportForm.data.challenges) newErrors.challenges = 'Challenges are required'
      if (!ngoImpactReportForm.data.beneficiariesReached) newErrors.beneficiariesReached = 'Beneficiaries reached is required'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(ngoImpactReportForm.step)) {
      dispatch(setNgoImpactReportFormStep(ngoImpactReportForm.step + 1))
    }
  }

  const handlePrevious = () => {
    dispatch(setNgoImpactReportFormStep(ngoImpactReportForm.step - 1))
  }

  const handleSubmit = async () => {
    if (!validateStep(ngoImpactReportForm.step)) return
    
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      await axios.post('http://localhost:5000/api/ngos/impact-reports', ngoImpactReportForm.data, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      dispatch(clearNgoImpactReportForm())
      alert('Impact report submitted successfully!')
    } catch (error) {
      console.error('Error submitting report:', error)
      alert('Error submitting report. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const renderStepContent = () => {
    switch (ngoImpactReportForm.step) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Report Information</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="projectId">Project *</Label>
                  <Select 
                    value={ngoImpactReportForm.data.projectId} 
                    onValueChange={(value) => handleInputChange('projectId', value)}
                  >
                    <SelectTrigger className={errors.projectId ? 'border-red-500' : ''}>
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
                  {errors.projectId && <p className="text-red-500 text-sm mt-1">{errors.projectId}</p>}
                </div>

                <div>
                  <Label htmlFor="reportTitle">Report Title *</Label>
                  <Input
                    id="reportTitle"
                    value={ngoImpactReportForm.data.reportTitle}
                    onChange={(e) => handleInputChange('reportTitle', e.target.value)}
                    className={errors.reportTitle ? 'border-red-500' : ''}
                  />
                  {errors.reportTitle && <p className="text-red-500 text-sm mt-1">{errors.reportTitle}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">Reporting Period Start *</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={ngoImpactReportForm.data.reportingPeriod.startDate}
                      onChange={(e) => handlePeriodChange('startDate', e.target.value)}
                      className={errors.startDate ? 'border-red-500' : ''}
                    />
                    {errors.startDate && <p className="text-red-500 text-sm mt-1">{errors.startDate}</p>}
                  </div>

                  <div>
                    <Label htmlFor="endDate">Reporting Period End *</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={ngoImpactReportForm.data.reportingPeriod.endDate}
                      onChange={(e) => handlePeriodChange('endDate', e.target.value)}
                      className={errors.endDate ? 'border-red-500' : ''}
                    />
                    {errors.endDate && <p className="text-red-500 text-sm mt-1">{errors.endDate}</p>}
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
              <h3 className="text-lg font-semibold mb-4">Achievements & Impact</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="achievements">Achievements *</Label>
                  <textarea
                    id="achievements"
                    className={`w-full p-3 border border-input rounded-md resize-none ${errors.achievements ? 'border-red-500' : ''}`}
                    rows="4"
                    value={ngoImpactReportForm.data.achievements}
                    onChange={(e) => handleInputChange('achievements', e.target.value)}
                  />
                  {errors.achievements && <p className="text-red-500 text-sm mt-1">{errors.achievements}</p>}
                </div>

                <div>
                  <Label htmlFor="challenges">Challenges Faced *</Label>
                  <textarea
                    id="challenges"
                    className={`w-full p-3 border border-input rounded-md resize-none ${errors.challenges ? 'border-red-500' : ''}`}
                    rows="4"
                    value={ngoImpactReportForm.data.challenges}
                    onChange={(e) => handleInputChange('challenges', e.target.value)}
                  />
                  {errors.challenges && <p className="text-red-500 text-sm mt-1">{errors.challenges}</p>}
                </div>

                <div>
                  <Label htmlFor="beneficiariesReached">Beneficiaries Reached *</Label>
                  <Input
                    id="beneficiariesReached"
                    type="number"
                    min="0"
                    value={ngoImpactReportForm.data.beneficiariesReached}
                    onChange={(e) => handleInputChange('beneficiariesReached', e.target.value)}
                    className={errors.beneficiariesReached ? 'border-red-500' : ''}
                  />
                  {errors.beneficiariesReached && <p className="text-red-500 text-sm mt-1">{errors.beneficiariesReached}</p>}
                </div>

                {/* Outcomes */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Label className="text-base font-medium">Outcomes & Metrics</Label>
                    <Button type="button" onClick={addOutcome} size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Outcome
                    </Button>
                  </div>
                  
                  <div className="space-y-3">
                    {ngoImpactReportForm.data.outcomes.map((outcome, index) => (
                      <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-3 p-3 border rounded-lg">
                        <Input
                          placeholder="Metric"
                          value={outcome.metric}
                          onChange={(e) => updateOutcome(index, 'metric', e.target.value)}
                        />
                        <Input
                          placeholder="Target"
                          type="number"
                          value={outcome.target}
                          onChange={(e) => updateOutcome(index, 'target', e.target.value)}
                        />
                        <Input
                          placeholder="Achieved"
                          type="number"
                          value={outcome.achieved}
                          onChange={(e) => updateOutcome(index, 'achieved', e.target.value)}
                        />
                        <Input
                          placeholder="Unit"
                          value={outcome.unit}
                          onChange={(e) => updateOutcome(index, 'unit', e.target.value)}
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeOutcome(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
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
              <h3 className="text-lg font-semibold mb-4">Stories & Media</h3>
              
              {/* Success Stories */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <Label className="text-base font-medium">Success Stories</Label>
                  <Button type="button" onClick={addStory} size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Story
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {ngoImpactReportForm.data.stories.map((story, index) => (
                    <div key={index} className="p-4 border rounded-lg space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Input
                          placeholder="Story Title"
                          value={story.title}
                          onChange={(e) => updateStory(index, 'title', e.target.value)}
                        />
                        <Input
                          placeholder="Beneficiary Name"
                          value={story.beneficiaryName}
                          onChange={(e) => updateStory(index, 'beneficiaryName', e.target.value)}
                        />
                        <Input
                          placeholder="Age"
                          type="number"
                          value={story.age}
                          onChange={(e) => updateStory(index, 'age', e.target.value)}
                        />
                        <Input
                          placeholder="Location"
                          value={story.location}
                          onChange={(e) => updateStory(index, 'location', e.target.value)}
                        />
                      </div>
                      <textarea
                        placeholder="Story Description"
                        className="w-full p-3 border border-input rounded-md resize-none"
                        rows="3"
                        value={story.description}
                        onChange={(e) => updateStory(index, 'description', e.target.value)}
                      />
                      <div className="flex justify-end">
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeStory(index)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Remove Story
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Media Upload Placeholders */}
              <div className="space-y-4">
                <div>
                  <Label>Photos (Upload functionality would be implemented here)</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <p className="text-gray-500">Photo upload functionality would be implemented here</p>
                  </div>
                </div>

                <div>
                  <Label>Videos (Upload functionality would be implemented here)</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <p className="text-gray-500">Video upload functionality would be implemented here</p>
                  </div>
                </div>

                <div>
                  <Label>Documents (Upload functionality would be implemented here)</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <p className="text-gray-500">Document upload functionality would be implemented here</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Financial Report & Analysis</h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="totalSpent">Total Spent</Label>
                    <Input
                      id="totalSpent"
                      type="number"
                      min="0"
                      step="0.01"
                      value={ngoImpactReportForm.data.financialReport.totalSpent}
                      onChange={(e) => handleFinancialChange('totalSpent', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="remainingBudget">Remaining Budget</Label>
                    <Input
                      id="remainingBudget"
                      type="number"
                      min="0"
                      step="0.01"
                      value={ngoImpactReportForm.data.financialReport.remainingBudget}
                      onChange={(e) => handleFinancialChange('remainingBudget', e.target.value)}
                    />
                  </div>
                </div>

                {/* Expense Breakdown */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Label className="text-base font-medium">Expense Breakdown</Label>
                    <Button type="button" onClick={addExpense} size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Expense
                    </Button>
                  </div>
                  
                  <div className="space-y-3">
                    {ngoImpactReportForm.data.financialReport.expenseBreakdown.map((expense, index) => (
                      <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 border rounded-lg">
                        <Input
                          placeholder="Category"
                          value={expense.category}
                          onChange={(e) => updateExpense(index, 'category', e.target.value)}
                        />
                        <Input
                          placeholder="Amount"
                          type="number"
                          step="0.01"
                          value={expense.amount}
                          onChange={(e) => updateExpense(index, 'amount', e.target.value)}
                        />
                        <Input
                          placeholder="Description"
                          value={expense.description}
                          onChange={(e) => updateExpense(index, 'description', e.target.value)}
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeExpense(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="lessonsLearned">Lessons Learned</Label>
                  <textarea
                    id="lessonsLearned"
                    className="w-full p-3 border border-input rounded-md resize-none"
                    rows="3"
                    value={ngoImpactReportForm.data.lessonsLearned}
                    onChange={(e) => handleInputChange('lessonsLearned', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="recommendations">Recommendations</Label>
                  <textarea
                    id="recommendations"
                    className="w-full p-3 border border-input rounded-md resize-none"
                    rows="3"
                    value={ngoImpactReportForm.data.recommendations}
                    onChange={(e) => handleInputChange('recommendations', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="nextSteps">Next Steps</Label>
                  <textarea
                    id="nextSteps"
                    className="w-full p-3 border border-input rounded-md resize-none"
                    rows="3"
                    value={ngoImpactReportForm.data.nextSteps}
                    onChange={(e) => handleInputChange('nextSteps', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        )

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Review Your Report</h3>
              <div className="bg-gray-50 p-6 rounded-lg space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-medium">Project:</p>
                    <p>{projects.find(p => p._id === ngoImpactReportForm.data.projectId)?.title || 'Unknown'}</p>
                  </div>
                  <div>
                    <p className="font-medium">Report Title:</p>
                    <p>{ngoImpactReportForm.data.reportTitle}</p>
                  </div>
                  <div>
                    <p className="font-medium">Reporting Period:</p>
                    <p>{ngoImpactReportForm.data.reportingPeriod.startDate} to {ngoImpactReportForm.data.reportingPeriod.endDate}</p>
                  </div>
                  <div>
                    <p className="font-medium">Beneficiaries Reached:</p>
                    <p>{ngoImpactReportForm.data.beneficiariesReached}</p>
                  </div>
                </div>
                
                <div>
                  <p className="font-medium">Achievements:</p>
                  <p>{ngoImpactReportForm.data.achievements}</p>
                </div>

                <div>
                  <p className="font-medium">Challenges:</p>
                  <p>{ngoImpactReportForm.data.challenges}</p>
                </div>

                {ngoImpactReportForm.data.outcomes.length > 0 && (
                  <div>
                    <p className="font-medium">Outcomes:</p>
                    <div className="mt-2 space-y-2">
                      {ngoImpactReportForm.data.outcomes.map((outcome, index) => (
                        <div key={index} className="text-sm">
                          {outcome.metric}: {outcome.achieved}/{outcome.target} {outcome.unit}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {ngoImpactReportForm.data.stories.length > 0 && (
                  <div>
                    <p className="font-medium">Success Stories:</p>
                    <div className="mt-2 space-y-2">
                      {ngoImpactReportForm.data.stories.map((story, index) => (
                        <div key={index} className="text-sm">
                          <strong>{story.title}</strong> - {story.beneficiaryName}, {story.age} years old, {story.location}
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
        <h1 className="text-3xl font-bold text-gray-900">Impact Report</h1>
        <p className="text-gray-600">Share the impact of your project</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center space-x-4">
        {steps.map((step, index) => (
          <div key={index} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              ngoImpactReportForm.step > index + 1 ? 'bg-primary text-white' :
              ngoImpactReportForm.step === index + 1 ? 'bg-primary text-white' :
              'bg-gray-200 text-gray-600'
            }`}>
              {ngoImpactReportForm.step > index + 1 ? <Check className="h-4 w-4" /> : index + 1}
            </div>
            {index < steps.length - 1 && (
              <div className={`w-16 h-1 mx-2 ${
                ngoImpactReportForm.step > index + 1 ? 'bg-primary' : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{steps[ngoImpactReportForm.step - 1].title}</CardTitle>
          <CardDescription>{steps[ngoImpactReportForm.step - 1].description}</CardDescription>
        </CardHeader>
        <CardContent>
          {renderStepContent()}
          
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={ngoImpactReportForm.step === 1}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
            
            {ngoImpactReportForm.step < 5 ? (
              <Button onClick={handleNext}>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Report'}
                <FileText className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default NgoImpactReportForm
