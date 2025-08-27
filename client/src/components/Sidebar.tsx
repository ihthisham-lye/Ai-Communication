import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

const navigationItems = [
  { path: "/", icon: "fas fa-chart-bar", label: "Dashboard" },
  { path: "/contacts", icon: "fas fa-address-book", label: "Contacts", badge: "1,247" },
  { path: "/messages", icon: "fas fa-paper-plane", label: "Messages", badge: "23", badgeVariant: "error" },
  { path: "/campaigns", icon: "fas fa-bullhorn", label: "Campaigns" },
  { path: "/automation", icon: "fas fa-robot", label: "Automation" },
  { path: "/analytics", icon: "fas fa-chart-line", label: "Analytics" },
  { path: "/templates", icon: "fas fa-file-alt", label: "Templates" },
  { path: "/stores", icon: "fas fa-store", label: "Stores" },
  { path: "/settings", icon: "fas fa-cog", label: "Settings" },
];

export default function Sidebar() {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();

  return (
    <div className="w-64 bg-white border-r border-border flex flex-col h-full">
      {/* Logo and Brand */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-primary to-whatsapp rounded-lg flex items-center justify-center">
            <i className="fas fa-comments text-white text-sm"></i>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">CommHub</h1>
            <p className="text-xs text-muted-foreground">Multi-Channel Platform</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-4 space-y-1" data-testid="sidebar-navigation">
        {navigationItems.map((item) => {
          const isActive = location === item.path;
          return (
            <Button
              key={item.path}
              variant="ghost"
              className={`w-full justify-start text-left h-auto py-2 px-3 ${
                isActive 
                  ? "bg-primary text-white hover:bg-primary/90 hover:text-white" 
                  : "text-gray-700 hover:bg-gray-100"
              }`}
              onClick={() => setLocation(item.path)}
              data-testid={`nav-${item.label.toLowerCase()}`}
            >
              <i className={`${item.icon} w-5 h-5 mr-3`}></i>
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <span 
                  className={`text-xs px-2 py-1 rounded-full ml-auto ${
                    item.badgeVariant === "error" 
                      ? "bg-destructive text-white" 
                      : "bg-gray-200 text-gray-800"
                  }`}
                  data-testid={`badge-${item.label.toLowerCase()}`}
                >
                  {item.badge}
                </span>
              )}
            </Button>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <img 
            src={(user as any)?.profileImageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=64&h=64"} 
            alt="User profile" 
            className="w-10 h-10 rounded-full object-cover"
            data-testid="user-avatar"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate" data-testid="user-name">
              {(user as any)?.firstName && (user as any)?.lastName ? `${(user as any).firstName} ${(user as any).lastName}` : 'User'}
            </p>
            <p className="text-xs text-muted-foreground truncate" data-testid="user-email">
              {(user as any)?.email || 'user@example.com'}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-gray-700 p-2"
            onClick={() => window.location.href = "/api/logout"}
            data-testid="button-logout"
          >
            <i className="fas fa-sign-out-alt"></i>
          </Button>
        </div>
      </div>
    </div>
  );
}
