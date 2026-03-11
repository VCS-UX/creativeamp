import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Lightbulb, BarChart3, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Analytics } from "@/types";

export default function InsightsTab() {
  const [insights, setInsights] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const { data: analytics, isLoading } = useQuery<Analytics[]>({
    queryKey: ["/api/analytics"],
  });

  const insightsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/analytics/insights", {
        analytics: analytics || [],
      });
      return response.json();
    },
    onSuccess: (data) => {
      setInsights(data.tips);
      setIsGenerating(false);
      toast({
        title: "Insights Generated",
        description: "New optimization tips are ready",
      });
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

  const generateInsights = () => {
    setIsGenerating(true);
    insightsMutation.mutate();
  };

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case "impressions":
        return Eye;
      case "clicks":
        return TrendingUp;
      case "conversions":
        return BarChart3;
      default:
        return BarChart3;
    }
  };

  const getMetricColor = (metric: string) => {
    switch (metric) {
      case "impressions":
        return "text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400";
      case "clicks":
        return "text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400";
      case "conversions":
        return "text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400";
      default:
        return "text-gray-600 bg-gray-100 dark:bg-gray-900/30 dark:text-gray-400";
    }
  };

  const formatMetricValue = (metric: string, value: number) => {
    switch (metric) {
      case "impressions":
        return `${(value / 1000).toFixed(1)}K`;
      case "clicks":
        return value.toString();
      case "conversions":
        return `${value}%`;
      default:
        return value.toString();
    }
  };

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
          Performance Insights
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-base">
          AI-powered analytics and optimization tips
        </p>
      </div>

      {/* Key Metrics */}
      {analytics && analytics.length > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-8">
          {analytics.slice(0, 4).map((metric) => {
            const Icon = getMetricIcon(metric.metric);
            return (
              <div key={metric.id} className="text-center">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 ${getMetricColor(metric.metric)}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  {formatMetricValue(metric.metric, metric.value)}
                </div>
                <div className="text-gray-500 text-xs capitalize">
                  {metric.metric}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Generate Insights Action */}
      <Card 
        className="bg-gradient-to-r from-orange-500 to-red-600 border-0 cursor-pointer transform hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-xl mb-8"
        onClick={generateInsights}
      >
        <CardContent className="p-8 text-center">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lightbulb className="h-7 w-7 text-white" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">
            {isGenerating ? "Analyzing..." : "Generate Insights"}
          </h2>
          <p className="text-orange-100 text-sm">
            Get AI-powered optimization recommendations
          </p>
        </CardContent>
      </Card>

      {/* Insights List */}
      {insights.length > 0 && (
        <div className="space-y-4 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Optimization Tips
          </h2>
          
          {insights.map((insight, index) => (
            <Card key={index} className="border border-gray-200 dark:border-gray-700">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Lightbulb className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    {insight}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Performance Summary */}
      {analytics && analytics.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recent Performance
          </h2>
          
          {analytics.slice(0, 3).map((metric) => {
            const Icon = getMetricIcon(metric.metric);
            return (
              <Card key={metric.id} className="border border-gray-200 dark:border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getMetricColor(metric.metric)}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white capitalize">
                          {metric.metric}
                        </div>
                        <div className="text-sm text-gray-500">
                          {metric.period} period
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-900 dark:text-white">
                        {formatMetricValue(metric.metric, metric.value)}
                      </div>
                      <div className="text-xs text-green-600">
                        +12% from last period
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {(!analytics || analytics.length === 0) && insights.length === 0 && (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="h-8 w-8 text-gray-400" />
          </div>
          <p className="text-gray-500 dark:text-gray-400">
            No analytics data yet. Start creating content to see insights!
          </p>
        </div>
      )}
    </div>
  );
}