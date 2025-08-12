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
import { insertMessageTemplateSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Skeleton } from "@/components/ui/skeleton";
import { z } from "zod";

type TemplateFormData = z.infer<typeof insertMessageTemplateSchema>;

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

export default function Templates() {
  const [searchTerm, setSearchTerm] = useState("");
  const [channelFilter, setChannelFilter] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: templates, isLoading } = useQuery({
    queryKey: ["/api/templates"],
  });

  const form = useForm<TemplateFormData>({
    resolver: zodResolver(insertMessageTemplateSchema),
    defaultValues: {
      name: "",
      channel: "whatsapp",
      subject: "",
      content: "",
      variables: [],
      isActive: true,
    },
  });

  const createTemplateMutation = useMutation({
    mutationFn: async (data: TemplateFormData) => {
      return await apiRequest("POST", "/api/templates", data);
    },
    onSuccess: () => {
      toast({
        title: "Template created successfully",
        description: "Your message template is now available",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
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
        title: "Failed to create template",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: async (templateId: string) => {
      return await apiRequest("DELETE", `/api/templates/${templateId}`, undefined);
    },
    onSuccess: () => {
      toast({
        title: "Template deleted successfully",
        description: "The template has been removed",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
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
        title: "Failed to delete template",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: TemplateFormData) => {
    // Process variables from string
    const variablesString = (data as any).variablesString || "";
    const variables = variablesString.split(",").map((v: string) => v.trim()).filter((v: string) => v);
    
    createTemplateMutation.mutate({
      ...data,
      variables,
    });
  };

  const filteredTemplates = templates?.filter((template: any) => {
    const matchesSearch = !searchTerm || 
      template.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.content?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesChannel = channelFilter === "all" || template.channel === channelFilter;
    
    return matchesSearch && matchesChannel;
  }) || [];

  return (
    <div className="flex h-screen bg-surface">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Templates" 
          subtitle="Create and manage reusable message templates" 
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Input
                placeholder="Search templates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-80"
                data-testid="input-search-templates"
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

              <Button variant="outline" data-testid="button-import">
                <i className="fas fa-upload mr-2"></i>
                Import
              </Button>
            </div>
            
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
              <DialogTrigger asChild>
                <Button data-testid="button-create-template">
                  <i className="fas fa-plus mr-2"></i>
                  Create Template
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Create Message Template</DialogTitle>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Template Name</Label>
                    <Input
                      {...form.register("name")}
                      placeholder="Enter template name"
                      data-testid="input-template-name"
                    />
                    {form.formState.errors.name && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.name.message}
                      </p>
                    )}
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

                  {form.watch("channel") === "email" && (
                    <div>
                      <Label htmlFor="subject">Subject Line</Label>
                      <Input
                        {...form.register("subject")}
                        placeholder="Email subject line"
                        data-testid="input-subject"
                      />
                    </div>
                  )}
                  
                  <div>
                    <Label htmlFor="content">Message Content</Label>
                    <Textarea
                      {...form.register("content")}
                      placeholder="Enter your message template..."
                      rows={4}
                      data-testid="textarea-content"
                    />
                    {form.formState.errors.content && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.content.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="variables">Variables (Optional)</Label>
                    <Input
                      {...form.register("variablesString" as any)}
                      placeholder="name, email, company (comma-separated)"
                      data-testid="input-variables"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Use variables like {"{name}"} in your content for personalization
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={form.watch("isActive")}
                      onCheckedChange={(checked) => form.setValue("isActive", checked)}
                      data-testid="switch-active"
                    />
                    <Label htmlFor="isActive">Template is active</Label>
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
                      disabled={createTemplateMutation.isPending}
                      data-testid="button-save-template"
                    >
                      {createTemplateMutation.isPending ? "Creating..." : "Create Template"}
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
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-6 w-32" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                    <Skeleton className="h-4 w-24" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredTemplates.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <i className="fas fa-file-alt text-6xl text-muted-foreground mb-4"></i>
                <h3 className="text-lg font-semibold mb-2">No templates found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm || channelFilter !== "all" 
                    ? "No templates match your current filters" 
                    : "Start by creating your first message template"
                  }
                </p>
                <Button onClick={() => setShowCreateModal(true)} data-testid="button-create-first-template">
                  <i className="fas fa-plus mr-2"></i>
                  Create Your First Template
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((template: any) => {
                const channelInfo = getChannelIcon(template.channel);
                
                return (
                  <Card key={template.id} className="hover:shadow-lg transition-shadow" data-testid={`template-${template.id}`}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <i className={`${channelInfo.icon} ${channelInfo.textColor}`}></i>
                          <span className="text-lg font-semibold" data-testid={`template-${template.id}-name`}>
                            {template.name}
                          </span>
                        </div>
                        <Badge variant={template.isActive ? "default" : "secondary"} className={template.isActive ? "bg-success text-white" : ""}>
                          {template.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </CardTitle>
                      <p className="text-sm text-muted-foreground capitalize">
                        {template.channel} Template
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Subject for email templates */}
                        {template.subject && (
                          <div>
                            <h4 className="text-sm font-medium mb-1">Subject</h4>
                            <p className="text-sm text-gray-700" data-testid={`template-${template.id}-subject`}>
                              {template.subject}
                            </p>
                          </div>
                        )}

                        {/* Content Preview */}
                        <div>
                          <h4 className="text-sm font-medium mb-1">Content Preview</h4>
                          <p className="text-sm text-gray-700 line-clamp-3" data-testid={`template-${template.id}-content`}>
                            {template.content || "No content"}
                          </p>
                        </div>

                        {/* Variables */}
                        {template.variables && template.variables.length > 0 && (
                          <div>
                            <h4 className="text-sm font-medium mb-2">Variables</h4>
                            <div className="flex flex-wrap gap-1">
                              {template.variables.map((variable: string, index: number) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {"{" + variable + "}"}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Metadata */}
                        <div className="text-xs text-muted-foreground pt-2 border-t">
                          <div>Created: {new Date(template.createdAt).toLocaleDateString()}</div>
                          {template.updatedAt && template.updatedAt !== template.createdAt && (
                            <div>Updated: {new Date(template.updatedAt).toLocaleDateString()}</div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex space-x-2 pt-2">
                          <Button variant="outline" size="sm" className="flex-1" data-testid={`button-edit-${template.id}`}>
                            <i className="fas fa-edit mr-1"></i>
                            Edit
                          </Button>
                          <Button variant="outline" size="sm" className="flex-1" data-testid={`button-use-${template.id}`}>
                            <i className="fas fa-paper-plane mr-1"></i>
                            Use
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-destructive"
                            onClick={() => deleteTemplateMutation.mutate(template.id)}
                            disabled={deleteTemplateMutation.isPending}
                            data-testid={`button-delete-${template.id}`}
                          >
                            <i className="fas fa-trash"></i>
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
