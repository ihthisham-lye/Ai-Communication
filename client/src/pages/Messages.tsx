import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const getChannelIcon = (channel: string) => {
  switch (channel) {
    case "whatsapp":
      return { icon: "fab fa-whatsapp", bgColor: "bg-whatsapp", textColor: "text-whatsapp" };
    case "sms":
      return { icon: "fas fa-sms", bgColor: "bg-sms", textColor: "text-sms" };
    case "email":
      return { icon: "fas fa-envelope", bgColor: "bg-primary", textColor: "text-primary" };
    case "facebook":
      return { icon: "fab fa-facebook", bgColor: "bg-facebook", textColor: "text-facebook" };
    case "instagram":
      return { icon: "fab fa-instagram", bgColor: "bg-instagram", textColor: "text-instagram" };
    default:
      return { icon: "fas fa-paper-plane", bgColor: "bg-gray-500", textColor: "text-gray-500" };
  }
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case "delivered":
      return { variant: "default", color: "bg-success text-white", text: "Delivered" };
    case "sent":
      return { variant: "secondary", color: "bg-primary text-white", text: "Sent" };
    case "pending":
      return { variant: "outline", color: "bg-warning text-white", text: "Pending" };
    case "failed":
      return { variant: "destructive", color: "bg-destructive text-white", text: "Failed" };
    case "read":
      return { variant: "default", color: "bg-success text-white", text: "Read" };
    default:
      return { variant: "outline", color: "bg-gray-500 text-white", text: "Unknown" };
  }
};

const formatDateTime = (dateString: string | Date) => {
  const date = new Date(dateString);
  return date.toLocaleString();
};

export default function Messages() {
  const [searchTerm, setSearchTerm] = useState("");
  const [channelFilter, setChannelFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: messages, isLoading } = useQuery({
    queryKey: ["/api/messages", { limit: "50" }],
  });

  const filteredMessages = messages?.filter((message: any) => {
    const matchesSearch = !searchTerm || 
      message.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.subject?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesChannel = channelFilter === "all" || message.channel === channelFilter;
    const matchesStatus = statusFilter === "all" || message.status === statusFilter;
    
    return matchesSearch && matchesChannel && matchesStatus;
  }) || [];

  return (
    <div className="flex h-screen bg-surface">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Messages" 
          subtitle="View and manage all your communications" 
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          {/* Filters */}
          <div className="mb-6 flex flex-wrap items-center gap-4">
            <Input
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-80"
              data-testid="input-search-messages"
            />
            
            <Select value={channelFilter} onValueChange={setChannelFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Channels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Channels</SelectItem>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                <SelectItem value="sms">SMS</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="facebook">Facebook</SelectItem>
                <SelectItem value="instagram">Instagram</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="read">Read</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" data-testid="button-export">
              <i className="fas fa-download mr-2"></i>
              Export
            </Button>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <Skeleton className="w-10 h-10 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between">
                          <Skeleton className="h-4 w-32" />
                          <div className="flex items-center space-x-2">
                            <Skeleton className="h-6 w-16 rounded-full" />
                            <Skeleton className="h-4 w-20" />
                          </div>
                        </div>
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredMessages.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <i className="fas fa-inbox text-6xl text-muted-foreground mb-4"></i>
                <h3 className="text-lg font-semibold mb-2">No messages found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm || channelFilter !== "all" || statusFilter !== "all" 
                    ? "No messages match your current filters" 
                    : "You haven't sent any messages yet"
                  }
                </p>
                <Button data-testid="button-compose-first-message">
                  <i className="fas fa-plus mr-2"></i>
                  Send Your First Message
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredMessages.map((message: any) => {
                const channelInfo = getChannelIcon(message.channel);
                const statusInfo = getStatusBadge(message.status);
                
                return (
                  <Card key={message.id} className="hover:shadow-lg transition-shadow" data-testid={`message-${message.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className={`w-10 h-10 ${channelInfo.bgColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                          <i className={`${channelInfo.icon} text-white text-sm`}></i>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <div className="flex items-center space-x-2">
                                <h4 className="text-sm font-medium text-gray-900" data-testid={`message-${message.id}-recipient`}>
                                  {message.contact?.firstName && message.contact?.lastName 
                                    ? `${message.contact.firstName} ${message.contact.lastName}`
                                    : message.contact?.email || "Unknown Recipient"
                                  }
                                </h4>
                                <i className={`${channelInfo.icon} ${channelInfo.textColor} text-xs`}></i>
                              </div>
                              {message.subject && (
                                <p className="text-sm font-medium text-gray-800 mt-1" data-testid={`message-${message.id}-subject`}>
                                  {message.subject}
                                </p>
                              )}
                            </div>
                            
                            <div className="flex items-center space-x-2 flex-shrink-0">
                              <Badge 
                                className={statusInfo.color}
                                data-testid={`message-${message.id}-status`}
                              >
                                {statusInfo.text}
                              </Badge>
                              <span className="text-xs text-muted-foreground" data-testid={`message-${message.id}-date`}>
                                {formatDateTime(message.createdAt)}
                              </span>
                            </div>
                          </div>
                          
                          <p 
                            className="text-sm text-muted-foreground line-clamp-2 mb-2" 
                            data-testid={`message-${message.id}-content`}
                          >
                            {message.content || "No content"}
                          </p>
                          
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <div className="flex items-center space-x-4">
                              {message.deliveredAt && (
                                <span>Delivered: {formatDateTime(message.deliveredAt)}</span>
                              )}
                              {message.readAt && (
                                <span>Read: {formatDateTime(message.readAt)}</span>
                              )}
                              {message.attachments && message.attachments.length > 0 && (
                                <span className="flex items-center">
                                  <i className="fas fa-paperclip mr-1"></i>
                                  {message.attachments.length} attachment{message.attachments.length > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                            
                            {message.failureReason && (
                              <span className="text-destructive">
                                <i className="fas fa-exclamation-triangle mr-1"></i>
                                {message.failureReason}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
