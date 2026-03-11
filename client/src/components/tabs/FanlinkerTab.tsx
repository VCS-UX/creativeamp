import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Link, 
  Plus, 
  Edit, 
  Trash2, 
  ExternalLink, 
  BarChart3, 
  Calendar, 
  Music, 
  Ticket, 
  Users, 
  Eye,
  MousePointer,
  TrendingUp,
  Globe,
  Share2,
  Copy,
  Settings,
  Palette,
  Image,
  QrCode
} from "lucide-react";
import { FaTiktok, FaInstagram, FaYoutube, FaSpotify } from "react-icons/fa";
import { SiX, SiLinkedin, SiApplemusic, SiSoundcloud } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface SmartLink {
  id: string;
  title: string;
  url: string;
  description?: string;
  type: "link" | "music" | "event" | "community" | "social";
  isActive: boolean;
  clicks: number;
  createdAt: Date;
  thumbnail?: string;
  metadata?: Record<string, any>;
}

interface LinkPage {
  id: string;
  title: string;
  bio: string;
  theme: string;
  customDomain?: string;
  isPublic: boolean;
  profileImage?: string;
  links: SmartLink[];
  analytics: {
    totalClicks: number;
    uniqueVisitors: number;
    topLinks: string[];
    platforms: Record<string, number>;
  };
}

export default function FanlinkerTab() {
  const [activeTab, setActiveTab] = useState("links");
  const [showAddLink, setShowAddLink] = useState(false);
  const [selectedLink, setSelectedLink] = useState<SmartLink | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: linkPage, isLoading } = useQuery<LinkPage>({
    queryKey: ["/api/fanlinker/page"],
    queryFn: async () => {
      // Mock data - will be replaced with real API
      return {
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
          },
          {
            id: "3",
            title: "Live Concert Tickets",
            url: "https://eventbrite.com/event/example",
            description: "Get tickets for my upcoming show",
            type: "event",
            isActive: true,
            clicks: 456,
            createdAt: new Date("2024-01-12"),
            thumbnail: "/api/placeholder/60/60"
          },
          {
            id: "4",
            title: "Exclusive Discord Community",
            url: "https://discord.gg/example",
            description: "Join my private fan community",
            type: "community",
            isActive: true,
            clicks: 234,
            createdAt: new Date("2024-01-08"),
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
    }
  });

  const createLinkMutation = useMutation({
    mutationFn: async (linkData: Partial<SmartLink>) => {
      const response = await apiRequest("POST", "/api/fanlinker/links", linkData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fanlinker/page"] });
      toast({
        title: "Link Added",
        description: "Your new link has been added to your page",
      });
      setShowAddLink(false);
    },
    onError: (error) => {
      toast({
        title: "Failed to Add Link",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateLinkMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<SmartLink> }) => {
      const response = await apiRequest("PUT", `/api/fanlinker/links/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fanlinker/page"] });
      toast({
        title: "Link Updated",
        description: "Your link has been updated successfully",
      });
      setSelectedLink(null);
    },
  });

  const deleteLinkMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/fanlinker/links/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fanlinker/page"] });
      toast({
        title: "Link Deleted",
        description: "Your link has been removed from your page",
      });
    },
  });

  const getLinkIcon = (type: string) => {
    switch (type) {
      case 'music': return <Music className="h-4 w-4" />;
      case 'event': return <Ticket className="h-4 w-4" />;
      case 'community': return <Users className="h-4 w-4" />;
      case 'social': return <Share2 className="h-4 w-4" />;
      default: return <Link className="h-4 w-4" />;
    }
  };

  const getLinkTypeColor = (type: string) => {
    switch (type) {
      case 'music': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'event': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      case 'community': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'social': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Link copied to clipboard",
    });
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
          Fanlinker
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-base">
          Smart link-in-bio builder with performance tracking
        </p>
      </div>

      {/* Page Preview */}
      <Card className="mb-6 bg-gradient-to-r from-blue-500 to-purple-600 border-0 text-white">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <Globe className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold">{linkPage?.title}</h3>
              <p className="text-blue-100 text-sm">creativeamp.link/{linkPage?.id}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="secondary" 
              size="sm" 
              className="bg-white text-blue-600 hover:bg-gray-100"
              onClick={() => copyToClipboard(`creativeamp.link/${linkPage?.id}`)}
            >
              <Copy className="h-3 w-3 mr-1" />
              Copy Link
            </Button>
            <Button variant="secondary" size="sm" className="bg-white/20 text-white hover:bg-white/30">
              <ExternalLink className="h-3 w-3 mr-1" />
              Preview
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="links">Links</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="links" className="space-y-4">
          {/* Add New Link */}
          <Button 
            className="w-full bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700"
            onClick={() => setShowAddLink(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Link
          </Button>

          {/* Links List */}
          <div className="space-y-3">
            {linkPage?.links.map((link) => (
              <Card key={link.id} className="border border-gray-200 dark:border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                      {getLinkIcon(link.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-gray-900 dark:text-white text-sm">
                          {link.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          <Badge className={getLinkTypeColor(link.type)}>
                            {link.type}
                          </Badge>
                          <Switch checked={link.isActive} />
                        </div>
                      </div>
                      {link.description && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                          {link.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{link.clicks} clicks</span>
                        <span>{new Date(link.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setSelectedLink(link)}
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="text-red-600 hover:text-red-700"
                      onClick={() => deleteLinkMutation.mutate(link.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          {/* Overview Stats */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600 mb-1">
                  {linkPage?.analytics.totalClicks.toLocaleString()}
                </div>
                <div className="text-xs text-gray-500">Total Clicks</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600 mb-1">
                  {linkPage?.analytics.uniqueVisitors.toLocaleString()}
                </div>
                <div className="text-xs text-gray-500">Unique Visitors</div>
              </CardContent>
            </Card>
          </div>

          {/* Top Performing Links */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Top Performing Links
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {linkPage?.analytics.topLinks.map((linkTitle, index) => {
                  const link = linkPage.links.find(l => l.title === linkTitle);
                  return (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                          {index + 1}
                        </div>
                        <span className="text-sm font-medium">{linkTitle}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MousePointer className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">{link?.clicks || 0}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Traffic Sources */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Traffic Sources
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(linkPage?.analytics.platforms || {}).map(([platform, percentage]) => (
                  <div key={platform} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4">
                        {platform === 'instagram' && <FaInstagram className="h-4 w-4 text-pink-500" />}
                        {platform === 'tiktok' && <FaTiktok className="h-4 w-4 text-black" />}
                        {platform === 'youtube' && <FaYoutube className="h-4 w-4 text-red-500" />}
                        {platform === 'x' && <SiX className="h-4 w-4 text-black" />}
                        {platform === 'direct' && <Globe className="h-4 w-4 text-gray-500" />}
                      </div>
                      <span className="text-sm capitalize">{platform}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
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
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          {/* Page Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Page Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Page Title</label>
                <Input defaultValue={linkPage?.title} />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Bio</label>
                <Textarea defaultValue={linkPage?.bio} rows={3} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium">Public Page</label>
                  <p className="text-xs text-gray-500">Allow anyone to view your page</p>
                </div>
                <Switch defaultChecked={linkPage?.isPublic} />
              </div>
            </CardContent>
          </Card>

          {/* Theme Customization */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Theme & Appearance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {['modern', 'minimal', 'vibrant'].map((theme) => (
                  <Button
                    key={theme}
                    variant={linkPage?.theme === theme ? "default" : "outline"}
                    className="h-16 capitalize"
                  >
                    {theme}
                  </Button>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium">Profile Image</label>
                  <p className="text-xs text-gray-500">Upload a profile picture</p>
                </div>
                <Button size="sm" variant="outline">
                  <Image className="h-4 w-4 mr-2" />
                  Upload
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Advanced Features */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Advanced Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Custom Domain</label>
                <Input placeholder="yourdomain.com" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium">QR Code</label>
                  <p className="text-xs text-gray-500">Generate QR code for your page</p>
                </div>
                <Button size="sm" variant="outline">
                  <QrCode className="h-4 w-4 mr-2" />
                  Generate
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}