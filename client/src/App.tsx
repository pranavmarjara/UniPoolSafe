import { useState } from 'react';
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "./contexts/ThemeContext";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import SettingsPanel from "./components/SettingsPanel";
import SafetyBadge, { SafetySummary } from "./components/SafetyBadge";
import RideCard from "./components/RideCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, History, Car, Plus } from 'lucide-react';
import { Button } from "@/components/ui/button";

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // TODO: remove mock functionality - replace with real data
  const mockUserStats = {
    verified: true,
    rating: 4.8,
    ridesCompleted: 23,
    safetyScore: 98
  };

  const mockRide = {
    id: '1',
    driver: {
      name: 'Alex Thompson',
      avatar: '/api/placeholder/40/40',
      rating: 4.9,
      verified: true,
      ridesCompleted: 156
    },
    from: 'Engineering Building',
    to: 'Student Union',
    date: 'Tomorrow',
    time: '9:00 AM',
    price: 3,
    seatsAvailable: 2,
    totalSeats: 4,
    estimatedSavings: 8
  };

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      
      case 'find-rides':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Find Rides</h2>
              <Button data-testid="button-create-ride-find">
                <Plus className="h-4 w-4 mr-2" />
                Create Ride
              </Button>
            </div>
            <div className="grid gap-4 max-w-4xl">
              <RideCard ride={mockRide} />
              <RideCard ride={{
                ...mockRide,
                id: '2',
                driver: {
                  name: 'Emma Rodriguez',
                  avatar: '/api/placeholder/40/40',
                  rating: 4.7,
                  verified: true,
                  ridesCompleted: 89
                },
                from: 'Main Campus',
                to: 'Airport',
                time: '2:00 PM',
                price: 18,
                estimatedSavings: 42
              }} />
            </div>
          </div>
        );

      case 'messages':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Messages</h2>
            <div className="space-y-4 max-w-2xl">
              <Card className="hover-elevate">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                        <span className="text-primary-foreground font-medium">SJ</span>
                      </div>
                      <div>
                        <p className="font-medium">Sarah Johnson</p>
                        <p className="text-sm text-muted-foreground">Campus → Downtown ride</p>
                      </div>
                    </div>
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm">Hey! I'll be at the pickup spot in 5 minutes. Look for the blue Honda Civic.</p>
                  <p className="text-xs text-muted-foreground mt-2">2 minutes ago</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                      <span className="text-muted-foreground font-medium">MK</span>
                    </div>
                    <div>
                      <p className="font-medium">Mike Kumar</p>
                      <p className="text-sm text-muted-foreground">Airport ride tomorrow</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm">Thanks for booking! Don't forget we're leaving at 6 AM sharp.</p>
                  <p className="text-xs text-muted-foreground mt-2">1 hour ago</p>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case 'history':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Ride History</h2>
              <SafetySummary userStats={mockUserStats} />
            </div>
            
            <div className="grid gap-4 max-w-4xl">
              {Array.from({ length: 5 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                        <Car className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">Main Campus → Shopping District</p>
                        <p className="text-sm text-muted-foreground">
                          Dec {15 - i}, 2024 • with {['Sarah Chen', 'Mike Johnson', 'Emma Davis', 'Alex Kim', 'Lisa Wang'][i]}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${[5, 7, 12, 4, 8][i]}.00</p>
                      <div className="flex items-center gap-2">
                        <SafetyBadge type="completed" size="sm" />
                        <SafetyBadge type="rating" value={[4.8, 4.9, 4.7, 5.0, 4.6][i]} size="sm" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Settings</h2>
            <SettingsPanel />
          </div>
        );

      default:
        return <Dashboard />;
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <div className="flex h-screen bg-background">
            <Sidebar 
              activeView={activeView}
              onViewChange={setActiveView}
              isOpen={sidebarOpen}
            />
            
            <div className="flex-1 flex flex-col overflow-hidden">
              <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
              
              <main className="flex-1 overflow-auto p-6">
                {renderContent()}
              </main>
            </div>
          </div>
          <Toaster />
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;