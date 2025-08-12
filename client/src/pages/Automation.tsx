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
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAutomationRuleSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Skeleton } from "@/components/ui/skeleton";
import { z } from "zod";

type AutomationRuleFormData = z.infer<typeof insertAutomationRuleSchema>;

const getChannelIcon = (channel: string) => {
  switch (channel) {
    case "whatsapp":
      return { icon: "fab fa-whatsapp", textColor: "text-whatsapp" };
    case "sms":
      return { icon: "fas fa-sms", textColor: "text-sms" };
    case "email":
      return { icon: "fas fa-envelope", textColor: "text-primary" };
    case "facebook":
      return { icon: "fab fa-facebook", textColor: "text-facebook" };
    case "instagram":
      return { icon: "fab fa-instagram", textColor: "text-instagram" };
    default:
      return { icon: "fas fa-paper-plane", textColor: "text-gray-500" };
  }
};

export default function Automation() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: automationRules, isLoading } = useQuery({
    queryKey: ["/api/automation-rules"],
  });

  const { data: templates } = useQuery({
    queryKey: ["/api/templates"],
  });

  const form = useForm<AutomationRuleFormData>({
    resolver: zodResolver(insertAutomationRuleSchema),
    defaultValues: {
      name: "",
      description: "",
      channel: "whatsapp",
      triggerKeywords: [],
      isActive: true,
      triggerCount: 0,
    },
  });

  const createRuleMutation = useMutation({
    mutationFn: async (data: AutomationRuleFormData) => {
      return await apiRequest("POST", "/api/automation-rules", data);
    },
    onSuccess: () => {
      toast({
        title: "Automation rule created successfully",
        description: "Your automation rule is now active",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/automation-rules"] });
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
        title: "Failed to create automation rule",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const toggleRuleMutation = useMutation({
    mutationFn: async ({ ruleId, isActive }: { ruleId: string; isActive: boolean }) => {
      return await apiRequest("PUT", `/api/automation-rules/${ruleId}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation-rules"] });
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
        title: "Failed to update automation rule",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AutomationRuleFormData) => {
    // Convert keywords string to array
    const keywordsString = (data as any).keywordsString || "";
    const keywords = keywordsString.split(",").map((k: string) => k.trim()).filter((k: string) => k);
    
    createRuleMutation.mutate({
      ...data,
      triggerKeywords: keywords,
    });
  };

  const filteredRules = automationRules?.filter((rule: any) => {
    return !searchTerm || 
      rule.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rule.description?.toLowerCase().includes(searchTerm.toLowerCase());
  }) || [];

  return (
    <div className="flex h-screen bg-surface">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Automation" 
          subtitle="Set up automated responses and workflows" 
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Input
                placeholder="Search automation rules..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-80"
                data-testid="input-search-rules"
              />
              <Button variant="outline" data-testid="button-filter">
                <i className="fas fa-filter mr-2"></i>
                Filter
              </Button>
            </div>
            
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
              <DialogTrigger asChild>
                <Button data-testid="button-create-rule">
                  <i className="fas fa-plus mr-2"></i>
                  Create Rule
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Create Automation Rule</DialogTitle>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Rule Name</Label>
                    <Input
                      {...form.register("name")}
                      placeholder="Enter rule name"
                      data-testid="input-rule-name"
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
                      placeholder="Describe what this rule does"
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

                  <div>
                    <Label htmlFor="keywords">Trigger Keywords</Label>
                    <Input
                      {...form.register("keywordsString" as any)}
                      placeholder="hello, hi, support (comma-separated)"
                      data-testid="input-keywords"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Enter keywords separated by commas that will trigger this automation
                    </p>
                  </div>

                  {templates && templates.length > 0 && (
                    <div>
                      <Label htmlFor="template">Response Template</Label>
                      <Select onValueChange={(value) => form.setValue("responseTemplateId", value || undefined)}>
                        <SelectTrigger data-testid="select-template">
                          <SelectValue placeholder="Select a response template" />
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

                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={form.watch("isActive")}
                      onCheckedChange={(checked) => form.setValue("isActive", checked)}
                      data-testid="switch-active"
                    />
                    <Label htmlFor="isActive">Rule is active</Label>
                  </div>
                  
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
                      disabled={createRuleMutation.isPending}
                      data-testid="button-save-rule"
                    >
                      {createRuleMutation.isPending ? "Creating..." : "Create Rule"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-6 w-48" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                    <Skeleton className="h-4 w-32" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredRules.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <i className="fas fa-robot text-6xl text-muted-foreground mb-4"></i>
                <h3 className="text-lg font-semibold mb-2">No automation rules found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm ? "No rules match your search criteria" : "Start by creating your first automation rule"}
                </p>
                <Button onClick={() => setShowCreateModal(true)} data-testid="button-create-first-rule">
                  <i className="fas fa-plus mr-2"></i>
                  Create Your First Rule
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredRules.map((rule: any) => {
                const channelInfo = getChannelIcon(rule.channel);
                
                return (
                  <Card key={rule.id} className="hover:shadow-lg transition-shadow" data-testid={`rule-${rule.id}`}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <i className={`${channelInfo.icon} ${channelInfo.textColor}`}></i>
                          <div>
                            <h3 className="text-lg font-semibold" data-testid={`rule-${rule.id}-name`}>
                              {rule.name}
                            </h3>
                            <p className="text-sm text-muted-foreground font-normal">
                              {rule.description || "No description"}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Badge variant={rule.isActive ? "default" : "secondary"} className={rule.isActive ? "bg-success text-white" : ""}>
                            {rule.isActive ? "Active" : "Inactive"}
                          </Badge>
                          <Switch
                            checked={rule.isActive}
                            onCheckedChange={(checked) => 
                              toggleRuleMutation.mutate({ ruleId: rule.id, isActive: checked })
                            }
                            disabled={toggleRuleMutation.isPending}
                            data-testid={`switch-${rule.id}`}
                          />
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Trigger Keywords */}
                        <div>
                          <h4 className="text-sm font-medium mb-2">Trigger Keywords</h4>
                          <div className="flex flex-wrap gap-2">
                            {rule.triggerKeywords && rule.triggerKeywords.length > 0 ? (
                              rule.triggerKeywords.map((keyword: string, index: number) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {keyword}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-sm text-muted-foreground">No keywords defined</span>
                            )}
                          </div>
                        </div>

                        {/* Statistics */}
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Channel</p>
                            <p className="font-semibold capitalize">{rule.channel}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Triggered</p>
                            <p className="font-semibold" data-testid={`rule-${rule.id}-triggers`}>
                              {rule.triggerCount || 0} times
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Created</p>
                            <p className="font-semibold">
                              {new Date(rule.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        {/* Response Template */}
                        {rule.responseTemplate && (
                          <div>
                            <h4 className="text-sm font-medium mb-2">Response Template</h4>
                            <div className="p-3 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium">{rule.responseTemplate.name}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {rule.responseTemplate.content?.substring(0, 100)}
                                {rule.responseTemplate.content?.length > 100 ? "..." : ""}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex space-x-2 pt-2 border-t">
                          <Button variant="outline" size="sm" data-testid={`button-edit-${rule.id}`}>
                            <i className="fas fa-edit mr-2"></i>
                            Edit
                          </Button>
                          <Button variant="outline" size="sm" data-testid={`button-test-${rule.id}`}>
                            <i className="fas fa-play mr-2"></i>
                            Test
                          </Button>
                          <Button variant="outline" size="sm" className="text-destructive" data-testid={`button-delete-${rule.id}`}>
                            <i className="fas fa-trash mr-2"></i>
                            Delete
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
