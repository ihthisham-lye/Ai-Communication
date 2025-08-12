import { storage } from "../storage";
import nodemailer from 'nodemailer';
import type { ApiKey } from "@shared/schema";

interface EmailConfig {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  fromEmail: string;
  fromName: string;
}

export class EmailService {
  private config: EmailConfig | null = null;
  private transporter: nodemailer.Transporter | null = null;

  async initialize(userId: string): Promise<boolean> {
    try {
      const apiKeys = await storage.getApiKeysByChannel(userId, 'email');
      
      const smtpHost = apiKeys.find((key: ApiKey) => key.keyName === 'SMTP_HOST')?.keyValue;
      const smtpPort = parseInt(apiKeys.find((key: ApiKey) => key.keyName === 'SMTP_PORT')?.keyValue || '587');
      const smtpUser = apiKeys.find((key: ApiKey) => key.keyName === 'SMTP_USER')?.keyValue;
      const smtpPassword = apiKeys.find((key: ApiKey) => key.keyName === 'SMTP_PASSWORD')?.keyValue;
      const fromEmail = apiKeys.find((key: ApiKey) => key.keyName === 'FROM_EMAIL')?.keyValue;
      const fromName = apiKeys.find((key: ApiKey) => key.keyName === 'FROM_NAME')?.keyValue || 'Communications Hub';

      if (!smtpHost || !smtpUser || !smtpPassword || !fromEmail) {
        return false;
      }

      this.config = {
        smtpHost,
        smtpPort,
        smtpUser,
        smtpPassword,
        fromEmail,
        fromName
      };

      // Create transporter
      this.transporter = nodemailer.createTransporter({
        host: this.config.smtpHost,
        port: this.config.smtpPort,
        secure: this.config.smtpPort === 465,
        auth: {
          user: this.config.smtpUser,
          pass: this.config.smtpPassword,
        },
        tls: {
          rejectUnauthorized: false
        }
      });

      // Verify connection
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error('Error initializing email service:', error);
      return false;
    }
  }

  async sendMessage(
    to: string, 
    subject: string, 
    message: string, 
    userId: string,
    options?: {
      html?: string;
      attachments?: Array<{
        filename: string;
        path?: string;
        content?: Buffer;
        contentType?: string;
      }>;
    }
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.transporter) {
      await this.initialize(userId);
    }

    if (!this.transporter || !this.config) {
      return { success: false, error: 'Email service not configured' };
    }

    try {
      const mailOptions: nodemailer.SendMailOptions = {
        from: `${this.config.fromName} <${this.config.fromEmail}>`,
        to: to,
        subject: subject,
        text: message,
        html: options?.html || undefined,
        attachments: options?.attachments || undefined
      };

      const result = await this.transporter.sendMail(mailOptions);

      return {
        success: true,
        messageId: result.messageId
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async sendBulkMessages(
    recipients: Array<{
      to: string;
      subject: string;
      message: string;
      html?: string;
    }>,
    userId: string
  ): Promise<{ success: boolean; results?: Array<{ to: string; messageId?: string; error?: string }>; error?: string }> {
    if (!this.transporter) {
      await this.initialize(userId);
    }

    if (!this.transporter || !this.config) {
      return { success: false, error: 'Email service not configured' };
    }

    const results: Array<{ to: string; messageId?: string; error?: string }> = [];

    for (const recipient of recipients) {
      try {
        const mailOptions: nodemailer.SendMailOptions = {
          from: `${this.config.fromName} <${this.config.fromEmail}>`,
          to: recipient.to,
          subject: recipient.subject,
          text: recipient.message,
          html: recipient.html || undefined
        };

        const result = await this.transporter.sendMail(mailOptions);
        results.push({
          to: recipient.to,
          messageId: result.messageId
        });
      } catch (error) {
        results.push({
          to: recipient.to,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return {
      success: true,
      results: results
    };
  }

  async sendTemplate(
    to: string,
    templateSubject: string,
    templateContent: string,
    variables: { [key: string]: string },
    userId: string,
    options?: { html?: string }
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    // Replace variables in subject and content
    let subject = templateSubject;
    let content = templateContent;
    let htmlContent = options?.html;

    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      subject = subject.replace(new RegExp(placeholder, 'g'), value);
      content = content.replace(new RegExp(placeholder, 'g'), value);
      if (htmlContent) {
        htmlContent = htmlContent.replace(new RegExp(placeholder, 'g'), value);
      }
    });

    return this.sendMessage(to, subject, content, userId, {
      html: htmlContent
    });
  }

  async testConnection(userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      await this.initialize(userId);
      if (!this.transporter) {
        return { success: false, error: 'Failed to initialize email service' };
      }

      await this.transporter.verify();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
}

export const emailService = new EmailService();