import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { insertMessageSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { ObjectUploader } from "./ObjectUploader";
import { z } from "zod";

interface ComposeModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultChannel?: string;
}

const composeFormSchema = insertMessageSchema.extend({
  recipients: z.string().min(1, "Recipients are required"),
  attachmentURLs: z.array(z.string()).optional(),
});

type ComposeFormData = z.infer<typeof composeFormSchema>;

export default function ComposeModal({ isOpen, onClose, defaultChannel = "" }: ComposeModalProps) {
  const [attachmentURLs, setAttachmentURLs] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: contacts } = useQuery({
    queryKey: ["/api/contacts"],
    enabled: isOpen,
  });

  const { data: templates } = useQuery({
    queryKey: ["/api/templates"],
    enabled: isOpen,
  });

  const form = useForm<ComposeFormData>({
    resolver: zodResolver(composeFormSchema),
    defaultValues: {
      channel: (defaultChannel as any) || "whatsapp",
      content: "",
      subject: "",
      recipients: "",
      attachmentURLs: [],
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: ComposeFormData) => {
      // For now, we'll create a single message. In a real implementation,
      // you'd parse recipients and create multiple messages
      const messageData = {
        ...data,
        attachments: attachmentURLs,
        contactId: null, // Would be resolved from recipients
      };
      return await apiRequest("POST", "/api/messages", messageData);
    },
    onSuccess: () => {
      toast({
        title: "Message sent successfully",
        description: "Your message has been queued for delivery",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      form.reset();
      setAttachmentURLs([]);
      onClose();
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
        title: "Failed to send message",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleGetUploadParameters = async () => {
    const response = await apiRequest("POST", "/api/objects/upload", {});
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleUploadComplete = async (result: any) => {
    if (result.successful && result.successful.length > 0) {
      const uploadURL = result.successful[0].uploadURL;
      try {
        const response = await apiRequest("PUT", "/api/attachments", {
          attachmentURL: uploadURL,
        });
        const data = await response.json();
        setAttachmentURLs(prev => [...prev, data.objectPath]);
        toast({
          title: "File uploaded successfully",
          description: "The file has been attached to your message",
        });
      } catch (error) {
        toast({
          title: "Failed to process attachment",
          description: "Please try uploading again",
          variant: "destructive",
        });
      }
    }
  };

  const useTemplate = (templateId: string) => {
    const template = templates?.find((t: any) => t.id === templateId);
    if (template) {
      form.setValue("content", template.content);
      form.setValue("subject", template.subject || "");
      form.setValue("channel", template.channel);
    }
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case "whatsapp":
        return "fab fa-whatsapp";
      case "sms":
        return "fas fa-sms";
      case "email":
        return "fas fa-envelope";
      case "facebook":
        return "fab fa-facebook";
      case "instagram":
        return "fab fa-instagram";
      default:
        return "fas fa-paper-plane";
    }
  };

  const onSubmit = (data: ComposeFormData) => {
    sendMessageMutation.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="compose-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <i className={`${getChannelIcon(form.watch("channel"))} text-lg`}></i>
            <span>Compose Message</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
            <Label htmlFor="recipients">Recipients</Label>
            <Input
              {...form.register("recipients")}
              placeholder="Select contacts or enter manually"
              data-testid="input-recipients"
            />
            {form.formState.errors.recipients && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.recipients.message}
              </p>
            )}
          </div>

          {form.watch("channel") === "email" && (
            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input
                {...form.register("subject")}
                placeholder="Email subject"
                data-testid="input-subject"
              />
            </div>
          )}

          <div>
            <Label htmlFor="content">Message</Label>
            <Textarea
              {...form.register("content")}
              rows={4}
              placeholder="Type your message here..."
              className="resize-none"
              data-testid="textarea-content"
            />
            {form.formState.errors.content && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.content.message}
              </p>
            )}
          </div>

          {attachmentURLs.length > 0 && (
            <div>
              <Label>Attachments</Label>
              <div className="space-y-2">
                {attachmentURLs.map((url, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm text-gray-600">Attachment {index + 1}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setAttachmentURLs(prev => prev.filter((_, i) => i !== index))}
                      data-testid={`button-remove-attachment-${index}`}
                    >
                      <i className="fas fa-times"></i>
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex items-center space-x-4">
              <ObjectUploader
                onGetUploadParameters={handleGetUploadParameters}
                onComplete={handleUploadComplete}
                buttonClassName="text-sm text-muted-foreground hover:text-gray-700"
              >
                <div className="flex items-center">
                  <i className="fas fa-paperclip mr-2"></i>
                  Attach File
                </div>
              </ObjectUploader>

              {templates && templates.length > 0 && (
                <Select onValueChange={useTemplate}>
                  <SelectTrigger className="w-auto">
                    <SelectValue placeholder="Use Template" />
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
              )}
            </div>

            <div className="flex space-x-3">
              <Button 
                type="button" 
                variant="outline"
                onClick={onClose}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={sendMessageMutation.isPending}
                data-testid="button-send"
              >
                {sendMessageMutation.isPending ? "Sending..." : "Send Message"}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
