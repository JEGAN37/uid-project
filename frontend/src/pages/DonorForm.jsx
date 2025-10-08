import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateDonorForm, setDonorFormStep, clearDonorForm } from '../store/slices/formSlice'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Heart, ArrowLeft, ArrowRight, Check } from 'lucide-react'
import axios from 'axios'

const DonorForm = () => {
  const dispatch = useDispatch()
  const { donorForm } = useSelector((state) => state.form)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const steps = [
    { title: 'Personal Information', description: 'Tell us about yourself' },
    { title: 'Donation Details', description: 'Specify your donation' },
    { title: 'Payment Method', description: 'Choose payment option' },
    { title: 'Review & Submit', description: 'Review your information' }
  ]

  const handleInputChange = (field, value) => {
    dispatch(updateDonorForm({ [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleAddressChange = (field, value) => {
    dispatch(updateDonorForm({
      address: {
        ...donorForm.data.address,
        [field]: value
      }
    }))
  }

  const validateStep = (step) => {
    const newErrors = {}
    
    if (step === 1) {
      if (!donorForm.data.name) newErrors.name = 'Name is required'
      if (!donorForm.data.email) newErrors.email = 'Email is required'
      if (!donorForm.data.phone) newErrors.phone = 'Phone is required'
    }
    
    if (step === 2) {
      if (!donorForm.data.amount) newErrors.amount = 'Amount is required'
      if (!donorForm.data.cause) newErrors.cause = 'Cause is required'
    }
    
    if (step === 3) {
      if (!donorForm.data.paymentMethod) newErrors.paymentMethod = 'Payment method is required'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(donorForm.step)) {
      dispatch(setDonorFormStep(donorForm.step + 1))
    }
  }

  const handlePrevious = () => {
    dispatch(setDonorFormStep(donorForm.step - 1))
  }

  const handleSubmit = async () => {
    if (!validateStep(donorForm.step)) return
    
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      await axios.post('http://localhost:5000/api/donors/donate', {
        amount: parseFloat(donorForm.data.amount),
        cause: donorForm.data.cause,
        paymentMethod: donorForm.data.paymentMethod,
        isAnonymous: donorForm.data.isAnonymous,
        message: donorForm.data.message,
        currency: donorForm.data.currency
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      dispatch(clearDonorForm())
      alert('Donation submitted successfully!')
    } catch (error) {
      console.error('Error submitting donation:', error)
      alert('Error submitting donation. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const renderStepContent = () => {
    switch (donorForm.step) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={donorForm.data.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className={errors.name ? 'border-red-500' : ''}
                  />
                  {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                </div>

                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={donorForm.data.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className={errors.email ? 'border-red-500' : ''}
                  />
                  {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={donorForm.data.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className={errors.phone ? 'border-red-500' : ''}
                  />
                  {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <Label htmlFor="street">Street Address</Label>
                  <Input
                    id="street"
                    value={donorForm.data.address.street}
                    onChange={(e) => handleAddressChange('street', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={donorForm.data.address.city}
                    onChange={(e) => handleAddressChange('city', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="state">State/Province</Label>
                  <Input
                    id="state"
                    value={donorForm.data.address.state}
                    onChange={(e) => handleAddressChange('state', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="zipCode">ZIP/Postal Code</Label>
                  <Input
                    id="zipCode"
                    value={donorForm.data.address.zipCode}
                    onChange={(e) => handleAddressChange('zipCode', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={donorForm.data.address.country}
                    onChange={(e) => handleAddressChange('country', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Donation Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="amount">Donation Amount *</Label>
                  <Input
                    id="amount"
                    type="number"
                    min="1"
                    value={donorForm.data.amount}
                    onChange={(e) => handleInputChange('amount', e.target.value)}
                    className={errors.amount ? 'border-red-500' : ''}
                  />
                  {errors.amount && <p className="text-red-500 text-sm mt-1">{errors.amount}</p>}
                </div>

                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <Select value={donorForm.data.currency} onValueChange={(value) => handleInputChange('currency', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="GBP">GBP</SelectItem>
                      <SelectItem value="CAD">CAD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="cause">Cause/Category *</Label>
                  <Select value={donorForm.data.cause} onValueChange={(value) => handleInputChange('cause', value)}>
                    <SelectTrigger className={errors.cause ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select a cause" />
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
                  {errors.cause && <p className="text-red-500 text-sm mt-1">{errors.cause}</p>}
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="message">Message (Optional)</Label>
                  <textarea
                    id="message"
                    className="w-full p-3 border border-input rounded-md resize-none"
                    rows="3"
                    value={donorForm.data.message}
                    onChange={(e) => handleInputChange('message', e.target.value)}
                    placeholder="Add a personal message..."
                  />
                </div>

                <div className="md:col-span-2">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="isAnonymous"
                      checked={donorForm.data.isAnonymous}
                      onChange={(e) => handleInputChange('isAnonymous', e.target.checked)}
                      className="rounded"
                    />
                    <Label htmlFor="isAnonymous">Make this donation anonymous</Label>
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
              <h3 className="text-lg font-semibold mb-4">Payment Method</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="paymentMethod">Payment Method *</Label>
                  <Select value={donorForm.data.paymentMethod} onValueChange={(value) => handleInputChange('paymentMethod', value)}>
                    <SelectTrigger className={errors.paymentMethod ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="credit-card">Credit Card</SelectItem>
                      <SelectItem value="debit-card">Debit Card</SelectItem>
                      <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                      <SelectItem value="paypal">PayPal</SelectItem>
                      <SelectItem value="crypto">Cryptocurrency</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.paymentMethod && <p className="text-red-500 text-sm mt-1">{errors.paymentMethod}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="newsletter">Newsletter Subscription</Label>
                    <div className="flex items-center space-x-2 mt-2">
                      <input
                        type="checkbox"
                        id="newsletter"
                        checked={donorForm.data.newsletter}
                        onChange={(e) => handleInputChange('newsletter', e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor="newsletter">Subscribe to newsletter</Label>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="updates">Project Updates</Label>
                    <div className="flex items-center space-x-2 mt-2">
                      <input
                        type="checkbox"
                        id="updates"
                        checked={donorForm.data.updates}
                        onChange={(e) => handleInputChange('updates', e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor="updates">Receive project updates</Label>
                    </div>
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
              <h3 className="text-lg font-semibold mb-4">Review Your Donation</h3>
              <div className="bg-gray-50 p-6 rounded-lg space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-medium">Name:</p>
                    <p>{donorForm.data.name}</p>
                  </div>
                  <div>
                    <p className="font-medium">Email:</p>
                    <p>{donorForm.data.email}</p>
                  </div>
                  <div>
                    <p className="font-medium">Amount:</p>
                    <p>{donorForm.data.currency} {donorForm.data.amount}</p>
                  </div>
                  <div>
                    <p className="font-medium">Cause:</p>
                    <p className="capitalize">{donorForm.data.cause}</p>
                  </div>
                  <div>
                    <p className="font-medium">Payment Method:</p>
                    <p className="capitalize">{donorForm.data.paymentMethod}</p>
                  </div>
                  <div>
                    <p className="font-medium">Anonymous:</p>
                    <p>{donorForm.data.isAnonymous ? 'Yes' : 'No'}</p>
                  </div>
                </div>
                {donorForm.data.message && (
                  <div>
                    <p className="font-medium">Message:</p>
                    <p>{donorForm.data.message}</p>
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
        <h1 className="text-3xl font-bold text-gray-900">Make a Donation</h1>
        <p className="text-gray-600">Support causes that matter to you</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center space-x-4">
        {steps.map((step, index) => (
          <div key={index} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              donorForm.step > index + 1 ? 'bg-primary text-white' :
              donorForm.step === index + 1 ? 'bg-primary text-white' :
              'bg-gray-200 text-gray-600'
            }`}>
              {donorForm.step > index + 1 ? <Check className="h-4 w-4" /> : index + 1}
            </div>
            {index < steps.length - 1 && (
              <div className={`w-16 h-1 mx-2 ${
                donorForm.step > index + 1 ? 'bg-primary' : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{steps[donorForm.step - 1].title}</CardTitle>
          <CardDescription>{steps[donorForm.step - 1].description}</CardDescription>
        </CardHeader>
        <CardContent>
          {renderStepContent()}
          
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={donorForm.step === 1}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
            
            {donorForm.step < 4 ? (
              <Button onClick={handleNext}>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Donation'}
                <Heart className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default DonorForm
