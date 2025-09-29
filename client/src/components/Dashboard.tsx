import { useState } from 'react';
import { Car, Plus, Filter, TrendingDown, Users, Shield, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import RideCard from './RideCard';
import RidesList from './RidesList';
import CreateRideModal from './CreateRideModal';
import { useTheme } from '../contexts/ThemeContext';
import { useQuery } from '@tanstack/react-query';
import heroImage from '@assets/generated_images/Student_carpooling_hero_illustration_194309d8.png';

export default function Dashboard() {
  const { universityName } = useTheme();
  const [activeTab, setActiveTab] = useState('find-rides');

  // TODO: remove mock functionality - replace with real data
  // Fetch real rides data
  const { data: ridesData, isLoading: ridesLoading } = useQuery({
    queryKey: ['/api/rides'],
    select: (data) => data.slice(0, 3), // Show only first 3 rides on dashboard
  });

  // Fetch real stats data  
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/stats'],
  });

  const stats = statsData ? [
    { 
      label: 'Total Savings', 
      value: `$${statsData.totalSavings || 0}`, 
      icon: TrendingDown, 
      color: 'text-chart-1' 
    },
    { 
      label: 'Rides Taken', 
      value: statsData.totalRides || 0, 
      icon: Car, 
      color: 'text-primary' 
    },
    { 
      label: 'Verified Drivers', 
      value: statsData.verifiedDrivers || 0, 
      icon: Shield, 
      color: 'text-chart-1' 
    },
    { 
      label: 'Active Students', 
      value: statsData.activeStudents || 0, 
      icon: Users, 
      color: 'text-muted-foreground' 
    }
  ] : [];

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
            <CreateRideModal 
              trigger={
                <Button data-testid="button-create-ride" className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Create a Ride
                </Button>
              } 
            />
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
          <RidesList />
        )}

        {activeTab === 'my-rides' && (
          <div>
            {ridesLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading your rides...</p>
              </div>
            ) : ridesData && ridesData.length > 0 ? (
              <div className="grid gap-4">
                {ridesData.map((ride) => (
                  <RideCard key={ride.id} ride={ride} />
                ))}
              </div>
            ) : (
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