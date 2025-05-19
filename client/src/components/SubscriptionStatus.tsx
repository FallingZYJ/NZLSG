import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { CalendarClock, CreditCard, ShieldCheck, GraduationCap } from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";

export default function SubscriptionStatus() {
  const { user } = useAuth();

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
      };
    }

    const expiryDate = new Date(user.subscriptionExpiryDate);
    const now = new Date();
    const isExpired = expiryDate < now;

    return {
      status: isExpired ? "Expired" : "Active",
      remainingTime: isExpired ? null : formatDistanceToNow(expiryDate, { addSuffix: true }),
      isExpired,
    };
  };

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

      {subscriptionDetails.remainingTime && (
        <div className="text-sm text-muted-foreground mb-4">
          <span className="font-medium">Expires:</span> {subscriptionDetails.remainingTime}
        </div>
      )}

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
          
          <Button size="sm" asChild>
            <Link href="/pricing">
              Manage Subscription
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}