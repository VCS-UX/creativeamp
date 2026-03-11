export interface User {
  id: number;
  username: string;
  email: string;
  profileImageUrl?: string;
  connectedAccounts: string[];
  createdAt: Date;
}

export interface AudienceMember {
  id: number;
  userId: number;
  handle: string;
  platform: string;
  followersCount: number;
  matchPercentage: number;
  engagementRate: string;
  status: string;
  createdAt: Date;
}

export interface ContentPiece {
  id: number;
  userId: number;
  type: string;
  title: string;
  content: string;
  metadata: any;
  status: string;
  createdAt: Date;
}

export interface ScheduledPost {
  id: number;
  userId: number;
  contentId: number;
  platform: string;
  scheduledFor: Date;
  status: string;
  createdAt: Date;
}

export interface Lead {
  id: number;
  userId: number;
  name: string;
  email: string;
  profileImageUrl?: string;
  source: string;
  status: string;
  createdAt: Date;
}

export interface Analytics {
  id: number;
  userId: number;
  metric: string;
  value: number;
  period: string;
  date: Date;
  createdAt: Date;
}

export interface TargetProfile {
  id: number;
  userId: number;
  name: string;
  description: string | null;
  industry: string | null;
  followerRangeMin: number;
  followerRangeMax: number;
  engagementRateMin: number;
  engagementRateMax: number;
  platforms: string[];
  interests: string[];
  demographics: Record<string, any>;
  contentTypes: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type AppScreen = "quicksetup" | "welcome" | "connect" | "main";
export type TabName = "audience" | "content" | "schedule" | "leads" | "insights" | "creator" | "influence" | "fanlinker" | "pulsesync" | "more";
export type ContentType = "text" | "image" | "video";
