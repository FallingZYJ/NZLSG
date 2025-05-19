import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Download, File, BookOpen, Globe, BookmarkPlus, Check } from "lucide-react";
import { useState } from "react";

export default function BrowserExtension() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [installing, setInstalling] = useState(false);

  const handleDownload = () => {
    // Start the installation/download process
    setInstalling(true);
    
    // Create a download link to the extension package
    const downloadUrl = '/api/extension/download';
    
    // Create a temporary link element
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', 'citeright-extension.zip');
    document.body.appendChild(link);
    
    // Trigger the download
    link.click();
    
    // Clean up
    document.body.removeChild(link);
    
    // Show success message after a short delay to simulate installation completion
    setTimeout(() => {
      setInstalling(false);
      toast({
        title: "Extension Downloaded!",
        description: "Install the extension by unzipping and following the instructions in the README file.",
        variant: "default",
      });
    }, 1500);
  };

  return (
    <div className="container mx-auto py-8 max-w-5xl">
      <div className="flex flex-col items-center text-center mb-10">
        <h1 className="text-3xl font-bold tracking-tight mb-3">CiteRight Browser Extension</h1>
        <p className="text-muted-foreground max-w-2xl">
          Save references directly from the web with a single click. The CiteRight extension makes legal research faster and more efficient.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Download Extension</CardTitle>
            <CardDescription>
              Get started with the CiteRight browser extension
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-8">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
              <Download className="h-12 w-12 text-primary" />
            </div>
            <div className="text-center mb-6">
              <h3 className="font-medium text-lg mb-2">One-Click Citation</h3>
              <p className="text-sm text-muted-foreground">
                Save legal references from any webpage with a single click. The extension automatically extracts metadata and formats citations according to NZLSG guidelines.
              </p>
            </div>
            <Button
              size="lg"
              className="w-full md:w-auto"
              onClick={handleDownload}
              disabled={installing}
            >
              {installing ? (
                <>
                  <span className="mr-2">Installing...</span>
                  <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Download Extension
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-background">
          <CardHeader>
            <CardTitle>Browser Compatibility</CardTitle>
            <CardDescription>
              Works with all major browsers
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center space-y-6 py-6">
            <div className="grid grid-cols-2 gap-4 w-full">
              <div className="flex items-center p-3 bg-background rounded-lg shadow-sm">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600">
                    <circle cx="12" cy="12" r="10"></circle>
                    <circle cx="12" cy="12" r="4"></circle>
                    <line x1="21.17" y1="8" x2="12" y2="8"></line>
                    <line x1="3.95" y1="6.06" x2="8.54" y2="14"></line>
                    <line x1="10.88" y1="21.94" x2="15.46" y2="14"></line>
                  </svg>
                </div>
                <div>
                  <h4 className="font-medium">Chrome</h4>
                  <p className="text-xs text-muted-foreground">v60+</p>
                </div>
              </div>
              
              <div className="flex items-center p-3 bg-background rounded-lg shadow-sm">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-600">
                    <circle cx="12" cy="12" r="10"></circle>
                    <circle cx="12" cy="12" r="4"></circle>
                  </svg>
                </div>
                <div>
                  <h4 className="font-medium">Firefox</h4>
                  <p className="text-xs text-muted-foreground">v55+</p>
                </div>
              </div>
              
              <div className="flex items-center p-3 bg-background rounded-lg shadow-sm">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                  </svg>
                </div>
                <div>
                  <h4 className="font-medium">Edge</h4>
                  <p className="text-xs text-muted-foreground">v79+</p>
                </div>
              </div>
              
              <div className="flex items-center p-3 bg-background rounded-lg shadow-sm">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-400">
                    <circle cx="12" cy="12" r="10"></circle>
                    <circle cx="12" cy="12" r="2"></circle>
                  </svg>
                </div>
                <div>
                  <h4 className="font-medium">Safari</h4>
                  <p className="text-xs text-muted-foreground">v14+</p>
                </div>
              </div>
            </div>
            
            <p className="text-sm text-center mt-4">
              {user?.isAuthenticated 
                ? "Your login information will sync automatically with the extension." 
                : "Sign in to your CiteRight account to sync your references."}
            </p>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-2xl font-bold mb-6">Features</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center">
              <BookmarkPlus className="h-5 w-5 mr-2 text-primary" />
              One-Click Saving
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Save and cite any web page with a single click. The extension automatically extracts metadata like title, author, and publication date.
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center">
              <BookOpen className="h-5 w-5 mr-2 text-primary" />
              NZLSG Compliant
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              All citations are formatted according to the New Zealand Law Style Guide, ensuring your references are always correctly formatted.
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center">
              <Globe className="h-5 w-5 mr-2 text-primary" />
              Works Everywhere
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Compatible with legal research sites, government databases, news sites, and any webpage containing citable content.
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center">
              <File className="h-5 w-5 mr-2 text-primary" />
              Automatic Sync
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              References saved through the extension automatically sync with your CiteRight account, making them available across all your devices.
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center">
              <Check className="h-5 w-5 mr-2 text-primary" />
              Citation Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Preview and edit your citation before saving to ensure accuracy. The extension offers suggestions for missing information.
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 text-primary">
                <path d="M2 12h10"></path>
                <path d="M9 4v16"></path>
                <path d="M12 9h10"></path>
                <path d="M19 4v16"></path>
              </svg>
              Customization
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Customize your citation format preferences and organize saved references into collections directly from the extension.
            </p>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-2xl font-bold mb-6">How It Works</h2>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row items-start gap-6 p-6 bg-muted rounded-lg">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground">
            1
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Install the Extension</h3>
            <p className="text-muted-foreground mb-3">
              Download and install the CiteRight browser extension from this page. The extension works with Chrome, Firefox, Edge, and Safari.
            </p>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row items-start gap-6 p-6 bg-muted rounded-lg">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground">
            2
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Log In to Your Account</h3>
            <p className="text-muted-foreground mb-3">
              Sign in to your CiteRight account through the extension. This ensures all your saved references sync with your account.
            </p>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row items-start gap-6 p-6 bg-muted rounded-lg">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground">
            3
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Browse to Any Page</h3>
            <p className="text-muted-foreground mb-3">
              Navigate to any webpage containing content you want to cite. The extension works with legal databases, news sites, journals, and more.
            </p>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row items-start gap-6 p-6 bg-muted rounded-lg">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground">
            4
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Save with One Click</h3>
            <p className="text-muted-foreground mb-3">
              Click the CiteRight icon in your browser toolbar. The extension will analyze the page, extract metadata, and generate a properly formatted citation.
            </p>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row items-start gap-6 p-6 bg-muted rounded-lg">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground">
            5
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Review and Save</h3>
            <p className="text-muted-foreground mb-3">
              Review the citation, make any necessary edits, and click "Save to CiteRight." The reference will be added to your account and available in your CiteRight dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}