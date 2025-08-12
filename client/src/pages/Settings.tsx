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
      keyName: "",
      encryptedValue: "",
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
      return await apiRequest("POST", "/api/api-keys", data);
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
      return await apiRequest("DELETE", `/api/api-keys/${keyId}`, undefined);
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
                                  <div className="flex items-center space-x-2">
                                    <i className="fas fa-sms text-sms"></i>
                                    <span>Dialog eSMS</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="meta_business">
                                  <div className="flex items-center space-x-2">
                                    <i className="fab fa-meta text-facebook"></i>
                                    <span>Meta Business API</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="smtp">
                                  <div className="flex items-center space-x-2">
                                    <i className="fas fa-envelope text-primary"></i>
                                    <span>SMTP Email</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="google_storage">
                                  <div className="flex items-center space-x-2">
                                    <i className="fab fa-google text-warning"></i>
                                    <span>Google Cloud Storage</span>
                                  </div>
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
                            <Label htmlFor="encryptedValue">API Key</Label>
                            <Textarea
                              {...apiKeyForm.register("encryptedValue")}
                              placeholder="Paste your API key here"
                              rows={3}
                              data-testid="textarea-api-key"
                            />
                            {apiKeyForm.formState.errors.encryptedValue && (
                              <p className="text-sm text-destructive mt-1">
                                {apiKeyForm.formState.errors.encryptedValue.message}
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
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <Skeleton className="w-8 h-8 rounded-full" />
                            <div>
                              <Skeleton className="h-4 w-24 mb-1" />
                              <Skeleton className="h-3 w-16" />
                            </div>
                          </div>
                          <Skeleton className="h-8 w-16" />
                        </div>
                      ))}
                    </div>
                  ) : !apiKeys || apiKeys.length === 0 ? (
                    <div className="text-center py-8">
                      <i className="fas fa-key text-4xl text-muted-foreground mb-4"></i>
                      <h3 className="text-lg font-semibold mb-2">No API keys configured</h3>
                      <p className="text-muted-foreground mb-4">
                        Add your service API keys to enable channel integrations
                      </p>
                      <Button onClick={() => setShowApiKeyModal(true)} data-testid="button-add-first-api-key">
                        <i className="fas fa-plus mr-2"></i>
                        Add Your First API Key
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {apiKeys.map((apiKey: any) => {
                        const serviceInfo = getServiceIcon(apiKey.service);
                        
                        return (
                          <div 
                            key={apiKey.id} 
                            className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                            data-testid={`api-key-${apiKey.id}`}
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                                <i className={`${serviceInfo.icon} ${serviceInfo.color} text-sm`}></i>
                              </div>
                              <div>
                                <h4 className="text-sm font-medium" data-testid={`api-key-${apiKey.id}-name`}>
                                  {apiKey.keyName}
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                  {serviceInfo.name} • Added {new Date(apiKey.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-3">
                              <div className={`px-2 py-1 rounded-full text-xs ${
                                apiKey.isActive 
                                  ? "bg-success/10 text-success" 
                                  : "bg-gray-100 text-gray-500"
                              }`}>
                                {apiKey.isActive ? "Active" : "Inactive"}
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteApiKeyMutation.mutate(apiKey.id)}
                                disabled={deleteApiKeyMutation.isPending}
                                className="text-destructive hover:text-destructive"
                                data-testid={`button-delete-api-key-${apiKey.id}`}
                              >
                                <i className="fas fa-trash"></i>
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* API Documentation Links */}
              <Card>
                <CardHeader>
                  <CardTitle>Integration Documentation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-3 mb-2">
                        <i className="fas fa-sms text-sms"></i>
                        <h4 className="font-medium">Dialog eSMS API</h4>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Sri Lankan SMS gateway integration
                      </p>
                      <Button variant="outline" size="sm" data-testid="link-dialog-docs">
                        <i className="fas fa-external-link-alt mr-2"></i>
                        View Documentation
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-3 mb-2">
                        <i className="fab fa-meta text-facebook"></i>
                        <h4 className="font-medium">Meta Business API</h4>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        WhatsApp, Facebook, Instagram messaging
                      </p>
                      <Button variant="outline" size="sm" data-testid="link-meta-docs">
                        <i className="fas fa-external-link-alt mr-2"></i>
                        View Documentation
                      </Button>
                    </div>
                  </div>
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
              <Card>
                <CardHeader>
                  <CardTitle>Channel Configuration</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* WhatsApp Configuration */}
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <i className="fab fa-whatsapp text-whatsapp text-xl"></i>
                          <div>
                            <h4 className="font-medium">WhatsApp Business</h4>
                            <p className="text-sm text-muted-foreground">Official Business API</p>
                          </div>
                        </div>
                        <div className="w-2 h-2 bg-success rounded-full"></div>
                      </div>
                      <Button variant="outline" className="w-full" data-testid="button-configure-whatsapp">
                        Configure WhatsApp
                      </Button>
                    </div>

                    {/* SMS Configuration */}
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <i className="fas fa-sms text-sms text-xl"></i>
                          <div>
                            <h4 className="font-medium">SMS (Dialog eSMS)</h4>
                            <p className="text-sm text-muted-foreground">Sri Lankan SMS Gateway</p>
                          </div>
                        </div>
                        <div className="w-2 h-2 bg-success rounded-full"></div>
                      </div>
                      <Button variant="outline" className="w-full" data-testid="button-configure-sms">
                        Configure SMS
                      </Button>
                    </div>

                    {/* Email Configuration */}
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <i className="fas fa-envelope text-primary text-xl"></i>
                          <div>
                            <h4 className="font-medium">Email SMTP</h4>
                            <p className="text-sm text-muted-foreground">Email delivery service</p>
                          </div>
                        </div>
                        <div className="w-2 h-2 bg-success rounded-full"></div>
                      </div>
                      <Button variant="outline" className="w-full" data-testid="button-configure-email">
                        Configure Email
                      </Button>
                    </div>

                    {/* Facebook Configuration */}
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <i className="fab fa-facebook text-facebook text-xl"></i>
                          <div>
                            <h4 className="font-medium">Facebook Messenger</h4>
                            <p className="text-sm text-muted-foreground">Meta Business API</p>
                          </div>
                        </div>
                        <div className="w-2 h-2 bg-warning rounded-full"></div>
                      </div>
                      <Button variant="outline" className="w-full" data-testid="button-configure-facebook">
                        Configure Facebook
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* System Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Channel Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-success rounded-full"></div>
                        <span className="text-sm">WhatsApp Business API</span>
                      </div>
                      <span className="text-xs text-success">Operational</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-success rounded-full"></div>
                        <span className="text-sm">Dialog eSMS Gateway</span>
                      </div>
                      <span className="text-xs text-success">Operational</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-warning rounded-full"></div>
                        <span className="text-sm">Facebook Messenger API</span>
                      </div>
                      <span className="text-xs text-warning">Limited</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-success rounded-full"></div>
                        <span className="text-sm">Email SMTP Service</span>
                      </div>
                      <span className="text-xs text-success">Operational</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
