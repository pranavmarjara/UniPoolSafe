import { useState } from 'react';
import { Shield, Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isUnauthorizedError } from '@/lib/authUtils';

interface UniversityVerificationProps {
  user: any;
}

export default function UniversityVerification({ user }: UniversityVerificationProps) {
  const [universityEmail, setUniversityEmail] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const verifyMutation = useMutation({
    mutationFn: async (email: string) => {
      const response = await fetch('/api/auth/verify-university', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ universityEmail: email }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Verification failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Verification Successful!",
        description: "Your university email has been verified. Welcome to UniRide!",
      });
      // Refetch user data
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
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

      let message = "Failed to verify university email. Please try again.";
      if (error.message.includes("INVALID_UNIVERSITY_DOMAIN")) {
        message = "Please use your official university email address (e.g., student@university.edu)";
      }

      toast({
        title: "Verification Failed",
        description: message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!universityEmail) {
      toast({
        title: "Email Required",
        description: "Please enter your university email address",
        variant: "destructive",
      });
      return;
    }

    verifyMutation.mutate(universityEmail);
  };

  // Show success state if already verified
  if (user.isUniversityVerified) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-chart-1/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-chart-1" />
            </div>
            <CardTitle className="text-2xl">Welcome to UniRide!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="p-4 bg-chart-1/10 rounded-lg">
              <p className="font-medium">✅ University Verified</p>
              <p className="text-sm text-muted-foreground">{user.universityName}</p>
              <p className="text-sm text-muted-foreground">{user.universityEmail}</p>
            </div>
            <p className="text-muted-foreground">
              You're all set! Start exploring rides and connecting with fellow students.
            </p>
            <Button 
              onClick={() => window.location.reload()} 
              className="w-full"
              data-testid="button-continue-to-app"
            >
              Continue to App
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Verify Your University</CardTitle>
          <p className="text-muted-foreground">
            Complete your verification with your official university email
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              For safety and security, UniRide is exclusively for verified university students. 
              Please use your official university email address.
            </AlertDescription>
          </Alert>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="university-email">University Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="university-email"
                  type="email"
                  placeholder="student@university.edu"
                  value={universityEmail}
                  onChange={(e) => setUniversityEmail(e.target.value)}
                  className="pl-9"
                  required
                  data-testid="input-university-email"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Use your official university email (e.g., @stanford.edu, @mit.edu, @ox.ac.uk)
              </p>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={verifyMutation.isPending}
              data-testid="button-verify-email"
            >
              {verifyMutation.isPending ? 'Verifying...' : 'Verify University Email'}
            </Button>
          </form>

          <div className="pt-4 border-t">
            <p className="text-xs text-center text-muted-foreground">
              Currently signed in as: <span className="font-medium">{user.email}</span>
            </p>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => window.location.href = '/api/logout'}
              className="w-full mt-2"
              data-testid="button-switch-account"
            >
              Switch Account
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}