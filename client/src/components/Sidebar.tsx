import React from "react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { X, LogOut, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  PlusCircle, 
  List, 
  Download, 
  Book,
  Gavel, 
  Scroll, 
  Newspaper, 
  Globe,
  FileText,
  Chrome
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const [location, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();

  const isActive = (path: string) => {
    return location === path;
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    if (window.innerWidth < 768) {
      onClose();
    }
  };
  
  const handleLogout = () => {
    // Redirect to the server logout route
    window.location.href = "/api/logout";
  };

  return (
    <aside 
      className={cn(
        "bg-primary text-white w-full md:w-64 flex-shrink-0 md:sticky md:top-0 md:h-screen overflow-y-auto transition-all duration-300 z-50",
        open ? "fixed inset-0" : "hidden md:block"
      )}
    >
      {/* Logo and App Title */}
      <div className="p-4 border-b border-secondary flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="text-accent text-2xl" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>
          <h1 className="text-xl font-bold">CiteRight</h1>
        </div>
        <Button 
          variant="ghost"
          size="icon" 
          className="md:hidden text-white"
          onClick={onClose}
        >
          <X className="h-6 w-6" />
        </Button>
      </div>

      {/* Navigation Links */}
      <nav className="p-4">
        <ul className="space-y-2">
          <li>
            <button
              onClick={() => handleNavigation("/")}
              className={cn(
                "flex items-center w-full p-2 space-x-3 rounded-md",
                isActive("/") ? "bg-secondary" : "hover:bg-secondary"
              )}
            >
              <Home className="h-5 w-5" />
              <span>Dashboard</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => handleNavigation("/new-reference")}
              className={cn(
                "flex items-center w-full p-2 space-x-3 rounded-md",
                isActive("/new-reference") ? "bg-secondary" : "hover:bg-secondary"
              )}
            >
              <PlusCircle className="h-5 w-5" />
              <span>New Reference</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => handleNavigation("/my-references")}
              className={cn(
                "flex items-center w-full p-2 space-x-3 rounded-md",
                isActive("/my-references") ? "bg-secondary" : "hover:bg-secondary"
              )}
            >
              <List className="h-5 w-5" />
              <span>My References</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => handleNavigation("/export")}
              className={cn(
                "flex items-center w-full p-2 space-x-3 rounded-md",
                isActive("/export") ? "bg-secondary" : "hover:bg-secondary"
              )}
            >
              <Download className="h-5 w-5" />
              <span>Export</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => handleNavigation("/guide")}
              className={cn(
                "flex items-center w-full p-2 space-x-3 rounded-md",
                isActive("/guide") ? "bg-secondary" : "hover:bg-secondary"
              )}
            >
              <Book className="h-5 w-5" />
              <span>NZLSG Guide</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => handleNavigation("/extension")}
              className={cn(
                "flex items-center w-full p-2 space-x-3 rounded-md",
                isActive("/extension") ? "bg-secondary" : "hover:bg-secondary"
              )}
            >
              <Chrome className="h-5 w-5" />
              <span>Browser Extension</span>
              <Badge className="ml-1" variant="outline">New</Badge>
            </button>
          </li>
        </ul>
      </nav>

      {/* Reference Categories */}
      <div className="p-4 border-t border-secondary">
        <h2 className="text-sm font-semibold uppercase mb-3 text-neutral-dark">Reference Types</h2>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => handleNavigation("/my-references?type=case")}
              className="flex items-center w-full p-2 text-sm rounded-md hover:bg-secondary"
            >
              <Gavel className="h-4 w-4 mr-2" />
              <span>Cases</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => handleNavigation("/my-references?type=legislation")}
              className="flex items-center w-full p-2 text-sm rounded-md hover:bg-secondary"
            >
              <Scroll className="h-4 w-4 mr-2" />
              <span>Legislation</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => handleNavigation("/my-references?type=journal")}
              className="flex items-center w-full p-2 text-sm rounded-md hover:bg-secondary"
            >
              <Newspaper className="h-4 w-4 mr-2" />
              <span>Journals</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => handleNavigation("/my-references?type=book")}
              className="flex items-center w-full p-2 text-sm rounded-md hover:bg-secondary"
            >
              <Book className="h-4 w-4 mr-2" />
              <span>Books</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => handleNavigation("/my-references?type=web")}
              className="flex items-center w-full p-2 text-sm rounded-md hover:bg-secondary"
            >
              <Globe className="h-4 w-4 mr-2" />
              <span>Web Sources</span>
            </button>
          </li>
        </ul>
      </div>

      {/* Documents */}
      <div className="p-4 border-t border-secondary">
        <h2 className="text-sm font-semibold uppercase mb-3 text-neutral-dark">Documents</h2>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => handleNavigation("/create-document")}
              className="flex items-center w-full p-2 text-sm rounded-md hover:bg-secondary"
            >
              <FileText className="h-4 w-4 mr-2" />
              <span>Create Document</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => handleNavigation("/my-documents")}
              className="flex items-center w-full p-2 text-sm rounded-md hover:bg-secondary"
            >
              <List className="h-4 w-4 mr-2" />
              <span>My Documents</span>
            </button>
          </li>
        </ul>
      </div>

      {/* Account Actions */}
      <div className="p-4 border-t border-secondary mt-auto">
        <div className="mb-4">
          <button
            onClick={() => handleNavigation("/pricing")}
            className="flex items-center w-full p-2 rounded-md hover:bg-secondary"
          >
            <CreditCard className="h-5 w-5 mr-2" />
            <span>Subscription</span>
            {user?.subscription && (
              <Badge className="ml-auto" variant="outline">
                {user.subscription === "free" 
                  ? "Trial" 
                  : user.subscription === "admin" 
                    ? "Admin"
                    : user.subscription}
              </Badge>
            )}
          </button>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center w-full p-2 rounded-md bg-red-800 hover:bg-red-700 transition-colors"
        >
          <LogOut className="h-5 w-5 mr-2" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
