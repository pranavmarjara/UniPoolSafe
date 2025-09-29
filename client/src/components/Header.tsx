import { Bell, Menu, Search, Shield, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useTheme } from '../contexts/ThemeContext';

export default function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { universityName } = useTheme();
  
  return (
    <header className="flex items-center justify-between p-4 border-b bg-background">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          data-testid="button-menu-toggle"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <Shield className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-xl font-bold text-primary">UniRide</h1>
            <p className="text-xs text-muted-foreground">{universityName}</p>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="hidden sm:block relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search rides..."
            className="pl-9 w-64"
            data-testid="input-search"
          />
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          data-testid="button-notifications"
        >
          <Bell className="h-5 w-5" />
          <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs bg-destructive text-destructive-foreground">
            3
          </Badge>
        </Button>
        
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8" data-testid="avatar-user">
            <AvatarImage src="/api/placeholder/32/32" />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <Badge variant="secondary" className="text-xs gap-1">
            <Shield className="h-3 w-3 text-chart-1" />
            Verified
          </Badge>
        </div>
      </div>
    </header>
  );
}