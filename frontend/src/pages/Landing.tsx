import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle2, LayoutDashboard, Target, Zap, ArrowRight, Star } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background selection:bg-primary/20">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg text-primary-foreground">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-foreground">FlowTask</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Sign In
            </Link>
            <Link href="/register">
              <Button className="rounded-full px-6 font-semibold bg-foreground text-background hover:bg-foreground/90">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          {/* <div className="absolute inset-0 z-0">
            <img 
              src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
              alt="Hero background" 
              className="w-full h-full object-cover opacity-60 mix-blend-multiply dark:mix-blend-lighten"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/60 to-background" />
          </div> */}

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8">
              <Star className="w-4 h-4 fill-primary" />
              Rated #1 Productivity App of 2025
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-extrabold tracking-tight text-foreground mb-6 max-w-4xl mx-auto leading-tight">
              Master your day.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Achieve your goals.</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              FlowTask helps you organize your tasks, track your productivity, and focus on what truly matters. Simple, powerful, and beautifully designed.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link href="/register">
                <Button className="h-14 px-8 rounded-full text-lg shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 text-white w-full sm:w-auto">
                  Start for free <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground sm:hidden">No credit card required</p>
            </div>
          </div>

          {/* Dashboard Mockup */}
          <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 mb-24">
            <div className="rounded-2xl md:rounded-[2rem] overflow-hidden border border-border shadow-2xl shadow-black/10 bg-card">
              <img 
                src="/images/dashboard-mockup.png" 
                alt="Dashboard interface" 
                className="w-full h-auto"
              />
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 bg-secondary/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Everything you need to stay focused</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                We've stripped away the complexity to give you exactly what you need.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: LayoutDashboard,
                  title: "Intuitive Organization",
                  description: "Organize tasks by priority and category. Focus on today while keeping an eye on the future."
                },
                {
                  icon: Target,
                  title: "Productivity Tracking",
                  description: "Watch your productivity soar with beautiful daily and monthly completion statistics."
                },
                {
                  icon: Zap,
                  title: "Lightning Fast",
                  description: "Designed for speed. Create, edit, and check off tasks with zero friction."
                }
              ].map((feature, i) => (
                <div key={i} className="bg-card p-8 rounded-3xl border shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 font-display">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl font-display font-bold mb-6">Ready to transform your workflow?</h2>
            <p className="text-xl text-muted-foreground mb-10">
              Join thousands of professionals who are getting more done with FlowTask.
            </p>
            <Link href="/register">
              <Button className="h-14 px-10 rounded-full text-lg shadow-xl shadow-accent/20 bg-accent hover:bg-accent/90 text-white">
                Create Your Account Now
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-card border-t py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-primary" />
            <span className="font-display font-bold text-foreground text-base tracking-tight">FlowTask</span>
          </div>
          <p>© {new Date().getFullYear()} FlowTask Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
