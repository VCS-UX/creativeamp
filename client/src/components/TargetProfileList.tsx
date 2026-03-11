import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Users, Sparkles } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { TargetProfile } from "@/types";

interface TargetProfileListProps {
  profiles: TargetProfile[];
  onEdit: (profile: TargetProfile) => void;
  onUseProfile: (profile: TargetProfile) => void;
}

export default function TargetProfileList({ profiles, onEdit, onUseProfile }: TargetProfileListProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deleteProfileMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest(`/api/target-profiles/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/target-profiles"] });
      toast({
        title: "Success",
        description: "Target profile deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete target profile",
        variant: "destructive",
      });
    },
  });

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this target profile?")) {
      deleteProfileMutation.mutate(id);
    }
  };

  if (profiles.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
          <Users className="h-10 w-10 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Ready to find your ideal audience?</h3>
        <p className="text-gray-600 dark:text-gray-300 text-sm">Create your first target profile using the buttons above</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {profiles.map((profile) => (
        <Card key={profile.id} className="border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 group">
          <CardHeader className="pb-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                    <Users className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg leading-tight">{profile.name}</CardTitle>
                    {profile.industry && (
                      <Badge variant="secondary" className="mt-1 text-xs">
                        {profile.industry}
                      </Badge>
                    )}
                  </div>
                </div>
                {profile.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{profile.description}</p>
                )}
              </div>
              <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(profile)}
                  className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 h-8 w-8 p-0"
                >
                  <Edit className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(profile.id)}
                  className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 h-8 w-8 p-0"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <div className="space-y-4">
              {/* Key Metrics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Followers</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {profile.followerRangeMin.toLocaleString()} - {profile.followerRangeMax.toLocaleString()}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Engagement</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {profile.engagementRateMin}% - {profile.engagementRateMax}%
                  </p>
                </div>
              </div>

              {/* Platforms */}
              {profile.platforms.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-2">Platforms</p>
                  <div className="flex flex-wrap gap-1">
                    {profile.platforms.map((platform) => (
                      <Badge key={platform} variant="outline" className="text-xs capitalize">
                        {platform}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Interests */}
              {profile.interests.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-2">Interests</p>
                  <div className="flex flex-wrap gap-1">
                    {profile.interests.slice(0, 2).map((interest) => (
                      <Badge key={interest} variant="secondary" className="text-xs">
                        {interest}
                      </Badge>
                    ))}
                    {profile.interests.length > 2 && (
                      <Badge variant="secondary" className="text-xs">
                        +{profile.interests.length - 2}
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {/* Demographics */}
              {profile.demographics && Object.keys(profile.demographics).length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-2">Demographics</p>
                  <div className="space-y-1">
                    {profile.demographics.ageRange && (
                      <p className="text-xs text-gray-600 dark:text-gray-300">
                        Age: {profile.demographics.ageRange}
                      </p>
                    )}
                    {profile.demographics.gender && (
                      <p className="text-xs text-gray-600 dark:text-gray-300">
                        Gender: {profile.demographics.gender}
                      </p>
                    )}
                    {profile.demographics.location && (
                      <p className="text-xs text-gray-600 dark:text-gray-300">
                        Location: {profile.demographics.location}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Action Button */}
              <div className="pt-2 border-t border-gray-100 dark:border-gray-700">
                <Button
                  onClick={() => onUseProfile(profile)}
                  size="sm"
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
                >
                  <Sparkles className="h-3 w-3 mr-1" />
                  Generate Lookalikes
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}