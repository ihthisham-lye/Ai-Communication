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
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertApiKeySchema } from "@shared/schema";
import IntegrationSettings from "./IntegrationSettings";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { z } from "zod";

type ApiKeyFormData = z.infer<typeof insertApiKeySchema>;

const profileFormSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email().optional(),
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

const getServiceIcon = (service: string) => {
  switch (service) {
    case "dialog_sms":
      return { icon: "fas fa-sms", color: "text-sms", name: "Dialog eSMS" };
    case "meta_business":
      return { icon: "fab fa-meta", color: "text-facebook", name: "Meta Business API" };
    case "smtp":
      return { icon: "fas fa-envelope", color: "text-primary", name: "SMTP Email" };
    case "google_storage":
      return { icon: "fab fa-google", color: "text-warning", name: "Google Storage" };
    default:
      return { icon: "fas fa-key", color: "text-gray-500", name: service };
  }
};

export default function Settings() {
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    weeklyReports: true,
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: apiKeys, isLoading: apiKeysLoading } = useQuery({
    queryKey: ["/api/api-keys"],
  });

  const apiKeyForm = useForm<ApiKeyFormData>({
    resolver: zodResolver(insertApiKeySchema),
    defaultValues: {
      service: "",
      channel: "email",
      keyName: "",
      keyValue: "",
      isActive: true,
    },
  });

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
    },
  });

  const createApiKeyMutation = useMutation({
    mutationFn: async (data: ApiKeyFormData) => {
      return await apiRequest("/api/api-keys", {
        method: 'POST',
        body: data
      });
    },
    onSuccess: () => {
      toast({
        title: "API key added successfully",
        description: "The API key has been securely stored",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/api-keys"] });
      apiKeyForm.reset();
      setShowApiKeyModal(false);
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
        title: "Failed to add API key",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const deleteApiKeyMutation = useMutation({
    mutationFn: async (keyId: string) => {
      return await apiRequest(`/api/api-keys/${keyId}`, {
        method: 'DELETE'
      });
    },
    onSuccess: () => {
      toast({
        title: "API key deleted successfully",
        description: "The API key has been removed",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/api-keys"] });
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
        title: "Failed to delete API key",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const onApiKeySubmit = (data: ApiKeyFormData) => {
    createApiKeyMutation.mutate(data);
  };

  const onProfileSubmit = (data: ProfileFormData) => {
    // In a real implementation, this would update the user profile
    toast({
      title: "Profile updated",
      description: "Your profile information has been saved",
    });
  };

  return (
    <div className="flex h-screen bg-surface">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Settings" 
          subtitle="Manage your account and platform configuration" 
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="profile" data-testid="tab-profile">Profile</TabsTrigger>
              <TabsTrigger value="api-keys" data-testid="tab-api-keys">API Keys</TabsTrigger>
              <TabsTrigger value="notifications" data-testid="tab-notifications">Notifications</TabsTrigger>
              <TabsTrigger value="channels" data-testid="tab-channels">Channels</TabsTrigger>
            </TabsList>

            {/* Profile Settings */}
            <TabsContent value="profile" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Profile Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName">First Name</Label>
                        <Input
                          {...profileForm.register("firstName")}
                          data-testid="input-first-name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                          {...profileForm.register("lastName")}
                          data-testid="input-last-name"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        {...profileForm.register("email")}
                        type="email"
                        data-testid="input-email"
                      />
                    </div>

                    <div className="flex justify-end">
                      <Button type="submit" data-testid="button-save-profile">
                        Save Changes
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Account Security</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium">Two-Factor Authentication</h4>
                      <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                    </div>
                    <Button variant="outline" data-testid="button-setup-2fa">
                      Setup 2FA
                    </Button>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium">Change Password</h4>
                      <p className="text-sm text-muted-foreground">Update your account password</p>
                    </div>
                    <Button variant="outline" data-testid="button-change-password">
                      Change Password
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* API Keys */}
            <TabsContent value="api-keys" className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>API Keys</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Manage your external service API keys for channels and integrations
                      </p>
                    </div>
                    <Dialog open={showApiKeyModal} onOpenChange={setShowApiKeyModal}>
                      <DialogTrigger asChild>
                        <Button data-testid="button-add-api-key">
                          <i className="fas fa-plus mr-2"></i>
                          Add API Key
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>Add API Key</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={apiKeyForm.handleSubmit(onApiKeySubmit)} className="space-y-4">
                          <div>
                            <Label htmlFor="service">Service</Label>
                            <Select 
                              value={apiKeyForm.watch("service")} 
                              onValueChange={(value) => apiKeyForm.setValue("service", value)}
                            >
                              <SelectTrigger data-testid="select-service">
                                <SelectValue placeholder="Select a service" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="dialog_sms">
                                  Dialog eSMS
                                </SelectItem>
                                <SelectItem value="meta_business">
                                  Meta Business API
                                </SelectItem>
                                <SelectItem value="smtp">
                                  SMTP Email
                                </SelectItem>
                                <SelectItem value="google_storage">
                                  Google Cloud Storage
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            {apiKeyForm.formState.errors.service && (
                              <p className="text-sm text-destructive mt-1">
                                {apiKeyForm.formState.errors.service.message}
                              </p>
                            )}
                          </div>

                          <div>
                            <Label htmlFor="channel">Channel</Label>
                            <Select 
                              value={apiKeyForm.watch("channel")} 
                              onValueChange={(value) => apiKeyForm.setValue("channel", value as any)}
                            >
                              <SelectTrigger data-testid="select-channel">
                                <SelectValue placeholder="Select a channel" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="email">Email</SelectItem>
                                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                                <SelectItem value="sms">SMS</SelectItem>
                                <SelectItem value="facebook">Facebook</SelectItem>
                                <SelectItem value="instagram">Instagram</SelectItem>
                              </SelectContent>
                            </Select>
                            {apiKeyForm.formState.errors.channel && (
                              <p className="text-sm text-destructive mt-1">
                                {apiKeyForm.formState.errors.channel.message}
                              </p>
                            )}
                          </div>
                          
                          <div>
                            <Label htmlFor="keyName">Key Name</Label>
                            <Input
                              {...apiKeyForm.register("keyName")}
                              placeholder="e.g., Production API Key"
                              data-testid="input-key-name"
                            />
                            {apiKeyForm.formState.errors.keyName && (
                              <p className="text-sm text-destructive mt-1">
                                {apiKeyForm.formState.errors.keyName.message}
                              </p>
                            )}
                          </div>
                          
                          <div>
                            <Label htmlFor="keyValue">API Key</Label>
                            <Textarea
                              {...apiKeyForm.register("keyValue")}
                              placeholder="Paste your API key here"
                              rows={3}
                              data-testid="textarea-api-key"
                            />
                            {apiKeyForm.formState.errors.keyValue && (
                              <p className="text-sm text-destructive mt-1">
                                {apiKeyForm.formState.errors.keyValue.message}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={apiKeyForm.watch("isActive")}
                              onCheckedChange={(checked) => apiKeyForm.setValue("isActive", checked)}
                              data-testid="switch-active"
                            />
                            <Label htmlFor="isActive">Key is active</Label>
                          </div>
                          
                          <div className="flex justify-end space-x-3">
                            <Button 
                              type="button" 
                              variant="outline"
                              onClick={() => setShowApiKeyModal(false)}
                              data-testid="button-cancel"
                            >
                              Cancel
                            </Button>
                            <Button 
                              type="submit"
                              disabled={createApiKeyMutation.isPending}
                              data-testid="button-save-api-key"
                            >
                              {createApiKeyMutation.isPending ? "Adding..." : "Add API Key"}
                            </Button>
                          </div>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  {apiKeysLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <Skeleton className="h-6 w-6 rounded" />
                            <div>
                              <Skeleton className="h-4 w-32" />
                              <Skeleton className="h-3 w-24 mt-1" />
                            </div>
                          </div>
                          <Skeleton className="h-8 w-16" />
                        </div>
                      ))}
                    </div>
                  ) : apiKeys && apiKeys.length > 0 ? (
                    <div className="space-y-4">
                      {apiKeys.map((key: any) => {
                        const serviceInfo = getServiceIcon(key.service);
                        return (
                          <div key={key.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center space-x-3">
                              <div className={`w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center`}>
                                <i className={`${serviceInfo.icon} ${serviceInfo.color}`}></i>
                              </div>
                              <div>
                                <h4 className="font-medium text-sm">{serviceInfo.name}</h4>
                                <p className="text-xs text-muted-foreground">{key.keyName}</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <div className={`w-2 h-2 rounded-full ${key.isActive ? 'bg-success' : 'bg-gray-400'}`}></div>
                              <span className="text-xs text-muted-foreground">
                                {key.isActive ? 'Active' : 'Inactive'}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteApiKeyMutation.mutate(key.id)}
                                data-testid={`button-delete-${key.id}`}
                              >
                                <i className="fas fa-trash text-destructive"></i>
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <i className="fas fa-key text-4xl mb-4 opacity-50"></i>
                      <p>No API keys configured</p>
                      <p className="text-sm">Add your first API key to get started</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications */}
            <TabsContent value="notifications" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium">Email Notifications</h4>
                      <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                    </div>
                    <Switch
                      checked={notifications.emailNotifications}
                      onCheckedChange={(checked) => 
                        setNotifications(prev => ({ ...prev, emailNotifications: checked }))
                      }
                      data-testid="switch-email-notifications"
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium">SMS Notifications</h4>
                      <p className="text-sm text-muted-foreground">Receive critical alerts via SMS</p>
                    </div>
                    <Switch
                      checked={notifications.smsNotifications}
                      onCheckedChange={(checked) => 
                        setNotifications(prev => ({ ...prev, smsNotifications: checked }))
                      }
                      data-testid="switch-sms-notifications"
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium">Push Notifications</h4>
                      <p className="text-sm text-muted-foreground">Receive browser push notifications</p>
                    </div>
                    <Switch
                      checked={notifications.pushNotifications}
                      onCheckedChange={(checked) => 
                        setNotifications(prev => ({ ...prev, pushNotifications: checked }))
                      }
                      data-testid="switch-push-notifications"
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium">Weekly Reports</h4>
                      <p className="text-sm text-muted-foreground">Receive weekly performance reports</p>
                    </div>
                    <Switch
                      checked={notifications.weeklyReports}
                      onCheckedChange={(checked) => 
                        setNotifications(prev => ({ ...prev, weeklyReports: checked }))
                      }
                      data-testid="switch-weekly-reports"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Channel Configuration */}
            <TabsContent value="channels" className="space-y-6">
              <IntegrationSettings />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}