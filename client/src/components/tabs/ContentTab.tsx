import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Edit, FileText, Image, Video, Copy, X, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ContentPiece, ContentType } from "@/types";
import { cn } from "@/lib/utils";

export default function ContentTab() {
  const [activeSegment, setActiveSegment] = useState<ContentType>("text");
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedContent, setSelectedContent] = useState<ContentPiece | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: content, isLoading } = useQuery<ContentPiece[]>({
    queryKey: ["/api/content"],
  });

  const { data: targetProfiles } = useQuery({
    queryKey: ["/api/target-profiles"],
  });

  const generateMutation = useMutation({
    mutationFn: async (type: ContentType) => {
      const userContext = JSON.parse(localStorage.getItem("echofuse-user-context") || '{"businessType": "general"}');
      const niche = userContext.businessType === "music" ? "music artist" : 
                   userContext.businessType === "marketing" ? "digital marketing" :
                   userContext.businessType === "ecommerce" ? "ecommerce business" :
                   userContext.businessType === "saas" ? "saas company" :
                   userContext.businessType === "creator" ? "content creator" : "digital marketing";
      
      // Get active target profiles to inform content generation
      const activeProfiles = targetProfiles?.filter((profile: any) => profile.isActive) || [];
      
      const response = await apiRequest("POST", "/api/content/generate", { 
        type, 
        niche,
        count: 5,
        targetProfiles: activeProfiles
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/content"] });
      toast({
        title: "Content Generated",
        description: `Created ${data.length} new ${activeSegment} pieces`,
      });
      setIsGenerating(false);
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
      setIsGenerating(false);
    },
  });

  const handleGenerate = () => {
    setIsGenerating(true);
    generateMutation.mutate(activeSegment);
  };

  const handleCopyContent = async (content: string, id: number) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
      toast({
        title: "Copied!",
        description: "Content copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Could not copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleContentClick = (content: ContentPiece) => {
    setSelectedContent(content);
  };

  const filteredContent = content?.filter(item => item.type === activeSegment) || [];

  const contentTypes = [
    { id: "text", label: "Text", icon: FileText },
    { id: "image", label: "Image", icon: Image },
    { id: "video", label: "Video", icon: Video },
  ];

  // Content Detail Modal
  if (selectedContent) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          <Card className="border-0 shadow-none">
            <CardHeader className="border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{selectedContent.title}</CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setSelectedContent(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <p className="text-gray-900 dark:text-white whitespace-pre-wrap leading-relaxed">
                  {selectedContent.content}
                </p>
              </div>
              
              {selectedContent.metadata && (
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900 dark:text-white">Details</h4>
                  <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    {selectedContent.metadata.platform && (
                      <p><strong>Platform:</strong> {selectedContent.metadata.platform}</p>
                    )}
                    {selectedContent.metadata.engagement && (
                      <p><strong>Engagement:</strong> {selectedContent.metadata.engagement}/5 stars</p>
                    )}
                    {selectedContent.metadata.niche && (
                      <p><strong>Niche:</strong> {selectedContent.metadata.niche}</p>
                    )}
                    {selectedContent.metadata.targetProfile && (
                      <p><strong>Target Audience:</strong> {selectedContent.metadata.targetProfile}</p>
                    )}
                    {selectedContent.metadata.audienceTargeted && (
                      <div className="mt-2 px-2 py-1 bg-purple-50 dark:bg-purple-900/20 rounded text-purple-600 dark:text-purple-400 text-xs font-medium">
                        ✨ Personalized for your audience
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button 
                  onClick={() => handleCopyContent(selectedContent.content, selectedContent.id)}
                  className="flex-1"
                  variant="outline"
                >
                  {copiedId === selectedContent.id ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy Content
                    </>
                  )}
                </Button>
                <Button className="flex-1">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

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
          Content Creation
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-base">
          Generate engaging content for your audience
        </p>
      </div>

      {/* Content Type Selector */}
      <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1 mb-8">
        {contentTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => setActiveSegment(type.id as ContentType)}
            className={cn(
              "flex-1 flex items-center justify-center py-2 px-3 rounded-md transition-all duration-200 text-sm font-medium",
              activeSegment === type.id
                ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
            )}
          >
            <type.icon className="h-4 w-4 mr-2" />
            {type.label}
          </button>
        ))}
      </div>

      {/* Generation Section */}
      <div className="space-y-6">
        {/* Primary Action */}
        <Card 
          className="bg-gradient-to-r from-blue-500 to-purple-600 border-0 cursor-pointer transform hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-xl"
          onClick={handleGenerate}
        >
          <CardContent className="p-8 text-center">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">
              {isGenerating ? "Generating..." : `Generate ${contentTypes.find(t => t.id === activeSegment)?.label}`}
            </h2>
            <p className="text-blue-100 text-sm">
              AI-powered content tailored to your audience
            </p>
          </CardContent>
        </Card>

        {/* Content Count */}
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            {filteredContent.length}
          </div>
          <div className="text-gray-500 text-sm uppercase tracking-wide">
            {contentTypes.find(t => t.id === activeSegment)?.label} Pieces
          </div>
        </div>

        {/* Content List */}
        {filteredContent.length > 0 ? (
          <div className="space-y-3">
            {filteredContent.slice(0, 3).map((item) => (
              <Card 
                key={item.id} 
                className="border border-gray-200 dark:border-gray-700 cursor-pointer hover:shadow-md transition-all duration-200 hover:border-blue-300 dark:hover:border-blue-600"
                onClick={() => handleContentClick(item)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                        {item.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                        {item.content}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="text-xs text-gray-500">
                            {item.metadata?.platform || "Multi-Platform"}
                          </div>
                          {item.metadata?.audienceTargeted && (
                            <div className="px-1.5 py-0.5 bg-purple-50 dark:bg-purple-900/20 rounded text-purple-600 dark:text-purple-400 text-xs font-medium">
                              ✨ Targeted
                            </div>
                          )}
                        </div>
                        <div className="text-xs text-blue-600 font-medium">
                          Tap to view
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="ml-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyContent(item.content, item.id);
                      }}
                    >
                      {copiedId === item.id ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredContent.length > 3 && (
              <div className="text-center text-sm text-gray-500 mt-4">
                +{filteredContent.length - 3} more pieces available
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              {(() => {
                const IconComponent = contentTypes.find(t => t.id === activeSegment)?.icon;
                return IconComponent ? <IconComponent className="h-8 w-8 text-gray-400" /> : null;
              })()}
            </div>
            <p className="text-gray-500 dark:text-gray-400">
              No {activeSegment} content yet. Generate some to get started!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}