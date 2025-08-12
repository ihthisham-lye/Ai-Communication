import { storage } from "../storage";
import type { ApiKey } from "@shared/schema";

interface InstagramConfig {
  accessToken: string;
  accountId: string;
  appId: string;
  appSecret: string;
}

export class InstagramService {
  private config: InstagramConfig | null = null;

  async initialize(userId: string): Promise<boolean> {
    try {
      const apiKeys = await storage.getApiKeysByChannel(userId, 'instagram');
      
      const accessToken = apiKeys.find((key: ApiKey) => key.keyName === 'ACCESS_TOKEN')?.keyValue;
      const accountId = apiKeys.find((key: ApiKey) => key.keyName === 'ACCOUNT_ID')?.keyValue;
      const appId = apiKeys.find((key: ApiKey) => key.keyName === 'APP_ID')?.keyValue;
      const appSecret = apiKeys.find((key: ApiKey) => key.keyName === 'APP_SECRET')?.keyValue;

      if (!accessToken || !accountId || !appId || !appSecret) {
        return false;
      }

      this.config = {
        accessToken,
        accountId,
        appId,
        appSecret
      };

      return true;
    } catch (error) {
      console.error('Error initializing Instagram service:', error);
      return false;
    }
  }

  async sendMessage(recipientId: string, message: string, userId: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.config) {
      await this.initialize(userId);
    }

    if (!this.config) {
      return { success: false, error: 'Instagram not configured' };
    }

    try {
      const response = await fetch(`https://graph.facebook.com/v18.0/${this.config.accountId}/messages`, {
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
          error: data.error?.message || 'Failed to send Instagram message'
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
      return { success: false, error: 'Instagram not configured' };
    }

    try {
      const response = await fetch(`https://graph.facebook.com/v18.0/${this.config.accountId}/messages`, {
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
          error: data.error?.message || 'Failed to send Instagram image'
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
      return { success: false, error: 'Instagram not configured' };
    }

    try {
      const response = await fetch(`https://graph.facebook.com/v18.0/${this.config.accountId}/conversations?limit=${limit}`, {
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

  async createPost(caption: string, imageUrl: string, userId: string): Promise<{ success: boolean; postId?: string; error?: string }> {
    if (!this.config) {
      await this.initialize(userId);
    }

    if (!this.config) {
      return { success: false, error: 'Instagram not configured' };
    }

    try {
      // Step 1: Create media container
      const containerResponse = await fetch(`https://graph.facebook.com/v18.0/${this.config.accountId}/media`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image_url: imageUrl,
          caption: caption
        })
      });

      const containerData = await containerResponse.json();

      if (!containerResponse.ok || !containerData.id) {
        return {
          success: false,
          error: containerData.error?.message || 'Failed to create media container'
        };
      }

      // Step 2: Publish the media
      const publishResponse = await fetch(`https://graph.facebook.com/v18.0/${this.config.accountId}/media_publish`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          creation_id: containerData.id
        })
      });

      const publishData = await publishResponse.json();

      if (publishResponse.ok && publishData.id) {
        return {
          success: true,
          postId: publishData.id
        };
      } else {
        return {
          success: false,
          error: publishData.error?.message || 'Failed to publish Instagram post'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async createStory(imageUrl: string, userId: string): Promise<{ success: boolean; storyId?: string; error?: string }> {
    if (!this.config) {
      await this.initialize(userId);
    }

    if (!this.config) {
      return { success: false, error: 'Instagram not configured' };
    }

    try {
      // Step 1: Create media container for story
      const containerResponse = await fetch(`https://graph.facebook.com/v18.0/${this.config.accountId}/media`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image_url: imageUrl,
          media_type: 'STORIES'
        })
      });

      const containerData = await containerResponse.json();

      if (!containerResponse.ok || !containerData.id) {
        return {
          success: false,
          error: containerData.error?.message || 'Failed to create story container'
        };
      }

      // Step 2: Publish the story
      const publishResponse = await fetch(`https://graph.facebook.com/v18.0/${this.config.accountId}/media_publish`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          creation_id: containerData.id
        })
      });

      const publishData = await publishResponse.json();

      if (publishResponse.ok && publishData.id) {
        return {
          success: true,
          storyId: publishData.id
        };
      } else {
        return {
          success: false,
          error: publishData.error?.message || 'Failed to publish Instagram story'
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

export const instagramService = new InstagramService();