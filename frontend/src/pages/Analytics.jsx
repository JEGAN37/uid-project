import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  BarChart,
  Bar,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts'
import { TrendingUp, Users, DollarSign, FileText } from 'lucide-react'
import axios from 'axios'

const Analytics = () => {
  const [analyticsData, setAnalyticsData] = useState({
    donations: { total: 0, totalAmount: 0 },
    distribution: [],
    trends: [],
    topDonors: [],
    categories: [],
    impactReports: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalyticsData()
  }, [])

  const fetchAnalyticsData = async () => {
    try {
      const token = localStorage.getItem('token')
      const headers = { Authorization: `Bearer ${token}` }
      
      // Fetch all analytics data in parallel
      const [
        overviewResponse,
        distributionResponse,
        trendsResponse,
        topDonorsResponse,
        categoriesResponse,
        impactReportsResponse
      ] = await Promise.all([
        axios.get('http://localhost:5000/api/analytics/overview', { headers }),
        axios.get('http://localhost:5000/api/analytics/donation-distribution', { headers }),
        axios.get('http://localhost:5000/api/analytics/monthly-trends', { headers }),
        axios.get('http://localhost:5000/api/analytics/top-donors', { headers }),
        axios.get('http://localhost:5000/api/analytics/project-categories', { headers }),
        axios.get('http://localhost:5000/api/analytics/impact-reports-status', { headers })
      ])
      
      const analyticsData = {
        donations: overviewResponse.data.donations || { total: 0, totalAmount: 0 },
        distribution: distributionResponse.data || [],
        trends: trendsResponse.data || [],
        topDonors: topDonorsResponse.data || [],
        categories: categoriesResponse.data || [],
        impactReports: impactReportsResponse.data || []
      }
      
      console.log('Analytics data fetched:', analyticsData)
      setAnalyticsData(analyticsData)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D']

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
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="text-gray-600">Comprehensive insights into donation impact</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Donations</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.donations?.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              ${(analyticsData.donations?.totalAmount || 0).toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Donors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.topDonors?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Active contributors
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Project Categories</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.categories?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Different causes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Impact Reports</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.impactReports?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Reports submitted
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donation Distribution Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Donation Distribution by Cause</CardTitle>
            <CardDescription>Breakdown of donations by category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analyticsData.distribution || []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="total"
                >
                  {(analyticsData.distribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Trends Line Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Donation Trends</CardTitle>
            <CardDescription>Donation amounts over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analyticsData.trends || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id.month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="total" stroke="#8884d8" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Donors Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Top Donors by Contribution</CardTitle>
            <CardDescription>Highest contributing donors</CardDescription>
          </CardHeader>
          <CardContent>
            {analyticsData.topDonors?.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analyticsData.topDonors.slice(0, 5)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="donorName" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="totalAmount" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-500">
                <div className="text-center">
                  <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No donor data available</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Impact Reports Status */}
        <Card>
          <CardHeader>
            <CardTitle>Impact Reports Status</CardTitle>
            <CardDescription>Distribution of report statuses</CardDescription>
          </CardHeader>
          <CardContent>
            {analyticsData.impactReports?.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analyticsData.impactReports}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ _id, count }) => `${_id}: ${count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {analyticsData.impactReports.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-500">
                <div className="text-center">
                  <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No impact reports available</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Project Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Project Categories Distribution</CardTitle>
          <CardDescription>Number of projects by category</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData.categories || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}

export default Analytics
