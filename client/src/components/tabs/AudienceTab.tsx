import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Plus, Users, BarChart3, Target, Clock, TrendingUp, Instagram, Linkedin } from "lucide-react";
import { FaTiktok } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { AudienceMember, TargetProfile } from "@/types";
import TargetProfileForm from "@/components/TargetProfileForm";
import AITargetQuiz from "@/components/AITargetQuiz";

export default function AudienceTab() {
  const [showTargetForm, setShowTargetForm] = useState(false);
  const [showAIQuiz, setShowAIQuiz] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: audience, isLoading } = useQuery<AudienceMember[]>({
    queryKey: ["/api/audience"],
  });

  const { data: targetProfiles, isLoading: isLoadingProfiles } = useQuery<TargetProfile[]>({
    queryKey: ["/api/target-profiles"],
  });

  const { data: breakdown, isLoading: isLoadingBreakdown } = useQuery({
    queryKey: ["/api/audience/breakdown"],
    enabled: !!(audience && audience.length > 0 && targetProfiles && targetProfiles.length > 0),
  });

  if (showTargetForm) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          <TargetProfileForm
            onClose={() => setShowTargetForm(false)}
            onSuccess={() => {
              setShowTargetForm(false);
              queryClient.invalidateQueries({ queryKey: ["/api/target-profiles"] });
            }}
          />
        </div>
      </div>
    );
  }

  if (showAIQuiz) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          <AITargetQuiz
            onComplete={(targetProfile) => {
              setShowAIQuiz(false);
              queryClient.invalidateQueries({ queryKey: ["/api/target-profiles"] });
              toast({
                title: "Target Profile Created",
                description: `AI created "${targetProfile.name}" profile based on your responses.`,
              });
            }}
            onClose={() => setShowAIQuiz(false)}
          />
        </div>
      </div>
    );
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'instagram': return <Instagram className="h-4 w-4" />;
      case 'tiktok': return <FaTiktok className="h-4 w-4" />;
      case 'linkedin': return <Linkedin className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  if (showBreakdown && breakdown?.breakdown) {
    const data = breakdown.breakdown;
    return (
      <div className="p-6 max-w-md mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Audience Insights</h1>
            <p className="text-gray-500 dark:text-gray-400">AI-powered breakdown of your audience</p>
          </div>
          <Button variant="ghost" onClick={() => setShowBreakdown(false)}>
            Back
          </Button>
        </div>

        {/* Best Placement Recommendation */}
        <Card className="bg-gradient-to-r from-purple-500 to-blue-600 border-0 text-white">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Target className="h-6 w-6 mt-1" />
              <div>
                <h3 className="font-semibold text-lg mb-2">Best Placement Strategy</h3>
                <div className="space-y-1 text-sm opacity-90">
                  <p><strong>Platform:</strong> {data.bestPlacement.platform}</p>
                  <p><strong>Timing:</strong> {data.bestPlacement.timing}</p>
                  <p><strong>Content:</strong> {data.bestPlacement.contentType}</p>
                </div>
                <p className="text-xs mt-3 opacity-80">{data.bestPlacement.reasoning}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Platform Distribution */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Platform Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(data.platforms).map(([platform, stats]: [string, any]) => (
              <div key={platform} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center gap-3">
                  {getPlatformIcon(platform)}
                  <div>
                    <p className="font-medium capitalize">{platform}</p>
                    <p className="text-sm text-gray-500">{stats.count} prospects</p>
                  </div>
                </div>
                <Badge variant="secondary">{stats.avgEngagement}% avg</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Demographics */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5" />
              Demographics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-2">Age Groups</p>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(data.demographics.ageGroups).map(([age, percentage]: [string, any]) => (
                  <div key={age} className="flex justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                    <span className="text-sm">{age}</span>
                    <span className="text-sm font-medium">{percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <p className="text-sm font-medium mb-2">Top Interests</p>
              <div className="flex flex-wrap gap-2">
                {data.demographics.topInterests.map((interest: string) => (
                  <Badge key={interest} variant="outline">{interest}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Engagement Insights */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Engagement Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gray-500" />
                <span className="text-sm">Best time to post</span>
              </div>
              <Badge variant="secondary">{data.engagementInsights.bestTimeToPost}</Badge>
            </div>
            
            <div>
              <p className="text-sm font-medium mb-2">Top Content Types</p>
              <div className="flex flex-wrap gap-2">
                {data.engagementInsights.topContentTypes.map((type: string) => (
                  <Badge key={type} variant="outline" className="capitalize">{type}</Badge>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">Average Engagement Rate</p>
              <p className="text-2xl font-bold text-blue-600">{data.engagementInsights.avgEngagementRate}%</p>
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Strategic Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.recommendations.map((rec: string, index: number) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold mt-0.5">
                    {index + 1}
                  </div>
                  <p className="text-sm">{rec}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading || isLoadingProfiles) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-md mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight mb-2">
          Audience Discovery
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-base">
          Find and connect with potential listeners
        </p>
        
        {/* Metric Display */}
        <div className="mt-8 mb-2">
          <div className="text-5xl font-bold text-blue-600 mb-1">
            {audience?.length || 0}
          </div>
          <div className="text-gray-500 text-sm uppercase tracking-wide">
            Found
          </div>
        </div>
      </div>

      {/* Audience Breakdown Button */}
      {audience && audience.length > 0 && targetProfiles && targetProfiles.length > 0 && (
        <Card className="mb-6">
          <CardContent className="p-4">
            <Button 
              onClick={() => setShowBreakdown(true)}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
              disabled={isLoadingBreakdown}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              {isLoadingBreakdown ? "Analyzing..." : "View Audience Breakdown"}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Main Action Section */}
      {(!targetProfiles || targetProfiles.length === 0) && (
        <div className="space-y-4">
          {/* Primary Action - Apple-style prominent button */}
          <Card 
            className="bg-gradient-to-r from-blue-500 to-purple-600 border-0 cursor-pointer transform hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-xl"
            onClick={() => setShowAIQuiz(true)}
          >
            <CardContent className="p-8 text-center">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-7 w-7 text-white" />
              </div>
              <h2 className="text-xl font-semibold text-white mb-2">
                Start AI Quiz
              </h2>
              <p className="text-blue-100 text-sm">
                Answer questions to discover your ideal audience
              </p>
            </CardContent>
          </Card>

          {/* Secondary Action - Minimal style */}
          <Button
            variant="outline"
            className="w-full h-14 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            onClick={() => setShowTargetForm(true)}
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Manual
          </Button>
        </div>
      )}

      {/* Target Profiles List - When profiles exist */}
      {targetProfiles && targetProfiles.length > 0 && (
        <div className="space-y-4">
          <div className="text-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Target Profiles
            </h2>
            <p className="text-gray-500 text-sm">
              {targetProfiles.length} profile{targetProfiles.length !== 1 ? 's' : ''} created
            </p>
          </div>

          {targetProfiles.map((profile) => (
            <Card key={profile.id} className="border border-gray-200 dark:border-gray-700">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {profile.name}
                  </h3>
                  <div className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                    {profile.platforms.join(', ')}
                  </div>
                </div>
                
                {profile.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {profile.description}
                  </p>
                )}

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>
                    {profile.followerRangeMin.toLocaleString()} - {profile.followerRangeMax.toLocaleString()} followers
                  </span>
                  <span>
                    {profile.engagementRateMin}% - {profile.engagementRateMax}% engagement
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Add New Profile Button */}
          <Button
            variant="outline"
            className="w-full h-12 text-gray-600 dark:text-gray-300 border-dashed border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800"
            onClick={() => setShowAIQuiz(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Another Profile
          </Button>
        </div>
      )}

      {/* Audience List - When audience exists */}
      {audience && audience.length > 0 && (
        <div className="mt-12 space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white text-center mb-6">
            Discovered Fans
          </h2>

          {audience.slice(0, 3).map((member) => (
            <Card key={member.id} className="border border-gray-200 dark:border-gray-700">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {member.handle}
                      </div>
                      <div className="text-sm text-gray-500">
                        {member.followersCount.toLocaleString()} followers
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-green-600">
                      {member.matchPercentage}% match
                    </div>
                    <div className="text-xs text-gray-500">
                      {member.engagementRate} engagement
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {audience.length > 3 && (
            <div className="text-center text-sm text-gray-500 mt-4">
              +{audience.length - 3} more fans discovered
            </div>
          )}
        </div>
      )}
    </div>
  );
}