import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from "./Header";
import Sidebar from "./Sidebar";
import Dashboard from "./Dashboard";
import SettingsPanel from "./SettingsPanel";
import SafetyBadge, { SafetySummary } from "./SafetyBadge";
import RideCard from "./RideCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, History, Car, Plus } from 'lucide-react';
import { Button } from "@/components/ui/button";
import RidesList from "./RidesList";

export default function MainApp() {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // TODO: remove mock functionality - replace with real data
  // User stats come from auth context
  const userStats = {
    verified: (user as any)?.isUniversityVerified || false,
    rating: parseFloat((user as any)?.averageRating || '0'),
    ridesCompleted: (user as any)?.ridesCompleted || 0,
    safetyScore: (user as any)?.safetyScore || 100
  };

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      
      case 'find-rides':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Find Rides</h2>
            <RidesList />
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
              <SafetySummary userStats={userStats} />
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
  );
}