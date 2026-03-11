import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, Play, Pause } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ScheduledPost } from "@/types";

export default function ScheduleTab() {
  const [isScheduling, setIsScheduling] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: scheduledPosts, isLoading } = useQuery<ScheduledPost[]>({
    queryKey: ["/api/schedule"],
  });

  const launchMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/schedule", {
        contentId: 1,
        platform: "instagram",
        scheduledFor: new Date().toISOString(),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schedule"] });
      toast({
        title: "Campaign Launched",
        description: "Your content is now scheduled for publishing",
      });
      setIsScheduling(false);
    },
    onError: (error) => {
      toast({
        title: "Launch Failed",
        description: error.message,
        variant: "destructive",
      });
      setIsScheduling(false);
    },
  });

  const handleLaunch = () => {
    setIsScheduling(true);
    launchMutation.mutate();
  };

  const upcomingPosts = scheduledPosts?.filter(post => 
    new Date(post.scheduledFor) > new Date()
  ) || [];

  const activeCampaigns = scheduledPosts?.filter(post => 
    post.status === "published"
  ) || [];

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
          Content Schedule
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-base">
          Manage your publishing schedule
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600 mb-1">
            {upcomingPosts.length}
          </div>
          <div className="text-gray-500 text-sm">
            Scheduled
          </div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600 mb-1">
            {activeCampaigns.length}
          </div>
          <div className="text-gray-500 text-sm">
            Published
          </div>
        </div>
      </div>

      {/* Primary Action */}
      <Card 
        className="bg-gradient-to-r from-green-500 to-blue-600 border-0 cursor-pointer transform hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-xl mb-8"
        onClick={handleLaunch}
      >
        <CardContent className="p-8 text-center">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Play className="h-7 w-7 text-white" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">
            {isScheduling ? "Scheduling..." : "Launch Campaign"}
          </h2>
          <p className="text-green-100 text-sm">
            Schedule your content across all platforms
          </p>
        </CardContent>
      </Card>

      {/* Upcoming Posts */}
      {upcomingPosts.length > 0 && (
        <div className="space-y-4 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Upcoming Posts
          </h2>
          
          {upcomingPosts.slice(0, 3).map((post) => (
            <Card key={post.id} className="border border-gray-200 dark:border-gray-700">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {post.platform.charAt(0).toUpperCase() + post.platform.slice(1)}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {new Date(post.scheduledFor).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                    Pending
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {upcomingPosts.length > 3 && (
            <div className="text-center text-sm text-gray-500 mt-4">
              +{upcomingPosts.length - 3} more scheduled
            </div>
          )}
        </div>
      )}

      {/* Active Campaigns */}
      {activeCampaigns.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Published Content
          </h2>
          
          {activeCampaigns.slice(0, 2).map((post) => (
            <Card key={post.id} className="border border-gray-200 dark:border-gray-700">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                      <Play className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {post.platform.charAt(0).toUpperCase() + post.platform.slice(1)}
                      </div>
                      <div className="text-sm text-gray-500">
                        Published {new Date(post.scheduledFor).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                    Live
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {upcomingPosts.length === 0 && activeCampaigns.length === 0 && (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="h-8 w-8 text-gray-400" />
          </div>
          <p className="text-gray-500 dark:text-gray-400">
            No scheduled content yet. Launch your first campaign!
          </p>
        </div>
      )}
    </div>
  );
}