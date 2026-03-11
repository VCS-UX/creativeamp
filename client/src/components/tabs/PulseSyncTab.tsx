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
  MessageCircle, 
  Send, 
  Plus, 
  Filter, 
  Search, 
  Star, 
  Heart,
  Reply,
  Archive,
  Flag,
  Users,
  Clock,
  TrendingUp,
  Bell,
  Settings,
  Zap,
  Target,
  CheckCircle,
  XCircle,
  Eye,
  MoreHorizontal
} from "lucide-react";
import { FaInstagram, FaYoutube } from "react-icons/fa";
import { SiX } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Message {
  id: string;
  platform: "instagram" | "x" | "youtube";
  type: "dm" | "comment" | "mention";
  from: {
    username: string;
    displayName: string;
    avatar: string;
    verified: boolean;
    followers: number;
  };
  content: string;
  timestamp: Date;
  status: "unread" | "read" | "replied" | "archived";
  priority: "high" | "medium" | "low";
  sentiment: "positive" | "neutral" | "negative";
  labels: string[];
  threadId?: string;
}

interface AutomationRule {
  id: string;
  name: string;
  platform: "instagram" | "x" | "youtube" | "all";
  trigger: "keyword" | "mention" | "dm" | "comment";
  conditions: string[];
  actions: {
    type: "reply" | "label" | "priority" | "forward";
    value: string;
  }[];
  isActive: boolean;
  matches: number;
}

export default function PulseSyncTab() {
  const [activeTab, setActiveTab] = useState("inbox");
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [showCompose, setShowCompose] = useState(false);
  const [replyText, setReplyText] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: messages, isLoading } = useQuery<Message[]>({
    queryKey: ["/api/pulsesync/messages"],
    queryFn: async () => {
      // Mock data - will be replaced with real API integration
      return [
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
        },
        {
          id: "3",
          platform: "youtube",
          type: "comment",
          from: {
            username: "creativepro_mike",
            displayName: "Mike Johnson",
            avatar: "/api/placeholder/40/40",
            verified: false,
            followers: 850
          },
          content: "Great video! Can you do a tutorial on advanced analytics tracking?",
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          status: "replied",
          priority: "medium",
          sentiment: "positive",
          labels: ["tutorial-request", "analytics"]
        },
        {
          id: "4",
          platform: "instagram",
          type: "comment",
          from: {
            username: "brand_manager_jane",
            displayName: "Jane Smith",
            avatar: "/api/placeholder/40/40",
            verified: true,
            followers: 8900
          },
          content: "Would love to discuss a potential partnership opportunity. How can we connect?",
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
          status: "unread",
          priority: "high",
          sentiment: "positive",
          labels: ["partnership", "business"]
        }
      ];
    }
  });

  const { data: automationRules } = useQuery<AutomationRule[]>({
    queryKey: ["/api/pulsesync/automation"],
    queryFn: async () => {
      return [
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
        },
        {
          id: "3",
          name: "Support Questions",
          platform: "all",
          trigger: "keyword",
          conditions: ["help", "support", "issue", "problem"],
          actions: [
            { type: "label", value: "support" },
            { type: "priority", value: "high" },
            { type: "forward", value: "support@creativeamp.com" }
          ],
          isActive: true,
          matches: 5
        }
      ];
    }
  });

  const replyMutation = useMutation({
    mutationFn: async ({ messageId, reply }: { messageId: string; reply: string }) => {
      const response = await apiRequest("POST", `/api/pulsesync/messages/${messageId}/reply`, { reply });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pulsesync/messages"] });
      toast({
        title: "Reply Sent",
        description: "Your reply has been sent successfully",
      });
      setReplyText("");
      setSelectedMessage(null);
    },
    onError: (error) => {
      toast({
        title: "Failed to Send Reply",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMessageStatus = useMutation({
    mutationFn: async ({ messageId, status }: { messageId: string; status: string }) => {
      const response = await apiRequest("PUT", `/api/pulsesync/messages/${messageId}`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pulsesync/messages"] });
    },
  });

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'instagram': return <FaInstagram className="h-4 w-4 text-pink-500" />;
      case 'x': return <SiX className="h-4 w-4 text-black dark:text-white" />;
      case 'youtube': return <FaYoutube className="h-4 w-4 text-red-500" />;
      default: return <MessageCircle className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'unread': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'read': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
      case 'replied': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'archived': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <Flag className="h-3 w-3 text-red-500" />;
      case 'medium': return <Flag className="h-3 w-3 text-yellow-500" />;
      case 'low': return <Flag className="h-3 w-3 text-green-500" />;
      default: return null;
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return <Heart className="h-3 w-3 text-green-500" />;
      case 'negative': return <XCircle className="h-3 w-3 text-red-500" />;
      case 'neutral': return <Eye className="h-3 w-3 text-gray-500" />;
      default: return null;
    }
  };

  const unreadCount = messages?.filter(m => m.status === 'unread').length || 0;
  const highPriorityCount = messages?.filter(m => m.priority === 'high').length || 0;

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
          PulseSync
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-base">
          Social CRM for influencer-fan communication
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              {unreadCount}
            </div>
            <div className="text-xs text-gray-500">Unread</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600 mb-1">
              {highPriorityCount}
            </div>
            <div className="text-xs text-gray-500">High Priority</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {messages?.filter(m => m.status === 'replied').length || 0}
            </div>
            <div className="text-xs text-gray-500">Replied</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="inbox">Inbox</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="inbox" className="space-y-4">
          {/* Inbox Controls */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input placeholder="Search messages..." className="pl-10" />
            </div>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4" />
            </Button>
          </div>

          {/* Messages List */}
          <div className="space-y-3">
            {messages?.map((message) => (
              <Card 
                key={message.id} 
                className={`border cursor-pointer transition-all ${
                  message.status === 'unread' ? 'border-blue-200 bg-blue-50/50 dark:bg-blue-900/10' : 'border-gray-200 dark:border-gray-700'
                }`}
                onClick={() => setSelectedMessage(message)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <img 
                      src={message.from.avatar} 
                      alt={message.from.displayName}
                      className="w-10 h-10 rounded-full"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{message.from.displayName}</span>
                          {message.from.verified && (
                            <CheckCircle className="h-3 w-3 text-blue-500" />
                          )}
                          {getPlatformIcon(message.platform)}
                        </div>
                        <div className="flex items-center gap-1">
                          {getPriorityIcon(message.priority)}
                          {getSentimentIcon(message.sentiment)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">
                          {message.type}
                        </Badge>
                        <Badge className={getStatusColor(message.status)}>
                          {message.status}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
                        {message.content}
                      </p>
                      {message.labels.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {message.labels.map((label) => (
                            <Badge key={label} variant="secondary" className="text-xs">
                              {label}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Message Detail Modal */}
          {selectedMessage && (
            <Card className="fixed inset-x-4 top-20 z-50 max-w-md mx-auto border-2 border-blue-200 shadow-xl">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img 
                      src={selectedMessage.from.avatar} 
                      alt={selectedMessage.from.displayName}
                      className="w-8 h-8 rounded-full"
                    />
                    <div>
                      <div className="font-medium text-sm">{selectedMessage.from.displayName}</div>
                      <div className="text-xs text-gray-500">@{selectedMessage.from.username}</div>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setSelectedMessage(null)}
                  >
                    <XCircle className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                  <p className="text-sm">{selectedMessage.content}</p>
                </div>
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Type your reply..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={3}
                    className="text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <Button 
                    className="flex-1"
                    onClick={() => replyMutation.mutate({ 
                      messageId: selectedMessage.id, 
                      reply: replyText 
                    })}
                    disabled={!replyText.trim() || replyMutation.isPending}
                  >
                    <Send className="h-3 w-3 mr-1" />
                    Send Reply
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => updateMessageStatus.mutate({ 
                      messageId: selectedMessage.id, 
                      status: 'archived' 
                    })}
                  >
                    <Archive className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          {/* Add New Rule */}
          <Button 
            className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
            onClick={() => setShowCompose(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Automation Rule
          </Button>

          {/* Automation Rules */}
          <div className="space-y-3">
            {automationRules?.map((rule) => (
              <Card key={rule.id} className="border border-gray-200 dark:border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-medium text-sm">{rule.name}</h3>
                      <p className="text-xs text-gray-500 capitalize">
                        {rule.platform} • {rule.trigger}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {rule.matches} matches
                      </Badge>
                      <Switch checked={rule.isActive} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs font-medium text-gray-600">Conditions:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {rule.conditions.map((condition) => (
                          <Badge key={condition} variant="secondary" className="text-xs">
                            {condition}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-gray-600">Actions:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {rule.actions.map((action, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {action.type}: {action.value}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          {/* Response Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Response Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    2.3h
                  </div>
                  <div className="text-xs text-gray-500">Avg Response Time</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    89%
                  </div>
                  <div className="text-xs text-gray-500">Response Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600 mb-1">
                    156
                  </div>
                  <div className="text-xs text-gray-500">Total Messages</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600 mb-1">
                    73%
                  </div>
                  <div className="text-xs text-gray-500">Positive Sentiment</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Platform Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Platform Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { platform: 'instagram', messages: 67, engagement: '92%' },
                { platform: 'x', messages: 43, engagement: '84%' },
                { platform: 'youtube', messages: 46, engagement: '88%' }
              ].map((item) => (
                <div key={item.platform} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    {getPlatformIcon(item.platform)}
                    <span className="text-sm font-medium capitalize">{item.platform}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{item.messages} messages</div>
                    <div className="text-xs text-gray-500">{item.engagement} engagement</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Automation Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Automation Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Messages Auto-Handled</span>
                  <span className="text-sm font-medium">64%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Time Saved</span>
                  <span className="text-sm font-medium">12.5 hours</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Active Rules</span>
                  <span className="text-sm font-medium">3</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}