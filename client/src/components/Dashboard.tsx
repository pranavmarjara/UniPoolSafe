import { useState } from 'react';
import { Car, Plus, Filter, TrendingDown, Users, Shield, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import RideCard from './RideCard';
import { useTheme } from '../contexts/ThemeContext';
import heroImage from '@assets/generated_images/Student_carpooling_hero_illustration_194309d8.png';

export default function Dashboard() {
  const { universityName } = useTheme();
  const [activeTab, setActiveTab] = useState('find-rides');

  // TODO: remove mock functionality - replace with real data
  const mockRides = [
    {
      id: '1',
      driver: {
        name: 'Sarah Chen',
        avatar: '/api/placeholder/40/40',
        rating: 4.8,
        verified: true,
        ridesCompleted: 47
      },
      from: 'Main Campus',
      to: 'Downtown Mall',
      date: 'Today',
      time: '3:30 PM',
      price: 5,
      seatsAvailable: 2,
      totalSeats: 3,
      estimatedSavings: 12
    },
    {
      id: '2',
      driver: {
        name: 'Mike Johnson',
        avatar: '/api/placeholder/40/40',
        rating: 4.9,
        verified: true,
        ridesCompleted: 123
      },
      from: 'North Campus',
      to: 'City Center',
      date: 'Tomorrow',
      time: '8:00 AM',
      price: 7,
      seatsAvailable: 1,
      totalSeats: 4,
      estimatedSavings: 15
    },
    {
      id: '3',
      driver: {
        name: 'Emma Davis',
        avatar: '/api/placeholder/40/40',
        rating: 4.7,
        verified: true,
        ridesCompleted: 89
      },
      from: 'Main Campus',
      to: 'Airport',
      date: 'Dec 20',
      time: '6:00 AM',
      price: 15,
      seatsAvailable: 3,
      totalSeats: 4,
      estimatedSavings: 35
    }
  ];

  const stats = [
    { label: 'Total Savings', value: '$347', icon: TrendingDown, color: 'text-chart-1' },
    { label: 'Rides Taken', value: '23', icon: Car, color: 'text-primary' },
    { label: 'Verified Drivers', value: '156', icon: Shield, color: 'text-chart-1' },
    { label: 'Active Students', value: '1,243', icon: Users, color: 'text-muted-foreground' }
  ];

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <Card className="overflow-hidden">
        <div 
          className="relative h-48 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent flex items-center justify-between p-6"
          style={{ 
            backgroundImage: `linear-gradient(rgba(var(--primary), 0.1), rgba(var(--primary), 0.05)), url(${heroImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="space-y-2 text-foreground">
            <h2 className="text-2xl font-bold">
              Welcome to {universityName} CarPool
            </h2>
            <p className="text-muted-foreground max-w-md">
              Safe, verified student rides. Save money while building community with your fellow students.
            </p>
            <Button data-testid="button-create-ride" className="mt-4">
              <Plus className="h-4 w-4 mr-2" />
              Create a Ride
            </Button>
          </div>
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="hover-elevate">
            <CardContent className="p-6">
              <div className="flex items-center gap-2">
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2">
        <Button
          variant={activeTab === 'find-rides' ? 'default' : 'outline'}
          onClick={() => setActiveTab('find-rides')}
          data-testid="tab-find-rides"
        >
          Find Rides
        </Button>
        <Button
          variant={activeTab === 'my-rides' ? 'default' : 'outline'}
          onClick={() => setActiveTab('my-rides')}
          data-testid="tab-my-rides"
        >
          My Rides
        </Button>
        <Button
          variant={activeTab === 'history' ? 'default' : 'outline'}
          onClick={() => setActiveTab('history')}
          data-testid="tab-history"
        >
          History
        </Button>
      </div>

      {/* Content Area */}
      <div className="space-y-4">
        {activeTab === 'find-rides' && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Available Rides</h3>
              <Button variant="outline" size="sm" data-testid="button-filter">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
            <div className="grid gap-4">
              {mockRides.map((ride) => (
                <RideCard key={ride.id} ride={ride} />
              ))}
            </div>
          </>
        )}

        {activeTab === 'my-rides' && (
          <div className="text-center py-12">
            <Car className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Active Rides</h3>
            <p className="text-muted-foreground mb-4">
              You don't have any active rides. Create or join a ride to get started!
            </p>
            <Button data-testid="button-create-first-ride">
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Ride
            </Button>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-chart-1"></div>
                  <div>
                    <p className="font-medium">Main Campus → Downtown</p>
                    <p className="text-sm text-muted-foreground">Dec 15, 2024 • with Mike Johnson</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">$5.00</p>
                  <Badge variant="secondary" className="text-xs">Completed</Badge>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-chart-1"></div>
                  <div>
                    <p className="font-medium">North Campus → Airport</p>
                    <p className="text-sm text-muted-foreground">Dec 12, 2024 • with Sarah Chen</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">$15.00</p>
                  <Badge variant="secondary" className="text-xs">Completed</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}