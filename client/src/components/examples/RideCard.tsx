import RideCard from '../RideCard';

export default function RideCardExample() {
  const mockRide = {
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
  };

  return (
    <div className="max-w-md">
      <RideCard ride={mockRide} />
    </div>
  );
}