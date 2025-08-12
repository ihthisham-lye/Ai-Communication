import { useState } from "react";
import { Button } from "@/components/ui/button";
import ComposeModal from "./ComposeModal";

interface HeaderProps {
  title: string;
  subtitle: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<string>("");

  const handleComposeClick = (channel: string) => {
    setSelectedChannel(channel);
    setShowComposeModal(true);
  };

  return (
    <>
      <header className="bg-white border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900" data-testid="page-title">{title}</h2>
            <p className="text-sm text-muted-foreground" data-testid="page-subtitle">{subtitle}</p>
          </div>
          <div className="flex items-center space-x-4">
            {/* Quick Actions */}
            <Button 
              className="bg-whatsapp text-white hover:bg-whatsapp/90 transition-colors" 
              onClick={() => handleComposeClick("whatsapp")}
              data-testid="button-compose-whatsapp"
            >
              <i className="fab fa-whatsapp mr-2"></i>
              WhatsApp
            </Button>
            <Button 
              className="bg-sms text-white hover:bg-sms/90 transition-colors"
              onClick={() => handleComposeClick("sms")}
              data-testid="button-compose-sms"
            >
              <i className="fas fa-sms mr-2"></i>
              SMS
            </Button>
            <Button 
              className="bg-primary text-white hover:bg-primary/90 transition-colors"
              onClick={() => handleComposeClick("email")}
              data-testid="button-compose-email"
            >
              <i className="fas fa-envelope mr-2"></i>
              Email
            </Button>
            
            {/* Notifications */}
            <div className="relative">
              <Button 
                variant="ghost"
                size="sm"
                className="p-2 text-muted-foreground hover:text-gray-700 relative"
                data-testid="button-notifications"
              >
                <i className="fas fa-bell text-lg"></i>
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full"></span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <ComposeModal 
        isOpen={showComposeModal}
        onClose={() => setShowComposeModal(false)}
        defaultChannel={selectedChannel}
      />
    </>
  );
}
