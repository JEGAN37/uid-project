import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Users, FileText, DollarSign, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react'
import axios from 'axios'

const AdminDashboard = () => {
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    users: { total: 0, donors: 0, ngos: 0, pendingApprovals: 0 },
    projects: { total: 0, pending: 0, active: 0 },
    donations: { total: 0, totalAmount: 0 },
    reports: { pending: 0 }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get('http://localhost:5000/api/admin/dashboard-stats', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleQuickAction = (action) => {
    switch (action) {
      case 'users':
        navigate('/admin/users')
        break
      case 'projects':
        navigate('/admin/projects')
        break
      case 'funds':
        navigate('/admin/fund-allocation')
        break
      case 'analytics':
        navigate('/analytics')
        break
      default:
        break
    }
  }

  const handleReview = (type) => {
    switch (type) {
      case 'ngo':
        navigate('/admin/users?filter=pending')
        break
      case 'projects':
        navigate('/admin/projects?filter=pending')
        break
      case 'reports':
        navigate('/admin/impact-reports?filter=pending')
        break
      default:
        break
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600">Overview of the donation impact platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.users.total}</div>
            <p className="text-xs text-muted-foreground">
              {stats.users.donors} donors, {stats.users.ngos} NGOs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Donations</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.donations.total}</div>
            <p className="text-xs text-muted-foreground">
              ${stats.donations.totalAmount.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.projects.active}</div>
            <p className="text-xs text-muted-foreground">
              {stats.projects.pending} pending approval
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Reports</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.reports.pending}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting review
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common administrative tasks
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button className="w-full justify-start" onClick={() => handleQuickAction('users')}>
              <Users className="mr-2 h-4 w-4" />
              Manage Users
            </Button>
            <Button className="w-full justify-start" onClick={() => handleQuickAction('projects')}>
              <FileText className="mr-2 h-4 w-4" />
              Review Projects
            </Button>
            <Button className="w-full justify-start" onClick={() => handleQuickAction('funds')}>
              <DollarSign className="mr-2 h-4 w-4" />
              Allocate Funds
            </Button>
            <Button className="w-full justify-start" onClick={() => handleQuickAction('analytics')}>
              <TrendingUp className="mr-2 h-4 w-4" />
              View Analytics
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pending Approvals</CardTitle>
            <CardDescription>
              Items requiring your attention
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                  <div>
                    <p className="font-medium">NGO Registrations</p>
                    <p className="text-sm text-gray-600">{stats.users.pendingApprovals} pending</p>
                  </div>
                </div>
                <Button size="sm" onClick={() => handleReview('ngo')}>Review</Button>
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Project Submissions</p>
                    <p className="text-sm text-gray-600">{stats.projects.pending} pending</p>
                  </div>
                </div>
                <Button size="sm" onClick={() => handleReview('projects')}>Review</Button>
              </div>

              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium">Impact Reports</p>
                    <p className="text-sm text-gray-600">{stats.reports.pending} pending</p>
                  </div>
                </div>
                <Button size="sm" onClick={() => handleReview('reports')}>Review</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default AdminDashboard
