import * as React from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  Book, 
  BookOpen, 
  FileText, 
  FilePlus, 
  Home, 
  LucideIcon,
  PlusCircle,
  PoundSterling
} from "lucide-react";

interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  description?: string;
}

const mainNav: NavItem[] = [
  {
    title: "Dashboard",
    href: "/",
    icon: Home,
    description: "Overview of your references and documents",
  },
  {
    title: "My References",
    href: "/my-references",
    icon: BookOpen,
    description: "View and manage your saved references",
  },
  {
    title: "New Reference",
    href: "/new-reference",
    icon: PlusCircle,
    description: "Create a new citation reference",
  },
  {
    title: "My Documents",
    href: "/my-documents",
    icon: FileText,
    description: "View and manage your documents",
  },
  {
    title: "Create Document",
    href: "/create-document",
    icon: FilePlus,
    description: "Create a new document with citations",
  },
  {
    title: "Guide",
    href: "/guide",
    icon: Book,
    description: "Guide to using the New Zealand Law Style Guide",
  },
  {
    title: "Pricing",
    href: "/pricing",
    icon: PoundSterling,
    description: "View pricing and subscription options",
  }
];

export function MainNav() {
  const [location] = useLocation();

  return (
    <nav className="flex items-center space-x-4 lg:space-x-6">
      {mainNav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "text-sm font-medium transition-colors hover:text-primary",
            location === item.href
              ? "text-primary"
              : "text-muted-foreground"
          )}
        >
          <div className="flex items-center">
            <item.icon className="mr-2 h-4 w-4" />
            <span>{item.title}</span>
          </div>
        </Link>
      ))}
    </nav>
  );
}