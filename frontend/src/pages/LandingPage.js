import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ShieldAlert, Brain, Zap, Users } from "lucide-react";

const LandingPage = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div 
        className="relative bg-slate-900 text-white py-20 px-6"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1737505599162-d9932323a889')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundBlendMode: "overlay"
        }}
      >
        <div className="absolute inset-0 bg-slate-900/90"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black mb-6" data-testid="landing-hero-title">
              EmergentGuard
            </h1>
            <p className="text-xl sm:text-2xl mb-8 text-slate-200" data-testid="landing-hero-subtitle">
              AI-Based Accident Detection & Emergency Alert System
            </p>
            <p className="text-lg text-slate-300 mb-10 max-w-3xl mx-auto">
              Combining LSTM machine learning with emergent AI reasoning to automatically detect accidents, 
              analyze severity, and generate intelligent emergency alerts.
            </p>
            <div className="flex gap-4 justify-center">
              <Link to="/signup">
                <Button className="btn-primary text-lg px-8 py-6" data-testid="get-started-btn">
                  Get Started
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" className="text-lg px-8 py-6 bg-white text-slate-900 hover:bg-slate-100" data-testid="login-btn">
                  Login
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl sm:text-5xl font-bold text-center mb-16 text-slate-900">
            Core Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="card-tactical p-6" data-testid="feature-lstm">
              <div className="w-12 h-12 bg-teal-600 rounded-sm flex items-center justify-center mb-4">
                <Brain className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold mb-2">LSTM Detection</h3>
              <p className="text-slate-600">
                Advanced time-series analysis using LSTM neural networks for accurate accident severity prediction.
              </p>
            </div>

            <div className="card-tactical p-6" data-testid="feature-ai">
              <div className="w-12 h-12 bg-amber-500 rounded-sm flex items-center justify-center mb-4">
                <Zap className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold mb-2">Emergent AI</h3>
              <p className="text-slate-600">
                Intelligent reasoning layer that combines ML predictions with contextual factors for autonomous decisions.
              </p>
            </div>

            <div className="card-tactical p-6" data-testid="feature-alerts">
              <div className="w-12 h-12 bg-red-600 rounded-sm flex items-center justify-center mb-4">
                <ShieldAlert className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold mb-2">Smart Alerts</h3>
              <p className="text-slate-600">
                Dynamic emergency alerts sent via email and in-app notifications to registered contacts.
              </p>
            </div>

            <div className="card-tactical p-6" data-testid="feature-dashboard">
              <div className="w-12 h-12 bg-slate-900 rounded-sm flex items-center justify-center mb-4">
                <Users className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold mb-2">Command Center</h3>
              <p className="text-slate-600">
                Professional dashboard for monitoring accidents, managing alerts, and emergency response coordination.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="py-20 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl sm:text-5xl font-bold text-center mb-16 text-slate-900">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-slate-900 text-white rounded-sm flex items-center justify-center text-2xl font-black mx-auto mb-4">
                1
              </div>
              <h3 className="text-xl font-bold mb-2">Data Collection</h3>
              <p className="text-slate-600">
                System receives time-series data: speed, acceleration, and impact measurements from accident events.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-slate-900 text-white rounded-sm flex items-center justify-center text-2xl font-black mx-auto mb-4">
                2
              </div>
              <h3 className="text-xl font-bold mb-2">AI Analysis</h3>
              <p className="text-slate-600">
                LSTM model predicts severity while Emergent AI combines ML output with contextual factors.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-red-600 text-white rounded-sm flex items-center justify-center text-2xl font-black mx-auto mb-4">
                3
              </div>
              <h3 className="text-xl font-bold mb-2">Alert Generation</h3>
              <p className="text-slate-600">
                System autonomously decides whether to send emergency alerts based on intelligent reasoning.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 px-6 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-bold mb-6">
            Ready to Experience Emergent AI?
          </h2>
          <p className="text-xl text-slate-300 mb-8">
            Join EmergentGuard and see how AI-powered accident detection can save lives.
          </p>
          <Link to="/signup">
            <Button className="bg-red-600 hover:bg-red-700 text-white text-lg px-10 py-6" data-testid="cta-signup-btn">
              Create Account Now
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="py-8 px-6 bg-slate-950 text-slate-400 text-center">
        <p>&copy; 2025 EmergentGuard. AI-Based Accident Detection System.</p>
      </div>
    </div>
  );
};

export default LandingPage;