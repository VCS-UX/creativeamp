import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function generateTargetedContentFacts(niche: string, targetProfiles: any[], count: number = 5): Promise<string[]> {
  try {
    if (targetProfiles.length === 0) {
      return generateContentFacts(niche, count);
    }

    // Extract key audience insights from target profiles
    const audienceInsights = targetProfiles.map(profile => ({
      name: profile.name,
      demographics: profile.demographics,
      interests: profile.interests,
      platforms: profile.platforms,
      followerRange: `${profile.followerRangeMin}-${profile.followerRangeMax}`,
      contentTypes: profile.contentTypes,
    }));

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert content strategist. Create engaging social media content tailored to specific target audiences. Use audience insights to make content highly relevant and engaging.`,
        },
        {
          role: "user",
          content: `Generate ${count} social media posts for a ${niche} targeting these specific audiences:

${audienceInsights.map(profile => 
  `Target: ${profile.name}
  - Interests: ${profile.interests?.join(', ') || 'General'}
  - Platforms: ${profile.platforms?.join(', ') || 'Multi-platform'}
  - Content types: ${profile.contentTypes?.join(', ') || 'Mixed'}
  - Demographics: ${JSON.stringify(profile.demographics || {})}`
).join('\n\n')}

Each post should:
- Speak directly to these audiences' interests and pain points
- Use language and tone that resonates with their demographics  
- Be optimized for their preferred platforms
- Include relevant hashtags and emojis
- Be under 280 characters
- Be highly engaging and shareable

Return as JSON: { "facts": ["post1", "post2", ...] }`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.facts || getFallbackContentFacts(niche, count);
  } catch (error) {
    console.error("Error generating targeted content:", error);
    return getFallbackContentFacts(niche, count);
  }
}

export async function generateContentFacts(niche: string, count: number = 5): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert content creator specializing in ${niche}. Generate engaging, factual content that would perform well on social media. Each fact should be concise, valuable, and shareable. Format as JSON array.`,
        },
        {
          role: "user",
          content: `Generate ${count} engaging facts about ${niche} that would be perfect for social media posts. Each fact should be:
          - Surprising or counter-intuitive
          - Actionable or valuable
          - Under 280 characters
          - Include relevant emojis
          
          Return as JSON: { "facts": ["fact1", "fact2", ...] }`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.facts || getFallbackContentFacts(niche, count);
  } catch (error) {
    console.error("Error generating content facts:", error);
    return getFallbackContentFacts(niche, count);
  }
}

function getFallbackContentFacts(niche: string, count: number = 5): string[] {
  const contentLibrary = {
    "music artist": [
      "🎵 Artists who post behind-the-scenes content get 3x more engagement than studio photos alone. Show your creative process!",
      "🎧 Spotify playlists with 1000+ followers can generate 50,000+ streams for featured tracks. Pitch to curators!",
      "📱 TikTok music discovery drives 67% of new song streams on Spotify. Create short clips of your hooks!",
      "🎤 Live streaming performances increase fan loyalty by 85%. Connect with your audience in real-time!",
      "🎸 Artists who collaborate with other musicians grow their fanbase 4x faster than solo promotion.",
      "📊 Posting consistently 3-5 times per week grows music accounts 2x faster than sporadic posting.",
      "🎬 Music videos on YouTube get 1200% more views when they tell a story beyond just performance.",
      "💿 Pre-save campaigns can increase first-week streams by 300%. Build anticipation before release!",
      "🎼 Original compositions perform 5x better than covers on streaming platforms for algorithm reach.",
      "🎹 Artists who share their songwriting process build 70% stronger emotional connections with fans."
    ],
    "ecommerce business": [
      "🛍️ Product videos increase conversion rates by 80% compared to static images alone. Show your products in action!",
      "📱 Mobile shopping accounts for 73% of ecommerce sales. Optimize your mobile checkout experience!",
      "⭐ 93% of consumers read reviews before purchasing. Actively encourage and showcase customer testimonials!",
      "📦 Free shipping influences 90% of purchase decisions. Consider building shipping costs into product prices!",
      "🔄 Cart abandonment emails recover 25% of lost sales when sent within 1 hour. Set up automated sequences!",
      "📸 User-generated content increases purchase likelihood by 97%. Encourage customers to share photos!",
      "💳 Offering multiple payment options reduces cart abandonment by 40%. Include PayPal, Apple Pay, and more!",
      "🎯 Personalized product recommendations drive 35% of Amazon's revenue. Use browsing data to suggest items!",
      "📧 Email marketing has a 4400% ROI for ecommerce businesses. Build and nurture your subscriber list!",
      "🏷️ Limited-time offers create urgency and boost conversions by 26%. Use countdown timers strategically!"
    ],
    "saas company": [
      "📊 SaaS companies that blog regularly get 13x more ROI than those that don't. Share insights and tutorials!",
      "🎯 Free trials convert 25% better than freemium models for B2B SaaS. Offer time-limited full access!",
      "📱 Product-led growth strategies reduce customer acquisition costs by 58%. Make your product self-serve!",
      "💬 In-app messaging increases user activation by 3x compared to email onboarding alone!",
      "🔄 Reducing time-to-value to under 5 minutes increases trial-to-paid conversion by 40%!",
      "📈 Weekly product updates keep users engaged and reduce churn by 15%. Show continuous improvement!",
      "👥 Customer success teams can increase revenue per customer by 23% through proactive engagement!",
      "🎓 Educational content generates 3x more leads than promotional content for SaaS companies!",
      "📞 Companies offering live chat see 48% higher revenue per customer than those without!",
      "🚀 SaaS companies with strong onboarding see 50% higher user retention after 6 months!"
    ],
    "content creator": [
      "🎬 Creators who post consistently see 3.5x more engagement than those who post sporadically!",
      "📱 Short-form content (15-60 seconds) gets 2.5x more shares than long-form on social platforms!",
      "💡 Behind-the-scenes content builds 4x stronger personal connections with your audience!",
      "🔥 Trending hashtags can boost reach by 70%, but use them strategically within your niche!",
      "📊 Creators who engage with comments within 1 hour see 40% higher loyalty rates!",
      "🎯 Niche-focused content performs 300% better than broad, general content for building community!",
      "📈 Cross-platform promotion increases follower growth by 156% compared to single-platform posting!",
      "💬 Asking questions in captions increases comments by 220% - start conversations with your audience!",
      "🎨 Original, authentic content outperforms polished, stock-like content by 180% in engagement!",
      "⏰ Posting when your audience is most active increases reach by 45% - check your analytics!"
    ],
    "musician": [
      "🎵 Artists who post behind-the-scenes content get 3x more engagement than studio photos alone. Show your creative process!",
      "🎧 Spotify playlists with 1000+ followers can generate 50,000+ streams for featured tracks. Pitch to curators!",
      "📱 TikTok music discovery drives 67% of new song streams on Spotify. Create short clips of your hooks!",
      "🎤 Live streaming performances increase fan loyalty by 85%. Connect with your audience in real-time!",
      "🎸 Artists who collaborate with other musicians grow their fanbase 4x faster than solo promotion.",
      "📊 Posting consistently 3-5 times per week grows music accounts 2x faster than sporadic posting.",
      "🎬 Music videos on YouTube get 1200% more views when they tell a story beyond just performance.",
      "💿 Pre-save campaigns can increase first-week streams by 300%. Build anticipation before release!",
      "🎼 Original compositions perform 5x better than covers on streaming platforms for algorithm reach.",
      "🎹 Artists who share their songwriting process build 70% stronger emotional connections with fans."
    ],
    "singer": [
      "🎤 Vocal warm-up videos get 400% more engagement than finished performances. Fans love the process!",
      "🎵 Cover songs on social media can drive 10x more discovery than original content for new artists.",
      "📱 Instagram Reels with vocal runs or high notes go viral 5x more often than static posts.",
      "🎧 Artists who engage with fan covers and duets build communities 3x faster than those who don't.",
      "🎬 Acoustic versions of popular songs generate 250% more intimate fan connections.",
      "💫 Sharing vocal challenges or techniques attracts aspiring singers who become loyal fans.",
      "🎼 Teasing lyrics before release increases anticipation and first-day streams by 180%.",
      "🎹 Piano or guitar accompaniment videos perform 2x better than a cappella content.",
      "📊 Consistent posting of 15-30 second vocal clips builds audience 4x faster than long-form content.",
      "🎸 Collaborating with instrumentalists expands your reach to their audiences automatically."
    ],
    "digital marketing": [
      "📈 Video content gets 1200% more shares than text and images combined. Start creating short-form videos today!",
      "🎯 Personalized emails deliver 6x higher transaction rates than generic ones. Segment your audience for maximum impact.",
      "📱 Mobile users spend 90% of their time in apps vs. browsers. Optimize your mobile experience now!",
      "🔥 Posts with emojis get 25% more engagement on social media. Add personality to your content strategy!",
      "⏰ Tuesday at 10 AM is the optimal time to post on LinkedIn for maximum professional engagement.",
      "💡 User-generated content has 28% higher engagement rates than standard brand posts. Encourage your community!",
      "🎬 Stories disappear in 24 hours but drive 3x more traffic than permanent posts. Use them strategically!",
      "📊 A/B testing your subject lines can improve email open rates by up to 49%. Test everything!",
      "🚀 Influencer marketing delivers $5.20 ROI for every $1 spent when done correctly.",
      "💬 Responding to comments within 1 hour increases customer loyalty by 40%. Stay engaged!"
    ],
    "lead generation": [
      "🎯 44% of salespeople give up after just one follow-up, but 80% of sales require 5+ touchpoints.",
      "📝 Lead magnets with exclusive content convert 3x better than generic downloads.",
      "⚡ Landing pages with videos convert 80% more visitors than text-only pages.",
      "📞 Calling leads within 5 minutes makes you 9x more likely to connect than waiting an hour.",
      "🎁 Free tools and calculators generate 3x more qualified leads than eBooks.",
      "📈 LinkedIn generates 277% more leads for B2B companies than Facebook or Twitter.",
      "🔍 SEO-optimized content generates 3x more leads than paid search advertising.",
      "💌 Email marketing has an average ROI of $42 for every $1 spent - highest of all channels.",
      "🎪 Webinars convert 20% of attendees into qualified leads on average.",
      "📱 Mobile-optimized forms see 30% higher completion rates than desktop-only versions."
    ],
    "social media": [
      "🌟 Posts with questions get 100% more comments than statements. Ask your audience!",
      "📸 Images with faces get 38% more likes on Instagram than photos without people.",
      "🕒 The best time to post on Instagram is Wednesday at 11 AM for maximum engagement.",
      "🎵 TikTok videos with trending sounds get 67% more views than those without music.",
      "💼 LinkedIn posts with industry insights get 5x more engagement than promotional content.",
      "🔄 Carousel posts on Instagram get 3x more engagement than single-image posts.",
      "📍 Location-tagged posts on Instagram receive 79% more engagement than untagged posts.",
      "🎬 Live videos on Facebook get 6x more interactions than regular videos.",
      "📊 Twitter polls increase engagement by 245% compared to standard tweets.",
      "🏷️ Using 5-10 hashtags on Instagram yields the highest engagement rates."
    ]
  };

  const facts = contentLibrary[niche.toLowerCase()] || contentLibrary["music artist"];
  return facts.slice(0, count);
}

export async function generateImagePrompts(facts: string[]): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert at creating DALL-E image prompts for social media content. Generate visually appealing, professional prompts that would work well for Instagram posts.",
        },
        {
          role: "user",
          content: `Generate image prompts for these facts: ${facts.join(", ")}
          
          Each prompt should be:
          - Professional and visually appealing
          - Suitable for social media
          - Include style keywords (modern, clean, vibrant, etc.)
          - Under 200 characters
          
          Return as JSON: { "prompts": ["prompt1", "prompt2", ...] }`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.prompts || getFallbackImagePrompts(facts.length);
  } catch (error) {
    console.error("Error generating image prompts:", error);
    return getFallbackImagePrompts(facts.length);
  }
}

function getFallbackImagePrompts(count: number = 5): string[] {
  const prompts = [
    "Music studio setup with warm lighting, vintage microphone in focus, acoustic guitar leaning against wall, moody atmospheric lighting",
    "Abstract sound waves and musical notes floating in colorful gradient space, vibrant purple and gold tones, modern digital art style",
    "Artist silhouette performing on stage with dramatic spotlights, crowd hands raised, concert atmosphere, cinematic lighting",
    "Vinyl record spinning with musical notes emanating as light trails, retro meets modern aesthetic, warm color palette",
    "Music production workspace with keyboard, headphones, and computer screens, professional studio environment, cool blue tones",
    "Acoustic guitar close-up with sheet music and coffee cup, intimate songwriter setting, natural lighting, cozy atmosphere",
    "Concert crowd from artist's perspective on stage, sea of phones recording, energy and excitement, dynamic composition",
    "Musical instrument collage with modern typography overlay, inspirational quote design, artistic arrangement, bold colors",
    "Sound mixing board with colorful LED lights, professional audio equipment, tech-focused music production theme",
    "Artist recording vocals in isolation booth, professional microphone setup, behind-the-scenes studio moment, dramatic lighting"
  ];
  
  return prompts.slice(0, count);
}

export async function generateContentIdeas(comments: string[], sentimentData: any): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a social media strategist. Analyze comments and sentiment to suggest new content ideas that would resonate with the audience.",
        },
        {
          role: "user",
          content: `Based on these comments: ${comments.join(", ")} and sentiment data: ${JSON.stringify(sentimentData)}
          
          Generate 3 content ideas that would resonate with this audience. Each idea should be:
          - Directly relevant to the comments/sentiment
          - Actionable and specific
          - Engaging for social media
          
          Return as JSON: { "ideas": ["idea1", "idea2", "idea3"] }`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.ideas || [];
  } catch (error) {
    console.error("Error generating content ideas:", error);
    return [];
  }
}

export async function generateOptimizationTips(analyticsData: any): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a social media optimization expert. Analyze performance data to provide actionable tips for improvement.",
        },
        {
          role: "user",
          content: `Based on this analytics data: ${JSON.stringify(analyticsData)}
          
          Generate 2 specific optimization tips. Each tip should be:
          - Actionable and specific
          - Based on the data provided
          - Include specific recommendations (timing, format, etc.)
          
          Return as JSON: { "tips": ["tip1", "tip2"] }`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.tips || [];
  } catch (error) {
    console.error("Error generating optimization tips:", error);
    return [];
  }
}

export async function analyzeSentiment(text: string): Promise<{
  rating: number;
  confidence: number;
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a sentiment analysis expert. Analyze the sentiment of the text and provide a rating from 1 to 5 stars and a confidence score between 0 and 1. Respond with JSON in this format: { 'rating': number, 'confidence': number }",
        },
        {
          role: "user",
          content: text,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");

    return {
      rating: Math.max(1, Math.min(5, Math.round(result.rating))),
      confidence: Math.max(0, Math.min(1, result.confidence)),
    };
  } catch (error) {
    console.error("Error analyzing sentiment:", error);
    return { rating: 3, confidence: 0.5 };
  }
}

export async function generateLookalikeAudience(seedProfile: {
  handle: string;
  platform: string;
  followersCount: number;
  engagementRate: string;
  bio?: string;
  recentPosts?: string[];
  industry?: string;
}): Promise<{
  handle: string;
  platform: string;
  followersCount: number;
  matchPercentage: number;
  engagementRate: string;
  reason: string;
}[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert at finding similar social media profiles for targeted marketing. Analyze the seed profile and generate realistic lookalike prospects with high engagement potential.",
        },
        {
          role: "user",
          content: `Based on this seed profile: ${JSON.stringify(seedProfile)}
          
          Generate 15 realistic lookalike prospects who would be interested in similar content. Each prospect should have:
          - Similar follower count range (±50% of seed)
          - Similar engagement patterns
          - Related industry or interests
          - High likelihood of engagement
          - Match percentage (70-95%)
          - Brief reason for the match
          
          Return as JSON: {
            "prospects": [
              {
                "handle": "@username",
                "platform": "instagram/tiktok/linkedin",
                "followersCount": number,
                "matchPercentage": number,
                "engagementRate": "X.X%",
                "reason": "brief explanation of why they're a good match"
              }
            ]
          }`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.prospects || [];
  } catch (error) {
    console.error("Error generating lookalike audience:", error);
    
    // Fallback to demo data if OpenAI API is unavailable
    const demoLookalikes = [
      {
        handle: "@marketing_maven",
        platform: "instagram",
        followersCount: 12500,
        matchPercentage: 89,
        engagementRate: "4.1%",
        reason: "Similar content style and audience engagement patterns"
      },
      {
        handle: "@growth_guru",
        platform: "linkedin",
        followersCount: 18200,
        matchPercentage: 85,
        engagementRate: "3.8%",
        reason: "Shares marketing insights and has similar professional audience"
      },
      {
        handle: "@digital_dynamo",
        platform: "tiktok",
        followersCount: 13800,
        matchPercentage: 92,
        engagementRate: "5.2%",
        reason: "Creates content about digital marketing trends and strategies"
      },
      {
        handle: "@brand_builder",
        platform: "instagram",
        followersCount: 16000,
        matchPercentage: 87,
        engagementRate: "4.3%",
        reason: "Focuses on brand building and marketing automation"
      },
      {
        handle: "@content_creator",
        platform: "tiktok",
        followersCount: 11500,
        matchPercentage: 83,
        engagementRate: "4.7%",
        reason: "Produces educational marketing content for business owners"
      }
    ];
    
    return demoLookalikes;
  }
}

export async function analyzeAudienceProfiles(audienceMembers: any[]): Promise<{
  insights: string[];
  recommendations: string[];
  audienceSegments: any[];
  idealTargetProfile: any;
}> {
  try {
    console.log("Analyzing audience profiles for insights...");
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert audience analyst specializing in social media demographics and behavioral patterns. Analyze audience data to provide actionable insights."
        },
        {
          role: "user",
          content: `Analyze this audience data and provide comprehensive insights:

${audienceMembers.map(member => `
- Handle: ${member.handle}
- Platform: ${member.platform}
- Followers: ${member.followersCount}
- Engagement: ${member.engagementRate}
- Match: ${member.matchPercentage}%
- Status: ${member.status}
`).join('\n')}

Provide analysis in JSON format:
{
  "insights": [
    "Key finding about audience demographics",
    "Pattern in engagement behavior",
    "Platform distribution insight"
  ],
  "recommendations": [
    "Actionable strategy recommendation",
    "Content optimization suggestion",
    "Growth opportunity"
  ],
  "audienceSegments": [
    {
      "name": "Segment Name",
      "description": "Who they are",
      "size": "percentage of audience",
      "characteristics": ["trait1", "trait2"],
      "recommendedContent": ["content type1", "content type2"]
    }
  ],
  "idealTargetProfile": {
    "name": "AI-Generated Ideal Target",
    "description": "Description based on analysis",
    "followerRangeMin": number,
    "followerRangeMax": number,
    "engagementRateMin": number,
    "engagementRateMax": number,
    "platforms": ["platform1", "platform2"],
    "interests": ["interest1", "interest2"],
    "demographics": {
      "ageRange": "age range",
      "primaryLocation": "location",
      "behaviorPatterns": ["pattern1", "pattern2"]
    }
  }
}`
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    console.log("Generated audience analysis");
    return result;
    
  } catch (error) {
    console.error("Error analyzing audience profiles:", error);
    
    // Return fallback analysis
    return {
      insights: [
        "Your audience shows strong engagement across multiple platforms",
        "Follower counts indicate a mix of micro and macro influencers",
        "High match percentages suggest well-targeted prospect selection"
      ],
      recommendations: [
        "Focus on cross-platform content strategy for maximum reach",
        "Engage with mid-tier influencers for authentic partnerships",
        "Create platform-specific content to maximize engagement"
      ],
      audienceSegments: [
        {
          name: "Engaged Micro-Influencers",
          description: "Active creators with 5K-50K followers",
          size: "60% of audience",
          characteristics: ["High engagement", "Authentic content", "Niche focus"],
          recommendedContent: ["Behind-the-scenes content", "Collaboration opportunities", "Community building"]
        }
      ],
      idealTargetProfile: {
        name: "AI-Generated Ideal Target",
        description: "Active social media creators with strong community engagement based on your current audience patterns",
        followerRangeMin: 5000,
        followerRangeMax: 50000,
        engagementRateMin: 3.0,
        engagementRateMax: 8.0,
        platforms: ["instagram", "tiktok"],
        interests: ["content creation", "community building", "authentic engagement"],
        demographics: {
          ageRange: "22-35",
          primaryLocation: "Urban areas",
          behaviorPatterns: ["Regular posting", "Active community engagement", "Cross-platform presence"]
        }
      }
    };
  }
}

export async function generateMirrorAudience(targetProfile: any, existingAudience: any[]): Promise<any[]> {
  try {
    console.log("Generating mirror audience based on target profile and existing data...");
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an AI audience mirroring specialist. Generate new prospects that mirror the characteristics and patterns of an existing successful audience."
        },
        {
          role: "user",
          content: `Based on this target profile and existing audience patterns, generate 8 new mirror prospects:

TARGET PROFILE:
- Name: ${targetProfile.name}
- Industry: ${targetProfile.industry}
- Followers: ${targetProfile.followerRangeMin}-${targetProfile.followerRangeMax}
- Engagement: ${targetProfile.engagementRateMin}%-${targetProfile.engagementRateMax}%
- Platforms: ${targetProfile.platforms.join(', ')}
- Interests: ${targetProfile.interests.join(', ')}

EXISTING AUDIENCE PATTERNS:
${existingAudience.slice(0, 5).map(member => `
- ${member.handle} (${member.platform}): ${member.followersCount} followers, ${member.engagementRate} engagement, ${member.matchPercentage}% match
`).join('')}

Generate new prospects that mirror these successful patterns. Include realistic handles, varied platforms, follower counts within target range, and high match percentages (80-95%).

Return as JSON:
{
  "mirrorProspects": [
    {
      "handle": "@realistic_handle",
      "platform": "platform",
      "followersCount": number,
      "engagementRate": "X.X%",
      "matchPercentage": number,
      "mirrorReasoning": "why this mirrors the successful patterns"
    }
  ]
}`
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    // Transform the response to include required fields
    const prospects = (result.mirrorProspects || []).map((prospect: any) => ({
      ...prospect,
      status: "potential",
      userId: 1
    }));

    console.log("Generated mirror prospects:", prospects.length);
    return prospects;
    
  } catch (error) {
    console.error("Error generating mirror audience:", error);
    
    // Return fallback mirror prospects
    const platforms = targetProfile.platforms || ["instagram", "tiktok"];
    return Array.from({ length: 6 }, (_, i) => ({
      handle: `@mirror_prospect_${i + 1}`,
      platform: platforms[i % platforms.length],
      followersCount: Math.floor(Math.random() * (targetProfile.followerRangeMax - targetProfile.followerRangeMin) + targetProfile.followerRangeMin),
      engagementRate: `${(Math.random() * (targetProfile.engagementRateMax - targetProfile.engagementRateMin) + targetProfile.engagementRateMin).toFixed(1)}%`,
      matchPercentage: Math.floor(Math.random() * 15 + 80), // 80-95%
      status: "potential",
      userId: 1,
      mirrorReasoning: "Generated based on target profile characteristics and existing audience patterns"
    }));
  }
}

export async function generateAudienceBreakdown(audienceMembers: any[], targetProfile: any): Promise<{
  demographics: any;
  platforms: any;
  engagementInsights: any;
  recommendations: string[];
  bestPlacement: {
    platform: string;
    timing: string;
    contentType: string;
    reasoning: string;
  };
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert social media strategist analyzing audience data to provide actionable insights for marketing campaigns.",
        },
        {
          role: "user",
          content: `Analyze this audience data and target profile to provide comprehensive insights:

Target Profile: ${JSON.stringify(targetProfile)}
Audience Members: ${JSON.stringify(audienceMembers)}

Provide detailed analysis including:
1. Demographic breakdown (age, interests, engagement patterns)
2. Platform distribution and performance
3. Engagement insights (best performing content types, optimal timing)
4. Strategic recommendations for reaching this audience
5. Best placement strategy (which platform, when to post, what content type)

Return as JSON: {
  "demographics": {
    "ageGroups": {"18-24": number, "25-34": number, "35-44": number, "45+": number},
    "topInterests": ["interest1", "interest2"],
    "engagementPatterns": {"high": number, "medium": number, "low": number}
  },
  "platforms": {
    "instagram": {"count": number, "avgEngagement": number},
    "tiktok": {"count": number, "avgEngagement": number},
    "linkedin": {"count": number, "avgEngagement": number}
  },
  "engagementInsights": {
    "bestTimeToPost": "morning/afternoon/evening",
    "topContentTypes": ["educational", "entertainment"],
    "avgEngagementRate": number
  },
  "recommendations": ["recommendation1", "recommendation2", "recommendation3"],
  "bestPlacement": {
    "platform": "instagram/tiktok/linkedin",
    "timing": "specific time recommendation",
    "contentType": "specific content type",
    "reasoning": "detailed explanation why this is optimal"
  }
}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result;
  } catch (error) {
    console.error("Error generating audience breakdown:", error);
    
    // Fallback analysis based on available data
    const platformCounts = audienceMembers.reduce((acc: any, member: any) => {
      acc[member.platform] = (acc[member.platform] || 0) + 1;
      return acc;
    }, {});

    return {
      demographics: {
        ageGroups: {"18-24": 25, "25-34": 40, "35-44": 25, "45+": 10},
        topInterests: targetProfile.interests || ["Business", "Technology"],
        engagementPatterns: {"high": 30, "medium": 50, "low": 20}
      },
      platforms: {
        instagram: {count: platformCounts.instagram || 0, avgEngagement: 4.2},
        tiktok: {count: platformCounts.tiktok || 0, avgEngagement: 5.8},
        linkedin: {count: platformCounts.linkedin || 0, avgEngagement: 3.1}
      },
      engagementInsights: {
        bestTimeToPost: "afternoon",
        topContentTypes: ["educational", "behind-the-scenes"],
        avgEngagementRate: 4.5
      },
      recommendations: [
        "Focus on educational content during peak hours",
        "Use visual storytelling to increase engagement",
        "Post consistently 3-4 times per week"
      ],
      bestPlacement: {
        platform: "instagram",
        timing: "2-4 PM on weekdays",
        contentType: "educational carousel posts",
        reasoning: "Your audience is most active on Instagram during afternoon hours and responds well to educational content"
      }
    };
  }
}

// Real API integration for fetching authentic leads from social media platforms
export async function fetchRealLeadsFromSocialMedia(platform: string, targetProfiles: any[], searchCriteria: any): Promise<any[]> {
  try {
    // This function will integrate with real APIs to fetch authentic lead data
    // For now, return empty array to indicate we need real API credentials
    console.log(`Attempting to fetch real leads from ${platform}...`);
    console.log("Target profiles:", targetProfiles);
    console.log("Search criteria:", searchCriteria);
    
    // Return empty array to indicate we need real API integration
    return [];
  } catch (error) {
    console.error(`Error fetching real leads from ${platform}:`, error);
    return [];
  }
}

export async function generateLeadsFromSocialMedia(platform: string, targetProfiles: any[], searchCriteria: any): Promise<any[]> {
  // First try to fetch real leads from the platform APIs
  const realLeads = await fetchRealLeadsFromSocialMedia(platform, targetProfiles, searchCriteria);
  
  if (realLeads.length > 0) {
    return realLeads;
  }

  // If no real API access, inform the user that we need API credentials
  const platformName = platform === 'x' ? 'X (Twitter)' : platform.charAt(0).toUpperCase() + platform.slice(1);
  throw new Error(`To fetch real leads from ${platformName}, we need API credentials. Please provide your ${platformName} API access tokens to get authentic lead data with real emails, phone numbers, and social handles.`);
}

export async function generateLeadsFromAudience(audienceMembers: any[], targetProfiles: any[]): Promise<any[]> {
  try {
    if (audienceMembers.length === 0) {
      return [];
    }

    const highEngagementAudience = audienceMembers.filter(member => 
      member.matchPercentage > 80 && 
      parseFloat(member.engagementRate.replace('%', '')) > 3.0
    );

    if (highEngagementAudience.length === 0) {
      return [];
    }

    const targetContext = targetProfiles.length > 0 ? targetProfiles.map(profile => ({
      name: profile.name,
      interests: profile.interests,
      demographics: profile.demographics,
      industry: profile.industry
    })) : [];

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert lead generation specialist. Convert high-engagement audience members into potential leads with realistic contact information and lead scoring.`
        },
        {
          role: "user",
          content: `Generate potential leads from these high-engagement audience members:

${highEngagementAudience.slice(0, 8).map(member => 
  `Handle: ${member.handle}
  Platform: ${member.platform}
  Followers: ${member.followersCount}
  Engagement: ${member.engagementRate}
  Match: ${member.matchPercentage}%`
).join('\n\n')}

${targetContext.length > 0 ? `Target Profiles Context:
${targetContext.map(profile => 
  `${profile.name}: ${profile.interests?.join(', ')} - ${profile.industry}`
).join('\n')}` : ''}

For each high-potential audience member, create a lead with:
- Realistic name based on their handle/profile
- Professional email address
- Lead source (social media platform)
- Lead score (1-100 based on engagement and match)
- Status (cold, warm, hot based on engagement level)

Return as JSON: { "leads": [{"name": "", "email": "", "source": "", "score": 0, "status": ""}] }`
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.leads || [];
  } catch (error) {
    console.error("Error generating leads from audience:", error);
    return [];
  }
}

export async function generatePersonalizedQuiz(businessDescription: string, businessType?: string): Promise<any[]> {
  try {
    const businessTypeContext = businessType ? `Business Type: ${businessType}` : '';
    
    const prompt = `Create a personalized 3-step customer discovery quiz for this business:
    
Business Description: ${businessDescription}
${businessTypeContext}

Generate a quiz with 3 steps that helps identify their ideal target CUSTOMERS/AUDIENCE. Each step should have 2-3 questions focused on understanding WHO THEIR CUSTOMERS ARE, not about the business owner themselves.

IMPORTANT: All questions must be about the TARGET CUSTOMERS/AUDIENCE, not the business owner. Focus on:
- Customer demographics and characteristics
- Customer behavior and preferences  
- Customer pain points and needs
- Where customers spend time online
- What content customers engage with

For each question, determine the best input type:
- "text" for open-ended responses about customers
- "select" for single choice about customer characteristics
- "multiselect" for multiple customer segments or interests
- "range" for customer age ranges or demographic data

Example customer-focused questions by business type:
- Music artists: "What age range are your ideal fans?" "What music genres do your target listeners enjoy?" "Where do your potential fans discover new music?"
- E-commerce: "What age group is your target customer?" "What problems does your product solve for customers?" "Where do your customers typically shop online?"
- SaaS/Tech: "What is your target user's role/profession?" "What challenges do your users face daily?" "What platforms do your users prefer?"
- Content creators: "Who is your target viewer/follower?" "What topics interest your audience most?" "When is your audience most active online?"
- Marketing agencies: "What size businesses are your ideal clients?" "What marketing challenges do your clients face?" "Which industries do you want to serve?"

Return JSON with this structure:
{
  "quizSteps": [
    {
      "step": 1,
      "title": "Step Title",
      "description": "Step description",
      "questions": [
        {
          "id": "unique_id",
          "question": "Question text?",
          "type": "select|multiselect|text|range",
          "options": ["option1", "option2"], // only for select/multiselect
          "placeholder": "placeholder text" // only for text inputs
        }
      ]
    }
  ]
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are an expert at creating customer discovery surveys. ALWAYS focus questions on understanding the TARGET CUSTOMERS/AUDIENCE, never about the business owner themselves. Questions should start with phrases like 'What age are your customers?', 'Where do your fans spend time?', 'What do your customers need?', etc."
        },
        { 
          role: "user", 
          content: prompt 
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.quizSteps || [];
  } catch (error) {
    console.error("Error generating personalized quiz:", error);
    // Return fallback customer-focused quiz
    return [
      {
        step: 1,
        title: "Customer Demographics",
        description: "Tell us about your ideal customers",
        questions: [
          {
            id: "customer_age_range",
            question: "What age range are your ideal customers?",
            type: "select",
            options: ["18-24", "25-34", "35-44", "45-54", "55+", "Multiple age groups"]
          },
          {
            id: "customer_description",
            question: "Describe your ideal customer in a few words",
            type: "text",
            placeholder: "e.g., busy professionals, creative entrepreneurs, fitness enthusiasts..."
          }
        ]
      },
      {
        step: 2,
        title: "Customer Behavior",
        description: "How do your customers behave online?",
        questions: [
          {
            id: "customer_platforms",
            question: "Where do your customers spend most of their time online?",
            type: "multiselect",
            options: ["Instagram", "TikTok", "LinkedIn", "Twitter", "Facebook", "YouTube"]
          },
          {
            id: "customer_interests",
            question: "What topics are your customers most interested in?",
            type: "multiselect",
            options: ["Technology", "Lifestyle", "Business", "Entertainment", "Health", "Education", "Finance", "Travel"]
          }
        ]
      },
      {
        step: 3,
        title: "Customer Needs",
        description: "What do your customers need or struggle with?",
        questions: [
          {
            id: "customer_pain_points",
            question: "What problems do your customers face that you can solve?",
            type: "text",
            placeholder: "e.g., lack of time, need for expert advice, budget constraints..."
          },
          {
            id: "customer_content_preference",
            question: "What type of content do your customers engage with most?",
            type: "select",
            options: ["Educational tutorials", "Behind-the-scenes content", "Product demonstrations", "Industry insights", "Entertainment", "Personal stories"]
          }
        ]
      }
    ];
  }
}
