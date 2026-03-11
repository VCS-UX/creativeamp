import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, UserPlus, Heart, Mail, Sparkles, Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Lead } from "@/types";

export default function LeadsTab() {
  const [isExporting, setIsExporting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: leads, isLoading } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
  });

  const { data: audienceMembers } = useQuery({
    queryKey: ["/api/audience"],
  });

  const exportMutation = useMutation({
    mutationFn: async (format: string) => {
      const response = await apiRequest("GET", `/api/leads/export?format=${format}`);
      return response;
    },
    onSuccess: async (response, format) => {
      if (format === "csv") {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "leads.csv";
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast({
          title: "Export Successful",
          description: "Leads exported to CSV file",
        });
      }
      setIsExporting(false);
    },
    onError: (error) => {
      toast({
        title: "Export Failed",
        description: error.message,
        variant: "destructive",
      });
      setIsExporting(false);
    },
  });

  const generateLeadsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/leads/generate", {});
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      toast({
        title: "Leads Generated Successfully",
        description: `Created ${data.count} new leads from your audience`,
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

  const handleExport = (format: string) => {
    setIsExporting(true);
    exportMutation.mutate(format);
  };

  const handleGenerateLeads = () => {
    setIsGenerating(true);
    generateLeadsMutation.mutate();
  };

  const generatePlatformLeadsMutation = useMutation({
    mutationFn: async (platform: string) => {
      const response = await apiRequest("POST", `/api/leads/generate/${platform}`, {
        searchCriteria: {
          minFollowers: 1000,
          maxFollowers: 100000,
          minEngagement: 2.0,
          industries: ["marketing", "business", "entrepreneurship"]
        }
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      toast({
        title: "Platform Leads Generated",
        description: `Found ${data.count} new leads from ${data.platform}`,
      });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handlePlatformGeneration = (platform: string) => {
    generatePlatformLeadsMutation.mutate(platform);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "new":
        return UserPlus;
      case "contacted":
        return Mail;
      case "converted":
        return Heart;
      default:
        return UserPlus;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new":
        return "text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400";
      case "contacted":
        return "text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400";
      case "converted":
        return "text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400";
      default:
        return "text-gray-600 bg-gray-100 dark:bg-gray-900/30 dark:text-gray-400";
    }
  };

  const newLeads = leads?.filter(lead => lead.status === "new") || [];
  const totalLeads = leads?.length || 0;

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
          Lead Management
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-base">
          Track and manage your audience connections
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="text-center">
          <div className="text-3xl font-bold text-blue-600 mb-1">
            {totalLeads}
          </div>
          <div className="text-gray-500 text-sm">
            Total Leads
          </div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-green-600 mb-1">
            {newLeads.length}
          </div>
          <div className="text-gray-500 text-sm">
            New Today
          </div>
        </div>
      </div>

      {/* Lead Generation Actions */}
      <div className="space-y-4 mb-8">
        {/* Generate from Audience */}
        <Card 
          className="bg-gradient-to-r from-blue-500 to-purple-600 border-0 cursor-pointer transform hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-xl"
          onClick={handleGenerateLeads}
        >
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-lg font-semibold text-white mb-1">
              {isGenerating ? "Generating..." : "Generate from Audience"}
            </h2>
            <p className="text-blue-100 text-sm">
              Convert high-engagement audience to leads
            </p>
          </CardContent>
        </Card>

        {/* Platform-Specific Lead Generation */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { platform: 'tiktok', label: 'TikTok', color: 'from-pink-500 to-red-500' },
            { platform: 'instagram', label: 'Instagram', color: 'from-purple-500 to-pink-500' },
            { platform: 'youtube', label: 'YouTube', color: 'from-red-500 to-red-600' },
            { platform: 'x', label: 'X (Twitter)', color: 'from-gray-800 to-black' },
            { platform: 'linkedin', label: 'LinkedIn', color: 'from-blue-600 to-blue-700' }
          ].map(({ platform, label, color }) => (
            <Card 
              key={platform}
              className={`bg-gradient-to-r ${color} border-0 cursor-pointer transform hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-xl`}
              onClick={() => handlePlatformGeneration(platform)}
            >
              <CardContent className="p-4 text-center">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Target className="h-4 w-4 text-white" />
                </div>
                <h3 className="text-sm font-semibold text-white mb-1">
                  {generatePlatformLeadsMutation.isPending ? "Generating..." : label}
                </h3>
                <p className="text-white/80 text-xs">
                  Find leads
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Export Action */}
        <Card 
          className="bg-gradient-to-r from-green-500 to-teal-600 border-0 cursor-pointer transform hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-xl"
          onClick={() => handleExport("csv")}
        >
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Download className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-lg font-semibold text-white mb-1">
              {isExporting ? "Exporting..." : "Export Leads"}
            </h2>
            <p className="text-green-100 text-sm">
              Download your lead data as CSV file
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Leads */}
      {leads && leads.length > 0 ? (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recent Leads
          </h2>
          
          {leads.slice(0, 5).map((lead) => {
            const StatusIcon = getStatusIcon(lead.status);
            return (
              <Card key={lead.id} className="border border-gray-200 dark:border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusColor(lead.status)}`}>
                        <StatusIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {lead.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {lead.email}
                        </div>
                        <div className="text-xs text-gray-400">
                          {lead.source} • {new Date(lead.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded capitalize">
                      {lead.status}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {leads.length > 5 && (
            <div className="text-center text-sm text-gray-500 mt-4">
              +{leads.length - 5} more leads
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserPlus className="h-8 w-8 text-gray-400" />
          </div>
          <p className="text-gray-500 dark:text-gray-400">
            No leads yet. Start building your audience to see connections here!
          </p>
        </div>
      )}
    </div>
  );
}