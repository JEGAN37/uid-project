import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Building2, FileText, DollarSign, TrendingUp, Plus, CheckCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const NgoDashboard = () => {
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    totalReports: 0,
    totalFunding: 0,
    projectStats: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNgoStats()
  }, [])

  const fetchNgoStats = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get('http://localhost:5000/api/ngos/dashboard-stats', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching NGO stats:', error)
    } finally {
      setLoading(false)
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
        <h1 className="text-3xl font-bold text-gray-900">NGO Dashboard</h1>
        <p className="text-gray-600">Manage your projects and track impact</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProjects}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeProjects} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Funding</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalFunding.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Received funding
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Impact Reports</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalReports}</div>
            <p className="text-xs text-muted-foreground">
              Reports submitted
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Impact Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">A+</div>
            <p className="text-xs text-muted-foreground">
              Based on your impact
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
              Manage your organization
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link to="/forms/ngo-project">
              <Button className="w-full justify-start">
                <Plus className="mr-2 h-4 w-4" />
                Submit New Project
              </Button>
            </Link>
            <Link to="/forms/ngo-impact-report">
              <Button className="w-full justify-start">
                <FileText className="mr-2 h-4 w-4" />
                Submit Impact Report
              </Button>
            </Link>
            <Button className="w-full justify-start">
              <Building2 className="mr-2 h-4 w-4" />
              View My Projects
            </Button>
            <Button className="w-full justify-start">
              <TrendingUp className="mr-2 h-4 w-4" />
              View Analytics
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Project Status</CardTitle>
            <CardDescription>
              Overview of your projects
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.projectStats.map((stat, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      stat._id === 'active' ? 'bg-green-500' :
                      stat._id === 'pending' ? 'bg-yellow-500' :
                      stat._id === 'approved' ? 'bg-blue-500' :
                      'bg-gray-500'
                    }`}></div>
                    <span className="capitalize">{stat._id}</span>
                  </div>
                  <span className="font-medium">{stat.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            Latest updates on your projects
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-lg">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Project Approved</p>
                <p className="text-sm text-gray-600">Education Initiative • 3 days ago</p>
              </div>
              <span className="text-green-600 font-medium">Active</span>
            </div>

            <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-lg">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Funding Received</p>
                <p className="text-sm text-gray-600">$2,500 for Healthcare Project • 1 week ago</p>
              </div>
              <span className="text-blue-600 font-medium">Completed</span>
            </div>

            <div className="flex items-center space-x-4 p-4 bg-yellow-50 rounded-lg">
              <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                <FileText className="h-5 w-5 text-yellow-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Impact Report Due</p>
                <p className="text-sm text-gray-600">Environment Project • Due in 5 days</p>
              </div>
              <span className="text-yellow-600 font-medium">Pending</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default NgoDashboard
