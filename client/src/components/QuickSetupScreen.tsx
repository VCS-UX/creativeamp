import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Brain, Target, Users, Zap, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface QuickSetupScreenProps {
  onComplete: () => void;
}

export default function QuickSetupScreen({ onComplete }: QuickSetupScreenProps) {
  const [step, setStep] = useState<"welcome" | "describe" | "analyze" | "complete">("welcome");
  const [businessDescription, setBusinessDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const aiGenerateMutation = useMutation({
    mutationFn: async (description: string) => {
      // First generate quiz and then create profile from it
      const quizResponse = await apiRequest("POST", "/api/ai/generate-quiz", { 
        businessDescription: description 
      });
      const quizData = await quizResponse.json();
      
      // Create a simple profile based on the business description
      const simpleResponses = {
        primary_goal: "Generate leads",
        target_outcome: "Build audience for my business",
        customer_interests: ["Business", "Technology"],
        preferred_platforms: ["Instagram", "LinkedIn"]
      };
      
      const profileResponse = await apiRequest("POST", "/api/ai/generate-target-profile", { 
        responses: simpleResponses,
        businessDescription: description
      });
      
      return profileResponse;
    },
    onSuccess: async () => {
      // Auto-discover audience after creating profiles
      await autoDiscoverMutation.mutateAsync();
    },
    onError: (error) => {
      console.error("AI generation error:", error);
      toast({
        title: "Setup Error",
        description: "Failed to analyze your business. Please try again.",
        variant: "destructive",
      });
      setStep("describe");
      setIsAnalyzing(false);
    },
  });

  const autoDiscoverMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/audience/auto-discover");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/target-profiles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/audience"] });
      setStep("complete");
      setIsAnalyzing(false);
      toast({
        title: "Setup Complete!",
        description: "Your audience is ready for marketing campaigns.",
      });
    },
    onError: (error) => {
      console.error("Auto-discover error:", error);
      toast({
        title: "Setup Error",
        description: "Failed to discover your audience. Please try again.",
        variant: "destructive",
      });
      setStep("describe");
      setIsAnalyzing(false);
    },
  });

  const handleQuickStart = async () => {
    if (!businessDescription.trim()) return;
    
    setIsAnalyzing(true);
    setStep("analyze");
    
    try {
      await aiGenerateMutation.mutateAsync(businessDescription);
    } catch (error) {
      console.error("Quick start error:", error);
      setStep("describe");
      setIsAnalyzing(false);
    }
  };

  const handleGetStarted = () => {
    setStep("describe");
  };

  const handleStartMarketing = () => {
    onComplete();
  };

  if (step === "welcome") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <div className="max-w-md w-full space-y-8">
          {/* Logo */}
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Zap className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">EchoFuse</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">Smart Marketing Automation</p>
          </div>

          {/* Main Setup Card */}
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Brain className="h-8 w-8 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Quick Audience Setup
              </h2>
              
              <p className="text-gray-600 dark:text-gray-300 mb-8">
                Identify your target audience and start marketing in just 2 simple steps
              </p>

              <div className="space-y-4 mb-8">
                <div className="flex items-center space-x-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">1</div>
                  <div className="text-left">
                    <p className="font-medium text-gray-900 dark:text-white">Describe Your Business</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Tell us what you do and who you want to reach</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold">2</div>
                  <div className="text-left">
                    <p className="font-medium text-gray-900 dark:text-white">AI Finds Your Audience</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Get instant prospects ready for outreach</p>
                  </div>
                </div>
              </div>

              <Button 
                onClick={handleGetStarted}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                size="lg"
              >
                <Sparkles className="h-5 w-5 mr-2" />
                Get Started Now
              </Button>
              
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
                Takes less than 30 seconds
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (step === "complete") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="h-10 w-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Your Audience is Ready!
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-8">
                AI has identified your target audience and found prospects ready for marketing campaigns.
              </p>
              
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Target className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Profiles</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Created</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Users className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Prospects</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Found</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Sparkles className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Ready</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">To Market</p>
                </div>
              </div>

              <Button 
                onClick={handleStartMarketing}
                className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white"
                size="lg"
              >
                Start Marketing
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-md w-full mx-auto space-y-6">
        {/* Header */}
        <div className="text-center pt-8 pb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Brain className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Quick Setup</h1>
          <Badge variant="secondary" className="mt-2">
            {step === "describe" ? "Step 1 of 2" : "Step 2 of 2"}
          </Badge>
        </div>

        {/* Step 1: Business Description */}
        {step === "describe" && (
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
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
                  className="mt-2 min-h-[120px] bg-white/70"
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
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Brain className="h-8 w-8 text-white animate-pulse" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                AI is Setting Up Your Audience
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Creating target profiles and discovering prospects based on your business description...
              </p>
              <div className="flex items-center justify-center space-x-2 text-sm text-orange-600 dark:text-orange-300">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>This usually takes 10-15 seconds</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}