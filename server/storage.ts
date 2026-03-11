import {
  users,
  audienceMembers,
  contentPieces,
  scheduledPosts,
  leads,
  analytics,
  targetProfiles,
  type User,
  type InsertUser,
  type AudienceMember,
  type InsertAudienceMember,
  type ContentPiece,
  type InsertContentPiece,
  type ScheduledPost,
  type InsertScheduledPost,
  type Lead,
  type InsertLead,
  type Analytics,
  type InsertAnalytics,
  type TargetProfile,
  type InsertTargetProfile,
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User>;
  
  // Audience
  getAudienceMembers(userId: number): Promise<AudienceMember[]>;
  createAudienceMember(member: InsertAudienceMember): Promise<AudienceMember>;
  
  // Content
  getContentPieces(userId: number): Promise<ContentPiece[]>;
  createContentPiece(content: InsertContentPiece): Promise<ContentPiece>;
  updateContentPiece(id: number, content: Partial<InsertContentPiece>): Promise<ContentPiece>;
  
  // Scheduled Posts
  getScheduledPosts(userId: number): Promise<ScheduledPost[]>;
  createScheduledPost(post: InsertScheduledPost): Promise<ScheduledPost>;
  
  // Leads
  getLeads(userId: number): Promise<Lead[]>;
  createLead(lead: InsertLead): Promise<Lead>;
  
  // Analytics
  getAnalytics(userId: number, metric?: string): Promise<Analytics[]>;
  createAnalytics(analytics: InsertAnalytics): Promise<Analytics>;
  
  // Target Profiles
  getTargetProfiles(userId: number): Promise<TargetProfile[]>;
  createTargetProfile(profile: InsertTargetProfile): Promise<TargetProfile>;
  updateTargetProfile(id: number, profile: Partial<InsertTargetProfile>): Promise<TargetProfile>;
  deleteTargetProfile(id: number): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private audienceMembers: Map<number, AudienceMember> = new Map();
  private contentPieces: Map<number, ContentPiece> = new Map();
  private scheduledPosts: Map<number, ScheduledPost> = new Map();
  private leads: Map<number, Lead> = new Map();
  private analytics: Map<number, Analytics> = new Map();
  private targetProfiles: Map<number, TargetProfile> = new Map();
  
  private currentUserId = 1;
  private currentAudienceId = 1;
  private currentContentId = 1;
  private currentScheduledId = 1;
  private currentLeadId = 1;
  private currentAnalyticsId = 1;
  private currentTargetProfileId = 1;

  constructor() {
    // Initialize with demo data
    this.initializeDemoData();
  }

  private initializeDemoData() {
    // Create demo user
    const demoUser: User = {
      id: 1,
      username: "demo_user",
      email: "demo@echofuse.com",
      profileImageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100",
      connectedAccounts: [],
      createdAt: new Date(),
    };
    this.users.set(1, demoUser);

    // No demo audience data - will be generated via Quick Setup

    // Demo leads
    const demoLeads: Lead[] = [
      {
        id: 1,
        userId: 1,
        name: "Emily Rodriguez",
        email: "emily.r@email.com",
        profileImageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100",
        source: "organic",
        status: "new",
        createdAt: new Date(),
      },
      {
        id: 2,
        userId: 1,
        name: "David Kim",
        email: "david.kim@business.com",
        profileImageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100",
        source: "campaign",
        status: "contacted",
        createdAt: new Date(),
      },
    ];
    demoLeads.forEach(lead => this.leads.set(lead.id, lead));

    // Demo analytics
    const now = new Date();
    const demoAnalytics: Analytics[] = [
      {
        id: 1,
        userId: 1,
        metric: "impressions",
        value: 124500,
        period: "weekly",
        date: now,
        createdAt: now,
      },
      {
        id: 2,
        userId: 1,
        metric: "clicks",
        value: 3200,
        period: "weekly",
        date: now,
        createdAt: now,
      },
      {
        id: 3,
        userId: 1,
        metric: "conversions",
        value: 42,
        period: "weekly",
        date: now,
        createdAt: now,
      },
      {
        id: 4,
        userId: 1,
        metric: "roi",
        value: 342,
        period: "weekly",
        date: now,
        createdAt: now,
      },
    ];
    demoAnalytics.forEach(analytics => this.analytics.set(analytics.id, analytics));

    // No demo target profiles - user will create via Quick Setup
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const newUser: User = {
      ...user,
      id,
      profileImageUrl: user.profileImageUrl || null,
      connectedAccounts: user.connectedAccounts || [],
      createdAt: new Date(),
    };
    this.users.set(id, newUser);
    return newUser;
  }

  async updateUser(id: number, user: Partial<InsertUser>): Promise<User> {
    const existingUser = this.users.get(id);
    if (!existingUser) throw new Error("User not found");
    
    const updatedUser: User = { ...existingUser, ...user };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Audience
  async getAudienceMembers(userId: number): Promise<AudienceMember[]> {
    return Array.from(this.audienceMembers.values()).filter(member => member.userId === userId);
  }

  async createAudienceMember(member: InsertAudienceMember): Promise<AudienceMember> {
    const id = this.currentAudienceId++;
    const newMember: AudienceMember = {
      ...member,
      id,
      followersCount: member.followersCount || 0,
      matchPercentage: member.matchPercentage || 0,
      engagementRate: member.engagementRate || "0%",
      status: member.status || "potential",
      createdAt: new Date(),
    };
    this.audienceMembers.set(id, newMember);
    return newMember;
  }

  // Content
  async getContentPieces(userId: number): Promise<ContentPiece[]> {
    return Array.from(this.contentPieces.values()).filter(content => content.userId === userId);
  }

  async createContentPiece(content: InsertContentPiece): Promise<ContentPiece> {
    const id = this.currentContentId++;
    const newContent: ContentPiece = {
      ...content,
      id,
      metadata: content.metadata || {},
      status: content.status || "draft",
      createdAt: new Date(),
    };
    this.contentPieces.set(id, newContent);
    return newContent;
  }

  async updateContentPiece(id: number, content: Partial<InsertContentPiece>): Promise<ContentPiece> {
    const existingContent = this.contentPieces.get(id);
    if (!existingContent) throw new Error("Content not found");
    
    const updatedContent: ContentPiece = { ...existingContent, ...content };
    this.contentPieces.set(id, updatedContent);
    return updatedContent;
  }

  // Scheduled Posts
  async getScheduledPosts(userId: number): Promise<ScheduledPost[]> {
    return Array.from(this.scheduledPosts.values()).filter(post => post.userId === userId);
  }

  async createScheduledPost(post: InsertScheduledPost): Promise<ScheduledPost> {
    const id = this.currentScheduledId++;
    const newPost: ScheduledPost = {
      ...post,
      id,
      status: post.status || "pending",
      createdAt: new Date(),
    };
    this.scheduledPosts.set(id, newPost);
    return newPost;
  }

  // Leads
  async getLeads(userId: number): Promise<Lead[]> {
    return Array.from(this.leads.values()).filter(lead => lead.userId === userId);
  }

  async createLead(lead: InsertLead): Promise<Lead> {
    const id = this.currentLeadId++;
    const newLead: Lead = {
      ...lead,
      id,
      profileImageUrl: lead.profileImageUrl || null,
      status: lead.status || "new",
      createdAt: new Date(),
    };
    this.leads.set(id, newLead);
    return newLead;
  }

  // Analytics
  async getAnalytics(userId: number, metric?: string): Promise<Analytics[]> {
    const userAnalytics = Array.from(this.analytics.values()).filter(analytics => analytics.userId === userId);
    return metric ? userAnalytics.filter(analytics => analytics.metric === metric) : userAnalytics;
  }

  async createAnalytics(analytics: InsertAnalytics): Promise<Analytics> {
    const id = this.currentAnalyticsId++;
    const newAnalytics: Analytics = {
      ...analytics,
      id,
      createdAt: new Date(),
    };
    this.analytics.set(id, newAnalytics);
    return newAnalytics;
  }

  // Target Profiles
  async getTargetProfiles(userId: number): Promise<TargetProfile[]> {
    return Array.from(this.targetProfiles.values()).filter(profile => profile.userId === userId);
  }

  async createTargetProfile(profile: InsertTargetProfile): Promise<TargetProfile> {
    const id = this.currentTargetProfileId++;
    const newProfile: TargetProfile = {
      ...profile,
      id,
      description: profile.description || null,
      industry: profile.industry || null,
      followerRangeMin: profile.followerRangeMin || 0,
      followerRangeMax: profile.followerRangeMax || 100000,
      engagementRateMin: profile.engagementRateMin || 0,
      engagementRateMax: profile.engagementRateMax || 10,
      platforms: profile.platforms || [],
      interests: profile.interests || [],
      demographics: profile.demographics || {},
      contentTypes: profile.contentTypes || [],
      isActive: profile.isActive !== undefined ? profile.isActive : true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.targetProfiles.set(id, newProfile);
    return newProfile;
  }

  async updateTargetProfile(id: number, profile: Partial<InsertTargetProfile>): Promise<TargetProfile> {
    const existingProfile = this.targetProfiles.get(id);
    if (!existingProfile) throw new Error("Target profile not found");
    
    const updatedProfile: TargetProfile = { 
      ...existingProfile, 
      ...profile,
      updatedAt: new Date()
    };
    this.targetProfiles.set(id, updatedProfile);
    return updatedProfile;
  }

  async deleteTargetProfile(id: number): Promise<void> {
    this.targetProfiles.delete(id);
  }
}

export const storage = new MemStorage();
