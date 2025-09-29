import { Shield, Users, DollarSign, Star, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import heroImage from '@assets/generated_images/Student_carpooling_hero_illustration_194309d8.png';

export default function Landing() {
  const handleLogin = () => {
    window.location.href = '/api/login';
  };

  const features = [
    {
      icon: Shield,
      title: 'University Verified',
      description: 'Only verified students from your university can join rides'
    },
    {
      icon: DollarSign,
      title: 'Save Money',
      description: 'Split costs and save up to 70% compared to buses and taxis'
    },
    {
      icon: Users,
      title: 'Build Community',
      description: 'Connect with fellow students while commuting safely'
    },
    {
      icon: Star,
      title: 'Safety First',
      description: 'Rating system and verification badges for trusted rides'
    }
  ];

  const stats = [
    { number: '50K+', label: 'Verified Students' },
    { number: '$2M+', label: 'Money Saved' },
    { number: '4.9★', label: 'Safety Rating' },
    { number: '100+', label: 'Universities' }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-primary">UniRide</span>
          </div>
          <Button onClick={handleLogin} data-testid="button-header-login">
            Sign In
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div>
                <Badge className="mb-4" variant="secondary">
                  🎓 For University Students Only
                </Badge>
                <h1 className="text-5xl font-bold tracking-tight">
                  Safe, verified student carpooling for universities
                </h1>
                <p className="text-xl text-muted-foreground mt-6">
                  Connect with verified students from your university. Share rides, save money, 
                  and build community while staying safe with our verification system.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  onClick={handleLogin}
                  className="text-lg px-8"
                  data-testid="button-hero-login"
                >
                  Get Started with University Email
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="text-2xl font-bold text-primary">{stat.number}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:order-2">
              <div className="relative">
                <img
                  src={heroImage}
                  alt="Students sharing a safe carpool ride"
                  className="rounded-2xl shadow-2xl w-full max-w-lg mx-auto"
                />
                <div className="absolute -bottom-6 -left-6 bg-card p-4 rounded-xl shadow-lg border">
                  <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-chart-1" />
                    <span className="font-semibold">98% Safety Score</span>
                  </div>
                </div>
                <div className="absolute -top-6 -right-6 bg-card p-4 rounded-xl shadow-lg border">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-chart-1" />
                    <span className="font-semibold">$347 Avg. Saved</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-muted/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Why Choose UniRide?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Built specifically for students, with safety and community at the heart of everything we do.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center hover-elevate">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-16">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '1', title: 'Verify with University Email', description: 'Sign up using your official university email address for instant verification' },
              { step: '2', title: 'Find or Create Rides', description: 'Browse available rides or create your own for fellow students' },
              { step: '3', title: 'Travel Safely Together', description: 'Connect with verified students and share your commute' }
            ].map((step, index) => (
              <div key={index} className="relative">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-lg mx-auto mb-4">
                  {step.step}
                </div>
                <h3 className="font-semibold mb-2">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
                {index < 2 && (
                  <ArrowRight className="hidden md:block absolute top-6 left-full transform translate-x-4 h-4 w-4 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Sharing Rides?</h2>
          <p className="text-xl mb-8 text-primary-foreground/90">
            Join thousands of students who are already saving money and building community through safe carpooling.
          </p>
          <Button 
            size="lg" 
            variant="secondary" 
            onClick={handleLogin}
            className="text-lg px-8"
            data-testid="button-cta-login"
          >
            Sign Up with University Email
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-bold text-primary">UniRide</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Safe, verified student carpooling for universities
          </p>
        </div>
      </footer>
    </div>
  );
}