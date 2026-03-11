import { pgTable, text, serial, integer, boolean, timestamp, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  profileImageUrl: text("profile_image_url"),
  connectedAccounts: jsonb("connected_accounts").default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

// Audience members
export const audienceMembers = pgTable("audience_members", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  handle: text("handle").notNull(),
  platform: text("platform").notNull(), // 'instagram', 'tiktok', 'linkedin'
  followersCount: integer("followers_count").default(0),
  matchPercentage: integer("match_percentage").default(0),
  engagementRate: text("engagement_rate").default("0%"),
  status: text("status").default("potential"), // 'potential', 'contacted', 'converted'
  createdAt: timestamp("created_at").defaultNow(),
});

// Content pieces
export const contentPieces = pgTable("content_pieces", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  type: text("type").notNull(), // 'text', 'image', 'video'
  title: text("title").notNull(),
  content: text("content").notNull(),
  metadata: jsonb("metadata").default({}),
  status: text("status").default("draft"), // 'draft', 'scheduled', 'published'
  createdAt: timestamp("created_at").defaultNow(),
});

// Scheduled posts
export const scheduledPosts = pgTable("scheduled_posts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  contentId: integer("content_id").notNull(),
  platform: text("platform").notNull(),
  scheduledFor: timestamp("scheduled_for").notNull(),
  status: text("status").default("pending"), // 'pending', 'published', 'failed'
  createdAt: timestamp("created_at").defaultNow(),
});

// Leads
export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  profileImageUrl: text("profile_image_url"),
  source: text("source").notNull(), // 'organic', 'campaign', 'referral'
  status: text("status").default("new"), // 'new', 'contacted', 'converted', 'lost'
  createdAt: timestamp("created_at").defaultNow(),
});

// Analytics
export const analytics = pgTable("analytics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  metric: text("metric").notNull(), // 'impressions', 'clicks', 'conversions', 'roi'
  value: integer("value").notNull(),
  period: text("period").notNull(), // 'daily', 'weekly', 'monthly'
  date: timestamp("date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Target Profiles
export const targetProfiles = pgTable("target_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  industry: text("industry"),
  followerRangeMin: integer("follower_range_min").default(0),
  followerRangeMax: integer("follower_range_max").default(100000),
  engagementRateMin: real("engagement_rate_min").default(0),
  engagementRateMax: real("engagement_rate_max").default(10),
  platforms: jsonb("platforms").default([]),
  interests: jsonb("interests").default([]),
  demographics: jsonb("demographics").default({}),
  contentTypes: jsonb("content_types").default([]),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertAudienceMemberSchema = createInsertSchema(audienceMembers).omit({
  id: true,
  createdAt: true,
});

export const insertContentPieceSchema = createInsertSchema(contentPieces).omit({
  id: true,
  createdAt: true,
});

export const insertScheduledPostSchema = createInsertSchema(scheduledPosts).omit({
  id: true,
  createdAt: true,
});

export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  createdAt: true,
});

export const insertAnalyticsSchema = createInsertSchema(analytics).omit({
  id: true,
  createdAt: true,
});

export const insertTargetProfileSchema = createInsertSchema(targetProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type AudienceMember = typeof audienceMembers.$inferSelect;
export type InsertAudienceMember = z.infer<typeof insertAudienceMemberSchema>;
export type ContentPiece = typeof contentPieces.$inferSelect;
export type InsertContentPiece = z.infer<typeof insertContentPieceSchema>;
export type ScheduledPost = typeof scheduledPosts.$inferSelect;
export type InsertScheduledPost = z.infer<typeof insertScheduledPostSchema>;
export type Lead = typeof leads.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Analytics = typeof analytics.$inferSelect;
export type InsertAnalytics = z.infer<typeof insertAnalyticsSchema>;
export type TargetProfile = typeof targetProfiles.$inferSelect;
export type InsertTargetProfile = z.infer<typeof insertTargetProfileSchema>;
