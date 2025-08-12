import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-8">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        {/* Logo and Brand */}
        <div className="flex items-center justify-center space-x-3 mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-primary to-whatsapp rounded-xl flex items-center justify-center">
            <i className="fas fa-comments text-white text-2xl"></i>
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900">CommHub</h1>
            <p className="text-lg text-muted-foreground">Multi-Channel Communications Platform</p>
          </div>
        </div>

        {/* Hero Section */}
        <div className="space-y-6">
          <h2 className="text-5xl font-bold text-gray-900">
            Unified messaging across all channels
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Manage WhatsApp Business, SMS, Email, Facebook, and Instagram messaging from one powerful dashboard. 
            Automate conversations, track campaigns, and grow your business.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 my-12">
          <Card className="p-6 text-center">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-whatsapp/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fab fa-whatsapp text-whatsapp text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">WhatsApp Business</h3>
              <p className="text-sm text-muted-foreground">
                Connect with customers on their preferred platform with official WhatsApp Business API
              </p>
            </CardContent>
          </Card>

          <Card className="p-6 text-center">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-sms/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-sms text-sms text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">SMS Integration</h3>
              <p className="text-sm text-muted-foreground">
                Reach customers instantly with Dialog eSMS API integration for Sri Lankan businesses
              </p>
            </CardContent>
          </Card>

          <Card className="p-6 text-center">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-envelope text-primary text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">Email Marketing</h3>
              <p className="text-sm text-muted-foreground">
                Professional email campaigns with SMTP integration and delivery tracking
              </p>
            </CardContent>
          </Card>

          <Card className="p-6 text-center">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-facebook/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fab fa-facebook text-facebook text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">Facebook & Instagram</h3>
              <p className="text-sm text-muted-foreground">
                Manage social media conversations with Meta Business API integration
              </p>
            </CardContent>
          </Card>

          <Card className="p-6 text-center">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-robot text-warning text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">Smart Automation</h3>
              <p className="text-sm text-muted-foreground">
                Set up keyword-based auto-replies and campaign automation across all channels
              </p>
            </CardContent>
          </Card>

          <Card className="p-6 text-center">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-chart-line text-success text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">Analytics & Insights</h3>
              <p className="text-sm text-muted-foreground">
                Track delivery rates, response rates, and campaign performance in real-time
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="space-y-6">
          <Button 
            size="lg" 
            className="text-lg px-8 py-6"
            onClick={() => window.location.href = "/api/login"}
            data-testid="button-login"
          >
            Get Started - Sign In
          </Button>
          <p className="text-sm text-muted-foreground">
            Start managing all your communications from one powerful dashboard
          </p>
        </div>
      </div>
    </div>
  );
}
