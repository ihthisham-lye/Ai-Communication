import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  integer,
  uuid,
  pgEnum,
  decimal,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enums
export const channelTypeEnum = pgEnum('channel_type', ['email', 'whatsapp', 'sms', 'facebook', 'instagram']);
export const messageStatusEnum = pgEnum('message_status', ['pending', 'sent', 'delivered', 'read', 'failed']);
export const campaignStatusEnum = pgEnum('campaign_status', ['draft', 'scheduled', 'active', 'paused', 'completed']);

// Contacts
export const contacts = pgTable("contacts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  email: varchar("email"),
  phone: varchar("phone"),
  whatsappId: varchar("whatsapp_id"),
  facebookId: varchar("facebook_id"),
  instagramId: varchar("instagram_id"),
  tags: text("tags").array(),
  notes: text("notes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Contact Lists
export const contactLists = pgTable("contact_lists", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  contactIds: uuid("contact_ids").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Messages
export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  contactId: uuid("contact_id").references(() => contacts.id),
  channel: channelTypeEnum("channel").notNull(),
  content: text("content").notNull(),
  subject: varchar("subject"), // for emails
  status: messageStatusEnum("status").default('pending'),
  deliveredAt: timestamp("delivered_at"),
  readAt: timestamp("read_at"),
  failureReason: text("failure_reason"),
  attachments: text("attachments").array(),
  metadata: jsonb("metadata"), // channel-specific data
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Message Templates
export const messageTemplates = pgTable("message_templates", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  channel: channelTypeEnum("channel").notNull(),
  subject: varchar("subject"), // for emails
  content: text("content").notNull(),
  variables: text("variables").array(), // placeholder variables
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Campaigns
export const campaigns = pgTable("campaigns", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  channel: channelTypeEnum("channel").notNull(),
  templateId: uuid("template_id").references(() => messageTemplates.id),
  contactListIds: uuid("contact_list_ids").array(),
  status: campaignStatusEnum("status").default('draft'),
  scheduledAt: timestamp("scheduled_at"),
  sentAt: timestamp("sent_at"),
  completedAt: timestamp("completed_at"),
  totalRecipients: integer("total_recipients").default(0),
  sentCount: integer("sent_count").default(0),
  deliveredCount: integer("delivered_count").default(0),
  openedCount: integer("opened_count").default(0),
  clickedCount: integer("clicked_count").default(0),
  failedCount: integer("failed_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Automation Rules
export const automationRules = pgTable("automation_rules", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  channel: channelTypeEnum("channel").notNull(),
  triggerKeywords: text("trigger_keywords").array(),
  responseTemplateId: uuid("response_template_id").references(() => messageTemplates.id),
  isActive: boolean("is_active").default(true),
  triggerCount: integer("trigger_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// API Keys
export const apiKeys = pgTable("api_keys", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  service: varchar("service").notNull(), // 'dialog_sms', 'meta_business', 'smtp', etc.
  channel: channelTypeEnum("channel").notNull(),
  keyName: varchar("key_name").notNull(),
  keyValue: text("key_value").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});



// Insert schemas
export const insertContactSchema = createInsertSchema(contacts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertContactListSchema = createInsertSchema(contactLists).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageTemplateSchema = createInsertSchema(messageTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCampaignSchema = createInsertSchema(campaigns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAutomationRuleSchema = createInsertSchema(automationRules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertApiKeySchema = createInsertSchema(apiKeys).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Store and Catalog schemas
export const stores = pgTable("stores", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  address: text("address"),
  phone: varchar("phone"),
  email: varchar("email"),
  googleMapsUrl: text("google_maps_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const catalogs = pgTable("catalogs", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const products = pgTable("products", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  catalogId: uuid("catalog_id").references(() => catalogs.id).notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }),
  sku: varchar("sku"),
  imageUrl: text("image_url"),
  category: varchar("category"),
  availability: varchar("availability").default("in_stock"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const customerRegistrations = pgTable("customer_registrations", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  phone: varchar("phone"),
  couponCode: varchar("coupon_code"),
  storeId: uuid("store_id").references(() => stores.id),
  registeredAt: timestamp("registered_at").defaultNow(),
});

export const atcClicks = pgTable("atc_clicks", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: uuid("product_id").references(() => products.id).notNull(),
  storeId: uuid("store_id").references(() => stores.id).notNull(),
  customerEmail: varchar("customer_email"),
  clickedAt: timestamp("clicked_at").defaultNow(),
  userAgent: text("user_agent"),
  ipAddress: varchar("ip_address"),
});

export const coupons = pgTable("coupons", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  code: varchar("code").unique().notNull(),
  description: text("description"),
  discountType: varchar("discount_type").notNull(), // 'percentage' or 'fixed'
  discountValue: decimal("discount_value", { precision: 10, scale: 2 }).notNull(),
  expiresAt: timestamp("expires_at"),
  maxUses: integer("max_uses"),
  currentUses: integer("current_uses").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type ChannelType = 'email' | 'whatsapp' | 'sms' | 'facebook' | 'instagram';
export type InsertContact = z.infer<typeof insertContactSchema>;
export type Contact = typeof contacts.$inferSelect;
export type InsertContactList = z.infer<typeof insertContactListSchema>;
export type ContactList = typeof contactLists.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessageTemplate = z.infer<typeof insertMessageTemplateSchema>;
export type MessageTemplate = typeof messageTemplates.$inferSelect;
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;
export type Campaign = typeof campaigns.$inferSelect;
export type InsertAutomationRule = z.infer<typeof insertAutomationRuleSchema>;
export type AutomationRule = typeof automationRules.$inferSelect;
export type InsertApiKey = z.infer<typeof insertApiKeySchema>;
export type ApiKey = typeof apiKeys.$inferSelect;

// New insert schemas for e-commerce
export const insertStoreSchema = createInsertSchema(stores).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCatalogSchema = createInsertSchema(catalogs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAtcClickSchema = createInsertSchema(atcClicks).omit({
  id: true,
  clickedAt: true,
});

export const insertCustomerRegistrationSchema = createInsertSchema(customerRegistrations).omit({
  id: true,
  registeredAt: true,
});

export const insertCouponSchema = createInsertSchema(coupons).omit({
  id: true,
  createdAt: true,
  currentUses: true,
});

// New types for e-commerce
export type InsertStore = z.infer<typeof insertStoreSchema>;
export type Store = typeof stores.$inferSelect;
export type InsertCatalog = z.infer<typeof insertCatalogSchema>;
export type Catalog = typeof catalogs.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;
export type InsertCustomerRegistration = z.infer<typeof insertCustomerRegistrationSchema>;
export type CustomerRegistration = typeof customerRegistrations.$inferSelect;
export type InsertCoupon = z.infer<typeof insertCouponSchema>;
export type Coupon = typeof coupons.$inferSelect;
export type AtcClick = typeof atcClicks.$inferSelect;
export type InsertAtcClick = z.infer<typeof insertAtcClickSchema>;

// Relations - moved to end after all table definitions
export const userRelations = relations(users, ({ many }) => ({
  contacts: many(contacts),
  contactLists: many(contactLists),
  messages: many(messages),
  templates: many(messageTemplates),
  campaigns: many(campaigns),
  automationRules: many(automationRules),
  apiKeys: many(apiKeys),
  stores: many(stores),
  catalogs: many(catalogs),
  coupons: many(coupons),
}));

export const contactRelations = relations(contacts, ({ one, many }) => ({
  user: one(users, { fields: [contacts.userId], references: [users.id] }),
  messages: many(messages),
}));

export const messageRelations = relations(messages, ({ one }) => ({
  user: one(users, { fields: [messages.userId], references: [users.id] }),
  contact: one(contacts, { fields: [messages.contactId], references: [contacts.id] }),
}));

export const templateRelations = relations(messageTemplates, ({ one, many }) => ({
  user: one(users, { fields: [messageTemplates.userId], references: [users.id] }),
  campaigns: many(campaigns),
  automationRules: many(automationRules),
}));

export const campaignRelations = relations(campaigns, ({ one }) => ({
  user: one(users, { fields: [campaigns.userId], references: [users.id] }),
  template: one(messageTemplates, { fields: [campaigns.templateId], references: [messageTemplates.id] }),
}));

export const automationRuleRelations = relations(automationRules, ({ one }) => ({
  user: one(users, { fields: [automationRules.userId], references: [users.id] }),
  responseTemplate: one(messageTemplates, { fields: [automationRules.responseTemplateId], references: [messageTemplates.id] }),
}));

export const storeRelations = relations(stores, ({ one, many }) => ({
  user: one(users, { fields: [stores.userId], references: [users.id] }),
  customerRegistrations: many(customerRegistrations),
  atcClicks: many(atcClicks),
}));

export const catalogRelations = relations(catalogs, ({ one, many }) => ({
  user: one(users, { fields: [catalogs.userId], references: [users.id] }),
  products: many(products),
}));

export const productRelations = relations(products, ({ one, many }) => ({
  catalog: one(catalogs, { fields: [products.catalogId], references: [catalogs.id] }),
  atcClicks: many(atcClicks),
}));

export const customerRegistrationRelations = relations(customerRegistrations, ({ one }) => ({
  store: one(stores, { fields: [customerRegistrations.storeId], references: [stores.id] }),
}));

export const atcClickRelations = relations(atcClicks, ({ one }) => ({
  product: one(products, { fields: [atcClicks.productId], references: [products.id] }),
  store: one(stores, { fields: [atcClicks.storeId], references: [stores.id] }),
}));

export const couponRelations = relations(coupons, ({ one }) => ({
  user: one(users, { fields: [coupons.userId], references: [users.id] }),
}));
