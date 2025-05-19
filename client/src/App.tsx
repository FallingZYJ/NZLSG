import { Route, Switch } from "wouter";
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

function Router() {
  return (
    <AppShell>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/new-reference" component={NewReference} />
        <Route path="/my-references" component={MyReferences} />
        <Route path="/export" component={Export} />
        <Route path="/guide" component={Guide} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/create-document" component={CreateDocument} />
        <Route path="/my-documents" component={MyDocuments} />
        <Route component={NotFound} />
      </Switch>
    </AppShell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
