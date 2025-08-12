import { storage } from "../storage";
import type { ApiKey } from "@shared/schema";

interface SMSConfig {
  apiKey: string;
  senderId: string;
  apiUrl: string;
}

export class SMSService {
  private config: SMSConfig | null = null;

  async initialize(userId: string): Promise<boolean> {
    try {
      const apiKeys = await storage.getApiKeysByChannel(userId, 'sms');
      
      const apiKey = apiKeys.find((key: ApiKey) => key.keyName === 'API_KEY')?.keyValue;
      const senderId = apiKeys.find((key: ApiKey) => key.keyName === 'SENDER_ID')?.keyValue;
      const apiUrl = apiKeys.find((key: ApiKey) => key.keyName === 'API_URL')?.keyValue || 'https://api.dialog.lk/esms/v1';

      if (!apiKey || !senderId) {
        return false;
      }

      this.config = {
        apiKey,
        senderId,
        apiUrl
      };

      return true;
    } catch (error) {
      console.error('Error initializing SMS service:', error);
      return false;
    }
  }

  async sendMessage(to: string, message: string, userId: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.config) {
      await this.initialize(userId);
    }

    if (!this.config) {
      return { success: false, error: 'SMS service not configured' };
    }

    try {
      // Format phone number for Sri Lankan numbers
      const formattedNumber = this.formatPhoneNumber(to);

      const response = await fetch(`${this.config.apiUrl}/send`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: formattedNumber,
          from: this.config.senderId,
          text: message
        })
      });

      const data = await response.json();

      if (response.ok && data.messageId) {
        return {
          success: true,
          messageId: data.messageId
        };
      } else {
        return {
          success: false,
          error: data.error || data.message || 'Failed to send SMS'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async sendBulkMessages(recipients: Array<{ to: string; message: string }>, userId: string): Promise<{ success: boolean; results?: Array<{ to: string; messageId?: string; error?: string }>; error?: string }> {
    if (!this.config) {
      await this.initialize(userId);
    }

    if (!this.config) {
      return { success: false, error: 'SMS service not configured' };
    }

    try {
      const messages = recipients.map(recipient => ({
        to: this.formatPhoneNumber(recipient.to),
        from: this.config!.senderId,
        text: recipient.message
      }));

      const response = await fetch(`${this.config.apiUrl}/send/bulk`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: messages
        })
      });

      const data = await response.json();

      if (response.ok && data.results) {
        return {
          success: true,
          results: data.results.map((result: any, index: number) => ({
            to: recipients[index].to,
            messageId: result.messageId,
            error: result.error
          }))
        };
      } else {
        return {
          success: false,
          error: data.error || data.message || 'Failed to send bulk SMS'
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
      const response = await fetch(`${this.config.apiUrl}/status/${messageId}`, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
        }
      });

      const data = await response.json();

      if (response.ok) {
        return {
          status: this.mapSMSStatus(data.status),
          timestamp: data.timestamp ? new Date(data.timestamp) : undefined
        };
      }

      return { status: 'failed' };
    } catch (error) {
      return { status: 'failed' };
    }
  }

  private formatPhoneNumber(phone: string): string {
    // Remove all non-digits
    const cleaned = phone.replace(/\D/g, '');
    
    // Add country code for Sri Lankan numbers if not present
    if (cleaned.length === 9 && cleaned.startsWith('7')) {
      return `94${cleaned}`;
    } else if (cleaned.length === 10 && cleaned.startsWith('07')) {
      return `94${cleaned.substring(1)}`;
    } else if (cleaned.startsWith('94')) {
      return cleaned;
    }
    
    return cleaned;
  }

  private mapSMSStatus(status: string): string {
    const statusMap: { [key: string]: string } = {
      'PENDING': 'pending',
      'SENT': 'sent',
      'DELIVERED': 'delivered',
      'FAILED': 'failed',
      'REJECTED': 'failed'
    };

    return statusMap[status.toUpperCase()] || 'pending';
  }
}

export const smsService = new SMSService();