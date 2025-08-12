import { storage } from "../storage";
import type { ApiKey } from "@shared/schema";

interface WhatsAppConfig {
  accessToken: string;
  phoneNumberId: string;
  businessAccountId: string;
  webhookToken: string;
}

export class WhatsAppService {
  private config: WhatsAppConfig | null = null;

  async initialize(userId: string): Promise<boolean> {
    try {
      const apiKeys = await storage.getApiKeysByChannel(userId, 'whatsapp');
      
      const accessToken = apiKeys.find((key: ApiKey) => key.keyName === 'ACCESS_TOKEN')?.keyValue;
      const phoneNumberId = apiKeys.find((key: ApiKey) => key.keyName === 'PHONE_NUMBER_ID')?.keyValue;
      const businessAccountId = apiKeys.find((key: ApiKey) => key.keyName === 'BUSINESS_ACCOUNT_ID')?.keyValue;
      const webhookToken = apiKeys.find((key: ApiKey) => key.keyName === 'WEBHOOK_TOKEN')?.keyValue;

      if (!accessToken || !phoneNumberId || !businessAccountId || !webhookToken) {
        return false;
      }

      this.config = {
        accessToken,
        phoneNumberId,
        businessAccountId,
        webhookToken
      };

      return true;
    } catch (error) {
      console.error('Error initializing WhatsApp service:', error);
      return false;
    }
  }

  async sendMessage(to: string, message: string, userId: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.config) {
      await this.initialize(userId);
    }

    if (!this.config) {
      return { success: false, error: 'WhatsApp not configured' };
    }

    try {
      const response = await fetch(`https://graph.facebook.com/v18.0/${this.config.phoneNumberId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: to,
          type: 'text',
          text: {
            body: message
          }
        })
      });

      const data = await response.json();

      if (response.ok && data.messages && data.messages[0]) {
        return {
          success: true,
          messageId: data.messages[0].id
        };
      } else {
        return {
          success: false,
          error: data.error?.message || 'Failed to send WhatsApp message'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async sendTemplate(to: string, templateName: string, parameters: string[], userId: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.config) {
      await this.initialize(userId);
    }

    if (!this.config) {
      return { success: false, error: 'WhatsApp not configured' };
    }

    try {
      const components = parameters.length > 0 ? [{
        type: 'body',
        parameters: parameters.map(param => ({ type: 'text', text: param }))
      }] : [];

      const response = await fetch(`https://graph.facebook.com/v18.0/${this.config.phoneNumberId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: to,
          type: 'template',
          template: {
            name: templateName,
            language: {
              code: 'en'
            },
            components: components
          }
        })
      });

      const data = await response.json();

      if (response.ok && data.messages && data.messages[0]) {
        return {
          success: true,
          messageId: data.messages[0].id
        };
      } else {
        return {
          success: false,
          error: data.error?.message || 'Failed to send WhatsApp template'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async getMessageStatus(messageId: string, userId: string): Promise<{ status: string; timestamp?: Date }> {
    if (!this.config) {
      await this.initialize(userId);
    }

    if (!this.config) {
      return { status: 'failed' };
    }

    try {
      const response = await fetch(`https://graph.facebook.com/v18.0/${messageId}`, {
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
        }
      });

      const data = await response.json();

      if (response.ok) {
        return {
          status: data.status || 'sent',
          timestamp: data.timestamp ? new Date(data.timestamp * 1000) : undefined
        };
      }

      return { status: 'failed' };
    } catch (error) {
      return { status: 'failed' };
    }
  }
}

export const whatsappService = new WhatsAppService();