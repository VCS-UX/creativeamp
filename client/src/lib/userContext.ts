// User context and business type detection
export type BusinessType = "music" | "marketing" | "ecommerce" | "saas" | "creator" | "general";

export interface UserContext {
  businessType: BusinessType;
  industry?: string;
  goals?: string[];
  customization: {
    terminology: {
      audience: string;
      content: string;
      schedule: string;
      leads: string;
      insights: string;
    };
    colors: {
      primary: string;
      secondary: string;
    };
    features: {
      contentTypes: string[];
      platforms: string[];
      focusAreas: string[];
    };
  };
}

// Business type configurations
export const BUSINESS_CONFIGS: Record<BusinessType, UserContext["customization"]> = {
  music: {
    terminology: {
      audience: "Fans",
      content: "Content",
      schedule: "Release",
      leads: "Leads",
      insights: "Analytics"
    },
    colors: {
      primary: "purple",
      secondary: "pink"
    },
    features: {
      contentTypes: ["hooks", "studio-sessions", "acoustic", "fan-interaction", "teasers"],
      platforms: ["spotify", "instagram", "tiktok", "youtube", "soundcloud"],
      focusAreas: ["streaming", "fan-engagement", "music-promotion", "social-media"]
    }
  },
  marketing: {
    terminology: {
      audience: "Audience",
      content: "Content",
      schedule: "Schedule",
      leads: "Leads",
      insights: "Insights"
    },
    colors: {
      primary: "blue",
      secondary: "emerald"
    },
    features: {
      contentTypes: ["facts", "infographics", "videos", "case-studies", "tips"],
      platforms: ["linkedin", "instagram", "twitter", "facebook", "youtube"],
      focusAreas: ["lead-generation", "brand-awareness", "engagement", "conversion"]
    }
  },
  ecommerce: {
    terminology: {
      audience: "Customers",
      content: "Products",
      schedule: "Campaigns",
      leads: "Prospects",
      insights: "Sales"
    },
    colors: {
      primary: "green",
      secondary: "yellow"
    },
    features: {
      contentTypes: ["product-showcase", "reviews", "tutorials", "offers", "behind-scenes"],
      platforms: ["instagram", "facebook", "pinterest", "tiktok", "youtube"],
      focusAreas: ["sales", "product-awareness", "customer-retention", "reviews"]
    }
  },
  saas: {
    terminology: {
      audience: "Users",
      content: "Content",
      schedule: "Campaigns",
      leads: "Trials",
      insights: "Growth"
    },
    colors: {
      primary: "indigo",
      secondary: "cyan"
    },
    features: {
      contentTypes: ["features", "tutorials", "case-studies", "updates", "demos"],
      platforms: ["linkedin", "twitter", "youtube", "instagram", "medium"],
      focusAreas: ["user-acquisition", "product-education", "thought-leadership", "retention"]
    }
  },
  creator: {
    terminology: {
      audience: "Followers",
      content: "Content",
      schedule: "Posts",
      leads: "Subscribers",
      insights: "Analytics"
    },
    colors: {
      primary: "rose",
      secondary: "orange"
    },
    features: {
      contentTypes: ["personal", "educational", "entertainment", "behind-scenes", "collaborations"],
      platforms: ["instagram", "tiktok", "youtube", "twitter", "linkedin"],
      focusAreas: ["personal-brand", "engagement", "monetization", "community-building"]
    }
  },
  general: {
    terminology: {
      audience: "Audience",
      content: "Content",
      schedule: "Schedule",
      leads: "Leads",
      insights: "Insights"
    },
    colors: {
      primary: "gray",
      secondary: "slate"
    },
    features: {
      contentTypes: ["text", "image", "video", "carousel", "stories"],
      platforms: ["instagram", "facebook", "twitter", "linkedin", "tiktok"],
      focusAreas: ["awareness", "engagement", "growth", "conversion"]
    }
  }
};

// Smart business type detection based on user input
export function detectBusinessType(input: string): BusinessType {
  const lowercaseInput = input.toLowerCase();
  
  // Music-related keywords
  if (lowercaseInput.includes("music") || 
      lowercaseInput.includes("artist") || 
      lowercaseInput.includes("singer") || 
      lowercaseInput.includes("musician") || 
      lowercaseInput.includes("band") || 
      lowercaseInput.includes("songwriter") || 
      lowercaseInput.includes("producer") ||
      lowercaseInput.includes("dj")) {
    return "music";
  }
  
  // Marketing-related keywords
  if (lowercaseInput.includes("marketing") || 
      lowercaseInput.includes("agency") || 
      lowercaseInput.includes("digital marketing") || 
      lowercaseInput.includes("growth") || 
      lowercaseInput.includes("social media marketing")) {
    return "marketing";
  }
  
  // E-commerce keywords
  if (lowercaseInput.includes("store") || 
      lowercaseInput.includes("shop") || 
      lowercaseInput.includes("ecommerce") || 
      lowercaseInput.includes("e-commerce") || 
      lowercaseInput.includes("retail") || 
      lowercaseInput.includes("selling") || 
      lowercaseInput.includes("products")) {
    return "ecommerce";
  }
  
  // SaaS keywords
  if (lowercaseInput.includes("saas") || 
      lowercaseInput.includes("software") || 
      lowercaseInput.includes("app") || 
      lowercaseInput.includes("platform") || 
      lowercaseInput.includes("tech") || 
      lowercaseInput.includes("startup")) {
    return "saas";
  }
  
  // Creator keywords
  if (lowercaseInput.includes("creator") || 
      lowercaseInput.includes("influencer") || 
      lowercaseInput.includes("content creator") || 
      lowercaseInput.includes("blogger") || 
      lowercaseInput.includes("youtuber") || 
      lowercaseInput.includes("streamer")) {
    return "creator";
  }
  
  return "general";
}

// Get user context based on business type
export function getUserContext(businessType: BusinessType, industry?: string): UserContext {
  return {
    businessType,
    industry,
    customization: BUSINESS_CONFIGS[businessType]
  };
}

// Generate content niche based on business type
export function getContentNiche(businessType: BusinessType): string {
  const niches = {
    music: "music artist",
    marketing: "digital marketing",
    ecommerce: "ecommerce business",
    saas: "saas company",
    creator: "content creator",
    general: "digital marketing"
  };
  
  return niches[businessType];
}