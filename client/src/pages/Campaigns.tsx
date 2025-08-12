import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCampaignSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Skeleton } from "@/components/ui/skeleton";
import { z } from "zod";

type CampaignFormData = z.infer<typeof insertCampaignSchema>;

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
    case "active":
      return { color: "bg-success text-white", text: "Active" };
    case "scheduled":
      return { color: "bg-warning text-white", text: "Scheduled" };
    case "paused":
      return { color: "bg-gray-500 text-white", text: "Paused" };
    case "completed":
      return { color: "bg-primary text-white", text: "Completed" };
    case "draft":
      return { color: "bg-gray-400 text-white", text: "Draft" };
    default:
      return { color: "bg-gray-500 text-white", text: "Unknown" };
  }
};

export default function Campaigns() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: campaigns, isLoading } = useQuery({
    queryKey: ["/api/campaigns"],
  });

  const { data: templates } = useQuery({
    queryKey: ["/api/templates"],
  });

  const { data: contactLists } = useQuery({
    queryKey: ["/api/contact-lists"],
  });

  const form = useForm<CampaignFormData>({
    resolver: zodResolver(insertCampaignSchema),
    defaultValues: {
      name: "",
      description: "",
      channel: "whatsapp",
      status: "draft",
      contactListIds: [],
      totalRecipients: 0,
      sentCount: 0,
      deliveredCount: 0,
      openedCount: 0,
      clickedCount: 0,
      failedCount: 0,
    },
  });

  const createCampaignMutation = useMutation({
    mutationFn: async (data: CampaignFormData) => {
      return await apiRequest("POST", "/api/campaigns", data);
    },
    onSuccess: () => {
      toast({
        title: "Campaign created successfully",
        description: "Your campaign has been created and saved as draft",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
      form.reset();
      setShowCreateModal(false);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Failed to create campaign",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CampaignFormData) => {
    createCampaignMutation.mutate(data);
  };

  const filteredCampaigns = campaigns?.filter((campaign: any) => {
    return !searchTerm || 
      campaign.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      campaign.description?.toLowerCase().includes(searchTerm.toLowerCase());
  }) || [];

  const getProgress = (campaign: any) => {
    if (campaign.totalRecipients === 0) return 0;
    return Math.round((campaign.sentCount / campaign.totalRecipients) * 100);
  };

  const formatDateTime = (dateString: string | Date | null) => {
    if (!dateString) return "Not set";
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="flex h-screen bg-surface">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Campaigns" 
          subtitle="Create and manage your marketing campaigns" 
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Input
                placeholder="Search campaigns..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-80"
                data-testid="input-search-campaigns"
              />
              <Button variant="outline" data-testid="button-filter">
                <i className="fas fa-filter mr-2"></i>
                Filter
              </Button>
            </div>
            
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
              <DialogTrigger asChild>
                <Button data-testid="button-create-campaign">
                  <i className="fas fa-plus mr-2"></i>
                  Create Campaign
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Create New Campaign</DialogTitle>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Campaign Name</Label>
                    <Input
                      {...form.register("name")}
                      placeholder="Enter campaign name"
                      data-testid="input-campaign-name"
                    />
                    {form.formState.errors.name && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.name.message}
                      </p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      {...form.register("description")}
                      placeholder="Describe your campaign"
                      rows={3}
                      data-testid="textarea-description"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="channel">Channel</Label>
                    <Select 
                      value={form.watch("channel")} 
                      onValueChange={(value) => form.setValue("channel", value as any)}
                    >
                      <SelectTrigger data-testid="select-channel">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="whatsapp">
                          <div className="flex items-center space-x-2">
                            <i className="fab fa-whatsapp text-whatsapp"></i>
                            <span>WhatsApp</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="sms">
                          <div className="flex items-center space-x-2">
                            <i className="fas fa-sms text-sms"></i>
                            <span>SMS</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="email">
                          <div className="flex items-center space-x-2">
                            <i className="fas fa-envelope text-primary"></i>
                            <span>Email</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="facebook">
                          <div className="flex items-center space-x-2">
                            <i className="fab fa-facebook text-facebook"></i>
                            <span>Facebook</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="instagram">
                          <div className="flex items-center space-x-2">
                            <i className="fab fa-instagram text-instagram"></i>
                            <span>Instagram</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {templates && templates.length > 0 && (
                    <div>
                      <Label htmlFor="template">Template (Optional)</Label>
                      <Select onValueChange={(value) => form.setValue("templateId", value || undefined)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a template" />
                        </SelectTrigger>
                        <SelectContent>
                          {templates
                            .filter((t: any) => t.channel === form.watch("channel"))
                            .map((template: any) => (
                              <SelectItem key={template.id} value={template.id}>
                                {template.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  
                  <div className="flex justify-end space-x-3">
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => setShowCreateModal(false)}
                      data-testid="button-cancel"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      disabled={createCampaignMutation.isPending}
                      data-testid="button-save-campaign"
                    >
                      {createCampaignMutation.isPending ? "Creating..." : "Create Campaign"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-4 w-24" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4 mb-4" />
                    <Skeleton className="h-2 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredCampaigns.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <i className="fas fa-bullhorn text-6xl text-muted-foreground mb-4"></i>
                <h3 className="text-lg font-semibold mb-2">No campaigns found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm ? "No campaigns match your search criteria" : "Start by creating your first campaign"}
                </p>
                <Button onClick={() => setShowCreateModal(true)} data-testid="button-create-first-campaign">
                  <i className="fas fa-plus mr-2"></i>
                  Create Your First Campaign
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCampaigns.map((campaign: any) => {
                const channelInfo = getChannelIcon(campaign.channel);
                const statusInfo = getStatusBadge(campaign.status);
                const progress = getProgress(campaign);
                
                return (
                  <Card key={campaign.id} className="hover:shadow-lg transition-shadow" data-testid={`campaign-${campaign.id}`}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <i className={`${channelInfo.icon} ${channelInfo.textColor}`}></i>
                          <span className="text-lg font-semibold" data-testid={`campaign-${campaign.id}-name`}>
                            {campaign.name}
                          </span>
                        </div>
                        <Badge className={statusInfo.color} data-testid={`campaign-${campaign.id}-status`}>
                          {statusInfo.text}
                        </Badge>
                      </CardTitle>
                      <p className="text-sm text-muted-foreground" data-testid={`campaign-${campaign.id}-description`}>
                        {campaign.description || "No description"}
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Statistics */}
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Recipients</p>
                            <p className="font-semibold" data-testid={`campaign-${campaign.id}-recipients`}>
                              {campaign.totalRecipients || 0}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Sent</p>
                            <p className="font-semibold" data-testid={`campaign-${campaign.id}-sent`}>
                              {campaign.sentCount || 0}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Delivered</p>
                            <p className="font-semibold" data-testid={`campaign-${campaign.id}-delivered`}>
                              {campaign.deliveredCount || 0}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Opened</p>
                            <p className="font-semibold" data-testid={`campaign-${campaign.id}-opened`}>
                              {campaign.openedCount || 0}
                            </p>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Progress</span>
                            <span>{progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`${channelInfo.bgColor} h-2 rounded-full transition-all duration-300`}
                              style={{ width: `${progress}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Dates */}
                        <div className="text-xs text-muted-foreground space-y-1">
                          <div>Created: {formatDateTime(campaign.createdAt)}</div>
                          {campaign.scheduledAt && (
                            <div>Scheduled: {formatDateTime(campaign.scheduledAt)}</div>
                          )}
                          {campaign.sentAt && (
                            <div>Sent: {formatDateTime(campaign.sentAt)}</div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" className="flex-1" data-testid={`button-edit-${campaign.id}`}>
                            <i className="fas fa-edit mr-1"></i>
                            Edit
                          </Button>
                          <Button variant="outline" size="sm" className="flex-1" data-testid={`button-view-${campaign.id}`}>
                            <i className="fas fa-eye mr-1"></i>
                            View
                          </Button>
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
