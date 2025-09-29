import { Switch, Route } from 'wouter';
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "./hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "./components/Landing";
import UniversityVerification from "./components/UniversityVerification";
import MainApp from "./components/MainApp";

// Route guard components
function LandingRoute() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // If authenticated but not verified, redirect to verification
  if (isAuthenticated && !(user as any)?.isUniversityVerified) {
    return <UniversityVerification user={user} />;
  }

  // If authenticated and verified, go to main app
  if (isAuthenticated && (user as any)?.isUniversityVerified) {
    return <MainApp />;
  }

  // Not authenticated, show landing
  return <Landing />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingRoute} />
      <Route path="/verify" component={() => <UniversityVerification user={null} />} />
      <Route path="/app" component={LandingRoute} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Toaster />
        <Router />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;