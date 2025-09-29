import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Filter, Search, MapPin, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import RideCard from './RideCard';
import CreateRideModal from './CreateRideModal';

interface RidesListProps {
  showCreateButton?: boolean;
}

export default function RidesList({ showCreateButton = true }: RidesListProps) {
  const [filters, setFilters] = useState({
    fromLocation: '',
    toLocation: '',
    departureDate: '',
    minSeats: ''
  });
  
  const [showFilters, setShowFilters] = useState(false);

  // Fetch rides from API
  const { data: ridesData, isLoading, error } = useQuery({
    queryKey: ['/api/rides', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          if (key === 'minSeats') {
            params.append('availableSeats', value);
          } else if (key === 'departureDate') {
            params.append('departureDate', value);
          } else {
            params.append(key, value);
          }
        }
      });

      const response = await fetch(`/api/rides?${params}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch rides');
      }
      
      return response.json();
    },
  });

  const rides = ridesData || [];

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      fromLocation: '',
      toLocation: '',
      departureDate: '',
      minSeats: ''
    });
  };

  // Transform API data to match RideCard expected format
  const transformRide = (ride: any) => ({
    id: ride.id,
    driver: {
      name: `${ride.driver?.firstName || ''} ${ride.driver?.lastName || ''}`.trim() || 'Anonymous',
      avatar: ride.driver?.profileImageUrl || '/api/placeholder/40/40',
      rating: parseFloat(ride.driver?.averageRating || '0'),
      verified: ride.driver?.isUniversityVerified || false,
      ridesCompleted: ride.driver?.ridesCompleted || 0
    },
    from: ride.fromLocation,
    to: ride.toLocation,
    date: new Date(ride.departureTime).toLocaleDateString(),
    time: new Date(ride.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    price: parseFloat(ride.pricePerSeat),
    seatsAvailable: ride.availableSeats,
    totalSeats: ride.totalSeats,
    estimatedSavings: Math.round(parseFloat(ride.pricePerSeat) * 2.5) // Mock calculation
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Available Rides</h3>
          {showCreateButton && <CreateRideModal />}
        </div>
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                  <div className="h-3 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Available Rides</h3>
          {showCreateButton && <CreateRideModal />}
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground mb-4">Failed to load rides. Please try again.</p>
            <Button onClick={() => window.location.reload()}>Retry</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          Available Rides {rides.length > 0 && `(${rides.length})`}
        </h3>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            data-testid="button-toggle-filters"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
          {showCreateButton && <CreateRideModal />}
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">From</label>
                <div className="relative">
                  <MapPin className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Departure location"
                    value={filters.fromLocation}
                    onChange={(e) => handleFilterChange('fromLocation', e.target.value)}
                    className="pl-8"
                    data-testid="filter-from-location"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">To</label>
                <div className="relative">
                  <MapPin className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Destination"
                    value={filters.toLocation}
                    onChange={(e) => handleFilterChange('toLocation', e.target.value)}
                    className="pl-8"
                    data-testid="filter-to-location"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Date</label>
                <div className="relative">
                  <Calendar className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="date"
                    value={filters.departureDate}
                    onChange={(e) => handleFilterChange('departureDate', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="pl-8"
                    data-testid="filter-departure-date"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Min. Seats</label>
                <Select 
                  value={filters.minSeats} 
                  onValueChange={(value) => handleFilterChange('minSeats', value)}
                >
                  <SelectTrigger data-testid="filter-min-seats">
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Any</SelectItem>
                    <SelectItem value="1">1+ seats</SelectItem>
                    <SelectItem value="2">2+ seats</SelectItem>
                    <SelectItem value="3">3+ seats</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear All
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {rides.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-2">No rides found</h3>
            <p className="text-muted-foreground mb-4">
              {Object.values(filters).some(v => v) 
                ? "Try adjusting your search filters or create a new ride."
                : "Be the first to create a ride for your fellow students!"}
            </p>
            {showCreateButton && (
              <CreateRideModal 
                trigger={
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Ride
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {rides.map((ride: any) => (
            <RideCard key={ride.id} ride={transformRide(ride)} />
          ))}
        </div>
      )}
    </div>
  );
}