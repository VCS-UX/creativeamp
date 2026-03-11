import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Brain, Zap, Target, Users, Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface QuickAudienceSetupProps {
  onComplete: () => void;
}

export default function QuickAudienceSetup({ onComplete }: QuickAudienceSetupProps) {
  const [step, setStep] = useState<"describe" | "analyze" | "complete">("describe");
  const [businessDescription, setBusinessDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // AI Profile Generation
  const generateProfileMutation = useMutation({
    mutationFn: async (description: string) => {
      const response = await apiRequest("POST", "/api/target-profiles/ai-generate", {
        businessDescription: description
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Target Profile Created!",
        description: `Created "${data.profile.name}" with AI analysis`,
      });
      setStep("analyze");
      queryClient.invalidateQueries({ queryKey: ["/api/target-profiles"] });
    },
    onError: (error) => {
      toast({
        title: "Profile Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Auto-find prospects
  const findProspectsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/audience/auto-discover", {});
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Prospects Found!",
        description: `Discovered ${data.count} potential prospects ready for outreach`,
      });
      setStep("complete");
      queryClient.invalidateQueries({ queryKey: ["/api/audience"] });
    },
    onError: (error) => {
      toast({
        title: "Discovery Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleQuickStart = async () => {
    if (!businessDescription.trim()) {
      toast({
        title: "Description Required",
        description: "Please describe your business to get started",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    
    try {
      // Step 1: Generate AI target profile
      await generateProfileMutation.mutateAsync(businessDescription);
      
      // Step 2: Auto-discover prospects
      setTimeout(async () => {
        await findProspectsMutation.mutateAsync();
        setIsAnalyzing(false);
      }, 2000);
      
    } catch (error) {
      setIsAnalyzing(false);
    }
  };

  if (step === "complete") {
    return (
      <Card className="border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Zap className="h-8 w-8 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Audience Ready for Marketing!
          </h3>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Your target audience has been identified and prospects are ready for outreach campaigns.
          </p>
          <Button onClick={onComplete} className="bg-green-600 hover:bg-green-700 text-white">
            Start Marketing
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Setup Header */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Quick Audience Setup</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Identify your audience in 2 steps and start marketing immediately
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
              {step === "describe" ? "Step 1 of 2" : "Step 2 of 2"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Step 1: Business Description */}
      {step === "describe" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              Describe Your Business
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="business-description">
                What does your business do? Who do you want to reach?
              </Label>
              <Textarea
                id="business-description"
                placeholder="e.g., We're an indie music duo creating alternative rock. We want to connect with music lovers aged 18-35 who enjoy authentic, raw sounds and support independent artists..."
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
                className="mt-2 min-h-[120px]"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                The more specific you are, the better our AI can identify your ideal audience
              </p>
            </div>
            
            <Button 
              onClick={handleQuickStart}
              disabled={!businessDescription.trim() || isAnalyzing}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              size="lg"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Setting Up Your Audience...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Auto-Setup My Audience
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 2: AI Analysis in Progress */}
      {step === "analyze" && (
        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-800">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="h-8 w-8 text-white animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              AI is Analyzing Your Audience
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Creating target profiles and discovering prospects based on your business description...
            </p>
            <div className="flex items-center justify-center space-x-2 text-sm text-orange-700 dark:text-orange-300">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>This usually takes 10-15 seconds</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Benefits Preview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-dashed border-2 border-gray-200 dark:border-gray-700">
          <CardContent className="p-4 text-center">
            <Target className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">
              AI Target Profiles
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Smart audience segmentation based on your business
            </p>
          </CardContent>
        </Card>
        
        <Card className="border-dashed border-2 border-gray-200 dark:border-gray-700">
          <CardContent className="p-4 text-center">
            <Users className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">
              Instant Prospects
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Ready-to-contact audience members with high match scores
            </p>
          </CardContent>
        </Card>
        
        <Card className="border-dashed border-2 border-gray-200 dark:border-gray-700">
          <CardContent className="p-4 text-center">
            <Zap className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">
              Marketing Ready
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Start campaigns immediately with tailored content
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}