import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { FileText, CheckCircle, XCircle, Clock } from 'lucide-react'
import axios from 'axios'

const AdminProjects = () => {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get('http://localhost:5000/api/admin/projects', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setProjects(response.data.projects)
    } catch (error) {
      console.error('Error fetching projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (projectId, status) => {
    try {
      const token = localStorage.getItem('token')
      await axios.put(`http://localhost:5000/api/admin/projects/${projectId}/approve`, 
        { status }, 
        { headers: { Authorization: `Bearer ${token}` } }
      )
      fetchProjects() // Refresh the list
    } catch (error) {
      console.error('Error updating project:', error)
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
        <h1 className="text-3xl font-bold text-gray-900">Project Management</h1>
        <p className="text-gray-600">Review and approve NGO project submissions</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            All Projects ({projects.length})
          </CardTitle>
          <CardDescription>
            Review and approve project submissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {projects.map((project) => (
              <div key={project._id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <h3 className="font-medium">{project.title}</h3>
                  <p className="text-sm text-gray-600">{project.description}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    <Badge variant="outline">{project.category}</Badge>
                    <Badge variant={project.status === 'approved' ? "default" : project.status === 'rejected' ? "destructive" : "secondary"}>
                      {project.status}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      by {project.ngoId?.name || 'Unknown NGO'}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  {project.status === 'pending' && (
                    <>
                      <Button 
                        size="sm" 
                        onClick={() => handleApprove(project._id, 'approved')}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={() => handleApprove(project._id, 'rejected')}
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

export default AdminProjects
