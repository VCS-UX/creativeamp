import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Music, Store, Zap, Users, Briefcase, ChevronRight } from "lucide-react";
import { detectBusinessType, getUserContext, type BusinessType, BUSINESS_CONFIGS } from "@/lib/userContext";

interface BusinessTypeSelectorProps {
  onComplete: (businessType: BusinessType) => void;
  onClose: () => void;
}

export default function BusinessTypeSelector({ onComplete, onClose }: BusinessTypeSelectorProps) {
  const [selectedType, setSelectedType] = useState<BusinessType | null>(null);
  const [description, setDescription] = useState("");
  const [detectedType, setDetectedType] = useState<BusinessType | null>(null);

  const businessTypes = [
    {
      type: "music" as BusinessType,
      title: "Music Artist",
      description: "Musicians, singers, bands, producers",
      icon: <Music className="h-6 w-6" />,
      color: "from-purple-500 to-pink-500",
      features: ["Fan discovery", "Music promotion", "Streaming growth", "Social media for artists"]
    },
    {
      type: "ecommerce" as BusinessType,
      title: "E-commerce",
      description: "Online stores, product sellers, retailers",
      icon: <Store className="h-6 w-6" />,
      color: "from-green-500 to-emerald-500",
      features: ["Product marketing", "Customer acquisition", "Sales optimization", "Brand building"]
    },
    {
      type: "saas" as BusinessType,
      title: "SaaS/Tech",
      description: "Software companies, apps, platforms",
      icon: <Zap className="h-6 w-6" />,
      color: "from-blue-500 to-cyan-500",
      features: ["User acquisition", "Product education", "Thought leadership", "Growth hacking"]
    },
    {
      type: "creator" as BusinessType,
      title: "Content Creator",
      description: "Influencers, bloggers, YouTubers",
      icon: <Users className="h-6 w-6" />,
      color: "from-rose-500 to-orange-500",
      features: ["Personal branding", "Audience building", "Monetization", "Content strategy"]
    },
    {
      type: "marketing" as BusinessType,
      title: "Marketing Agency",
      description: "Digital agencies, consultants, marketers",
      icon: <Briefcase className="h-6 w-6" />,
      color: "from-indigo-500 to-purple-500",
      features: ["Client campaigns", "Lead generation", "Brand awareness", "Performance marketing"]
    }
  ];

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    if (value.length > 10) {
      const detected = detectBusinessType(value);
      setDetectedType(detected);
    } else {
      setDetectedType(null);
    }
  };

  const handleContinue = () => {
    const finalType = selectedType || detectedType || "general";
    
    // Store user context in localStorage
    const userContext = getUserContext(finalType, description);
    localStorage.setItem("echofuse-user-context", JSON.stringify(userContext));
    
    onComplete(finalType);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-2xl">Business Settings</CardTitle>
          <p className="text-gray-600">Choose your business type to personalize your EchoFuse experience</p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Description Input */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">
              Describe your business (optional)
            </label>
            <Textarea
              value={description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              placeholder="e.g., I'm an indie musician who creates acoustic folk music and performs at local venues..."
              className="min-h-[80px] resize-none"
            />
            {detectedType && detectedType !== "general" && (
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="text-xs">
                  AI detected: {businessTypes.find(t => t.type === detectedType)?.title}
                </Badge>
              </div>
            )}
          </div>

          {/* Business Type Selection */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">
              Or choose your business type
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {businessTypes.map((business) => (
                <Card 
                  key={business.type}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                    selectedType === business.type 
                      ? "ring-2 ring-blue-500 shadow-md" 
                      : detectedType === business.type
                      ? "ring-2 ring-purple-300 bg-purple-50"
                      : "hover:ring-1 hover:ring-gray-300"
                  }`}
                  onClick={() => setSelectedType(business.type)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                      <div className={`w-10 h-10 bg-gradient-to-br ${business.color} rounded-lg flex items-center justify-center text-white`}>
                        {business.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{business.title}</h3>
                        <p className="text-xs text-gray-600 mb-2">{business.description}</p>
                        <div className="flex flex-wrap gap-1">
                          {business.features.slice(0, 2).map((feature, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      {(selectedType === business.type || detectedType === business.type) && (
                        <ChevronRight className="h-5 w-5 text-blue-500" />
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleContinue}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600"
            >
              Save Settings <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </CardContent>
      </div>
    </div>
  );
}