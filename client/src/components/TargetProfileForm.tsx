import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { X, Plus } from "lucide-react";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface TargetProfileFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function TargetProfileForm({ onClose, onSuccess }: TargetProfileFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [industry, setIndustry] = useState("");
  const [followerRange, setFollowerRange] = useState([1000, 50000]);
  const [engagementRange, setEngagementRange] = useState([2, 8]);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [contentTypes, setContentTypes] = useState<string[]>([]);
  const [newInterest, setNewInterest] = useState("");
  const [demographics, setDemographics] = useState({
    ageRange: "25-40",
    gender: "",
    location: ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createProfileMutation = useMutation({
    mutationFn: async (profileData: any) => {
      await apiRequest("/api/target-profiles", {
        method: "POST",
        body: JSON.stringify(profileData),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/target-profiles"] });
      toast({
        title: "Success",
        description: "Target profile created successfully",
      });
      onSuccess();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create target profile",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name) {
      toast({
        title: "Error",
        description: "Profile name is required",
        variant: "destructive",
      });
      return;
    }

    const profileData = {
      name,
      description: description || null,
      industry: industry || null,
      followerRangeMin: followerRange[0],
      followerRangeMax: followerRange[1],
      engagementRateMin: engagementRange[0],
      engagementRateMax: engagementRange[1],
      platforms,
      interests,
      contentTypes,
      demographics,
    };

    createProfileMutation.mutate(profileData);
  };

  const toggleItem = (item: string, list: string[], setList: (list: string[]) => void) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const addInterest = () => {
    if (newInterest.trim() && !interests.includes(newInterest.trim())) {
      setInterests([...interests, newInterest.trim()]);
      setNewInterest("");
    }
  };

  const removeInterest = (interest: string) => {
    setInterests(interests.filter(i => i !== interest));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle>Create Target Profile</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Profile Name *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Tech Entrepreneurs"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your ideal audience member..."
                  className="mt-1"
                  rows={3}
                />
              </div>
              
              <div>
                <Label htmlFor="industry">Industry</Label>
                <Input
                  id="industry"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="e.g., Technology, Healthcare, Finance"
                  className="mt-1"
                />
              </div>
            </div>

            {/* Follower Range */}
            <div>
              <Label>Follower Range: {followerRange[0].toLocaleString()} - {followerRange[1].toLocaleString()}</Label>
              <Slider
                value={followerRange}
                onValueChange={setFollowerRange}
                min={100}
                max={1000000}
                step={100}
                className="mt-2"
              />
            </div>

            {/* Engagement Rate */}
            <div>
              <Label>Engagement Rate: {engagementRange[0]}% - {engagementRange[1]}%</Label>
              <Slider
                value={engagementRange}
                onValueChange={setEngagementRange}
                min={0}
                max={20}
                step={0.1}
                className="mt-2"
              />
            </div>

            {/* Platforms */}
            <div>
              <Label>Platforms</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {["instagram", "tiktok", "linkedin", "twitter", "youtube"].map((platform) => (
                  <Badge
                    key={platform}
                    variant={platforms.includes(platform) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => toggleItem(platform, platforms, setPlatforms)}
                  >
                    {platform}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Content Types */}
            <div>
              <Label>Content Types</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {["educational", "entertaining", "inspirational", "promotional", "behind-the-scenes"].map((type) => (
                  <Badge
                    key={type}
                    variant={contentTypes.includes(type) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => toggleItem(type, contentTypes, setContentTypes)}
                  >
                    {type}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Interests */}
            <div>
              <Label>Interests</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  placeholder="Add interest..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest())}
                />
                <Button type="button" onClick={addInterest} variant="outline" size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {interests.map((interest) => (
                  <Badge key={interest} variant="secondary" className="cursor-pointer">
                    {interest}
                    <X 
                      className="h-3 w-3 ml-1" 
                      onClick={() => removeInterest(interest)}
                    />
                  </Badge>
                ))}
              </div>
            </div>

            {/* Demographics */}
            <div className="space-y-4">
              <Label>Demographics</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="ageRange">Age Range</Label>
                  <Input
                    id="ageRange"
                    value={demographics.ageRange}
                    onChange={(e) => setDemographics({...demographics, ageRange: e.target.value})}
                    placeholder="e.g., 25-40"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <Input
                    id="gender"
                    value={demographics.gender}
                    onChange={(e) => setDemographics({...demographics, gender: e.target.value})}
                    placeholder="e.g., All, Male, Female"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={demographics.location}
                    onChange={(e) => setDemographics({...demographics, location: e.target.value})}
                    placeholder="e.g., United States"
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createProfileMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {createProfileMutation.isPending ? "Creating..." : "Create Profile"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}