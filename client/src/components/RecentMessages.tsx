import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

const getChannelIcon = (channel: string) => {
  switch (channel) {
    case "whatsapp":
      return { icon: "fab fa-whatsapp", bgColor: "bg-whatsapp" };
    case "sms":
      return { icon: "fas fa-sms", bgColor: "bg-sms" };
    case "email":
      return { icon: "fas fa-envelope", bgColor: "bg-primary" };
    case "facebook":
      return { icon: "fab fa-facebook", bgColor: "bg-facebook" };
    case "instagram":
      return { icon: "fab fa-instagram", bgColor: "bg-instagram" };
    default:
      return { icon: "fas fa-paper-plane", bgColor: "bg-gray-500" };
  }
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case "delivered":
      return { text: "Delivered", color: "bg-success text-white" };
    case "sent":
      return { text: "Sent", color: "bg-primary text-white" };
    case "pending":
      return { text: "Pending", color: "bg-warning text-white" };
    case "failed":
      return { text: "Failed", color: "bg-destructive text-white" };
    case "read":
      return { text: "Read", color: "bg-success text-white" };
    default:
      return { text: "Unknown", color: "bg-gray-500 text-white" };
  }
};

const formatTimeAgo = (dateString: string | Date) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes} min ago`;
  if (diffHours < 24) return `${diffHours} hr ago`;
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
};

export default function RecentMessages() {
  const { data: messages, isLoading } = useQuery({
    queryKey: ["/api/messages/recent", { limit: "10" }],
  });

  if (isLoading) {
    return (
      <Card className="border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
        <div className="divide-y divide-border">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="p-6">
              <div className="flex items-start space-x-4">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-32" />
                    <div className="flex items-center space-x-2">
                      <Skeleton className="h-6 w-16 rounded-full" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="border border-border" data-testid="recent-messages">
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Recent Messages</h3>
          <Link href="/messages">
            <Button variant="ghost" className="text-sm text-primary hover:text-blue-700 font-medium">
              View All
            </Button>
          </Link>
        </div>
      </div>
      <div className="divide-y divide-border">
        {!messages || messages.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">
            <i className="fas fa-inbox text-4xl mb-4"></i>
            <p>No recent messages</p>
          </div>
        ) : (
          messages.slice(0, 5).map((message: any) => {
            const channelInfo = getChannelIcon(message.channel);
            const statusInfo = getStatusBadge(message.status);
            
            return (
              <div 
                key={message.id} 
                className="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
                data-testid={`message-${message.id}`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`w-10 h-10 ${channelInfo.bgColor} rounded-full flex items-center justify-center`}>
                    <i className={`${channelInfo.icon} text-white text-sm`}></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900" data-testid={`message-${message.id}-contact`}>
                        {message.contact?.firstName && message.contact?.lastName 
                          ? `${message.contact.firstName} ${message.contact.lastName}`
                          : message.contact?.email || "Unknown Contact"
                        }
                      </p>
                      <div className="flex items-center space-x-2">
                        <span 
                          className={`text-xs px-2 py-1 rounded-full ${statusInfo.color}`}
                          data-testid={`message-${message.id}-status`}
                        >
                          {statusInfo.text}
                        </span>
                        <span 
                          className="text-xs text-muted-foreground" 
                          data-testid={`message-${message.id}-time`}
                        >
                          {formatTimeAgo(message.createdAt)}
                        </span>
                      </div>
                    </div>
                    <p 
                      className="text-sm text-muted-foreground mt-1 truncate" 
                      data-testid={`message-${message.id}-content`}
                    >
                      {message.subject && `${message.subject}: `}
                      {message.content || "No content"}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
