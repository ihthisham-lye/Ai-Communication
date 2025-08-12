import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, XCircle, Settings, MessageSquare, Mail, Phone, Facebook, Instagram, Loader2 } from "lucide-react";

interface ApiKey {
  id: string;
  service: string;
  channel: string;
  keyName: string;
  keyValue: string;
  isActive: boolean;
}

interface IntegrationConfig {
  [key: string]: string;
}

const channelConfigs = {
  email: {
    name: "Email (SMTP)",
    icon: Mail,
    description: "Configure SMTP settings for email delivery",
    fields: [
      { key: "SMTP_HOST", label: "SMTP Host", placeholder: "smtp.gmail.com", type: "text" },
      { key: "SMTP_PORT", label: "SMTP Port", placeholder: "587", type: "number" },
      { key: "SMTP_USER", label: "SMTP Username", placeholder: "your-email@gmail.com", type: "email" },
      { key: "SMTP_PASSWORD", label: "SMTP Password", placeholder: "your-app-password", type: "password" },
      { key: "FROM_EMAIL", label: "From Email", placeholder: "no-reply@yourcompany.com", type: "email" },
      { key: "FROM_NAME", label: "From Name", placeholder: "Your Company", type: "text" }
    ]
  },
  whatsapp: {
    name: "WhatsApp Business",
    icon: MessageSquare,
    description: "Connect to WhatsApp Business API (Meta Business)",
    fields: [
      { key: "ACCESS_TOKEN", label: "Access Token", placeholder: "Your Meta Business Access Token", type: "password" },
      { key: "PHONE_NUMBER_ID", label: "Phone Number ID", placeholder: "Your WhatsApp Phone Number ID", type: "text" },
      { key: "BUSINESS_ACCOUNT_ID", label: "Business Account ID", placeholder: "Your Business Account ID", type: "text" },
      { key: "WEBHOOK_TOKEN", label: "Webhook Token", placeholder: "Your Webhook Verification Token", type: "password" }
    ]
  },
  sms: {
    name: "SMS (Dialog eSMS)",
    icon: Phone,
    description: "Configure Dialog eSMS API for Sri Lankan SMS delivery",
    fields: [
      { key: "API_KEY", label: "API Key", placeholder: "Your Dialog eSMS API Key", type: "password" },
      { key: "SENDER_ID", label: "Sender ID", placeholder: "YourBrand", type: "text" },
      { key: "API_URL", label: "API URL", placeholder: "https://api.dialog.lk/esms/v1", type: "text" }
    ]
  },
  facebook: {
    name: "Facebook Messenger",
    icon: Facebook,
    description: "Connect to Facebook Messenger API",
    fields: [
      { key: "ACCESS_TOKEN", label: "Page Access Token", placeholder: "Your Facebook Page Access Token", type: "password" },
      { key: "PAGE_ID", label: "Page ID", placeholder: "Your Facebook Page ID", type: "text" },
      { key: "APP_ID", label: "App ID", placeholder: "Your Facebook App ID", type: "text" },
      { key: "APP_SECRET", label: "App Secret", placeholder: "Your Facebook App Secret", type: "password" }
    ]
  },
  instagram: {
    name: "Instagram Direct",
    icon: Instagram,
    description: "Connect to Instagram Direct Messages API",
    fields: [
      { key: "ACCESS_TOKEN", label: "Access Token", placeholder: "Your Instagram Access Token", type: "password" },
      { key: "ACCOUNT_ID", label: "Instagram Account ID", placeholder: "Your Instagram Business Account ID", type: "text" },
      { key: "APP_ID", label: "App ID", placeholder: "Your Facebook App ID", type: "text" },
      { key: "APP_SECRET", label: "App Secret", placeholder: "Your Facebook App Secret", type: "password" }
    ]
  }
};

export default function IntegrationSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeChannel, setActiveChannel] = useState<string>("email");
  const [configurations, setConfigurations] = useState<{ [channel: string]: IntegrationConfig }>({});
  const [connectionStatus, setConnectionStatus] = useState<{ [channel: string]: boolean | null }>({});

  const { data: apiKeys, isLoading } = useQuery<ApiKey[]>({
    queryKey: ['/api/api-keys'],
  });

  const saveConfigMutation = useMutation({
    mutationFn: async ({ channel, config }: { channel: string; config: IntegrationConfig }) => {
      // Delete existing keys for this channel
      const existingKeys = apiKeys?.filter(key => key.channel === channel) || [];
      
      for (const key of existingKeys) {
        await apiRequest(`/api/api-keys/${key.id}`, {
          method: 'DELETE'
        });
      }

      // Add new keys
      for (const [keyName, keyValue] of Object.entries(config)) {
        if (keyValue.trim()) {
          await apiRequest('/api/api-keys', {
            method: 'POST',
            body: {
              service: channelConfigs[channel as keyof typeof channelConfigs].name,
              channel,
              keyName,
              keyValue
            }
          });
        }
      }
    },
    onSuccess: () => {
      toast({
        title: "Configuration saved",
        description: "Integration settings have been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/api-keys'] });
    },
    onError: (error) => {
      toast({
        title: "Error saving configuration",
        description: error instanceof Error ? error.message : "Failed to save settings",
        variant: "destructive",
      });
    },
  });

  const testConnectionMutation = useMutation({
    mutationFn: async (channel: string) => {
      const response = await apiRequest('/api/integrations/test-connection', {
        method: 'POST',
        body: { channel }
      });
      return response;
    },
    onSuccess: (data, channel) => {
      setConnectionStatus(prev => ({ ...prev, [channel]: data.success }));
      toast({
        title: data.success ? "Connection successful" : "Connection failed",
        description: data.success 
          ? `${channelConfigs[channel as keyof typeof channelConfigs].name} is configured correctly.`
          : `Failed to connect: ${data.error}`,
        variant: data.success ? "default" : "destructive",
      });
    },
    onError: (error, channel) => {
      setConnectionStatus(prev => ({ ...prev, [channel]: false }));
      toast({
        title: "Connection test failed",
        description: error instanceof Error ? error.message : "Failed to test connection",
        variant: "destructive",
      });
    },
  });

  const handleConfigChange = (channel: string, key: string, value: string) => {
    setConfigurations(prev => ({
      ...prev,
      [channel]: {
        ...prev[channel],
        [key]: value
      }
    }));
  };

  const handleSaveConfig = (channel: string) => {
    const config = configurations[channel] || {};
    saveConfigMutation.mutate({ channel, config });
  };

  const handleTestConnection = (channel: string) => {
    testConnectionMutation.mutate(channel);
  };

  const getCurrentConfig = (channel: string) => {
    const channelKeys = apiKeys?.filter(key => key.channel === channel) || [];
    const config: IntegrationConfig = {};
    channelKeys.forEach(key => {
      config[key.keyName] = key.keyValue;
    });
    return { ...config, ...configurations[channel] };
  };

  const isChannelConfigured = (channel: string) => {
    const channelKeys = apiKeys?.filter(key => key.channel === channel) || [];
    return channelKeys.length > 0;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading integration settings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Integration Settings</h2>
        <p className="text-muted-foreground">
          Configure your communication channel integrations to start sending messages.
        </p>
      </div>

      <Tabs value={activeChannel} onValueChange={setActiveChannel}>
        <TabsList className="grid w-full grid-cols-5">
          {Object.entries(channelConfigs).map(([key, config]) => {
            const Icon = config.icon;
            return (
              <TabsTrigger key={key} value={key} className="flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {config.name.split(' ')[0]}
                {isChannelConfigured(key) && (
                  <Badge variant="outline" className="ml-1 h-4 px-1">
                    {connectionStatus[key] === true && <CheckCircle2 className="h-3 w-3 text-green-500" />}
                    {connectionStatus[key] === false && <XCircle className="h-3 w-3 text-red-500" />}
                    {connectionStatus[key] === null && <Settings className="h-3 w-3 text-blue-500" />}
                  </Badge>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {Object.entries(channelConfigs).map(([channel, config]) => {
          const Icon = config.icon;
          const currentConfig = getCurrentConfig(channel);
          const configured = isChannelConfigured(channel);
          
          return (
            <TabsContent key={channel} value={channel}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Icon className="h-5 w-5" />
                    {config.name}
                    <div className="flex items-center gap-2 ml-auto">
                      {configured && (
                        <Badge variant={connectionStatus[channel] === true ? "default" : "secondary"}>
                          {connectionStatus[channel] === true && <CheckCircle2 className="h-3 w-3 mr-1" />}
                          {connectionStatus[channel] === false && <XCircle className="h-3 w-3 mr-1" />}
                          {connectionStatus[channel] === null && <Settings className="h-3 w-3 mr-1" />}
                          {connectionStatus[channel] === true ? "Connected" : 
                           connectionStatus[channel] === false ? "Connection Failed" : "Configured"}
                        </Badge>
                      )}
                    </div>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">{config.description}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {config.fields.map((field) => (
                      <div key={field.key} className="space-y-2">
                        <Label htmlFor={`${channel}-${field.key}`}>{field.label}</Label>
                        <Input
                          id={`${channel}-${field.key}`}
                          type={field.type}
                          placeholder={field.placeholder}
                          value={currentConfig[field.key] || ''}
                          onChange={(e) => handleConfigChange(channel, field.key, e.target.value)}
                          data-testid={`input-${channel}-${field.key.toLowerCase()}`}
                        />
                      </div>
                    ))}
                  </div>
                  
                  <Separator />
                  
                  <div className="flex gap-3">
                    <Button 
                      onClick={() => handleSaveConfig(channel)}
                      disabled={saveConfigMutation.isPending}
                      data-testid={`button-save-${channel}`}
                    >
                      {saveConfigMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                      Save Configuration
                    </Button>
                    
                    {configured && (
                      <Button 
                        variant="outline" 
                        onClick={() => handleTestConnection(channel)}
                        disabled={testConnectionMutation.isPending}
                        data-testid={`button-test-${channel}`}
                      >
                        {testConnectionMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                        Test Connection
                      </Button>
                    )}
                  </div>

                  {channel === 'whatsapp' && (
                    <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/50 rounded-lg">
                      <h4 className="font-medium text-sm mb-2">Setup Instructions:</h4>
                      <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                        <li>Create a Meta Business account and app</li>
                        <li>Request WhatsApp Business API access</li>
                        <li>Complete Tech Provider onboarding process</li>
                        <li>Get your access tokens from the Meta Developer Console</li>
                        <li>Configure webhook endpoints in your Meta app settings</li>
                      </ol>
                    </div>
                  )}

                  {channel === 'sms' && (
                    <div className="mt-4 p-4 bg-green-50 dark:bg-green-950/50 rounded-lg">
                      <h4 className="font-medium text-sm mb-2">Dialog eSMS Setup:</h4>
                      <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                        <li>Register for Dialog eSMS API access</li>
                        <li>Get your API key from Dialog developer portal</li>
                        <li>Register your sender ID with Dialog</li>
                        <li>Test with a small volume before bulk sending</li>
                      </ol>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}