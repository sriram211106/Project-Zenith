import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Target, CheckCircle, TrendingUp } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-primary mb-4">Project Zenith</h1>
          <p className="text-2xl text-muted-foreground mb-8">
            Turn everyday tasks into steps toward your bigger goals.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/auth?tab=signup">
              <Button size="lg" className="text-lg">Get Started</Button>
            </Link>
            <Link to="/auth">
              <Button size="lg" variant="outline" className="text-lg">Sign In</Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mt-20">
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <CheckCircle className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Task Management</h3>
            <p className="text-muted-foreground">
              Organize tasks with fixed time slots and flexible deadlines
            </p>
          </div>
          
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <Target className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">SMART Goals</h3>
            <p className="text-muted-foreground">
              Set and track specific, measurable, achievable goals
            </p>
          </div>
          
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <TrendingUp className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">OKR Tracking</h3>
            <p className="text-muted-foreground">
              Align objectives with key results and measure progress
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;