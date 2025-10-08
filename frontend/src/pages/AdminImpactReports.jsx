import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { FileText, CheckCircle, XCircle } from 'lucide-react'
import axios from 'axios'

const AdminImpactReports = () => {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get('http://localhost:5000/api/admin/impact-reports', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setReports(response.data.reports)
    } catch (error) {
      console.error('Error fetching reports:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReview = async (reportId, status) => {
    try {
      const token = localStorage.getItem('token')
      await axios.put(`http://localhost:5000/api/admin/impact-reports/${reportId}/review`, 
        { status }, 
        { headers: { Authorization: `Bearer ${token}` } }
      )
      fetchReports() // Refresh the list
    } catch (error) {
      console.error('Error updating report:', error)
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
        <h1 className="text-3xl font-bold text-gray-900">Impact Reports</h1>
        <p className="text-gray-600">Review NGO impact reports</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            All Impact Reports ({reports.length})
          </CardTitle>
          <CardDescription>
            Review and approve impact reports
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reports.map((report) => (
              <div key={report._id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <h3 className="font-medium">{report.reportTitle}</h3>
                  <p className="text-sm text-gray-600">{report.summary}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    <Badge variant={report.status === 'approved' ? "default" : report.status === 'rejected' ? "destructive" : "secondary"}>
                      {report.status}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      by {report.ngoId?.name || 'Unknown NGO'}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  {report.status === 'submitted' && (
                    <>
                      <Button 
                        size="sm" 
                        onClick={() => handleReview(report._id, 'approved')}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={() => handleReview(report._id, 'rejected')}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AdminImpactReports
