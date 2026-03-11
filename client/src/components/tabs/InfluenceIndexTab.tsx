import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Target,
  Globe,
  Clock,
  Zap,
  Award,
  ArrowUp,
  ArrowDown,
  Activity
} from "lucide-react";
import { FaTiktok } from "react-icons/fa";
import { SiInstagram, SiYoutube, SiX, SiLinkedin } from "react-icons/si";

interface InfluenceMetrics {
  score: number;
  rank: string;
  category: string;
  followers: {
    total: number;
    growth: number;
    platforms: Record<string, number>;
  };
  engagement: {
    rate: number;
    total: number;
    trend: number;
  };
  reach: {
    total: number;
    weekly: number;
    monthly: number;
  };
  demographics: {
    ageGroups: Record<string, number>;
    locations: Record<string, number>;
    interests: string[];
  };
}

export default function InfluenceIndexTab() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);

  const { data: metrics, isLoading } = useQuery<InfluenceMetrics>({
    queryKey: ["/api/influence-index/metrics"],
    queryFn: async () => {
      // Mock data - will be replaced with real API integration
      return {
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
    }
  });

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'tiktok': return <FaTiktok className="h-4 w-4" />;
      case 'instagram': return <SiInstagram className="h-4 w-4" />;
      case 'youtube': return <SiYoutube className="h-4 w-4" />;
      case 'x': return <SiX className="h-4 w-4" />;
      case 'linkedin': return <SiLinkedin className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 800) return "text-green-600";
    if (score >= 600) return "text-blue-600";
    if (score >= 400) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 800) return "Influencer";
    if (score >= 600) return "Rising Star";
    if (score >= 400) return "Content Creator";
    return "Emerging";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-md mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight mb-2">
          Influence Index
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-base">
          Real-time performance analytics and influence tracking
        </p>
      </div>

      {/* Influence Score */}
      <Card className="mb-6 bg-gradient-to-r from-purple-500 to-blue-600 border-0 text-white">
        <CardContent className="p-6 text-center">
          <div className="mb-4">
            <div className={`text-4xl font-bold mb-2`}>
              {metrics?.score}
            </div>
            <Badge variant="secondary" className="bg-white/20 text-white">
              {metrics?.rank}
            </Badge>
          </div>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Award className="h-5 w-5" />
            <span className="font-medium">{metrics?.category}</span>
          </div>
          <p className="text-purple-100 text-sm">
            Your influence score puts you in the top 15% of creators
          </p>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="demographics">Demographics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">Followers</span>
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {metrics?.followers.total.toLocaleString()}
                </div>
                <div className="flex items-center justify-center gap-1 text-green-600 text-sm">
                  <ArrowUp className="h-3 w-3" />
                  +{metrics?.followers.growth}%
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Heart className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium">Engagement</span>
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {metrics?.engagement.rate}%
                </div>
                <div className="flex items-center justify-center gap-1 text-green-600 text-sm">
                  <ArrowUp className="h-3 w-3" />
                  +{metrics?.engagement.trend}%
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Eye className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium">Reach</span>
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {(metrics?.reach.total / 1000000).toFixed(1)}M
                </div>
                <div className="text-xs text-gray-500">
                  {metrics?.reach.weekly.toLocaleString()} weekly
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Zap className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm font-medium">Activity</span>
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {metrics?.engagement.total.toLocaleString()}
                </div>
                <div className="text-xs text-gray-500">
                  Total interactions
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Platform Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Platform Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(metrics?.followers.platforms || {}).map(([platform, count]) => (
                <div key={platform} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    {getPlatformIcon(platform)}
                    <span className="text-sm font-medium capitalize">{platform}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{count.toLocaleString()}</div>
                    <div className="text-xs text-gray-500">
                      {((count / metrics!.followers.total) * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          {/* Performance Trends */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Performance Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm">Engagement Rate</span>
                    <span className="text-sm font-medium">{metrics?.engagement.rate}%</span>
                  </div>
                  <Progress value={metrics?.engagement.rate} className="h-2" />
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm">Reach Growth</span>
                    <span className="text-sm font-medium">73%</span>
                  </div>
                  <Progress value={73} className="h-2" />
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm">Content Quality</span>
                    <span className="text-sm font-medium">89%</span>
                  </div>
                  <Progress value={89} className="h-2" />
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm">Consistency Score</span>
                    <span className="text-sm font-medium">94%</span>
                  </div>
                  <Progress value={94} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Optimization Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="h-5 w-5" />
                Optimization Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { 
                    icon: <ArrowUp className="h-4 w-4 text-green-600" />, 
                    text: "Post frequency increased by 40% this week",
                    type: "positive"
                  },
                  { 
                    icon: <Clock className="h-4 w-4 text-blue-600" />, 
                    text: "Best posting time: 7-9 PM on weekdays",
                    type: "info"
                  },
                  { 
                    icon: <TrendingUp className="h-4 w-4 text-purple-600" />, 
                    text: "Video content performs 3x better than images",
                    type: "insight"
                  },
                  { 
                    icon: <Users className="h-4 w-4 text-orange-600" />, 
                    text: "Audience most active on TikTok and Instagram",
                    type: "recommendation"
                  }
                ].map((insight, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    {insight.icon}
                    <p className="text-sm">{insight.text}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="demographics" className="space-y-4">
          {/* Age Groups */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Age Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(metrics?.demographics.ageGroups || {}).map(([age, percentage]) => (
                  <div key={age} className="flex items-center justify-between">
                    <span className="text-sm">{age}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium w-8">{percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Geographic Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Geographic Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(metrics?.demographics.locations || {}).map(([location, percentage]) => (
                  <div key={location} className="flex items-center justify-between">
                    <span className="text-sm">{location}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium w-8">{percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top Interests */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Audience Interests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {metrics?.demographics.interests.map((interest) => (
                  <Badge key={interest} variant="secondary" className="text-xs">
                    {interest}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}