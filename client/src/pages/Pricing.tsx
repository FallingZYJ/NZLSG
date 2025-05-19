import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { Check, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth, type AuthUser } from "@/hooks/useAuth";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter
} from "@/components/ui/dialog";

export default function Pricing() {
  const { toast } = useToast();
  const [showStudentVerification, setShowStudentVerification] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [studentFormData, setStudentFormData] = useState({
    studentId: "",
    school: ""
  });
  const [showSubscriptionConfirmation, setShowSubscriptionConfirmation] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [studentVerified, setStudentVerified] = useState(false);
  const { user } = useAuth();
  const isUserVerified = user?.studentVerified || studentVerified;

  const handleStudentFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setStudentFormData({ ...studentFormData, [name]: value });
  };

  // Check if student status is already verified
  useEffect(() => {
    if (user?.studentVerified) {
      setStudentVerified(true);
    }
  }, [user]);

  const handleStudentVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await apiRequest("POST", "/api/verify-student", studentFormData);
      
      if (response.ok) {
        const data = await response.json();
        toast({
          title: "Student Status Verified",
          description: "You now qualify for a 15% discount on all subscription plans!",
          variant: "default",
        });
        setStudentVerified(true);
        setShowStudentVerification(false);
      } else {
        const error = await response.json();
        toast({
          title: "Verification Failed",
          description: error.message || "Could not verify student status. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Verification Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Calculate discounted prices
  const getDiscountedPrice = (originalPrice: number) => {
    if (isUserVerified) {
      return (originalPrice * 0.85).toFixed(2); // 15% discount
    }
    return originalPrice.toFixed(2);
  };

  const handleSubscription = async (subscriptionType: string) => {
    setSelectedPlan(subscriptionType);
    setShowSubscriptionConfirmation(true);
  };

  const confirmSubscription = async () => {
    if (!selectedPlan) return;
    
    setIsSubmitting(true);
    
    try {
      const response = await apiRequest("POST", "/api/update-subscription", {
        subscriptionType: selectedPlan
      });
      
      if (response.ok) {
        toast({
          title: "Subscription Updated",
          description: "Your subscription has been updated successfully!",
          variant: "default",
        });
        setShowSubscriptionConfirmation(false);
      } else {
        const error = await response.json();
        toast({
          title: "Subscription Failed",
          description: error.message || "Could not update subscription. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Subscription Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container max-w-6xl mx-auto py-10">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-2">Choose Your CiteRight Plan</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Select the plan that best fits your legal citation needs, whether you're a law student or a practicing legal professional.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Free Trial Plan */}
        <Card className="border-2 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              Free Trial
              <Badge variant="outline">20 Days</Badge>
            </CardTitle>
            <CardDescription>Perfect for testing out CiteRight</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-4">$0</div>
            <ul className="space-y-2">
              <li className="flex items-start">
                <Check className="h-5 w-5 mr-2 text-green-500 flex-shrink-0" />
                <span>20-day access to basic citation tools</span>
              </li>
              <li className="flex items-start">
                <Check className="h-5 w-5 mr-2 text-green-500 flex-shrink-0" />
                <span>Create up to 10 reference documents</span>
              </li>
              <li className="flex items-start">
                <Check className="h-5 w-5 mr-2 text-green-500 flex-shrink-0" />
                <span>Access to New Zealand Law Style Guide format</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" onClick={() => handleSubscription("free")}>
              Start Free Trial
            </Button>
          </CardFooter>
        </Card>

        {/* Monthly Plan */}
        <Card className="border-2 border-primary hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-medium w-fit">
              MOST POPULAR
            </div>
            <CardTitle className="flex justify-between items-center mt-2">
              Monthly
              <Badge variant="outline">Recurring</Badge>
            </CardTitle>
            <CardDescription>For regular legal citation needs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">
              ${getDiscountedPrice(8)}/month
              {isUserVerified && (
                <span className="text-sm text-green-600 ml-2 font-normal">
                  (15% off)
                </span>
              )}
            </div>
            {isUserVerified && (
              <div className="text-base line-through text-muted-foreground mb-2">$8/month</div>
            )}
            <ul className="space-y-2 mt-4">
              <li className="flex items-start">
                <Check className="h-5 w-5 mr-2 text-green-500 flex-shrink-0" />
                <span>Unlimited access to all citation tools</span>
              </li>
              <li className="flex items-start">
                <Check className="h-5 w-5 mr-2 text-green-500 flex-shrink-0" />
                <span>Unlimited reference documents</span>
              </li>
              <li className="flex items-start">
                <Check className="h-5 w-5 mr-2 text-green-500 flex-shrink-0" />
                <span>Citation error detection and guidance</span>
              </li>
              <li className="flex items-start">
                <Check className="h-5 w-5 mr-2 text-green-500 flex-shrink-0" />
                <span>Priority support</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={() => handleSubscription("monthly")}>
              Subscribe Monthly
            </Button>
          </CardFooter>
        </Card>

        {/* Annual Plan */}
        <Card className="border-2 hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="bg-amber-500 text-white px-3 py-1 rounded-full text-xs font-medium w-fit">
              BEST VALUE
            </div>
            <CardTitle className="flex justify-between items-center mt-2">
              Annual
              <Badge variant="outline">Save 40%</Badge>
            </CardTitle>
            <CardDescription>For ongoing professional use</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-1">
              ${getDiscountedPrice(58)}/year
              {isUserVerified && (
                <span className="text-sm text-green-600 ml-2 font-normal">
                  (15% off)
                </span>
              )}
            </div>
            {isUserVerified && (
              <div className="text-base line-through text-muted-foreground mb-2">$58/year</div>
            )}
            <ul className="space-y-2 mt-4">
              <li className="flex items-start">
                <Check className="h-5 w-5 mr-2 text-green-500 flex-shrink-0" />
                <span>Everything in monthly plan</span>
              </li>
              <li className="flex items-start">
                <Check className="h-5 w-5 mr-2 text-green-500 flex-shrink-0" />
                <span>Advanced citation features</span>
              </li>
              <li className="flex items-start">
                <Check className="h-5 w-5 mr-2 text-green-500 flex-shrink-0" />
                <span>Bulk citation management</span>
              </li>
              <li className="flex items-start">
                <Check className="h-5 w-5 mr-2 text-green-500 flex-shrink-0" />
                <span>Save {isUserVerified ? "$45" : "$38"} compared to monthly</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="secondary" className="w-full" onClick={() => handleSubscription("annual")}>
              Subscribe Annually
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Student Discount Section */}
      <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 flex flex-col md:flex-row items-center justify-between mb-8">
        <div className="flex items-start mb-4 md:mb-0">
          <Info className="h-5 w-5 mr-3 text-blue-500 flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-semibold text-lg">Are you a student?</h3>
            <p className="text-muted-foreground">
              Law students receive a 15% discount on all paid plans. Verify your student status to claim your discount.
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={() => setShowStudentVerification(true)}>
          Verify Student Status
        </Button>
      </div>

      {/* Admin Special Users Information */}
      <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 mb-8">
        <h3 className="font-semibold text-lg mb-2">Admin & Special Users</h3>
        <p className="text-muted-foreground mb-4">
          Admin and special users receive complimentary access to all features. If you believe you qualify, please contact our support team.
        </p>
      </div>

      {/* Student Verification Dialog */}
      <Sheet open={showStudentVerification} onOpenChange={setShowStudentVerification}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Student Verification</SheetTitle>
            <SheetDescription>
              Enter your student details to verify your status and receive a 15% discount on all paid plans.
            </SheetDescription>
          </SheetHeader>
          
          <div className="my-6 p-4 bg-blue-50 rounded-md border border-blue-200">
            <h3 className="text-sm font-medium text-blue-800 mb-2">
              Student benefits include:
            </h3>
            <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
              <li>15% discount on all subscription plans</li>
              <li>Monthly plan reduced from $8.00 to $6.80</li>
              <li>Annual plan reduced from $58.00 to $49.30</li>
              <li>All premium citation features at student-friendly prices</li>
            </ul>
          </div>
          
          <form onSubmit={handleStudentVerification} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="studentId">Student ID</Label>
              <Input
                id="studentId"
                name="studentId"
                value={studentFormData.studentId}
                onChange={handleStudentFormChange}
                placeholder="Enter your student ID"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="school">School/University</Label>
              <Input
                id="school"
                name="school"
                value={studentFormData.school}
                onChange={handleStudentFormChange}
                placeholder="Enter your school or university"
                required
              />
            </div>
            
            <div className="text-xs text-gray-500 mt-2 mb-4">
              <p>* Your student information will only be used to verify your eligibility for student discounts.</p>
              <p>* Verification is usually processed immediately.</p>
            </div>
            
            <div className="pt-2 flex justify-end space-x-2">
              <Button variant="outline" type="button" onClick={() => setShowStudentVerification(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Verifying..." : "Verify Status"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Subscription Confirmation Dialog */}
      <Dialog open={showSubscriptionConfirmation} onOpenChange={setShowSubscriptionConfirmation}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Subscription</DialogTitle>
            <DialogDescription>
              {selectedPlan === "free"
                ? "You're about to start your 20-day free trial of CiteRight."
                : selectedPlan === "monthly"
                ? `You're about to subscribe to the Monthly plan.`
                : `You're about to subscribe to the Annual plan.`}
            </DialogDescription>
          </DialogHeader>
          
          {selectedPlan && selectedPlan !== "free" && (
            <div className="py-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">Plan:</span>
                <span>{selectedPlan === "monthly" ? "Monthly" : "Annual"}</span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">Regular price:</span>
                <span>${selectedPlan === "monthly" ? "8.00" : "58.00"}</span>
              </div>
              
              {(studentVerified || user?.studentVerified) && (
                <div className="flex justify-between items-center py-2 border-b text-green-600">
                  <span className="font-medium">Student discount (15%):</span>
                  <span>-${selectedPlan === "monthly" ? "1.20" : "8.70"}</span>
                </div>
              )}
              
              <div className="flex justify-between items-center py-2 font-semibold">
                <span>Total due {selectedPlan === "monthly" ? "monthly" : "annually"}:</span>
                <span>
                  ${(studentVerified || user?.studentVerified)
                      ? (selectedPlan === "monthly" ? "6.80" : "49.30")
                      : (selectedPlan === "monthly" ? "8.00" : "58.00")
                  }
                </span>
              </div>
              
              <div className="text-sm text-muted-foreground mt-2">
                Your citation generation features will be available immediately after confirming.
              </div>
            </div>
          )}
          
          <DialogFooter className="flex flex-col sm:flex-row sm:justify-end gap-2">
            <Button variant="outline" onClick={() => setShowSubscriptionConfirmation(false)}>
              Cancel
            </Button>
            <Button onClick={confirmSubscription} disabled={isSubmitting}>
              {isSubmitting 
               ? "Processing..." 
               : selectedPlan === "free" 
                 ? "Start Free Trial" 
                 : "Subscribe Now"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}