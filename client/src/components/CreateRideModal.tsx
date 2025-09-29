import { useState } from 'react';
import { Plus, MapPin, Clock, Users, DollarSign } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isUnauthorizedError } from '@/lib/authUtils';

interface CreateRideModalProps {
  trigger?: React.ReactNode;
}

export default function CreateRideModal({ trigger }: CreateRideModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    fromLocation: '',
    toLocation: '',
    departureDate: '',
    departureTime: '',
    totalSeats: '3',
    pricePerSeat: '',
    notes: ''
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createRideMutation = useMutation({
    mutationFn: async (rideData: any) => {
      const response = await fetch('/api/rides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rideData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create ride');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Ride Created!",
        description: "Your ride has been posted. Students can now book seats.",
      });
      setIsOpen(false);
      setFormData({
        fromLocation: '',
        toLocation: '',
        departureDate: '',
        departureTime: '',
        totalSeats: '3',
        pricePerSeat: '',
        notes: ''
      });
      // Refresh rides list
      queryClient.invalidateQueries({ queryKey: ['/api/rides'] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }

      toast({
        title: "Failed to Create Ride",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.fromLocation || !formData.toLocation || !formData.departureDate || 
        !formData.departureTime || !formData.pricePerSeat) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    // Combine date and time
    const departureDateTime = new Date(`${formData.departureDate}T${formData.departureTime}`);
    
    // Check if date is in the future
    if (departureDateTime < new Date()) {
      toast({
        title: "Invalid Date",
        description: "Departure time must be in the future",
        variant: "destructive",
      });
      return;
    }

    const rideData = {
      fromLocation: formData.fromLocation,
      toLocation: formData.toLocation,
      departureTime: departureDateTime.toISOString(),
      totalSeats: parseInt(formData.totalSeats),
      pricePerSeat: parseFloat(formData.pricePerSeat),
      notes: formData.notes || null,
    };

    createRideMutation.mutate(rideData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button data-testid="button-create-ride-modal">
            <Plus className="h-4 w-4 mr-2" />
            Create Ride
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Create a New Ride
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Locations */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="from-location">
                <MapPin className="h-4 w-4 inline mr-1" />
                From
              </Label>
              <Input
                id="from-location"
                placeholder="Main Campus"
                value={formData.fromLocation}
                onChange={(e) => handleInputChange('fromLocation', e.target.value)}
                required
                data-testid="input-from-location"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="to-location">
                <MapPin className="h-4 w-4 inline mr-1" />
                To
              </Label>
              <Input
                id="to-location"
                placeholder="Downtown Mall"
                value={formData.toLocation}
                onChange={(e) => handleInputChange('toLocation', e.target.value)}
                required
                data-testid="input-to-location"
              />
            </div>
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="departure-date">
                <Clock className="h-4 w-4 inline mr-1" />
                Date
              </Label>
              <Input
                id="departure-date"
                type="date"
                value={formData.departureDate}
                onChange={(e) => handleInputChange('departureDate', e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                required
                data-testid="input-departure-date"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="departure-time">Time</Label>
              <Input
                id="departure-time"
                type="time"
                value={formData.departureTime}
                onChange={(e) => handleInputChange('departureTime', e.target.value)}
                required
                data-testid="input-departure-time"
              />
            </div>
          </div>

          {/* Seats and Price */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="total-seats">
                <Users className="h-4 w-4 inline mr-1" />
                Available Seats
              </Label>
              <Select 
                value={formData.totalSeats} 
                onValueChange={(value) => handleInputChange('totalSeats', value)}
              >
                <SelectTrigger data-testid="select-total-seats">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 seat</SelectItem>
                  <SelectItem value="2">2 seats</SelectItem>
                  <SelectItem value="3">3 seats</SelectItem>
                  <SelectItem value="4">4 seats</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="price-per-seat">
                <DollarSign className="h-4 w-4 inline mr-1" />
                Price per Seat ($)
              </Label>
              <Input
                id="price-per-seat"
                type="number"
                step="0.50"
                min="0.50"
                placeholder="5.00"
                value={formData.pricePerSeat}
                onChange={(e) => handleInputChange('pricePerSeat', e.target.value)}
                required
                data-testid="input-price-per-seat"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Meeting point, car details, contact preferences..."
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              className="resize-none"
              rows={3}
              data-testid="textarea-notes"
            />
          </div>

          {/* Submit */}
          <div className="flex gap-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createRideMutation.isPending}
              className="flex-1"
              data-testid="button-submit-create-ride"
            >
              {createRideMutation.isPending ? 'Creating...' : 'Create Ride'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}