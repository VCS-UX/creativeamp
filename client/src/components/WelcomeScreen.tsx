import { Button } from "@/components/ui/button";

interface WelcomeScreenProps {
  onGetStarted: () => void;
}

export default function WelcomeScreen({ onGetStarted }: WelcomeScreenProps) {
  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 bg-gradient-to-br from-primary to-secondary relative">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-emerald-500 opacity-90"></div>
        <div className="relative z-10 p-6 text-white h-full flex flex-col justify-center items-center">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-music text-3xl text-white"></i>
            </div>
            <h2 className="text-2xl font-bold mb-2">Welcome to EchoFuse</h2>
            <p className="text-blue-100 text-sm">Your smart growth engine</p>
          </div>
          
          <div className="w-full max-w-sm space-y-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="fas fa-link text-white text-sm"></i>
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Connect Your Platforms</h3>
                  <p className="text-xs text-blue-100">Link your social accounts</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="fas fa-users text-white text-sm"></i>
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Find Your Audience</h3>
                  <p className="text-xs text-blue-100">Discover ideal customers</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <i className="fas fa-paper-plane text-white text-sm"></i>
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Grow Your Business</h3>
                  <p className="text-xs text-blue-100">Auto-schedule & optimize</p>
                </div>
              </div>
            </div>
          </div>
          
          <Button 
            onClick={onGetStarted}
            className="w-full max-w-sm bg-white text-primary font-semibold py-3 px-6 rounded-xl mt-8 hover:bg-gray-50 pulse-ring"
          >
            Get Started
          </Button>
        </div>
      </div>
    </div>
  );
}
