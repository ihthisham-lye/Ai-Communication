import { whatsappService } from './whatsapp';
import { smsService } from './sms';
import { emailService } from './email';
import { facebookService } from './facebook';
import { instagramService } from './instagram';
import { storage } from '../storage';
import type { ChannelType } from '@shared/schema';

interface SendMessageOptions {
  userId: string;
  channel: ChannelType;
  to: string;
  subject?: string;
  message: string;
  templateId?: string;
  variables?: { [key: string]: string };
  attachments?: Array<{
    filename: string;
    path?: string;
    content?: Buffer;
    contentType?: string;
  }>;
}

interface SendBulkMessageOptions {
  userId: string;
  channel: ChannelType;
  recipients: Array<{
    to: string;
    subject?: string;
    message: string;
    variables?: { [key: string]: string };
  }>;
}

interface MessageResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

interface BulkMessageResult {
  success: boolean;
  results?: Array<{
    to: string;
    messageId?: string;
    error?: string;
  }>;
  error?: string;
}

export class MessagingService {
  async sendMessage(options: SendMessageOptions): Promise<MessageResult> {
    const { userId, channel, to, subject, message, templateId, variables, attachments } = options;

    try {
      let result: MessageResult;

      switch (channel) {
        case 'email':
          if (templateId && variables) {
            const template = await storage.getMessageTemplate(templateId, userId);
            if (!template) {
              return { success: false, error: 'Template not found' };
            }
            result = await emailService.sendTemplate(to, template.subject || subject || '', template.content, variables, userId);
          } else {
            result = await emailService.sendMessage(to, subject || '', message, userId, { attachments });
          }
          break;

        case 'whatsapp':
          if (templateId && variables) {
            const template = await storage.getMessageTemplate(templateId, userId);
            if (!template) {
              return { success: false, error: 'Template not found' };
            }
            const paramArray = Object.values(variables);
            result = await whatsappService.sendTemplate(to, template.name || '', paramArray, userId);
          } else {
            result = await whatsappService.sendMessage(to, message, userId);
          }
          break;

        case 'sms':
          result = await smsService.sendMessage(to, message, userId);
          break;

        case 'facebook':
          result = await facebookService.sendMessage(to, message, userId);
          break;

        case 'instagram':
          result = await instagramService.sendMessage(to, message, userId);
          break;

        default:
          return { success: false, error: `Unsupported channel: ${channel}` };
      }

      // Log the message to database
      if (result.success) {
        await storage.createMessage({
          userId,
          contactId: await this.findOrCreateContact(to, channel, userId),
          channel,
          direction: 'outbound',
          content: message,
          subject,
          status: 'sent',
          externalMessageId: result.messageId,
          templateId,
        });
      }

      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async sendBulkMessage(options: SendBulkMessageOptions): Promise<BulkMessageResult> {
    const { userId, channel, recipients } = options;

    try {
      let result: BulkMessageResult;

      switch (channel) {
        case 'email':
          result = await emailService.sendBulkMessages(
            recipients.map(r => ({
              to: r.to,
              subject: r.subject || '',
              message: r.message,
            })),
            userId
          );
          break;

        case 'sms':
          result = await smsService.sendBulkMessages(
            recipients.map(r => ({
              to: r.to,
              message: r.message,
            })),
            userId
          );
          break;

        case 'whatsapp':
        case 'facebook':
        case 'instagram':
          // For these channels, send messages one by one
          const results: Array<{ to: string; messageId?: string; error?: string }> = [];
          
          for (const recipient of recipients) {
            const singleResult = await this.sendMessage({
              userId,
              channel,
              to: recipient.to,
              message: recipient.message,
              variables: recipient.variables
            });

            results.push({
              to: recipient.to,
              messageId: singleResult.messageId,
              error: singleResult.error
            });
          }

          result = { success: true, results };
          break;

        default:
          return { success: false, error: `Unsupported channel: ${channel}` };
      }

      // Log successful messages to database
      if (result.success && result.results) {
        for (const res of result.results) {
          if (res.messageId) {
            const recipient = recipients.find(r => r.to === res.to);
            if (recipient) {
              await storage.createMessage({
                userId,
                contactId: await this.findOrCreateContact(res.to, channel, userId),
                channel,
                direction: 'outbound',
                content: recipient.message,
                subject: recipient.subject,
                status: 'sent',
                externalMessageId: res.messageId,
              });
            }
          }
        }
      }

      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async testChannelConnection(channel: ChannelType, userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      switch (channel) {
        case 'email':
          return await emailService.testConnection(userId);
        
        case 'whatsapp':
          const whatsappInit = await whatsappService.initialize(userId);
          return { success: whatsappInit, error: whatsappInit ? undefined : 'WhatsApp configuration failed' };
        
        case 'sms':
          const smsInit = await smsService.initialize(userId);
          return { success: smsInit, error: smsInit ? undefined : 'SMS configuration failed' };
        
        case 'facebook':
          const facebookInit = await facebookService.initialize(userId);
          return { success: facebookInit, error: facebookInit ? undefined : 'Facebook configuration failed' };
        
        case 'instagram':
          const instagramInit = await instagramService.initialize(userId);
          return { success: instagramInit, error: instagramInit ? undefined : 'Instagram configuration failed' };
        
        default:
          return { success: false, error: `Unsupported channel: ${channel}` };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private async findOrCreateContact(identifier: string, channel: ChannelType, userId: string): Promise<string> {
    try {
      // Try to find existing contact by channel-specific identifier
      let contact;
      
      switch (channel) {
        case 'email':
          contact = await storage.getContactByEmail(identifier, userId);
          break;
        case 'sms':
        case 'whatsapp':
          contact = await storage.getContactByPhone(identifier, userId);
          break;
        case 'facebook':
          contact = await storage.getContactByFacebookId(identifier, userId);
          break;
        case 'instagram':
          contact = await storage.getContactByInstagramId(identifier, userId);
          break;
      }

      if (contact) {
        return contact.id;
      }

      // Create new contact
      const contactData: any = {
        userId,
        isActive: true,
      };

      switch (channel) {
        case 'email':
          contactData.email = identifier;
          break;
        case 'sms':
        case 'whatsapp':
          contactData.phone = identifier;
          if (channel === 'whatsapp') {
            contactData.whatsappId = identifier;
          }
          break;
        case 'facebook':
          contactData.facebookId = identifier;
          break;
        case 'instagram':
          contactData.instagramId = identifier;
          break;
      }

      const newContact = await storage.createContact(contactData);
      return newContact.id;
    } catch (error) {
      console.error('Error finding or creating contact:', error);
      throw error;
    }
  }
}

export const messagingService = new MessagingService();