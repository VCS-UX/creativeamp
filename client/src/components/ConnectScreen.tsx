import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ConnectScreenProps {
  onContinue: () => void;
}

export default function ConnectScreen({ onContinue }: ConnectScreenProps) {
  const [connectedAccounts, setConnectedAccounts] = useState<string[]>([]);
  const { toast } = useToast();

  const connectMutation = useMutation({
    mutationFn: async (platform: string) => {
      const response = await apiRequest("POST", `/api/connect/${platform}`);
      return response.json();
    },
    onSuccess: (data) => {
      setConnectedAccounts(data.connectedAccounts);
      toast({
        title: "Success",
        description: `${data.message}`,
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Connection Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleConnect = (platform: string) => {
    connectMutation.mutate(platform);
  };

  return (
    <div className="h-full">
      <div className="p-6 space-y-6">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Connect Your Music Platforms</h2>
          <p className="text-gray-600 text-sm">Link your accounts to start growing your fanbase</p>
        </div>
        
        <div className="space-y-4">
          <Button
            onClick={() => handleConnect("instagram")}
            disabled={connectMutation.isPending}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center space-x-3 hover:from-purple-600 hover:to-pink-600"
          >
            <i className="fab fa-instagram text-xl"></i>
            <span>
              {connectedAccounts.includes("instagram") ? "Connected" : "Connect Instagram"}
            </span>
            {connectedAccounts.includes("instagram") && (
              <i className="fas fa-check text-sm"></i>
            )}
          </Button>
          
          <Button
            onClick={() => handleConnect("tiktok")}
            disabled={connectMutation.isPending}
            className="w-full bg-black text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center space-x-3 hover:bg-gray-800"
          >
            <i className="fab fa-tiktok text-xl"></i>
            <span>
              {connectedAccounts.includes("tiktok") ? "Connected" : "Connect TikTok"}
            </span>
            {connectedAccounts.includes("tiktok") && (
              <i className="fas fa-check text-sm"></i>
            )}
          </Button>
          
          <Button
            onClick={() => handleConnect("linkedin")}
            disabled={connectMutation.isPending}
            className="w-full bg-blue-600 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center space-x-3 hover:bg-blue-700"
          >
            <i className="fab fa-linkedin text-xl"></i>
            <span>
              {connectedAccounts.includes("linkedin") ? "Connected" : "Connect LinkedIn"}
            </span>
            {connectedAccounts.includes("linkedin") && (
              <i className="fas fa-check text-sm"></i>
            )}
          </Button>
        </div>
        
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
          <div className="flex items-start space-x-3">
            <i className="fas fa-info-circle text-blue-500 mt-1"></i>
            <div>
              <h3 className="font-semibold text-blue-900 text-sm">Why connect?</h3>
              <p className="text-blue-700 text-xs mt-1">
                We'll analyze your listeners to find similar music fans and optimize your promotion strategy.
              </p>
            </div>
          </div>
        </div>
        
        <Button 
          onClick={onContinue}
          variant="outline"
          className="w-full bg-gray-100 text-gray-700 font-semibold py-3 px-6 rounded-xl border-gray-200 hover:bg-gray-200"
        >
          {connectedAccounts.length > 0 ? "Continue" : "Skip for Now"}
        </Button>
      </div>
    </div>
  );
}
