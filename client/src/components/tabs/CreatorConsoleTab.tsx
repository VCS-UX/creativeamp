import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Video, 
  Calendar, 
  BarChart3, 
  Settings, 
  Play, 
  Pause, 
  Upload,
  TrendingUp,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Edit,
  Trash2
} from "lucide-react";
import { FaTiktok } from "react-icons/fa";
import { SiInstagram, SiYoutube, SiX } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface VideoContent {
  id: string;
  title: string;
  description: string;
  duration: number;
  thumbnail: string;
  platforms: string[];
  status: "draft" | "scheduled" | "published";
  scheduledDate?: Date;
  analytics?: {
    views: number;
    likes: number;
    comments: number;
    shares: number;
  };
}

export default function CreatorConsoleTab() {
  const [selectedVideo, setSelectedVideo] = useState<VideoContent | null>(null);
  const [activeTab, setActiveTab] = useState("content");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: videoContent, isLoading } = useQuery<VideoContent[]>({
    queryKey: ["/api/creator-console/videos"],
    queryFn: async () => {
      // Mock data for now - will be replaced with real API
      return [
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
        },
        {
          id: "2",
          title: "Content Creation Workflow",
          description: "My daily routine for creating engaging short-form videos",
          duration: 32,
          thumbnail: "/api/placeholder/300/200",
          platforms: ["tiktok", "instagram"],
          status: "scheduled",
          scheduledDate: new Date(Date.now() + 24 * 60 * 60 * 1000)
        },
        {
          id: "3",
          title: "Monetization Strategies",
          description: "5 ways to turn your content into revenue",
          duration: 28,
          thumbnail: "/api/placeholder/300/200",
          platforms: ["youtube", "x"],
          status: "draft"
        }
      ];
    }
  });

  const publishMutation = useMutation({
    mutationFn: async (videoId: string) => {
      const response = await apiRequest("POST", `/api/creator-console/videos/${videoId}/publish`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/creator-console/videos"] });
      toast({
        title: "Video Published",
        description: "Your video has been published to selected platforms",
      });
    },
    onError: (error) => {
      toast({
        title: "Publish Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'tiktok': return <FaTiktok className="h-4 w-4" />;
      case 'instagram': return <SiInstagram className="h-4 w-4" />;
      case 'youtube': return <SiYoutube className="h-4 w-4" />;
      case 'x': return <SiX className="h-4 w-4" />;
      default: return <Video className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'scheduled': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'draft': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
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
          Creator Console
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-base">
          Manage your video content across all platforms
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="optimize">Optimize</TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="space-y-4">
          {/* Upload New Video */}
          <Card className="bg-gradient-to-r from-purple-500 to-blue-600 border-0 text-white">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Upload className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-lg font-semibold mb-2">Upload New Video</h2>
              <p className="text-purple-100 text-sm mb-4">
                Create content for TikTok, Reels, YouTube Shorts & X Video
              </p>
              <Button variant="secondary" className="bg-white text-purple-600 hover:bg-gray-100">
                Choose File
              </Button>
            </CardContent>
          </Card>

          {/* Video Content List */}
          <div className="space-y-4">
            {videoContent?.map((video) => (
              <Card key={video.id} className="border border-gray-200 dark:border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-16 h-16 bg-gray-200 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                      <Video className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-gray-900 dark:text-white text-sm">
                          {video.title}
                        </h3>
                        <Badge className={getStatusColor(video.status)}>
                          {video.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                        {video.description}
                      </p>
                      <div className="flex items-center gap-2 mb-2">
                        {video.platforms.map((platform) => (
                          <div key={platform} className="flex items-center gap-1 text-xs text-gray-500">
                            {getPlatformIcon(platform)}
                          </div>
                        ))}
                        <span className="text-xs text-gray-500">• {video.duration}s</span>
                      </div>
                      {video.analytics && (
                        <div className="grid grid-cols-4 gap-2 text-xs">
                          <div className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            <span>{video.analytics.views.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            <span>{video.analytics.likes.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageCircle className="h-3 w-3" />
                            <span>{video.analytics.comments}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Share2 className="h-3 w-3" />
                            <span>{video.analytics.shares}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    {video.status === 'draft' && (
                      <Button 
                        size="sm" 
                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                        onClick={() => publishMutation.mutate(video.id)}
                      >
                        <Play className="h-3 w-3 mr-1" />
                        Publish
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700">
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          {/* Analytics Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Performance Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    47.8K
                  </div>
                  <div className="text-xs text-gray-500">Total Views</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    4.2K
                  </div>
                  <div className="text-xs text-gray-500">Total Likes</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600 mb-1">
                    8.7%
                  </div>
                  <div className="text-xs text-gray-500">Engagement Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600 mb-1">
                    156
                  </div>
                  <div className="text-xs text-gray-500">New Followers</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Platform Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Platform Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { platform: 'tiktok', name: 'TikTok', views: '28.5K', engagement: '12.3%' },
                { platform: 'instagram', name: 'Instagram', views: '12.1K', engagement: '8.9%' },
                { platform: 'youtube', name: 'YouTube', views: '5.8K', engagement: '6.2%' },
                { platform: 'x', name: 'X Video', views: '1.4K', engagement: '4.1%' }
              ].map((item) => (
                <div key={item.platform} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    {getPlatformIcon(item.platform)}
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{item.views}</div>
                    <div className="text-xs text-gray-500">{item.engagement}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="optimize" className="space-y-4">
          {/* Optimization Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Optimization Tips
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  "Post TikTok videos between 6-10 PM for maximum engagement",
                  "Use trending sounds in your next 3 videos to boost reach",
                  "Add captions to increase accessibility and engagement",
                  "Create longer-form content for YouTube Shorts (45-60s)",
                  "Cross-promote your best performing content on Instagram"
                ].map((tip, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold mt-0.5">
                      {index + 1}
                    </div>
                    <p className="text-sm">{tip}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Best Times to Post */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Best Times to Post
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { platform: 'TikTok', time: '6:00 PM - 10:00 PM', days: 'Tue, Thu, Fri' },
                  { platform: 'Instagram', time: '11:00 AM - 1:00 PM', days: 'Wed, Fri, Sat' },
                  { platform: 'YouTube', time: '2:00 PM - 4:00 PM', days: 'Thu, Sat, Sun' },
                  { platform: 'X Video', time: '9:00 AM - 10:00 AM', days: 'Mon, Wed, Fri' }
                ].map((schedule) => (
                  <div key={schedule.platform} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                    <span className="text-sm font-medium">{schedule.platform}</span>
                    <div className="text-right">
                      <div className="text-xs text-gray-600">{schedule.time}</div>
                      <div className="text-xs text-gray-500">{schedule.days}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}