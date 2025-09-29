import { Shield, Star, CheckCircle, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

interface SafetyBadgeProps {
  type: 'verified' | 'rating' | 'completed' | 'warning';
  value?: string | number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function SafetyBadge({ type, value, label, size = 'md' }: SafetyBadgeProps) {
  const getSafetyConfig = () => {
    switch (type) {
      case 'verified':
        return {
          icon: Shield,
          text: label || 'Verified',
          color: 'text-chart-1',
          bgColor: 'bg-chart-1/10',
          badgeVariant: 'secondary' as const
        };
      case 'rating':
        return {
          icon: Star,
          text: label || `${value} stars`,
          color: 'text-yellow-500',
          bgColor: 'bg-yellow-500/10',
          badgeVariant: 'secondary' as const
        };
      case 'completed':
        return {
          icon: CheckCircle,
          text: label || `${value} rides`,
          color: 'text-chart-1',
          bgColor: 'bg-chart-1/10',
          badgeVariant: 'secondary' as const
        };
      case 'warning':
        return {
          icon: AlertTriangle,
          text: label || 'Attention Required',
          color: 'text-chart-2',
          bgColor: 'bg-chart-2/10',
          badgeVariant: 'secondary' as const
        };
      default:
        return {
          icon: Shield,
          text: 'Unknown',
          color: 'text-muted-foreground',
          bgColor: 'bg-muted',
          badgeVariant: 'secondary' as const
        };
    }
  };

  const config = getSafetyConfig();
  const Icon = config.icon;
  
  const sizeClasses = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  return (
    <Badge 
      variant={config.badgeVariant} 
      className={`gap-1 ${config.bgColor}`}
      data-testid={`badge-safety-${type}`}
    >
      <Icon className={`${sizeClasses[size]} ${config.color}`} />
      <span className={textSizes[size]}>{config.text}</span>
    </Badge>
  );
}

// Safety Summary Card Component
interface SafetySummaryProps {
  userStats: {
    verified: boolean;
    rating: number;
    ridesCompleted: number;
    safetyScore: number;
  };
}

export function SafetySummary({ userStats }: SafetySummaryProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary" />
          Safety Status
        </h3>
        <div className="flex flex-wrap gap-2">
          {userStats.verified && (
            <SafetyBadge type="verified" />
          )}
          <SafetyBadge 
            type="rating" 
            value={userStats.rating} 
            label={`${userStats.rating} stars`}
          />
          <SafetyBadge 
            type="completed" 
            value={userStats.ridesCompleted}
            label={`${userStats.ridesCompleted} rides`}
          />
        </div>
        <div className="mt-3 pt-3 border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Safety Score:</span>
            <span className="font-semibold text-chart-1">{userStats.safetyScore}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}