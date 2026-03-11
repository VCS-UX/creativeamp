import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  generateContentFacts,
  generateTargetedContentFacts,
  generateImagePrompts, 
  generateContentIdeas, 
  generateOptimizationTips,
  analyzeSentiment,
  generateLookalikeAudience,
  analyzeAudienceProfiles,
  generateMirrorAudience,
  generatePersonalizedQuiz,
  generateAudienceBreakdown,
  generateLeadsFromAudience,
  generateLeadsFromSocialMedia
} from "./services/openai";
import { 
  insertAudienceMemberSchema, 
  insertContentPieceSchema, 
  insertScheduledPostSchema, 
  insertLeadSchema,
  insertTargetProfileSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const defaultUserId = 1; // Demo user ID

  // Users
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(parseInt(req.params.id));
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.updateUser(parseInt(req.params.id), req.body);
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Audience
  app.get("/api/audience", async (req, res) => {
    try {
      const audience = await storage.getAudienceMembers(defaultUserId);
      res.json(audience);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch audience" });
    }
  });

  app.post("/api/audience", async (req, res) => {
    try {
      const validatedData = insertAudienceMemberSchema.parse({
        ...req.body,
        userId: defaultUserId,
      });
      const member = await storage.createAudienceMember(validatedData);
      res.json(member);
    } catch (error) {
      res.status(400).json({ message: "Invalid data" });
    }
  });

  app.post("/api/audience/import", async (req, res) => {
    try {
      const { method } = req.body; // 'api' or 'csv'
      
      // Simulate audience import
      const mockAudience = [
        {
          userId: defaultUserId,
          handle: "@new_prospect_1",
          platform: "instagram",
          followersCount: 5000,
          matchPercentage: 88,
          engagementRate: "3.5%",
          status: "potential" as const,
        },
        {
          userId: defaultUserId,
          handle: "@new_prospect_2",
          platform: "tiktok",
          followersCount: 7500,
          matchPercentage: 91,
          engagementRate: "5.2%",
          status: "potential" as const,
        },
      ];

      const createdMembers = await Promise.all(
        mockAudience.map(member => storage.createAudienceMember(member))
      );

      res.json({ 
        message: "Audience imported successfully", 
        count: createdMembers.length,
        members: createdMembers 
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to import audience" });
    }
  });

  app.post("/api/audience/lookalike", async (req, res) => {
    try {
      const { seedProfile } = req.body;
      
      // Generate lookalike audience using AI
      const lookalikes = await generateLookalikeAudience(seedProfile);
      
      // Create audience members from lookalikes
      const createdMembers = await Promise.all(
        lookalikes.map(async (prospect) => {
          const member = await storage.createAudienceMember({
            userId: defaultUserId,
            handle: prospect.handle,
            platform: prospect.platform,
            followersCount: prospect.followersCount,
            matchPercentage: prospect.matchPercentage,
            engagementRate: prospect.engagementRate,
            status: "potential" as const,
          });
          return { ...member, reason: prospect.reason };
        })
      );

      res.json({ 
        message: "Lookalike audience generated successfully", 
        count: createdMembers.length,
        members: createdMembers,
        seedProfile 
      });
    } catch (error) {
      console.error("Error generating lookalike audience:", error);
      res.status(500).json({ message: "Failed to generate lookalike audience" });
    }
  });

  // AI Audience Analysis endpoint
  app.post("/api/audience/analyze", async (req, res) => {
    try {
      const audience = await storage.getAudienceMembers(defaultUserId);
      
      if (audience.length === 0) {
        return res.status(400).json({ message: "No audience data to analyze" });
      }

      const analysis = await analyzeAudienceProfiles(audience);
      
      res.json({
        message: "Audience analysis completed",
        analysis
      });
    } catch (error) {
      console.error("Error analyzing audience:", error);
      res.status(500).json({ message: "Failed to analyze audience" });
    }
  });

  // Mirror Audience Generation endpoint
  app.post("/api/audience/mirror", async (req, res) => {
    try {
      const { targetProfileId } = req.body;
      
      const targetProfiles = await storage.getTargetProfiles(defaultUserId);
      const targetProfile = targetProfiles.find(p => p.id === targetProfileId);
      
      if (!targetProfile) {
        return res.status(404).json({ message: "Target profile not found" });
      }

      const existingAudience = await storage.getAudienceMembers(defaultUserId);
      
      if (existingAudience.length === 0) {
        return res.status(400).json({ message: "Need existing audience data to create mirror audience" });
      }

      const mirrorProspects = await generateMirrorAudience(targetProfile, existingAudience);
      
      // Create mirror prospects in storage
      const createdMembers = await Promise.all(
        mirrorProspects.map(prospect => storage.createAudienceMember({
          userId: defaultUserId,
          handle: prospect.handle,
          platform: prospect.platform,
          followersCount: prospect.followersCount,
          matchPercentage: prospect.matchPercentage,
          engagementRate: prospect.engagementRate,
          status: prospect.status || "potential",
        }))
      );

      res.json({ 
        message: "Mirror audience generated successfully", 
        count: createdMembers.length,
        prospects: createdMembers 
      });
    } catch (error) {
      console.error("Error generating mirror audience:", error);
      res.status(500).json({ message: "Failed to generate mirror audience" });
    }
  });

  // Auto-discover audience endpoint (simplified workflow)
  app.post("/api/audience/auto-discover", async (req, res) => {
    try {
      // Get the most recent target profile
      const targetProfiles = await storage.getTargetProfiles(defaultUserId);
      
      if (targetProfiles.length === 0) {
        return res.status(400).json({ message: "No target profiles found. Create a profile first." });
      }

      const latestProfile = targetProfiles[targetProfiles.length - 1];
      
      // Generate seed profile from target profile
      const seedProfile = {
        handle: `@${latestProfile.name.toLowerCase().replace(/\s+/g, '_')}`,
        platform: latestProfile.platforms[0] || "instagram",
        followersCount: Math.floor((latestProfile.followerRangeMin + latestProfile.followerRangeMax) / 2),
        engagementRate: `${((latestProfile.engagementRateMin + latestProfile.engagementRateMax) / 2).toFixed(1)}%`,
        bio: latestProfile.description || "Target profile",
        industry: latestProfile.industry || "general"
      };

      // Generate lookalike prospects
      const lookalikes = await generateLookalikeAudience(seedProfile);
      
      // Create audience members from prospects
      const createdMembers = await Promise.all(
        lookalikes.map(async (prospect) => {
          const member = await storage.createAudienceMember({
            userId: defaultUserId,
            handle: prospect.handle,
            platform: prospect.platform,
            followersCount: prospect.followersCount,
            matchPercentage: prospect.matchPercentage,
            engagementRate: prospect.engagementRate,
            status: "potential" as const,
          });
          return member;
        })
      );

      res.json({ 
        message: "Audience auto-discovered successfully", 
        count: createdMembers.length,
        prospects: createdMembers,
        basedOnProfile: latestProfile.name
      });
    } catch (error) {
      console.error("Error auto-discovering audience:", error);
      res.status(500).json({ message: "Failed to auto-discover audience" });
    }
  });

  // Content
  app.get("/api/content", async (req, res) => {
    try {
      const content = await storage.getContentPieces(defaultUserId);
      res.json(content);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch content" });
    }
  });

  app.post("/api/content", async (req, res) => {
    try {
      const validatedData = insertContentPieceSchema.parse({
        ...req.body,
        userId: defaultUserId,
      });
      const content = await storage.createContentPiece(validatedData);
      res.json(content);
    } catch (error) {
      res.status(400).json({ message: "Invalid data" });
    }
  });

  app.post("/api/content/generate", async (req, res) => {
    try {
      const { type, niche = "digital marketing", count = 5, targetProfiles = [] } = req.body;
      
      let generatedContent: any[] = [];
      
      if (type === "text") {
        // Use targeted content generation if target profiles are available
        const facts = targetProfiles.length > 0 
          ? await generateTargetedContentFacts(niche, targetProfiles, count)
          : await generateContentFacts(niche, count);
        
        if (facts.length === 0) {
          return res.json([]);
        }
        
        generatedContent = facts.map((fact, index) => ({
          type: "text",
          title: targetProfiles.length > 0 ? `Targeted Content #${index + 1}` : `Marketing Insight #${index + 1}`,
          content: fact,
          metadata: { 
            engagement: Math.floor(Math.random() * 3) + 3, // 3-5 stars
            platform: ["instagram", "tiktok", "linkedin"][Math.floor(Math.random() * 3)],
            niche: niche,
            targetProfile: targetProfiles.length > 0 ? targetProfiles[0]?.name : null,
            audienceTargeted: targetProfiles.length > 0
          }
        }));
      } else if (type === "image") {
        const facts = await generateContentFacts(niche, Math.min(count, 3));
        const prompts = await generateImagePrompts(facts);
        
        if (prompts.length === 0) {
          return res.json([]);
        }
        
        generatedContent = prompts.map((prompt, index) => ({
          type: "image",
          title: `Visual Template ${index + 1}`,
          content: `Template designed for ${niche} content`,
          metadata: {
            prompt: prompt,
            style: ["gradient", "modern", "clean", "vibrant", "professional"][Math.floor(Math.random() * 5)],
            niche: niche
          }
        }));
      } else if (type === "video") {
        const isMusic = niche.toLowerCase().includes('music') || niche.toLowerCase().includes('artist') || niche.toLowerCase().includes('singer');
        const isEcommerce = niche.toLowerCase().includes('ecommerce') || niche.toLowerCase().includes('store') || niche.toLowerCase().includes('shop');
        const isSaas = niche.toLowerCase().includes('saas') || niche.toLowerCase().includes('software') || niche.toLowerCase().includes('app');
        const isCreator = niche.toLowerCase().includes('creator') || niche.toLowerCase().includes('influencer');
        
        const videoClips = isMusic ? [
          {
            type: "video",
            title: "Hook Preview",
            content: "15-second clip of your catchiest hook or chorus",
            metadata: { duration: 15, section: "hook", optimal: "TikTok/Reels" }
          },
          {
            type: "video",
            title: "Studio Session",
            content: "Behind-the-scenes recording or writing process",
            metadata: { duration: 30, section: "bts", optimal: "Stories/YouTube" }
          },
          {
            type: "video",
            title: "Acoustic Version",
            content: "Stripped-down acoustic or piano version",
            metadata: { duration: 60, section: "performance", optimal: "Instagram/YouTube" }
          },
          {
            type: "video",
            title: "Fan Interaction",
            content: "Responding to comments or fan covers",
            metadata: { duration: 20, section: "community", optimal: "All platforms" }
          },
          {
            type: "video",
            title: "Teaser Snippet",
            content: "Preview of upcoming song or music video",
            metadata: { duration: 10, section: "teaser", optimal: "Stories/TikTok" }
          }
        ] : isEcommerce ? [
          {
            type: "video",
            title: "Product Demo",
            content: "Show your product in action with real use cases",
            metadata: { duration: 30, section: "demo", optimal: "Instagram/TikTok" }
          },
          {
            type: "video",
            title: "Customer Review",
            content: "Feature genuine customer testimonials and unboxing",
            metadata: { duration: 15, section: "social-proof", optimal: "Stories/Reels" }
          },
          {
            type: "video",
            title: "Behind Product",
            content: "Show how your products are made or sourced",
            metadata: { duration: 45, section: "bts", optimal: "YouTube/Instagram" }
          },
          {
            type: "video",
            title: "Problem Solution",
            content: "Address common customer pain points",
            metadata: { duration: 20, section: "education", optimal: "All platforms" }
          },
          {
            type: "video",
            title: "Quick Tutorial",
            content: "How to use or style your product effectively",
            metadata: { duration: 25, section: "tutorial", optimal: "TikTok/YouTube" }
          }
        ] : isSaas ? [
          {
            type: "video",
            title: "Feature Spotlight",
            content: "Showcase a key feature solving real problems",
            metadata: { duration: 45, section: "demo", optimal: "LinkedIn/YouTube" }
          },
          {
            type: "video",
            title: "Customer Success",
            content: "Share real customer results and case studies",
            metadata: { duration: 30, section: "proof", optimal: "LinkedIn/Twitter" }
          },
          {
            type: "video",
            title: "Quick Tutorial",
            content: "Step-by-step guide for common use cases",
            metadata: { duration: 60, section: "education", optimal: "YouTube/LinkedIn" }
          },
          {
            type: "video",
            title: "Team Insights",
            content: "Behind-the-scenes development and company culture",
            metadata: { duration: 20, section: "culture", optimal: "LinkedIn/Instagram" }
          },
          {
            type: "video",
            title: "Industry Tips",
            content: "Share expertise and thought leadership content",
            metadata: { duration: 35, section: "thought-leadership", optimal: "LinkedIn/YouTube" }
          }
        ] : isCreator ? [
          {
            type: "video",
            title: "Day in Life",
            content: "Show your authentic daily routine and process",
            metadata: { duration: 30, section: "lifestyle", optimal: "Stories/TikTok" }
          },
          {
            type: "video",
            title: "Tutorial Share",
            content: "Teach something you're passionate about",
            metadata: { duration: 45, section: "education", optimal: "YouTube/Instagram" }
          },
          {
            type: "video",
            title: "Q&A Response",
            content: "Answer follower questions authentically",
            metadata: { duration: 20, section: "community", optimal: "Stories/Live" }
          },
          {
            type: "video",
            title: "Trending Topic",
            content: "Your unique take on current events or trends",
            metadata: { duration: 15, section: "trending", optimal: "TikTok/Reels" }
          },
          {
            type: "video",
            title: "Personal Story",
            content: "Share experiences that connect with your audience",
            metadata: { duration: 60, section: "storytelling", optimal: "YouTube/IGTV" }
          }
        ] : [
          {
            type: "video",
            title: "Hook Opener",
            content: "Did you know? Start with a surprising statistic",
            metadata: { duration: 10, section: "hook", optimal: "stories" }
          },
          {
            type: "video",
            title: "Value Point",
            content: "Here's the key insight that changes everything",
            metadata: { duration: 15, section: "value", optimal: "reels" }
          },
          {
            type: "video",
            title: "Social Proof",
            content: "Show real results and testimonials",
            metadata: { duration: 12, section: "proof", optimal: "posts" }
          },
          {
            type: "video",
            title: "Call to Action",
            content: "What to do next - clear next steps",
            metadata: { duration: 8, section: "cta", optimal: "all" }
          },
          {
            type: "video",
            title: "Behind Scenes",
            content: "Show your process and authenticity",
            metadata: { duration: 20, section: "bts", optimal: "stories" }
          }
        ];
        
        generatedContent = videoClips.slice(0, count);
      }

      // Save generated content to storage
      const savedContent = await Promise.all(
        generatedContent.map(content => 
          storage.createContentPiece({
            ...content,
            userId: defaultUserId,
            status: "draft"
          })
        )
      );

      res.json(savedContent);
    } catch (error) {
      console.error("Content generation error:", error);
      res.status(500).json({ message: "Failed to generate content" });
    }
  });

  // Scheduling
  app.get("/api/schedule", async (req, res) => {
    try {
      const posts = await storage.getScheduledPosts(defaultUserId);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch scheduled posts" });
    }
  });

  app.post("/api/schedule", async (req, res) => {
    try {
      const validatedData = insertScheduledPostSchema.parse({
        ...req.body,
        userId: defaultUserId,
      });
      const post = await storage.createScheduledPost(validatedData);
      res.json(post);
    } catch (error) {
      res.status(400).json({ message: "Invalid data" });
    }
  });

  // Leads
  app.get("/api/leads", async (req, res) => {
    try {
      const leads = await storage.getLeads(defaultUserId);
      res.json(leads);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch leads" });
    }
  });

  app.post("/api/leads", async (req, res) => {
    try {
      const validatedData = insertLeadSchema.parse({
        ...req.body,
        userId: defaultUserId,
      });
      const lead = await storage.createLead(validatedData);
      res.json(lead);
    } catch (error) {
      res.status(400).json({ message: "Invalid data" });
    }
  });

  // Generate leads from audience
  app.post("/api/leads/generate", async (req, res) => {
    try {
      const audienceMembers = await storage.getAudienceMembers(defaultUserId);
      const targetProfiles = await storage.getTargetProfiles(defaultUserId);
      
      if (audienceMembers.length === 0) {
        return res.status(400).json({ message: "No audience data found. Import audience first." });
      }

      const generatedLeads = await generateLeadsFromAudience(audienceMembers, targetProfiles);
      
      if (generatedLeads.length === 0) {
        return res.status(400).json({ message: "No high-engagement audience members found for lead generation." });
      }

      // Create leads in storage
      const createdLeads = await Promise.all(
        generatedLeads.map(lead => storage.createLead({
          ...lead,
          userId: defaultUserId,
        }))
      );

      res.json({ 
        message: "Leads generated successfully", 
        count: createdLeads.length,
        leads: createdLeads 
      });
    } catch (error) {
      console.error("Error generating leads:", error);
      res.status(500).json({ message: "Failed to generate leads from audience" });
    }
  });

  // Generate leads from specific social media platforms
  app.post("/api/leads/generate/:platform", async (req, res) => {
    try {
      const { platform } = req.params;
      const validPlatforms = ['tiktok', 'instagram', 'youtube', 'x', 'linkedin'];
      
      if (!validPlatforms.includes(platform)) {
        return res.status(400).json({ message: "Invalid platform. Supported: tiktok, instagram, youtube, x, linkedin" });
      }

      const targetProfiles = await storage.getTargetProfiles(defaultUserId);
      const { searchCriteria = {} } = req.body;

      if (targetProfiles.length === 0) {
        return res.status(400).json({ message: "No target profiles found. Create target profiles first." });
      }

      const generatedLeads = await generateLeadsFromSocialMedia(platform, targetProfiles, searchCriteria);
      
      if (generatedLeads.length === 0) {
        return res.status(400).json({ message: `No leads generated for ${platform}. Try adjusting your search criteria.` });
      }

      // Create leads in storage
      const createdLeads = await Promise.all(
        generatedLeads.map(lead => storage.createLead({
          ...lead,
          userId: defaultUserId,
          source: `${platform}_api`,
        }))
      );

      res.json({ 
        message: `Leads generated successfully from ${platform}`, 
        platform,
        count: createdLeads.length,
        leads: createdLeads 
      });
    } catch (error) {
      console.error("Error generating platform leads:", error);
      
      // Check if it's an API credential error
      if (error.message.includes("API credentials")) {
        return res.status(401).json({ 
          message: error.message,
          requiresAuth: true,
          platform 
        });
      }
      
      res.status(500).json({ message: `Failed to generate leads from ${req.params.platform}: ${error.message}` });
    }
  });

  app.get("/api/leads/export", async (req, res) => {
    try {
      const leads = await storage.getLeads(defaultUserId);
      const { format } = req.query;
      
      if (format === "csv") {
        const csv = [
          "Name,Email,Source,Status,Created At",
          ...leads.map(lead => 
            `${lead.name},${lead.email},${lead.source},${lead.status},${lead.createdAt}`
          )
        ].join("\n");
        
        res.setHeader("Content-Type", "text/csv");
        res.setHeader("Content-Disposition", "attachment; filename=leads.csv");
        res.send(csv);
      } else {
        res.json(leads);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to export leads" });
    }
  });

  // Analytics
  app.get("/api/analytics", async (req, res) => {
    try {
      const { metric } = req.query;
      const analytics = await storage.getAnalytics(defaultUserId, metric as string);
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  app.post("/api/analytics/insights", async (req, res) => {
    try {
      const analytics = await storage.getAnalytics(defaultUserId);
      const tips = await generateOptimizationTips(analytics);
      res.json({ tips });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate insights" });
    }
  });

  app.post("/api/analytics/content-ideas", async (req, res) => {
    try {
      const { comments = [], sentiment = {} } = req.body;
      const ideas = await generateContentIdeas(comments, sentiment);
      res.json({ ideas });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate content ideas" });
    }
  });

  // Social Media Connection (Mock OAuth)
  app.post("/api/connect/:platform", async (req, res) => {
    try {
      const { platform } = req.params;
      const user = await storage.getUser(defaultUserId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const connectedAccounts = Array.isArray(user.connectedAccounts) 
        ? user.connectedAccounts 
        : [];

      if (!connectedAccounts.includes(platform)) {
        connectedAccounts.push(platform);
        await storage.updateUser(defaultUserId, { connectedAccounts });
      }

      res.json({ 
        message: `${platform} connected successfully`, 
        connectedAccounts 
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to connect account" });
    }
  });

  // Target Profiles
  app.get("/api/target-profiles", async (req, res) => {
    try {
      const profiles = await storage.getTargetProfiles(defaultUserId);
      res.json(profiles);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch target profiles" });
    }
  });

  app.post("/api/target-profiles", async (req, res) => {
    try {
      const validatedData = insertTargetProfileSchema.parse({
        ...req.body,
        userId: defaultUserId,
      });
      const profile = await storage.createTargetProfile(validatedData);
      res.json(profile);
    } catch (error) {
      console.error("Error creating target profile:", error);
      res.status(400).json({ message: "Invalid data" });
    }
  });

  app.patch("/api/target-profiles/:id", async (req, res) => {
    try {
      const profile = await storage.updateTargetProfile(parseInt(req.params.id), req.body);
      res.json(profile);
    } catch (error) {
      res.status(500).json({ message: "Failed to update target profile" });
    }
  });

  app.delete("/api/target-profiles/:id", async (req, res) => {
    try {
      await storage.deleteTargetProfile(parseInt(req.params.id));
      res.json({ message: "Target profile deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete target profile" });
    }
  });

  // AI Target Profile Generation from Business Description
  app.post("/api/target-profiles/ai-generate", async (req, res) => {
    try {
      const { businessDescription } = req.body;
      
      if (!businessDescription || businessDescription.trim().length < 10) {
        return res.status(400).json({ message: "Business description is required and must be at least 10 characters" });
      }

      // Use OpenAI to analyze business description and generate target profile
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: "You are an expert marketing strategist. Analyze business descriptions and create detailed target audience profiles for optimal marketing reach."
            },
            {
              role: "user",
              content: `Analyze this business description and create a target profile:

"${businessDescription}"

Generate a comprehensive target profile with these details:
- Profile name (e.g., "Music Lovers 18-35", "Tech Entrepreneurs")
- Description of who they are
- Industry/category
- Follower range (min/max realistic numbers)
- Engagement rate range (min/max realistic percentages)
- Best platforms for reaching them
- Key interests and demographics
- Content preferences

Return as JSON:
{
  "name": "Target Profile Name",
  "description": "Detailed description of this audience",
  "industry": "industry category",
  "followerRangeMin": number,
  "followerRangeMax": number,
  "engagementRateMin": number,
  "engagementRateMax": number,
  "platforms": ["platform1", "platform2"],
  "interests": ["interest1", "interest2", "interest3"],
  "demographics": {
    "ageRange": "25-35",
    "primaryLocation": "location",
    "behaviorPatterns": ["pattern1", "pattern2"]
  },
  "contentTypes": ["type1", "type2"]
}`
            }
          ],
          response_format: { type: "json_object" }
        })
      });

      const aiResult = await response.json();
      const profileData = JSON.parse(aiResult.choices[0].message.content || "{}");

      // Create the target profile in storage
      const newProfile = await storage.createTargetProfile({
        userId: defaultUserId,
        name: profileData.name || "AI Generated Profile",
        description: profileData.description || "Generated from business description",
        industry: profileData.industry || "general",
        followerRangeMin: profileData.followerRangeMin || 1000,
        followerRangeMax: profileData.followerRangeMax || 50000,
        engagementRateMin: profileData.engagementRateMin || 2.0,
        engagementRateMax: profileData.engagementRateMax || 8.0,
        platforms: profileData.platforms || ["instagram"],
        interests: profileData.interests || [],
        demographics: profileData.demographics || {},
        contentTypes: profileData.contentTypes || ["educational"],
        isActive: true
      });

      res.json({
        message: "AI target profile generated successfully",
        profile: newProfile,
        aiAnalysis: profileData
      });

    } catch (error) {
      console.error("Error generating AI target profile:", error);
      
      // Fallback: Create a basic profile from business description analysis
      const basicProfile = await storage.createTargetProfile({
        userId: defaultUserId,
        name: "AI Generated Target",
        description: `Target audience based on: ${businessDescription.substring(0, 100)}...`,
        industry: "general",
        followerRangeMin: 5000,
        followerRangeMax: 50000,
        engagementRateMin: 3.0,
        engagementRateMax: 8.0,
        platforms: ["instagram", "tiktok"],
        interests: ["business", "marketing", "growth"],
        demographics: { ageRange: "25-45", primaryLocation: "Global", behaviorPatterns: ["Active social media use"] },
        contentTypes: ["educational", "inspirational"],
        isActive: true
      });

      res.json({
        message: "Basic target profile generated (AI analysis unavailable)",
        profile: basicProfile
      });
    }
  });

  // AI Quiz Generation
  app.post("/api/ai/generate-quiz", async (req, res) => {
    try {
      const { businessDescription, businessType } = req.body;
      
      // Use AI to generate personalized quiz based on business type and description
      const quizSteps = await generatePersonalizedQuiz(businessDescription, businessType);

      res.json({ quizSteps });
    } catch (error) {
      console.error("Error generating quiz:", error);
      res.status(500).json({ message: "Failed to generate quiz" });
    }
  });

  app.get("/api/audience/breakdown", async (req, res) => {
    try {
      const audience = await storage.getAudienceMembers(defaultUserId);
      const targetProfiles = await storage.getTargetProfiles(defaultUserId);
      
      if (!audience.length || !targetProfiles.length) {
        return res.json({
          message: "No audience or target profiles found",
          breakdown: null
        });
      }

      const breakdown = await generateAudienceBreakdown(audience, targetProfiles[0]);
      
      res.json({ breakdown });
    } catch (error) {
      console.error("Error generating audience breakdown:", error);
      res.status(500).json({ message: "Failed to generate audience breakdown" });
    }
  });

  app.post("/api/ai/generate-target-profile", async (req, res) => {
    try {
      const { responses, businessDescription } = req.body;
      
      // Process responses to create target profile
      const ageRange = responses.customer_demographics || { min: 25, max: 45 };
      const platforms = responses.preferred_platforms || ["instagram"];
      const interests = responses.customer_interests || [];
      const contentTypes = responses.content_types || ["educational"];
      
      // Generate profile name based on responses
      const goalKeywords = {
        "Increase brand awareness": "Brand Builders",
        "Generate leads": "Lead Prospects", 
        "Drive sales": "Sales Targets",
        "Build community": "Community Members",
        "Educate audience": "Learning Seekers"
      };
      
      const profileName = goalKeywords[responses.primary_goal] || "Target Audience";
      
      // Create engagement range based on preference
      let engagementMin = 2, engagementMax = 8;
      if (responses.engagement_level === "High engagement (5%+)") {
        engagementMin = 5;
        engagementMax = 15;
      } else if (responses.engagement_level === "Moderate engagement (2-5%)") {
        engagementMin = 2;
        engagementMax = 5;
      }
      
      // Determine follower range based on business type and goals
      let followerMin = 1000, followerMax = 50000;
      if (platforms.includes("linkedin") || platforms.includes("LinkedIn")) {
        followerMin = 500;
        followerMax = 10000;
      }
      if (responses.primary_goal === "Drive sales") {
        followerMin = 5000;
        followerMax = 100000;
      }
      
      const targetProfile = {
        name: profileName,
        description: `AI-generated profile based on: ${businessDescription}. Target outcome: ${responses.target_outcome}`,
        industry: businessDescription.toLowerCase().includes("tech") ? "Technology" : 
                 businessDescription.toLowerCase().includes("health") ? "Health & Wellness" :
                 businessDescription.toLowerCase().includes("finance") ? "Finance" : "General",
        followerRangeMin: followerMin,
        followerRangeMax: followerMax,
        engagementRateMin: engagementMin,
        engagementRateMax: engagementMax,
        platforms: platforms.map((p: string) => p.toLowerCase()),
        interests: interests,
        contentTypes: contentTypes.map((t: string) => t.toLowerCase()),
        demographics: {
          ageRange: `${ageRange.min}-${ageRange.max}`,
          interests: interests.join(", "),
          problems: responses.customer_problems || "",
          goals: responses.primary_goal
        }
      };

      // Save the generated profile
      const validatedData = insertTargetProfileSchema.parse({
        ...targetProfile,
        userId: defaultUserId,
      });
      const savedProfile = await storage.createTargetProfile(validatedData);

      res.json({ 
        targetProfile: savedProfile,
        insights: {
          totalQuestions: Object.keys(responses).length,
          primaryFocus: responses.primary_goal,
          platformCount: platforms.length,
          interestCount: interests.length
        }
      });
    } catch (error) {
      console.error("Error generating target profile:", error);
      res.status(500).json({ message: "Failed to generate target profile" });
    }
  });

  // Creator Console API endpoints
  app.get('/api/creator-console/videos', async (req, res) => {
    try {
      const videos = [
        {
          id: "1",
          title: "How to Build Your Brand on Social Media",
          description: "Essential tips for growing your personal brand across all platforms",
          duration: 45,
          thumbnail: "/api/placeholder/300/200",
          platforms: ["tiktok", "instagram", "youtube", "x"],
          status: "published",
          analytics: {
            views: 15420,
            likes: 2341,
            comments: 156,
            shares: 89
          }
        }
      ];
      res.json(videos);
    } catch (error) {
      console.error('Error fetching videos:', error);
      res.status(500).json({ error: 'Failed to fetch videos' });
    }
  });

  app.post('/api/creator-console/videos/:id/publish', async (req, res) => {
    try {
      const { id } = req.params;
      res.json({ success: true, message: 'Video published successfully' });
    } catch (error) {
      console.error('Error publishing video:', error);
      res.status(500).json({ error: 'Failed to publish video' });
    }
  });

  // Influence Index API endpoints
  app.get('/api/influence-index/metrics', async (req, res) => {
    try {
      const metrics = {
        score: 847,
        rank: "Rising Star",
        category: "Content Creator",
        followers: {
          total: 125340,
          growth: 12.4,
          platforms: {
            tiktok: 65200,
            instagram: 28900,
            youtube: 18740,
            x: 9200,
            linkedin: 3300
          }
        },
        engagement: {
          rate: 8.7,
          total: 45620,
          trend: 5.2
        },
        reach: {
          total: 2847000,
          weekly: 456000,
          monthly: 1920000
        },
        demographics: {
          ageGroups: {
            "18-24": 35,
            "25-34": 40,
            "35-44": 18,
            "45-54": 5,
            "55+": 2
          },
          locations: {
            "United States": 45,
            "Canada": 12,
            "United Kingdom": 8,
            "Australia": 6,
            "Other": 29
          },
          interests: ["Technology", "Marketing", "Business", "Lifestyle", "Entertainment"]
        }
      };
      res.json(metrics);
    } catch (error) {
      console.error('Error fetching influence metrics:', error);
      res.status(500).json({ error: 'Failed to fetch influence metrics' });
    }
  });

  // Fanlinker API endpoints
  app.get('/api/fanlinker/page', async (req, res) => {
    try {
      const linkPage = {
        id: "1",
        title: "CreativeAMP Profile",
        bio: "Your creative hub for all things content creation",
        theme: "modern",
        isPublic: true,
        profileImage: "/api/placeholder/100/100",
        links: [
          {
            id: "1",
            title: "Latest Music Release",
            url: "https://spotify.com/track/example",
            description: "Stream my new single on Spotify",
            type: "music",
            isActive: true,
            clicks: 1247,
            createdAt: new Date("2024-01-15"),
            thumbnail: "/api/placeholder/60/60"
          },
          {
            id: "2",
            title: "YouTube Channel",
            url: "https://youtube.com/@example",
            description: "Subscribe for weekly content",
            type: "social",
            isActive: true,
            clicks: 892,
            createdAt: new Date("2024-01-10"),
            thumbnail: "/api/placeholder/60/60"
          }
        ],
        analytics: {
          totalClicks: 2829,
          uniqueVisitors: 1847,
          topLinks: ["Latest Music Release", "YouTube Channel", "Live Concert Tickets"],
          platforms: {
            instagram: 45,
            tiktok: 28,
            youtube: 15,
            x: 8,
            direct: 4
          }
        }
      };
      res.json(linkPage);
    } catch (error) {
      console.error('Error fetching fanlinker page:', error);
      res.status(500).json({ error: 'Failed to fetch fanlinker page' });
    }
  });

  app.post('/api/fanlinker/links', async (req, res) => {
    try {
      const newLink = {
        id: Date.now().toString(),
        ...req.body,
        createdAt: new Date(),
        clicks: 0
      };
      res.json(newLink);
    } catch (error) {
      console.error('Error creating link:', error);
      res.status(500).json({ error: 'Failed to create link' });
    }
  });

  app.put('/api/fanlinker/links/:id', async (req, res) => {
    try {
      const { id } = req.params;
      res.json({ success: true, message: 'Link updated successfully' });
    } catch (error) {
      console.error('Error updating link:', error);
      res.status(500).json({ error: 'Failed to update link' });
    }
  });

  app.delete('/api/fanlinker/links/:id', async (req, res) => {
    try {
      const { id } = req.params;
      res.json({ success: true, message: 'Link deleted successfully' });
    } catch (error) {
      console.error('Error deleting link:', error);
      res.status(500).json({ error: 'Failed to delete link' });
    }
  });

  // PulseSync API endpoints
  app.get('/api/pulsesync/messages', async (req, res) => {
    try {
      const messages = [
        {
          id: "1",
          platform: "instagram",
          type: "dm",
          from: {
            username: "sarah_creates",
            displayName: "Sarah Williams",
            avatar: "/api/placeholder/40/40",
            verified: true,
            followers: 12400
          },
          content: "Hey! I love your content creation tips. Could you share more about your editing workflow?",
          timestamp: new Date(Date.now() - 5 * 60 * 1000),
          status: "unread",
          priority: "high",
          sentiment: "positive",
          labels: ["collaboration", "content-tips"]
        },
        {
          id: "2",
          platform: "x",
          type: "mention",
          from: {
            username: "tech_marketer",
            displayName: "Alex Chen",
            avatar: "/api/placeholder/40/40",
            verified: false,
            followers: 3200
          },
          content: "@creativeamp This is exactly what I needed for my marketing campaigns! Thank you for sharing.",
          timestamp: new Date(Date.now() - 15 * 60 * 1000),
          status: "read",
          priority: "medium",
          sentiment: "positive",
          labels: ["testimonial", "marketing"]
        }
      ];
      res.json(messages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      res.status(500).json({ error: 'Failed to fetch messages' });
    }
  });

  app.post('/api/pulsesync/messages/:id/reply', async (req, res) => {
    try {
      const { id } = req.params;
      const { reply } = req.body;
      res.json({ success: true, message: 'Reply sent successfully' });
    } catch (error) {
      console.error('Error sending reply:', error);
      res.status(500).json({ error: 'Failed to send reply' });
    }
  });

  app.put('/api/pulsesync/messages/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      res.json({ success: true, message: 'Message status updated' });
    } catch (error) {
      console.error('Error updating message status:', error);
      res.status(500).json({ error: 'Failed to update message status' });
    }
  });

  app.get('/api/pulsesync/automation', async (req, res) => {
    try {
      const rules = [
        {
          id: "1",
          name: "Partnership Inquiries",
          platform: "all",
          trigger: "keyword",
          conditions: ["partnership", "collaboration", "brand deal", "sponsor"],
          actions: [
            { type: "label", value: "partnership" },
            { type: "priority", value: "high" }
          ],
          isActive: true,
          matches: 12
        },
        {
          id: "2",
          name: "Tutorial Requests",
          platform: "youtube",
          trigger: "comment",
          conditions: ["tutorial", "how to", "guide", "teach"],
          actions: [
            { type: "label", value: "tutorial-request" },
            { type: "reply", value: "Thanks for the suggestion! I'll consider it for future videos." }
          ],
          isActive: true,
          matches: 8
        }
      ];
      res.json(rules);
    } catch (error) {
      console.error('Error fetching automation rules:', error);
      res.status(500).json({ error: 'Failed to fetch automation rules' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
