import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, ArrowRight, ArrowLeft, CheckCircle, Brain } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { detectBusinessType, getUserContext, type BusinessType } from "@/lib/userContext";

interface QuizQuestion {
  id: string;
  question: string;
  type: "text" | "select" | "multiselect" | "range";
  options?: string[];
  placeholder?: string;
}

interface QuizStep {
  step: number;
  title: string;
  description: string;
  questions: QuizQuestion[];
}

interface AITargetQuizProps {
  onComplete: (targetProfile: any) => void;
  onClose: () => void;
}

export default function AITargetQuiz({ onComplete, onClose }: AITargetQuizProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [quizSteps, setQuizSteps] = useState<QuizStep[]>([]);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [isGeneratingProfile, setIsGeneratingProfile] = useState(false);
  const [businessInfo, setBusinessInfo] = useState("");
  const [detectedBusinessType, setDetectedBusinessType] = useState<BusinessType>("general");
  const { toast } = useToast();

  const generateQuizMutation = useMutation({
    mutationFn: async (businessDescription: string) => {
      const detectedType = detectBusinessType(businessDescription);
      setDetectedBusinessType(detectedType);
      
      const response = await apiRequest("POST", "/api/ai/generate-quiz", { 
        businessDescription,
        businessType: detectedType
      });
      return response.json();
    },
    onSuccess: (data) => {
      setQuizSteps(data.quizSteps);
      setCurrentStep(1);
      setIsGeneratingQuiz(false);
      toast({
        title: "Quiz Generated!",
        description: "AI has created a personalized questionnaire for your business",
      });
    },
    onError: (error) => {
      setIsGeneratingQuiz(false);
      toast({
        title: "Quiz Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const generateProfileMutation = useMutation({
    mutationFn: async (quizResponses: Record<string, any>) => {
      const response = await apiRequest("POST", "/api/ai/generate-target-profile", { 
        responses: quizResponses,
        businessDescription: businessInfo
      });
      return response.json();
    },
    onSuccess: (data) => {
      setIsGeneratingProfile(false);
      onComplete(data.targetProfile);
      toast({
        title: "Target Profile Created!",
        description: "AI has generated your ideal audience profile",
      });
    },
    onError: (error) => {
      setIsGeneratingProfile(false);
      toast({
        title: "Profile Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleStartQuiz = () => {
    if (!businessInfo.trim()) {
      toast({
        title: "Business Description Required",
        description: "Please describe your business to get started",
        variant: "destructive",
      });
      return;
    }
    setIsGeneratingQuiz(true);
    generateQuizMutation.mutate(businessInfo);
  };

  const handleResponseChange = (questionId: string, value: any) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleNext = () => {
    if (currentStep < quizSteps.length) {
      setCurrentStep(currentStep + 1);
    } else {
      // Generate final target profile
      setIsGeneratingProfile(true);
      generateProfileMutation.mutate(responses);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isStepComplete = () => {
    if (currentStep === 0) return businessInfo.trim().length > 0;
    
    const currentQuestions = quizSteps[currentStep - 1]?.questions || [];
    return currentQuestions.every(q => {
      const response = responses[q.id];
      return response && (Array.isArray(response) ? response.length > 0 : response.toString().trim().length > 0);
    });
  };

  const renderQuestion = (question: QuizQuestion) => {
    const value = responses[question.id] || "";

    switch (question.type) {
      case "text":
        return (
          <div className="space-y-2">
            <Label>{question.question}</Label>
            <Textarea
              placeholder={question.placeholder}
              value={value}
              onChange={(e) => handleResponseChange(question.id, e.target.value)}
              className="min-h-[80px]"
            />
          </div>
        );

      case "select":
        return (
          <div className="space-y-2">
            <Label>{question.question}</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {question.options?.map((option) => (
                <Button
                  key={option}
                  variant={value === option ? "default" : "outline"}
                  onClick={() => handleResponseChange(question.id, option)}
                  className="text-left justify-start h-auto py-3 px-4 whitespace-normal text-sm leading-tight"
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>
        );

      case "multiselect":
        return (
          <div className="space-y-2">
            <Label>{question.question}</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {question.options?.map((option) => {
                const isSelected = Array.isArray(value) && value.includes(option);
                return (
                  <Button
                    key={option}
                    variant={isSelected ? "default" : "outline"}
                    onClick={() => {
                      const currentValues = Array.isArray(value) ? value : [];
                      const newValues = isSelected
                        ? currentValues.filter((v) => v !== option)
                        : [...currentValues, option];
                      handleResponseChange(question.id, newValues);
                    }}
                    className="text-left justify-start h-auto py-3 px-4 whitespace-normal text-sm leading-tight"
                  >
                    {option}
                  </Button>
                );
              })}
            </div>
          </div>
        );

      case "range":
        return (
          <div className="space-y-2">
            <Label>{question.question}</Label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm text-gray-600">From</Label>
                <Input
                  type="number"
                  placeholder="Min"
                  value={value?.min || ""}
                  onChange={(e) => handleResponseChange(question.id, { 
                    ...value, 
                    min: parseInt(e.target.value) || 0 
                  })}
                />
              </div>
              <div>
                <Label className="text-sm text-gray-600">To</Label>
                <Input
                  type="number"
                  placeholder="Max"
                  value={value?.max || ""}
                  onChange={(e) => handleResponseChange(question.id, { 
                    ...value, 
                    max: parseInt(e.target.value) || 0 
                  })}
                />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (currentStep === 0) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-xl">AI Target Audience Builder</CardTitle>
            <p className="text-gray-600">Let AI create the perfect audience profile for your business in just a few minutes</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Tell us about your business</Label>
              <Textarea
                placeholder="Describe your business, products/services, and what makes you unique..."
                value={businessInfo}
                onChange={(e) => setBusinessInfo(e.target.value)}
                className="min-h-[100px]"
              />
              <p className="text-xs text-gray-500">
                The more details you provide, the better AI can tailor your audience profile
              </p>
            </div>
            
            <div className="flex justify-between">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                onClick={handleStartQuiz}
                disabled={!businessInfo.trim() || isGeneratingQuiz}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isGeneratingQuiz ? (
                  <>
                    <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                    Generating Quiz...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Start AI Quiz
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuizStep = quizSteps[currentStep - 1];
  const progress = (currentStep / quizSteps.length) * 100;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] flex flex-col">
        <CardHeader className="flex-shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <Sparkles className="h-5 w-5 text-blue-600 flex-shrink-0" />
                <span className="truncate">{currentQuizStep?.title}</span>
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">{currentQuizStep?.description}</p>
            </div>
            <Badge variant="secondary" className="flex-shrink-0">
              Step {currentStep} of {quizSteps.length}
            </Badge>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-y-auto min-h-0">
          <div className="space-y-6 py-2">
            {currentQuizStep?.questions.map((question) => (
              <div key={question.id} className="space-y-4">
                {renderQuestion(question)}
              </div>
            ))}
          </div>
        </CardContent>
        
        <div className="flex-shrink-0 p-4 sm:p-6 border-t bg-gray-50 flex flex-col sm:flex-row gap-3 sm:justify-between">
          <Button 
            variant="outline" 
            onClick={currentStep === 1 ? onClose : handlePrevious}
            className="w-full sm:w-auto"
          >
            {currentStep === 1 ? "Cancel" : (
              <>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </>
            )}
          </Button>
          
          <Button 
            onClick={handleNext}
            disabled={!isStepComplete() || isGeneratingProfile}
            className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
          >
            {isGeneratingProfile ? (
              <>
                <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                <span className="hidden sm:inline">Creating Profile...</span>
                <span className="sm:hidden">Creating...</span>
              </>
            ) : currentStep === quizSteps.length ? (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Create Profile
              </>
            ) : (
              <>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}