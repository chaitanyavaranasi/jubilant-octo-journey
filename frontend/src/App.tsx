import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Heart, MapPin, Phone, Calendar, PawPrint } from 'lucide-react'
import { toast } from 'sonner'

interface PetReport {
  id: string
  pet_name: string
  description: string
  last_known_location: string
  contact_info?: string
  pet_type?: string
  reported_at: string
  status: string
}

interface PetReportCreate {
  pet_name: string
  description: string
  last_known_location: string
  contact_info?: string
  pet_type?: string
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function App() {
  const [reports, setReports] = useState<PetReport[]>([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<PetReportCreate>({
    pet_name: '',
    description: '',
    last_known_location: '',
    contact_info: '',
    pet_type: ''
  })

  const fetchReports = async () => {
    try {
      const response = await fetch(`${API_URL}/api/pets/reports`)
      if (response.ok) {
        const data = await response.json()
        setReports(data)
      }
    } catch (error) {
      console.error('Error fetching reports:', error)
      toast.error('Failed to load pet reports')
    }
  }

  useEffect(() => {
    fetchReports()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/pets/report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        toast.success('Pet report submitted successfully!')
        setFormData({
          pet_name: '',
          description: '',
          last_known_location: '',
          contact_info: '',
          pet_type: ''
        })
        fetchReports()
      } else {
        toast.error('Failed to submit pet report')
      }
    } catch (error) {
      console.error('Error submitting report:', error)
      toast.error('Failed to submit pet report')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof PetReportCreate, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <PawPrint className="h-8 w-8 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-900">Sunset Heights Pet Watch</h1>
          </div>
          <p className="text-lg text-gray-600">Help reunite lost pets with their families in Houston</p>
        </div>

        <Tabs defaultValue="report" className="max-w-4xl mx-auto">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="report" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Report Lost Pet
            </TabsTrigger>
            <TabsTrigger value="view" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              View Reports ({reports.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="report">
            <Card>
              <CardHeader>
                <CardTitle>Report a Lost Pet</CardTitle>
                <CardDescription>
                  Please provide as much detail as possible to help others identify your pet
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="pet_name">Pet Name *</Label>
                      <Input
                        id="pet_name"
                        value={formData.pet_name}
                        onChange={(e) => handleInputChange('pet_name', e.target.value)}
                        placeholder="e.g., Buddy"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pet_type">Pet Type</Label>
                      <Select value={formData.pet_type} onValueChange={(value) => handleInputChange('pet_type', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select pet type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Dog">Dog</SelectItem>
                          <SelectItem value="Cat">Cat</SelectItem>
                          <SelectItem value="Bird">Bird</SelectItem>
                          <SelectItem value="Rabbit">Rabbit</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Describe your pet's appearance, breed, size, color, distinctive features, etc."
                      rows={4}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="last_known_location">Last Known Location *</Label>
                    <Input
                      id="last_known_location"
                      value={formData.last_known_location}
                      onChange={(e) => handleInputChange('last_known_location', e.target.value)}
                      placeholder="e.g., Sunset Heights Park, Houston"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact_info">Contact Information</Label>
                    <Input
                      id="contact_info"
                      value={formData.contact_info}
                      onChange={(e) => handleInputChange('contact_info', e.target.value)}
                      placeholder="Phone number or email"
                    />
                  </div>

                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? 'Submitting...' : 'Submit Pet Report'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="view">
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">Lost Pet Reports</h2>
                <p className="text-gray-600">Help these pets find their way home</p>
              </div>

              {reports.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                    <PawPrint className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No pet reports yet. Be the first to report a lost pet!</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {reports.map((report) => (
                    <Card key={report.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-xl">{report.pet_name}</CardTitle>
                          <Badge variant={report.status === 'missing' ? 'destructive' : 'default'}>
                            {report.status}
                          </Badge>
                        </div>
                        {report.pet_type && (
                          <CardDescription className="flex items-center gap-1">
                            <PawPrint className="h-4 w-4" />
                            {report.pet_type}
                          </CardDescription>
                        )}
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-gray-700">{report.description}</p>
                        
                        <div className="flex items-start gap-2 text-sm text-gray-600">
                          <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          <span>{report.last_known_location}</span>
                        </div>

                        {report.contact_info && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Phone className="h-4 w-4" />
                            <span>{report.contact_info}</span>
                          </div>
                        )}

                        <div className="flex items-center gap-2 text-sm text-gray-500 pt-2 border-t">
                          <Calendar className="h-4 w-4" />
                          <span>Reported {formatDate(report.reported_at)}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default App
