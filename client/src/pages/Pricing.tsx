import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PoundSterling, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";

export default function Pricing() {
  const { isAuthenticated, user } = useAuth();

  const pricingOptions = [
    {
      title: "Free Trial",
      price: "£0",
      period: "20 days",
      description: "Try out CiteRight with full features for 20 days.",
      features: [
        "All citation formats",
        "Unlimited reference storage",
        "Document creation",
        "Export citations",
        "20-day access"
      ],
      buttonText: isAuthenticated ? "Current Plan" : "Start Free Trial",
      buttonVariant: "outline" as const,
      mostPopular: false,
      disabled: isAuthenticated,
    },
    {
      title: "Monthly",
      price: "£8",
      period: "per month",
      description: "Affordable monthly subscription with all features.",
      features: [
        "All citation formats",
        "Unlimited reference storage",
        "Document creation",
        "Export citations",
        "Priority support",
        "Cancel anytime"
      ],
      buttonText: "Subscribe",
      buttonVariant: "default" as const,
      mostPopular: true,
      disabled: false,
    },
    {
      title: "Annual",
      price: "£58",
      period: "per year",
      description: "Save over 39% with our annual plan.",
      features: [
        "All citation formats",
        "Unlimited reference storage",
        "Document creation",
        "Export citations",
        "Priority support",
        "2 months free"
      ],
      buttonText: "Subscribe",
      buttonVariant: "default" as const,
      mostPopular: false,
      disabled: false,
    },
    {
      title: "Student",
      price: "£6.40",
      period: "per month",
      description: "20% discount for students with valid ID.",
      features: [
        "All citation formats",
        "Unlimited reference storage",
        "Document creation",
        "Export citations",
        "Student verification required",
        "Cancel anytime"
      ],
      buttonText: "Verify Student Status",
      buttonVariant: "outline" as const,
      mostPopular: false,
      disabled: false,
    }
  ];

  const handleSubscription = (planType: string) => {
    // This would redirect to the payment page in a full implementation
    console.log(`Selected plan: ${planType}`);
    // Example redirect: window.location.href = `/checkout?plan=${planType}`;
  };

  return (
    <div className="container mx-auto py-10">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-4 tracking-tight">Simple, Transparent Pricing</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Choose the plan that works best for you. All plans include full access to CiteRight's features.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {pricingOptions.map((option) => (
          <Card key={option.title} className={`flex flex-col ${option.mostPopular ? 'border-primary shadow-lg' : ''}`}>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>{option.title}</CardTitle>
                {option.mostPopular && (
                  <span className="bg-primary text-primary-foreground text-xs font-medium px-2.5 py-0.5 rounded">
                    Most Popular
                  </span>
                )}
              </div>
              <div className="flex items-end mt-2">
                <span className="text-3xl font-bold">{option.price}</span>
                <span className="text-sm text-muted-foreground ml-1">{option.period}</span>
              </div>
              <CardDescription>{option.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <ul className="space-y-2">
                {option.features.map((feature) => (
                  <li key={feature} className="flex items-center">
                    <CheckCircle2 className="h-4 w-4 text-primary mr-2" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              {isAuthenticated ? (
                <Button 
                  className="w-full" 
                  variant={option.buttonVariant}
                  onClick={() => handleSubscription(option.title.toLowerCase())}
                  disabled={option.disabled}
                >
                  {option.buttonText}
                </Button>
              ) : (
                <Button 
                  className="w-full" 
                  variant={option.buttonVariant}
                  asChild
                >
                  <Link href="/api/login">
                    {option.buttonText}
                  </Link>
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      <div className="mt-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Have questions?</h2>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          We're here to help. Contact our support team for assistance with plans, billing, or any other questions about CiteRight.
        </p>
        <Button variant="outline">Contact Support</Button>
      </div>
    </div>
  );
}