import {
  users,
  contacts,
  contactLists,
  messages,
  messageTemplates,
  campaigns,
  automationRules,
  apiKeys,
  stores,
  catalogs,
  products,
  customerRegistrations,
  atcClicks,
  coupons,
  type User,
  type UpsertUser,
  type Contact,
  type InsertContact,
  type ContactList,
  type InsertContactList,
  type Message,
  type InsertMessage,
  type MessageTemplate,
  type InsertMessageTemplate,
  type Campaign,
  type InsertCampaign,
  type AutomationRule,
  type InsertAutomationRule,
  type ApiKey,
  type InsertApiKey,
  type Store,
  type InsertStore,
  type Catalog,
  type InsertCatalog,
  type Product,
  type InsertProduct,
  type CustomerRegistration,
  type InsertCustomerRegistration,
  type Coupon,
  type InsertCoupon,
  type AtcClick,
  type InsertAtcClick,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, count, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Contact operations
  getContacts(userId: string): Promise<Contact[]>;
  getContact(id: string, userId: string): Promise<Contact | undefined>;
  createContact(contact: InsertContact): Promise<Contact>;
  updateContact(id: string, contact: Partial<InsertContact>, userId: string): Promise<Contact | undefined>;
  deleteContact(id: string, userId: string): Promise<boolean>;
  
  // Contact List operations
  getContactLists(userId: string): Promise<ContactList[]>;
  getContactList(id: string, userId: string): Promise<ContactList | undefined>;
  createContactList(contactList: InsertContactList): Promise<ContactList>;
  updateContactList(id: string, contactList: Partial<InsertContactList>, userId: string): Promise<ContactList | undefined>;
  deleteContactList(id: string, userId: string): Promise<boolean>;
  
  // Message operations
  getMessages(userId: string, limit?: number): Promise<Message[]>;
  getMessage(id: string, userId: string): Promise<Message | undefined>;
  createMessage(message: InsertMessage): Promise<Message>;
  updateMessage(id: string, message: Partial<InsertMessage>, userId: string): Promise<Message | undefined>;
  getRecentMessages(userId: string, limit: number): Promise<Message[]>;
  
  // Template operations
  getMessageTemplates(userId: string): Promise<MessageTemplate[]>;
  getMessageTemplate(id: string, userId: string): Promise<MessageTemplate | undefined>;
  createMessageTemplate(template: InsertMessageTemplate): Promise<MessageTemplate>;
  updateMessageTemplate(id: string, template: Partial<InsertMessageTemplate>, userId: string): Promise<MessageTemplate | undefined>;
  deleteMessageTemplate(id: string, userId: string): Promise<boolean>;
  
  // Campaign operations
  getCampaigns(userId: string): Promise<Campaign[]>;
  getCampaign(id: string, userId: string): Promise<Campaign | undefined>;
  createCampaign(campaign: InsertCampaign): Promise<Campaign>;
  updateCampaign(id: string, campaign: Partial<InsertCampaign>, userId: string): Promise<Campaign | undefined>;
  deleteCampaign(id: string, userId: string): Promise<boolean>;
  getActiveCampaigns(userId: string): Promise<Campaign[]>;
  
  // Automation operations
  getAutomationRules(userId: string): Promise<AutomationRule[]>;
  getAutomationRule(id: string, userId: string): Promise<AutomationRule | undefined>;
  createAutomationRule(rule: InsertAutomationRule): Promise<AutomationRule>;
  updateAutomationRule(id: string, rule: Partial<InsertAutomationRule>, userId: string): Promise<AutomationRule | undefined>;
  deleteAutomationRule(id: string, userId: string): Promise<boolean>;
  
  // API Key operations
  getApiKeys(userId: string): Promise<ApiKey[]>;
  getApiKey(id: string, userId: string): Promise<ApiKey | undefined>;
  createApiKey(apiKey: InsertApiKey): Promise<ApiKey>;
  updateApiKey(id: string, apiKey: Partial<InsertApiKey>, userId: string): Promise<ApiKey | undefined>;
  deleteApiKey(id: string, userId: string): Promise<boolean>;
  getApiKeysByChannel(userId: string, channel: string): Promise<ApiKey[]>;
  
  // Contact search methods
  getContactByEmail(email: string, userId: string): Promise<Contact | undefined>;
  getContactByPhone(phone: string, userId: string): Promise<Contact | undefined>;
  getContactByFacebookId(facebookId: string, userId: string): Promise<Contact | undefined>;
  getContactByInstagramId(instagramId: string, userId: string): Promise<Contact | undefined>;
  
  // Store operations
  getStores(userId: string): Promise<Store[]>;
  getStore(id: string, userId: string): Promise<Store | undefined>;
  createStore(store: InsertStore): Promise<Store>;
  updateStore(id: string, store: Partial<InsertStore>, userId: string): Promise<Store | undefined>;
  deleteStore(id: string, userId: string): Promise<boolean>;

  // Catalog operations
  getCatalogs(userId: string): Promise<Catalog[]>;
  getCatalog(id: string, userId: string): Promise<Catalog | undefined>;
  createCatalog(catalog: InsertCatalog): Promise<Catalog>;
  updateCatalog(id: string, catalog: Partial<InsertCatalog>, userId: string): Promise<Catalog | undefined>;
  deleteCatalog(id: string, userId: string): Promise<boolean>;

  // Product operations
  getProducts(catalogId: string): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  importProductsFromCSV(catalogId: string, csvData: any[]): Promise<Product[]>;

  // Customer registration operations
  getCustomerRegistrations(userId: string): Promise<CustomerRegistration[]>;
  createCustomerRegistration(registration: InsertCustomerRegistration): Promise<CustomerRegistration>;
  getCustomerRegistrationsByStore(storeId: string): Promise<CustomerRegistration[]>;

  // ATC Click tracking
  recordAtcClick(click: InsertAtcClick): Promise<AtcClick>;
  getAtcClickStats(userId: string): Promise<{ productId: string; productName: string; storeId: string; storeName: string; clicks: number; }[]>;
  getAtcClicksByStore(storeId: string): Promise<AtcClick[]>;
  getAtcClicksByProduct(productId: string): Promise<AtcClick[]>;

  // Coupon operations
  getCoupons(userId: string): Promise<Coupon[]>;
  getCoupon(id: string, userId: string): Promise<Coupon | undefined>;
  createCoupon(coupon: InsertCoupon): Promise<Coupon>;
  updateCoupon(id: string, coupon: Partial<InsertCoupon>, userId: string): Promise<Coupon | undefined>;
  deleteCoupon(id: string, userId: string): Promise<boolean>;
  getCouponByCode(code: string): Promise<Coupon | undefined>;
  
  // Dashboard statistics
  getDashboardStats(userId: string): Promise<{
    totalMessages: number;
    activeContacts: number;
    deliveryRate: number;
    responseRate: number;
    messageGrowth: number;
    contactGrowth: number;
    deliveryImprovement: number;
    responseChange: number;
  }>;
  
  getChannelDistribution(userId: string): Promise<{
    whatsapp: number;
    sms: number;
    email: number;
    facebook: number;
    instagram: number;
  }>;
  
  getMessageVolumeData(userId: string, days: number): Promise<Array<{
    date: string;
    whatsapp: number;
    sms: number;
    email: number;
    facebook: number;
    instagram: number;
  }>>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Contact operations
  async getContacts(userId: string): Promise<Contact[]> {
    return await db.select().from(contacts).where(eq(contacts.userId, userId)).orderBy(desc(contacts.createdAt));
  }

  async getContact(id: string, userId: string): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts).where(and(eq(contacts.id, id), eq(contacts.userId, userId)));
    return contact;
  }

  async createContact(contact: InsertContact): Promise<Contact> {
    const [newContact] = await db.insert(contacts).values(contact).returning();
    return newContact;
  }

  async updateContact(id: string, contact: Partial<InsertContact>, userId: string): Promise<Contact | undefined> {
    const [updatedContact] = await db
      .update(contacts)
      .set({ ...contact, updatedAt: new Date() })
      .where(and(eq(contacts.id, id), eq(contacts.userId, userId)))
      .returning();
    return updatedContact;
  }

  async deleteContact(id: string, userId: string): Promise<boolean> {
    const result = await db.delete(contacts).where(and(eq(contacts.id, id), eq(contacts.userId, userId)));
    return result.rowCount! > 0;
  }

  // Contact List operations
  async getContactLists(userId: string): Promise<ContactList[]> {
    return await db.select().from(contactLists).where(eq(contactLists.userId, userId)).orderBy(desc(contactLists.createdAt));
  }

  async getContactList(id: string, userId: string): Promise<ContactList | undefined> {
    const [contactList] = await db.select().from(contactLists).where(and(eq(contactLists.id, id), eq(contactLists.userId, userId)));
    return contactList;
  }

  async createContactList(contactList: InsertContactList): Promise<ContactList> {
    const [newContactList] = await db.insert(contactLists).values(contactList).returning();
    return newContactList;
  }

  async updateContactList(id: string, contactList: Partial<InsertContactList>, userId: string): Promise<ContactList | undefined> {
    const [updatedContactList] = await db
      .update(contactLists)
      .set({ ...contactList, updatedAt: new Date() })
      .where(and(eq(contactLists.id, id), eq(contactLists.userId, userId)))
      .returning();
    return updatedContactList;
  }

  async deleteContactList(id: string, userId: string): Promise<boolean> {
    const result = await db.delete(contactLists).where(and(eq(contactLists.id, id), eq(contactLists.userId, userId)));
    return result.rowCount! > 0;
  }

  // Message operations
  async getMessages(userId: string, limit = 100): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.userId, userId)).orderBy(desc(messages.createdAt)).limit(limit);
  }

  async getMessage(id: string, userId: string): Promise<Message | undefined> {
    const [message] = await db.select().from(messages).where(and(eq(messages.id, id), eq(messages.userId, userId)));
    return message;
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async updateMessage(id: string, message: Partial<InsertMessage>, userId: string): Promise<Message | undefined> {
    const [updatedMessage] = await db
      .update(messages)
      .set({ ...message, updatedAt: new Date() })
      .where(and(eq(messages.id, id), eq(messages.userId, userId)))
      .returning();
    return updatedMessage;
  }

  async getRecentMessages(userId: string, limit: number): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.userId, userId)).orderBy(desc(messages.createdAt)).limit(limit);
  }

  // Template operations
  async getMessageTemplates(userId: string): Promise<MessageTemplate[]> {
    return await db.select().from(messageTemplates).where(eq(messageTemplates.userId, userId)).orderBy(desc(messageTemplates.createdAt));
  }

  async getMessageTemplate(id: string, userId: string): Promise<MessageTemplate | undefined> {
    const [template] = await db.select().from(messageTemplates).where(and(eq(messageTemplates.id, id), eq(messageTemplates.userId, userId)));
    return template;
  }

  async createMessageTemplate(template: InsertMessageTemplate): Promise<MessageTemplate> {
    const [newTemplate] = await db.insert(messageTemplates).values(template).returning();
    return newTemplate;
  }

  async updateMessageTemplate(id: string, template: Partial<InsertMessageTemplate>, userId: string): Promise<MessageTemplate | undefined> {
    const [updatedTemplate] = await db
      .update(messageTemplates)
      .set({ ...template, updatedAt: new Date() })
      .where(and(eq(messageTemplates.id, id), eq(messageTemplates.userId, userId)))
      .returning();
    return updatedTemplate;
  }

  async deleteMessageTemplate(id: string, userId: string): Promise<boolean> {
    const result = await db.delete(messageTemplates).where(and(eq(messageTemplates.id, id), eq(messageTemplates.userId, userId)));
    return result.rowCount! > 0;
  }

  // Campaign operations
  async getCampaigns(userId: string): Promise<Campaign[]> {
    return await db.select().from(campaigns).where(eq(campaigns.userId, userId)).orderBy(desc(campaigns.createdAt));
  }

  async getCampaign(id: string, userId: string): Promise<Campaign | undefined> {
    const [campaign] = await db.select().from(campaigns).where(and(eq(campaigns.id, id), eq(campaigns.userId, userId)));
    return campaign;
  }

  async createCampaign(campaign: InsertCampaign): Promise<Campaign> {
    const [newCampaign] = await db.insert(campaigns).values(campaign).returning();
    return newCampaign;
  }

  async updateCampaign(id: string, campaign: Partial<InsertCampaign>, userId: string): Promise<Campaign | undefined> {
    const [updatedCampaign] = await db
      .update(campaigns)
      .set({ ...campaign, updatedAt: new Date() })
      .where(and(eq(campaigns.id, id), eq(campaigns.userId, userId)))
      .returning();
    return updatedCampaign;
  }

  async deleteCampaign(id: string, userId: string): Promise<boolean> {
    const result = await db.delete(campaigns).where(and(eq(campaigns.id, id), eq(campaigns.userId, userId)));
    return result.rowCount! > 0;
  }

  async getActiveCampaigns(userId: string): Promise<Campaign[]> {
    return await db.select().from(campaigns).where(and(eq(campaigns.userId, userId), eq(campaigns.status, 'active'))).orderBy(desc(campaigns.createdAt));
  }

  // Automation operations
  async getAutomationRules(userId: string): Promise<AutomationRule[]> {
    return await db.select().from(automationRules).where(eq(automationRules.userId, userId)).orderBy(desc(automationRules.createdAt));
  }

  async getAutomationRule(id: string, userId: string): Promise<AutomationRule | undefined> {
    const [rule] = await db.select().from(automationRules).where(and(eq(automationRules.id, id), eq(automationRules.userId, userId)));
    return rule;
  }

  async createAutomationRule(rule: InsertAutomationRule): Promise<AutomationRule> {
    const [newRule] = await db.insert(automationRules).values(rule).returning();
    return newRule;
  }

  async updateAutomationRule(id: string, rule: Partial<InsertAutomationRule>, userId: string): Promise<AutomationRule | undefined> {
    const [updatedRule] = await db
      .update(automationRules)
      .set({ ...rule, updatedAt: new Date() })
      .where(and(eq(automationRules.id, id), eq(automationRules.userId, userId)))
      .returning();
    return updatedRule;
  }

  async deleteAutomationRule(id: string, userId: string): Promise<boolean> {
    const result = await db.delete(automationRules).where(and(eq(automationRules.id, id), eq(automationRules.userId, userId)));
    return result.rowCount! > 0;
  }

  // API Key operations
  async getApiKeys(userId: string): Promise<ApiKey[]> {
    return await db.select().from(apiKeys).where(eq(apiKeys.userId, userId)).orderBy(desc(apiKeys.createdAt));
  }

  async getApiKey(id: string, userId: string): Promise<ApiKey | undefined> {
    const [apiKey] = await db.select().from(apiKeys).where(and(eq(apiKeys.id, id), eq(apiKeys.userId, userId)));
    return apiKey;
  }

  async createApiKey(apiKey: InsertApiKey): Promise<ApiKey> {
    const [newApiKey] = await db.insert(apiKeys).values(apiKey).returning();
    return newApiKey;
  }

  async updateApiKey(id: string, apiKey: Partial<InsertApiKey>, userId: string): Promise<ApiKey | undefined> {
    const [updatedApiKey] = await db
      .update(apiKeys)
      .set({ ...apiKey, updatedAt: new Date() })
      .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, userId)))
      .returning();
    return updatedApiKey;
  }

  async deleteApiKey(id: string, userId: string): Promise<boolean> {
    const result = await db.delete(apiKeys).where(and(eq(apiKeys.id, id), eq(apiKeys.userId, userId)));
    return result.rowCount! > 0;
  }

  // API Key channel methods
  async getApiKeysByChannel(userId: string, channel: string): Promise<ApiKey[]> {
    return await db.select().from(apiKeys)
      .where(and(eq(apiKeys.userId, userId), eq(apiKeys.channel, channel as any)));
  }

  // Contact search methods
  async getContactByEmail(email: string, userId: string): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts)
      .where(and(eq(contacts.email, email), eq(contacts.userId, userId)));
    return contact;
  }

  async getContactByPhone(phone: string, userId: string): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts)
      .where(and(eq(contacts.phone, phone), eq(contacts.userId, userId)));
    return contact;
  }

  async getContactByFacebookId(facebookId: string, userId: string): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts)
      .where(and(eq(contacts.facebookId, facebookId), eq(contacts.userId, userId)));
    return contact;
  }

  async getContactByInstagramId(instagramId: string, userId: string): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts)
      .where(and(eq(contacts.instagramId, instagramId), eq(contacts.userId, userId)));
    return contact;
  }

  // Dashboard statistics
  async getDashboardStats(userId: string): Promise<{
    totalMessages: number;
    activeContacts: number;
    deliveryRate: number;
    responseRate: number;
    messageGrowth: number;
    contactGrowth: number;
    deliveryImprovement: number;
    responseChange: number;
  }> {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Total messages
    const [totalMessagesResult] = await db
      .select({ count: count() })
      .from(messages)
      .where(eq(messages.userId, userId));

    // Active contacts
    const [activeContactsResult] = await db
      .select({ count: count() })
      .from(contacts)
      .where(and(eq(contacts.userId, userId), eq(contacts.isActive, true)));

    // Messages in last 30 days vs previous 30 days
    const [recentMessagesResult] = await db
      .select({ count: count() })
      .from(messages)
      .where(and(eq(messages.userId, userId), sql`${messages.createdAt} >= ${thirtyDaysAgo}`));

    const [previousMessagesResult] = await db
      .select({ count: count() })
      .from(messages)
      .where(and(eq(messages.userId, userId), sql`${messages.createdAt} >= ${sixtyDaysAgo}`, sql`${messages.createdAt} < ${thirtyDaysAgo}`));

    // Contacts in last 30 days vs previous 30 days
    const [recentContactsResult] = await db
      .select({ count: count() })
      .from(contacts)
      .where(and(eq(contacts.userId, userId), sql`${contacts.createdAt} >= ${thirtyDaysAgo}`));

    const [previousContactsResult] = await db
      .select({ count: count() })
      .from(contacts)
      .where(and(eq(contacts.userId, userId), sql`${contacts.createdAt} >= ${sixtyDaysAgo}`, sql`${contacts.createdAt} < ${thirtyDaysAgo}`));

    // Delivery rate
    const [deliveredMessagesResult] = await db
      .select({ count: count() })
      .from(messages)
      .where(and(eq(messages.userId, userId), eq(messages.status, 'delivered')));

    const totalMessages = totalMessagesResult.count;
    const activeContacts = activeContactsResult.count;
    const deliveredMessages = deliveredMessagesResult.count;
    const recentMessages = recentMessagesResult.count;
    const previousMessages = previousMessagesResult.count;
    const recentContacts = recentContactsResult.count;
    const previousContacts = previousContactsResult.count;

    const deliveryRate = totalMessages > 0 ? (deliveredMessages / totalMessages) * 100 : 0;
    const responseRate = 67.2; // Mock response rate for now
    const messageGrowth = previousMessages > 0 ? ((recentMessages - previousMessages) / previousMessages) * 100 : 0;
    const contactGrowth = previousContacts > 0 ? ((recentContacts - previousContacts) / previousContacts) * 100 : 0;

    return {
      totalMessages,
      activeContacts,
      deliveryRate: Math.round(deliveryRate * 10) / 10,
      responseRate,
      messageGrowth: Math.round(messageGrowth * 10) / 10,
      contactGrowth: Math.round(contactGrowth * 10) / 10,
      deliveryImprovement: 0.3,
      responseChange: -2.1,
    };
  }

  async getChannelDistribution(userId: string): Promise<{
    whatsapp: number;
    sms: number;
    email: number;
    facebook: number;
    instagram: number;
  }> {
    const channelCounts = await db
      .select({
        channel: messages.channel,
        count: count(),
      })
      .from(messages)
      .where(eq(messages.userId, userId))
      .groupBy(messages.channel);

    const total = channelCounts.reduce((sum, item) => sum + item.count, 0);
    
    const distribution = {
      whatsapp: 0,
      sms: 0,
      email: 0,
      facebook: 0,
      instagram: 0,
    };

    channelCounts.forEach(({ channel, count }) => {
      if (total > 0) {
        distribution[channel as keyof typeof distribution] = Math.round((count / total) * 100);
      }
    });

    return distribution;
  }

  async getMessageVolumeData(userId: string, days: number): Promise<Array<{
    date: string;
    whatsapp: number;
    sms: number;
    email: number;
    facebook: number;
    instagram: number;
  }>> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const volumeData = await db
      .select({
        date: sql<string>`DATE(${messages.createdAt})`,
        channel: messages.channel,
        count: count(),
      })
      .from(messages)
      .where(and(eq(messages.userId, userId), sql`${messages.createdAt} >= ${startDate}`))
      .groupBy(sql`DATE(${messages.createdAt})`, messages.channel)
      .orderBy(sql`DATE(${messages.createdAt})`);

    // Group by date and aggregate channels
    const groupedData: Record<string, any> = {};
    volumeData.forEach(({ date, channel, count }) => {
      if (!groupedData[date]) {
        groupedData[date] = {
          date,
          whatsapp: 0,
          sms: 0,
          email: 0,
          facebook: 0,
          instagram: 0,
        };
      }
      groupedData[date][channel] = count;
    });

    return Object.values(groupedData);
  }

  // Store operations
  async getStores(userId: string): Promise<Store[]> {
    return await db.select().from(stores).where(eq(stores.userId, userId)).orderBy(asc(stores.name));
  }

  async getStore(id: string, userId: string): Promise<Store | undefined> {
    const [store] = await db.select().from(stores).where(and(eq(stores.id, id), eq(stores.userId, userId)));
    return store;
  }

  async createStore(store: InsertStore): Promise<Store> {
    const [newStore] = await db.insert(stores).values(store).returning();
    return newStore;
  }

  async updateStore(id: string, store: Partial<InsertStore>, userId: string): Promise<Store | undefined> {
    const [updatedStore] = await db
      .update(stores)
      .set({ ...store, updatedAt: new Date() })
      .where(and(eq(stores.id, id), eq(stores.userId, userId)))
      .returning();
    return updatedStore;
  }

  async deleteStore(id: string, userId: string): Promise<boolean> {
    const result = await db.delete(stores).where(and(eq(stores.id, id), eq(stores.userId, userId)));
    return result.rowCount > 0;
  }

  // Catalog operations
  async getCatalogs(userId: string): Promise<Catalog[]> {
    return await db.select().from(catalogs).where(eq(catalogs.userId, userId)).orderBy(desc(catalogs.createdAt));
  }

  async getCatalog(id: string, userId: string): Promise<Catalog | undefined> {
    const [catalog] = await db.select().from(catalogs).where(and(eq(catalogs.id, id), eq(catalogs.userId, userId)));
    return catalog;
  }

  async createCatalog(catalog: InsertCatalog): Promise<Catalog> {
    const [newCatalog] = await db.insert(catalogs).values(catalog).returning();
    return newCatalog;
  }

  async updateCatalog(id: string, catalog: Partial<InsertCatalog>, userId: string): Promise<Catalog | undefined> {
    const [updatedCatalog] = await db
      .update(catalogs)
      .set({ ...catalog, updatedAt: new Date() })
      .where(and(eq(catalogs.id, id), eq(catalogs.userId, userId)))
      .returning();
    return updatedCatalog;
  }

  async deleteCatalog(id: string, userId: string): Promise<boolean> {
    const result = await db.delete(catalogs).where(and(eq(catalogs.id, id), eq(catalogs.userId, userId)));
    return result.rowCount > 0;
  }

  // Product operations
  async getProducts(catalogId: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.catalogId, catalogId)).orderBy(asc(products.name));
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined> {
    const [updatedProduct] = await db
      .update(products)
      .set({ ...product, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id));
    return result.rowCount > 0;
  }

  async importProductsFromCSV(catalogId: string, csvData: any[]): Promise<Product[]> {
    const productsToInsert = csvData.map(row => ({
      catalogId,
      name: row.name || row.title || row.product_name,
      description: row.description || row.desc || "",
      sku: row.sku || row.id || `SKU-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      price: parseFloat(row.price || row.cost || "0"),
      imageUrl: row.image_url || row.image || row.photo || "",
      googleProductLink: row.google_link || row.link || "",
      isActive: row.active !== "false" && row.active !== false,
    }));

    const newProducts = await db.insert(products).values(productsToInsert).returning();
    return newProducts;
  }

  // Customer registration operations
  async getCustomerRegistrations(userId: string): Promise<CustomerRegistration[]> {
    return await db
      .select()
      .from(customerRegistrations)
      .leftJoin(stores, eq(customerRegistrations.storeId, stores.id))
      .where(eq(stores.userId, userId))
      .orderBy(desc(customerRegistrations.registeredAt));
  }

  async createCustomerRegistration(registration: InsertCustomerRegistration): Promise<CustomerRegistration> {
    const [newRegistration] = await db.insert(customerRegistrations).values(registration).returning();
    return newRegistration;
  }

  async getCustomerRegistrationsByStore(storeId: string): Promise<CustomerRegistration[]> {
    return await db
      .select()
      .from(customerRegistrations)
      .where(eq(customerRegistrations.storeId, storeId))
      .orderBy(desc(customerRegistrations.registeredAt));
  }

  // ATC Click tracking
  async recordAtcClick(click: InsertAtcClick): Promise<AtcClick> {
    const [newClick] = await db.insert(atcClicks).values(click).returning();
    return newClick;
  }

  async getAtcClickStats(userId: string): Promise<{ productId: string; productName: string; storeId: string; storeName: string; clicks: number; }[]> {
    const stats = await db
      .select({
        productId: atcClicks.productId,
        productName: products.name,
        storeId: atcClicks.storeId,
        storeName: stores.name,
        clicks: count(atcClicks.id).as('clicks'),
      })
      .from(atcClicks)
      .leftJoin(products, eq(atcClicks.productId, products.id))
      .leftJoin(stores, eq(atcClicks.storeId, stores.id))
      .where(eq(stores.userId, userId))
      .groupBy(atcClicks.productId, products.name, atcClicks.storeId, stores.name)
      .orderBy(desc(count(atcClicks.id)));
    
    return stats;
  }

  async getAtcClicksByStore(storeId: string): Promise<AtcClick[]> {
    return await db
      .select()
      .from(atcClicks)
      .where(eq(atcClicks.storeId, storeId))
      .orderBy(desc(atcClicks.clickedAt));
  }

  async getAtcClicksByProduct(productId: string): Promise<AtcClick[]> {
    return await db
      .select()
      .from(atcClicks)
      .where(eq(atcClicks.productId, productId))
      .orderBy(desc(atcClicks.clickedAt));
  }

  // Coupon operations
  async getCoupons(userId: string): Promise<Coupon[]> {
    return await db.select().from(coupons).where(eq(coupons.userId, userId)).orderBy(desc(coupons.createdAt));
  }

  async getCoupon(id: string, userId: string): Promise<Coupon | undefined> {
    const [coupon] = await db.select().from(coupons).where(and(eq(coupons.id, id), eq(coupons.userId, userId)));
    return coupon;
  }

  async createCoupon(coupon: InsertCoupon): Promise<Coupon> {
    const [newCoupon] = await db.insert(coupons).values(coupon).returning();
    return newCoupon;
  }

  async updateCoupon(id: string, coupon: Partial<InsertCoupon>, userId: string): Promise<Coupon | undefined> {
    const [updatedCoupon] = await db
      .update(coupons)
      .set({ ...coupon, updatedAt: new Date() })
      .where(and(eq(coupons.id, id), eq(coupons.userId, userId)))
      .returning();
    return updatedCoupon;
  }

  async deleteCoupon(id: string, userId: string): Promise<boolean> {
    const result = await db.delete(coupons).where(and(eq(coupons.id, id), eq(coupons.userId, userId)));
    return result.rowCount > 0;
  }

  async getCouponByCode(code: string): Promise<Coupon | undefined> {
    const [coupon] = await db.select().from(coupons).where(eq(coupons.code, code));
    return coupon;
  }
}

export const storage = new DatabaseStorage();
