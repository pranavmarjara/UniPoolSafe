import { Calendar, Clock, DollarSign, MapPin, Shield, User, Star } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface RideCardProps {
  ride: {
    id: string;
    driver: {
      name: string;
      avatar: string;
      rating: number;
      verified: boolean;
      ridesCompleted: number;
    };
    from: string;
    to: string;
    date: string;
    time: string;
    price: number;
    seatsAvailable: number;
    totalSeats: number;
    estimatedSavings: number;
  };
}

export default function RideCard({ ride }: RideCardProps) {
  const { toast } = useToast();
  
  const bookRide = useMutation({
    mutationFn: async ({ rideId, seatsBooked }: { rideId: string; seatsBooked: number }) => {
      return apiRequest(`/api/rides/${rideId}/book`, {
        method: 'POST',
        body: JSON.stringify({ seatsBooked }),
      });
    },
    onSuccess: () => {
      toast({
        title: 'Ride booked successfully!',
        description: 'Your booking has been confirmed. Check your messages for driver contact details.',
      });
      // Invalidate and refetch rides
      queryClient.invalidateQueries({ queryKey: ['/api/rides'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Booking failed',
        description: error?.message || 'Unable to book the ride. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleBookRide = () => {
    bookRide.mutate({ rideId: ride.id, seatsBooked: 1 });
  };

  const handleMessage = () => {
    console.log('Message driver clicked:', ride.driver.name);
  };

  return (
    <Card className="hover-elevate" data-testid={`card-ride-${ride.id}`}>
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={ride.driver.avatar} />
              <AvatarFallback>{ride.driver.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{ride.driver.name}</span>
                {ride.driver.verified && (
                  <Badge variant="secondary" className="text-xs gap-1">
                    <Shield className="h-3 w-3 text-chart-1" />
                    Verified
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span>{ride.driver.rating}</span>
                <span>•</span>
                <span>{ride.driver.ridesCompleted} rides</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">${ride.price}</div>
            <div className="text-xs text-muted-foreground">per person</div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-chart-1" />
            <span className="font-medium">From:</span>
            <span>{ride.from}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-destructive" />
            <span className="font-medium">To:</span>
            <span>{ride.to}</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>{ride.date}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>{ride.time}</span>
          </div>
          <div className="flex items-center gap-1">
            <User className="h-4 w-4 text-muted-foreground" />
            <span>{ride.seatsAvailable}/{ride.totalSeats} seats</span>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 bg-muted rounded-md">
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-chart-1" />
            <span className="text-sm font-medium">You save ${ride.estimatedSavings}</span>
          </div>
          <span className="text-xs text-muted-foreground">vs. bus/taxi</span>
        </div>
      </CardContent>

      <CardFooter className="flex gap-2">
        <Button 
          variant="outline" 
          className="flex-1" 
          onClick={handleMessage}
          data-testid={`button-message-${ride.id}`}
        >
          Message
        </Button>
        <Button 
          className="flex-1" 
          onClick={handleBookRide}
          disabled={bookRide.isPending}
          data-testid={`button-book-${ride.id}`}
        >
          {bookRide.isPending ? 'Booking...' : 'Book Ride'}
        </Button>
      </CardFooter>
    </Card>
  );
}