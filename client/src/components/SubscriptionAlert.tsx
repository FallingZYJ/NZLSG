import { useAuth } from "@/hooks/useAuth";
import { AlertCircle, X } from "lucide-react";
import { useState, useEffect } from "react";
import { differenceInDays } from "date-fns";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function SubscriptionAlert() {
  const { user } = useAuth();
  const [isVisible, setIsVisible] = useState(false);
  const [daysRemaining, setDaysRemaining] = useState(0);
  
  // Check if trial is close to expiring
  useEffect(() => {
    if (!user) return;
    
    if (user.subscription === "free" && user.subscriptionExpiryDate) {
      const expiryDate = new Date(user.subscriptionExpiryDate);
      const today = new Date();
      const days = differenceInDays(expiryDate, today);
      
      // Only show alert if 5 or fewer days remain
      if (days <= 5 && days >= 0) {
        setDaysRemaining(days);
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    } else {
      setIsVisible(false);
    }
  }, [user]);
  
  if (!isVisible) return null;
  
  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 bg-amber-50 border-t border-amber-200 shadow-md z-50">
      <div className="container mx-auto max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-amber-500 mr-2" />
            <p className="text-sm font-medium text-amber-800">
              {daysRemaining === 0 
                ? "Your free trial expires today!" 
                : `Your free trial expires in ${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'}.`} 
              Subscribe now to maintain access to all citation features.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button size="sm" asChild className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              <Link href="/pricing">
                Subscribe Now
              </Link>
            </Button>
            <button 
              onClick={() => setIsVisible(false)}
              className="text-amber-500 hover:text-amber-700"
              aria-label="Dismiss"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}