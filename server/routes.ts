import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertContactSchema,
  insertContactListSchema,
  insertMessageSchema,
  insertMessageTemplateSchema,
  insertCampaignSchema,
  insertAutomationRuleSchema,
  insertApiKeySchema,
  insertStoreSchema,
  insertCatalogSchema,
  insertProductSchema,
  insertCustomerRegistrationSchema,
  insertCouponSchema,
  insertAtcClickSchema,
} from "@shared/schema";
import {
  ObjectStorageService,
  ObjectNotFoundError,
} from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import { messagingService } from "./integrations";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard routes
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  app.get('/api/dashboard/channel-distribution', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const distribution = await storage.getChannelDistribution(userId);
      res.json(distribution);
    } catch (error) {
      console.error("Error fetching channel distribution:", error);
      res.status(500).json({ message: "Failed to fetch channel distribution" });
    }
  });

  app.get('/api/dashboard/message-volume', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const days = parseInt(req.query.days as string) || 7;
      const volumeData = await storage.getMessageVolumeData(userId, days);
      res.json(volumeData);
    } catch (error) {
      console.error("Error fetching message volume data:", error);
      res.status(500).json({ message: "Failed to fetch message volume data" });
    }
  });

  // Contact routes
  app.get('/api/contacts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contacts = await storage.getContacts(userId);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      res.status(500).json({ message: "Failed to fetch contacts" });
    }
  });

  app.post('/api/contacts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contactData = insertContactSchema.parse({ ...req.body, userId });
      const contact = await storage.createContact(contactData);
      res.status(201).json(contact);
    } catch (error) {
      console.error("Error creating contact:", error);
      res.status(400).json({ message: "Failed to create contact" });
    }
  });

  app.get('/api/contacts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contact = await storage.getContact(req.params.id, userId);
      if (!contact) {
        return res.status(404).json({ message: "Contact not found" });
      }
      res.json(contact);
    } catch (error) {
      console.error("Error fetching contact:", error);
      res.status(500).json({ message: "Failed to fetch contact" });
    }
  });

  app.put('/api/contacts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contactData = insertContactSchema.partial().parse(req.body);
      const contact = await storage.updateContact(req.params.id, contactData, userId);
      if (!contact) {
        return res.status(404).json({ message: "Contact not found" });
      }
      res.json(contact);
    } catch (error) {
      console.error("Error updating contact:", error);
      res.status(400).json({ message: "Failed to update contact" });
    }
  });

  app.delete('/api/contacts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const deleted = await storage.deleteContact(req.params.id, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Contact not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting contact:", error);
      res.status(500).json({ message: "Failed to delete contact" });
    }
  });

  // Contact List routes
  app.get('/api/contact-lists', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contactLists = await storage.getContactLists(userId);
      res.json(contactLists);
    } catch (error) {
      console.error("Error fetching contact lists:", error);
      res.status(500).json({ message: "Failed to fetch contact lists" });
    }
  });

  app.post('/api/contact-lists', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contactListData = insertContactListSchema.parse({ ...req.body, userId });
      const contactList = await storage.createContactList(contactListData);
      res.status(201).json(contactList);
    } catch (error) {
      console.error("Error creating contact list:", error);
      res.status(400).json({ message: "Failed to create contact list" });
    }
  });

  // Message routes
  app.get('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 100;
      const messages = await storage.getMessages(userId, limit);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.get('/api/messages/recent', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 10;
      const messages = await storage.getRecentMessages(userId, limit);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching recent messages:", error);
      res.status(500).json({ message: "Failed to fetch recent messages" });
    }
  });

  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messageData = insertMessageSchema.parse({ ...req.body, userId });
      const message = await storage.createMessage(messageData);
      res.status(201).json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(400).json({ message: "Failed to create message" });
    }
  });

  // Template routes
  app.get('/api/templates', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const templates = await storage.getMessageTemplates(userId);
      res.json(templates);
    } catch (error) {
      console.error("Error fetching templates:", error);
      res.status(500).json({ message: "Failed to fetch templates" });
    }
  });

  app.post('/api/templates', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const templateData = insertMessageTemplateSchema.parse({ ...req.body, userId });
      const template = await storage.createMessageTemplate(templateData);
      res.status(201).json(template);
    } catch (error) {
      console.error("Error creating template:", error);
      res.status(400).json({ message: "Failed to create template" });
    }
  });

  // Campaign routes
  app.get('/api/campaigns', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const campaigns = await storage.getCampaigns(userId);
      res.json(campaigns);
    } catch (error) {
      console.error("Error fetching campaigns:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  app.get('/api/campaigns/active', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const campaigns = await storage.getActiveCampaigns(userId);
      res.json(campaigns);
    } catch (error) {
      console.error("Error fetching active campaigns:", error);
      res.status(500).json({ message: "Failed to fetch active campaigns" });
    }
  });

  app.post('/api/campaigns', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const campaignData = insertCampaignSchema.parse({ ...req.body, userId });
      const campaign = await storage.createCampaign(campaignData);
      res.status(201).json(campaign);
    } catch (error) {
      console.error("Error creating campaign:", error);
      res.status(400).json({ message: "Failed to create campaign" });
    }
  });

  // Automation routes
  app.get('/api/automation-rules', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rules = await storage.getAutomationRules(userId);
      res.json(rules);
    } catch (error) {
      console.error("Error fetching automation rules:", error);
      res.status(500).json({ message: "Failed to fetch automation rules" });
    }
  });

  app.post('/api/automation-rules', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ruleData = insertAutomationRuleSchema.parse({ ...req.body, userId });
      const rule = await storage.createAutomationRule(ruleData);
      res.status(201).json(rule);
    } catch (error) {
      console.error("Error creating automation rule:", error);
      res.status(400).json({ message: "Failed to create automation rule" });
    }
  });

  // API Key routes
  app.get('/api/api-keys', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const apiKeys = await storage.getApiKeys(userId);
      res.json(apiKeys);
    } catch (error) {
      console.error("Error fetching API keys:", error);
      res.status(500).json({ message: "Failed to fetch API keys" });
    }
  });

  app.post('/api/api-keys', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const apiKeyData = insertApiKeySchema.parse({ ...req.body, userId });
      const apiKey = await storage.createApiKey(apiKeyData);
      res.status(201).json(apiKey);
    } catch (error) {
      console.error("Error creating API key:", error);
      res.status(400).json({ message: "Failed to create API key" });
    }
  });

  // Object storage routes for file uploads
  app.get("/objects/:objectPath(*)", isAuthenticated, async (req: any, res) => {
    const userId = req.user?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: ObjectPermission.READ,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/objects/upload", isAuthenticated, async (req: any, res) => {
    const objectStorageService = new ObjectStorageService();
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    res.json({ uploadURL });
  });

  app.put("/api/attachments", isAuthenticated, async (req: any, res) => {
    if (!req.body.attachmentURL) {
      return res.status(400).json({ error: "attachmentURL is required" });
    }

    const userId = req.user?.claims?.sub;

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.attachmentURL,
        {
          owner: userId,
          visibility: "private",
        },
      );

      res.status(200).json({
        objectPath: objectPath,
      });
    } catch (error) {
      console.error("Error setting attachment:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Store routes
  app.get('/api/stores', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stores = await storage.getStores(userId);
      res.json(stores);
    } catch (error) {
      console.error("Error fetching stores:", error);
      res.status(500).json({ message: "Failed to fetch stores" });
    }
  });

  app.post('/api/stores', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const storeData = insertStoreSchema.parse({ ...req.body, userId });
      const store = await storage.createStore(storeData);
      res.status(201).json(store);
    } catch (error) {
      console.error("Error creating store:", error);
      res.status(400).json({ message: "Failed to create store" });
    }
  });

  app.get('/api/stores/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const store = await storage.getStore(req.params.id, userId);
      if (!store) {
        return res.status(404).json({ message: "Store not found" });
      }
      res.json(store);
    } catch (error) {
      console.error("Error fetching store:", error);
      res.status(500).json({ message: "Failed to fetch store" });
    }
  });

  app.put('/api/stores/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const store = await storage.updateStore(req.params.id, req.body, userId);
      if (!store) {
        return res.status(404).json({ message: "Store not found" });
      }
      res.json(store);
    } catch (error) {
      console.error("Error updating store:", error);
      res.status(400).json({ message: "Failed to update store" });
    }
  });

  app.delete('/api/stores/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const deleted = await storage.deleteStore(req.params.id, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Store not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting store:", error);
      res.status(500).json({ message: "Failed to delete store" });
    }
  });

  // Catalog routes
  app.get('/api/catalogs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const catalogs = await storage.getCatalogs(userId);
      res.json(catalogs);
    } catch (error) {
      console.error("Error fetching catalogs:", error);
      res.status(500).json({ message: "Failed to fetch catalogs" });
    }
  });

  app.post('/api/catalogs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const catalogData = insertCatalogSchema.parse({ ...req.body, userId });
      const catalog = await storage.createCatalog(catalogData);
      res.status(201).json(catalog);
    } catch (error) {
      console.error("Error creating catalog:", error);
      res.status(400).json({ message: "Failed to create catalog" });
    }
  });

  // Product routes
  app.get('/api/catalogs/:catalogId/products', async (req: any, res) => {
    try {
      const products = await storage.getProducts(req.params.catalogId);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.post('/api/catalogs/:catalogId/products', isAuthenticated, async (req: any, res) => {
    try {
      const productData = insertProductSchema.parse({ ...req.body, catalogId: req.params.catalogId });
      const product = await storage.createProduct(productData);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(400).json({ message: "Failed to create product" });
    }
  });

  app.post('/api/catalogs/:catalogId/products/import', isAuthenticated, async (req: any, res) => {
    try {
      const { csvData } = req.body;
      if (!Array.isArray(csvData)) {
        return res.status(400).json({ message: "csvData must be an array" });
      }
      const products = await storage.importProductsFromCSV(req.params.catalogId, csvData);
      res.status(201).json(products);
    } catch (error) {
      console.error("Error importing products:", error);
      res.status(400).json({ message: "Failed to import products" });
    }
  });

  // Customer registration routes
  app.get('/api/customer-registrations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const registrations = await storage.getCustomerRegistrations(userId);
      res.json(registrations);
    } catch (error) {
      console.error("Error fetching customer registrations:", error);
      res.status(500).json({ message: "Failed to fetch customer registrations" });
    }
  });

  app.post('/api/customer-registrations', async (req: any, res) => {
    try {
      const registrationData = insertCustomerRegistrationSchema.parse(req.body);
      const registration = await storage.createCustomerRegistration(registrationData);
      res.status(201).json(registration);
    } catch (error) {
      console.error("Error creating customer registration:", error);
      res.status(400).json({ message: "Failed to create customer registration" });
    }
  });

  // ATC click tracking routes
  app.post('/api/atc-clicks', async (req: any, res) => {
    try {
      const clickData = insertAtcClickSchema.parse(req.body);
      const click = await storage.recordAtcClick(clickData);
      res.status(201).json(click);
    } catch (error) {
      console.error("Error recording ATC click:", error);
      res.status(400).json({ message: "Failed to record ATC click" });
    }
  });

  app.get('/api/atc-stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getAtcClickStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching ATC stats:", error);
      res.status(500).json({ message: "Failed to fetch ATC stats" });
    }
  });

  // Coupon routes
  app.get('/api/coupons', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coupons = await storage.getCoupons(userId);
      res.json(coupons);
    } catch (error) {
      console.error("Error fetching coupons:", error);
      res.status(500).json({ message: "Failed to fetch coupons" });
    }
  });

  app.post('/api/coupons', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const couponData = insertCouponSchema.parse({ ...req.body, userId });
      const coupon = await storage.createCoupon(couponData);
      res.status(201).json(coupon);
    } catch (error) {
      console.error("Error creating coupon:", error);
      res.status(400).json({ message: "Failed to create coupon" });
    }
  });

  app.get('/api/coupons/validate/:code', async (req: any, res) => {
    try {
      const coupon = await storage.getCouponByCode(req.params.code);
      if (!coupon) {
        return res.status(404).json({ message: "Coupon not found" });
      }
      
      // Check if coupon is valid
      const isExpired = coupon.expiresAt && new Date(coupon.expiresAt) < new Date();
      const isOverUsed = coupon.maxUses && (coupon.currentUses || 0) >= coupon.maxUses;
      
      if (!coupon.isActive || isExpired || isOverUsed) {
        return res.status(400).json({ message: "Coupon is not valid" });
      }
      
      res.json(coupon);
    } catch (error) {
      console.error("Error validating coupon:", error);
      res.status(500).json({ message: "Failed to validate coupon" });
    }
  });

  // Integration routes
  app.post('/api/integrations/send-message', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { channel, to, subject, message, templateId, variables, attachments } = req.body;

      if (!channel || !to || !message) {
        return res.status(400).json({ error: 'Channel, recipient, and message are required' });
      }

      const result = await messagingService.sendMessage({
        userId,
        channel,
        to,
        subject,
        message,
        templateId,
        variables,
        attachments
      });

      if (result.success) {
        res.json({ success: true, messageId: result.messageId });
      } else {
        res.status(400).json({ error: result.error });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      res.status(500).json({ error: 'Failed to send message' });
    }
  });

  app.post('/api/integrations/send-bulk-message', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { channel, recipients } = req.body;

      if (!channel || !recipients || !Array.isArray(recipients)) {
        return res.status(400).json({ error: 'Channel and recipients array are required' });
      }

      const result = await messagingService.sendBulkMessage({
        userId,
        channel,
        recipients
      });

      res.json(result);
    } catch (error) {
      console.error('Error sending bulk message:', error);
      res.status(500).json({ error: 'Failed to send bulk message' });
    }
  });

  app.post('/api/integrations/test-connection', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { channel } = req.body;

      if (!channel) {
        return res.status(400).json({ error: 'Channel is required' });
      }

      const result = await messagingService.testChannelConnection(channel, userId);
      res.json(result);
    } catch (error) {
      console.error('Error testing connection:', error);
      res.status(500).json({ error: 'Failed to test connection' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
