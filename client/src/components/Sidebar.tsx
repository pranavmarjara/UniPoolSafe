import { 
  Car, 
  Home, 
  MessageCircle, 
  Settings, 
  History, 
  Plus,
  Shield,
  LogOut
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useTheme } from '../contexts/ThemeContext';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  isOpen: boolean;
}

export default function Sidebar({ activeView, onViewChange, isOpen }: SidebarProps) {
  const { universityName } = useTheme();
  
  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'find-rides', label: 'Find Rides', icon: Car },
    { id: 'messages', label: 'Messages', icon: MessageCircle, badge: 2 },
    { id: 'history', label: 'History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const handleNavClick = (id: string) => {
    onViewChange(id);
    console.log(`Navigation clicked: ${id}`);
  };

  const handleCreateRide = () => {
    console.log('Create ride clicked');
  };

  const handleLogout = () => {
    console.log('Logout clicked');
  };

  if (!isOpen) return null;

  return (
    <div className="w-64 h-full bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="h-6 w-6 text-sidebar-primary" />
          <span className="font-bold text-sidebar-foreground">UniRide</span>
        </div>
        <p className="text-sm text-muted-foreground">{universityName}</p>
      </div>

      <div className="px-4 mb-6">
        <Button 
          onClick={handleCreateRide} 
          className="w-full"
          data-testid="button-sidebar-create-ride"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Ride
        </Button>
      </div>

      <nav className="flex-1 px-4">
        <div className="space-y-1">
          {navigationItems.map((item) => (
            <Button
              key={item.id}
              variant={activeView === item.id ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => handleNavClick(item.id)}
              data-testid={`nav-${item.id}`}
            >
              <item.icon className="h-4 w-4 mr-3" />
              {item.label}
              {item.badge && (
                <Badge className="ml-auto h-5 w-5 p-0 text-xs bg-primary text-primary-foreground">
                  {item.badge}
                </Badge>
              )}
            </Button>
          ))}
        </div>
      </nav>

      <div className="p-4 mt-auto">
        <Separator className="mb-4" />
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center justify-between">
            <span>Safety Score:</span>
            <Badge variant="secondary" className="gap-1">
              <Shield className="h-3 w-3 text-chart-1" />
              98%
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span>Verified Users:</span>
            <span>1,243</span>
          </div>
        </div>
        
        <Button 
          variant="ghost" 
          className="w-full mt-4 text-muted-foreground"
          onClick={handleLogout}
          data-testid="button-logout"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}