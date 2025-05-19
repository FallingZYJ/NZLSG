import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { CalendarClock, CreditCard, ShieldCheck, GraduationCap, AlertTriangle, CheckCircle } from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow, differenceInDays } from "date-fns";
import { Progress } from "@/components/ui/progress";
import { useState, useEffect } from "react";

export default function SubscriptionStatus() {
  const { user } = useAuth();
  const [daysLeft, setDaysLeft] = useState(0);
  const [progressValue, setProgressValue] = useState(0);

  if (!user) {
    return null;
  }

  // Calculate remaining time for subscription
  const getSubscriptionDetails = () => {
    if (!user.subscriptionExpiryDate) {
      return {
        status: "No active subscription",
        remainingTime: null,
        isExpired: true,
        daysRemaining: 0,
        percentRemaining: 0
      };
    }

    const expiryDate = new Date(user.subscriptionExpiryDate);
    const now = new Date();
    const isExpired = expiryDate < now;
    const daysRemaining = isExpired ? 0 : differenceInDays(expiryDate, now);
    
    // Calculate percentage remaining based on subscription type
    let totalDays = 20; // Default for free trial
    if (user.subscription === "monthly") totalDays = 30;
    if (user.subscription === "annual") totalDays = 365;
    
    const percentRemaining = isExpired ? 0 : Math.min(100, Math.max(0, (daysRemaining / totalDays) * 100));
    
    return {
      status: isExpired ? "Expired" : "Active",
      remainingTime: isExpired ? null : formatDistanceToNow(expiryDate, { addSuffix: true }),
      isExpired,
      daysRemaining,
      percentRemaining
    };
  };
  
  // Update days left and progress value
  useEffect(() => {
    const details = getSubscriptionDetails();
    setDaysLeft(details.daysRemaining);
    setProgressValue(details.percentRemaining);
  }, [user?.subscriptionExpiryDate]);

  const getSubscriptionType = () => {
    if (user.isAdmin) {
      return {
        name: "Admin Access",
        description: "Full access to all features",
        icon: <ShieldCheck className="h-5 w-5 text-purple-500" />,
        color: "bg-purple-100 text-purple-700",
      };
    }

    if (user.studentVerified) {
      return {
        name: "Student Plan",
        description: "15% discount on all plans",
        icon: <GraduationCap className="h-5 w-5 text-blue-500" />,
        color: "bg-blue-100 text-blue-700",
      };
    }

    switch (user.subscription) {
      case "free":
        return {
          name: "Free Trial",
          description: "Basic access to citation tools",
          icon: <CalendarClock className="h-5 w-5 text-gray-500" />,
          color: "bg-gray-100 text-gray-700",
        };
      case "monthly":
        return {
          name: "Monthly Plan",
          description: "Full access to all features",
          icon: <CreditCard className="h-5 w-5 text-green-500" />,
          color: "bg-green-100 text-green-700",
        };
      case "annual":
        return {
          name: "Annual Plan",
          description: "Full access with advanced features",
          icon: <CreditCard className="h-5 w-5 text-amber-500" />,
          color: "bg-amber-100 text-amber-700",
        };
      default:
        return {
          name: "No Plan",
          description: "Subscribe to access all features",
          icon: <CalendarClock className="h-5 w-5 text-gray-500" />,
          color: "bg-gray-100 text-gray-700",
        };
    }
  };

  const subscriptionDetails = getSubscriptionDetails();
  const subscriptionType = getSubscriptionType();

  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4">
        <div className="flex items-center mb-2 sm:mb-0">
          <div className={`rounded-full p-2 mr-3 ${subscriptionType.color}`}>
            {subscriptionType.icon}
          </div>
          <div>
            <h3 className="font-semibold text-lg">{subscriptionType.name}</h3>
            <p className="text-sm text-muted-foreground">{subscriptionType.description}</p>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
          subscriptionDetails.isExpired 
            ? "bg-red-100 text-red-700" 
            : "bg-green-100 text-green-700"
        }`}>
          {subscriptionDetails.status}
        </div>
      </div>

      {/* Subscription details and countdown */}
      {subscriptionDetails.remainingTime && (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium">
              {user.subscription === "free" ? "Trial expires" : "Subscription renews"}: {subscriptionDetails.remainingTime}
            </span>
            <span className="text-sm font-semibold">
              {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left
            </span>
          </div>
          
          <Progress value={progressValue} className="h-2" />
          
          {user.subscription === "free" && daysLeft <= 5 && (
            <div className="mt-3 flex items-start text-sm bg-amber-50 p-3 rounded-md border border-amber-200">
              <AlertTriangle className="h-4 w-4 text-amber-500 mr-2 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-medium">Your free trial is ending soon.</span> Subscribe now to maintain access to all citation features.
              </div>
            </div>
          )}
          
          {user.studentVerified && (
            <div className="mt-3 flex items-start text-sm bg-green-50 p-3 rounded-md border border-green-200">
              <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-medium">Student discount active.</span> You're saving 15% on all subscription plans.
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action buttons */}
      {!user.isAdmin && (
        <div className="flex flex-col sm:flex-row gap-2">
          {(!user.studentVerified && !user.isStudent) && (
            <Button variant="outline" size="sm" asChild>
              <Link href="/pricing" className="flex items-center">
                <GraduationCap className="h-4 w-4 mr-1" />
                Verify Student Status
              </Link>
            </Button>
          )}
          
          {user.subscription === "free" ? (
            <Button size="sm" asChild className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              <Link href="/pricing">
                Upgrade Subscription
              </Link>
            </Button>
          ) : (
            <Button size="sm" asChild>
              <Link href="/pricing">
                Manage Subscription
              </Link>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}