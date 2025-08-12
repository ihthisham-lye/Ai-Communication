import { storage } from "../storage";
import type { ApiKey } from "@shared/schema";

interface FacebookConfig {
  accessToken: string;
  pageId: string;
  appId: string;
  appSecret: string;
}

export class FacebookService {
  private config: FacebookConfig | null = null;

  async initialize(userId: string): Promise<boolean> {
    try {
      const apiKeys = await storage.getApiKeysByChannel(userId, 'facebook');
      
      const accessToken = apiKeys.find((key: ApiKey) => key.keyName === 'ACCESS_TOKEN')?.keyValue;
      const pageId = apiKeys.find((key: ApiKey) => key.keyName === 'PAGE_ID')?.keyValue;
      const appId = apiKeys.find((key: ApiKey) => key.keyName === 'APP_ID')?.keyValue;
      const appSecret = apiKeys.find((key: ApiKey) => key.keyName === 'APP_SECRET')?.keyValue;

      if (!accessToken || !pageId || !appId || !appSecret) {
        return false;
      }

      this.config = {
        accessToken,
        pageId,
        appId,
        appSecret
      };

      return true;
    } catch (error) {
      console.error('Error initializing Facebook service:', error);
      return false;
    }
  }

  async sendMessage(recipientId: string, message: string, userId: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.config) {
      await this.initialize(userId);
    }

    if (!this.config) {
      return { success: false, error: 'Facebook not configured' };
    }

    try {
      const response = await fetch(`https://graph.facebook.com/v18.0/${this.config.pageId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipient: {
            id: recipientId
          },
          message: {
            text: message
          }
        })
      });

      const data = await response.json();

      if (response.ok && data.message_id) {
        return {
          success: true,
          messageId: data.message_id
        };
      } else {
        return {
          success: false,
          error: data.error?.message || 'Failed to send Facebook message'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async sendImage(recipientId: string, imageUrl: string, caption: string, userId: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.config) {
      await this.initialize(userId);
    }

    if (!this.config) {
      return { success: false, error: 'Facebook not configured' };
    }

    try {
      const response = await fetch(`https://graph.facebook.com/v18.0/${this.config.pageId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipient: {
            id: recipientId
          },
          message: {
            attachment: {
              type: 'image',
              payload: {
                url: imageUrl,
                is_reusable: true
              }
            }
          }
        })
      });

      const data = await response.json();

      if (response.ok && data.message_id) {
        // Send caption as separate message if provided
        if (caption) {
          await this.sendMessage(recipientId, caption, userId);
        }

        return {
          success: true,
          messageId: data.message_id
        };
      } else {
        return {
          success: false,
          error: data.error?.message || 'Failed to send Facebook image'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async getConversations(userId: string, limit: number = 50): Promise<{ success: boolean; conversations?: any[]; error?: string }> {
    if (!this.config) {
      await this.initialize(userId);
    }

    if (!this.config) {
      return { success: false, error: 'Facebook not configured' };
    }

    try {
      const response = await fetch(`https://graph.facebook.com/v18.0/${this.config.pageId}/conversations?limit=${limit}`, {
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
        }
      });

      const data = await response.json();

      if (response.ok && data.data) {
        return {
          success: true,
          conversations: data.data
        };
      } else {
        return {
          success: false,
          error: data.error?.message || 'Failed to fetch conversations'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async getMessages(conversationId: string, userId: string, limit: number = 25): Promise<{ success: boolean; messages?: any[]; error?: string }> {
    if (!this.config) {
      await this.initialize(userId);
    }

    if (!this.config) {
      return { success: false, error: 'Facebook not configured' };
    }

    try {
      const response = await fetch(`https://graph.facebook.com/v18.0/${conversationId}/messages?limit=${limit}`, {
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
        }
      });

      const data = await response.json();

      if (response.ok && data.data) {
        return {
          success: true,
          messages: data.data
        };
      } else {
        return {
          success: false,
          error: data.error?.message || 'Failed to fetch messages'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async createPost(message: string, imageUrl?: string, userId?: string): Promise<{ success: boolean; postId?: string; error?: string }> {
    if (!this.config) {
      return { success: false, error: 'Facebook not configured' };
    }

    try {
      const payload: any = {
        message: message
      };

      if (imageUrl) {
        payload.link = imageUrl;
      }

      const response = await fetch(`https://graph.facebook.com/v18.0/${this.config.pageId}/feed`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok && data.id) {
        return {
          success: true,
          postId: data.id
        };
      } else {
        return {
          success: false,
          error: data.error?.message || 'Failed to create Facebook post'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
}

export const facebookService = new FacebookService();