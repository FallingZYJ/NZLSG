import { Route, Switch, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import AppShell from "@/components/AppShell";
import Dashboard from "@/pages/Dashboard";
import NewReference from "@/pages/NewReference";
import MyReferences from "@/pages/MyReferences";
import Export from "@/pages/Export";
import Guide from "@/pages/Guide";
import Pricing from "@/pages/Pricing";
import CreateDocument from "@/pages/CreateDocument";
import MyDocuments from "@/pages/MyDocuments";
import Login from "@/pages/Login";
import BrowserExtension from "@/pages/BrowserExtension";
import { useAuth } from "@/hooks/useAuth";
import { Toaster } from "@/components/ui/toaster";
import { Loader2 } from "lucide-react";
import SubscriptionAlert from "@/components/SubscriptionAlert";

// Protected route component that requires authentication - simplified
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [, navigate] = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // If not authenticated, redirect to login
    navigate("/login");
    return null;
  }

  return <Component />;
}

function Router() {
  const { isAuthenticated } = useAuth();

  // Public routes available without authentication
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/guide" component={Guide} />
      <Route path="/extension" component={BrowserExtension} />
      
      {/* Protected routes */}
      <Route path="/">
        {isAuthenticated ? (
          <AppShell>
            <Switch>
              <Route path="/" component={Dashboard} />
              <Route path="/new-reference" component={NewReference} />
              <Route path="/my-references" component={MyReferences} />
              <Route path="/export" component={Export} />
              <Route path="/create-document" component={CreateDocument} />
              <Route path="/my-documents" component={MyDocuments} />
              <Route component={NotFound} />
            </Switch>
          </AppShell>
        ) : (
          <Login />
        )}
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <SubscriptionAlert />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
