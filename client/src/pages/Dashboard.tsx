import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import StatsCard from "@/components/StatsCard";
import QuickActionCard from "@/components/QuickActionCard";
import ResourceCard from "@/components/ResourceCard";
import SearchAndFilter from "@/components/SearchAndFilter";
import ReferenceCard from "@/components/ReferenceCard";
import SubscriptionStatus from "@/components/SubscriptionStatus";
import { BookIcon, PlusCircleIcon, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { ReferenceType, Reference } from "@shared/schema";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function Dashboard() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  
  // Fetch statistics
  const { data: stats, isLoading: isLoadingStats } = useQuery({
    queryKey: ['/api/stats'],
  });
  
  // Fetch references
  const { data: references, isLoading: isLoadingReferences } = useQuery<Reference[]>({
    queryKey: ['/api/references'],
  });

  return (
    <div>
      {/* Dashboard Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-primary mb-2">
          Welcome to CiteRight{user?.firstName ? `, ${user.firstName}` : ''}
        </h1>
        <p className="text-secondary">Manage your legal references with NZLSG formatting</p>
      </div>

      {/* Subscription Status */}
      <div className="mb-8">
        <SubscriptionStatus />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {isLoadingStats ? (
          <>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </>
        ) : (
          <>
            <StatsCard 
              title="Total References" 
              value={stats?.totalReferences || 0} 
              icon="bookmark" 
              color="accent"
            />
            <StatsCard 
              title="Recent Citations" 
              value={stats?.recentReferences || 0} 
              icon="clock" 
              color="success"
            />
            <StatsCard 
              title="Exported" 
              value={stats?.exported || 0} 
              icon="file-export" 
              color="secondary"
            />
          </>
        )}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <QuickActionCard
            title="Add New Reference"
            description="Create a new citation from a URL or text source"
            icon={<PlusCircleIcon className="mr-2 h-4 w-4" />}
            buttonText="Create New"
            buttonColor="accent"
            onClick={() => navigate("/new-reference")}
          />
          <QuickActionCard
            title="Export References"
            description="Export your citations in various formats"
            icon={<Download className="mr-2 h-4 w-4" />}
            buttonText="Export"
            buttonColor="secondary"
            onClick={() => navigate("/export")}
          />
        </div>
      </div>

      {/* Recent References */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Recent References</h2>
          <a 
            href="#" 
            className="text-accent hover:underline text-sm"
            onClick={(e) => {
              e.preventDefault();
              navigate("/my-references");
            }}
          >
            View All
          </a>
        </div>

        {/* Search and Filter */}
        <SearchAndFilter />

        {/* Reference Cards */}
        <div className="space-y-4 mt-4">
          {isLoadingReferences ? (
            <>
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-48 w-full" />
            </>
          ) : references && references.length > 0 ? (
            references.slice(0, 3).map((reference) => (
              <ReferenceCard key={reference.id} reference={reference} />
            ))
          ) : (
            <div className="text-center py-8 bg-white rounded-lg shadow-md">
              <BookIcon className="mx-auto h-12 w-12 text-neutral-dark" />
              <h3 className="mt-2 text-lg font-semibold">No references yet</h3>
              <p className="text-secondary mt-1">Create your first reference to get started</p>
              <button 
                className="mt-4 bg-accent text-white py-2 px-4 rounded-md hover:bg-accent/90 transition-colors"
                onClick={() => navigate("/new-reference")}
              >
                <PlusCircleIcon className="inline mr-2 h-4 w-4" />
                Create New Reference
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Featured Resources Section */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Reference Resources</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ResourceCard 
            title="NZLSG Style Guide"
            description="Access the official New Zealand Law Style Guide for comprehensive citation rules."
            imageUrl="https://images.unsplash.com/photo-1589829085413-56de8ae18c73?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
            altText="Legal reference books"
            buttonText="Open Guide"
            buttonLink="https://lawfoundation.org.nz/style-guide2019/index.html"
            external={true}
          />
          <ResourceCard 
            title="Citation Tutorials"
            description="Learn how to properly format citations for different source types."
            imageUrl="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"
            altText="Legal documents with citations"
            buttonText="Watch Tutorials"
            buttonLink="/guide"
            external={false}
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-12 text-center text-sm text-secondary">
        <p>CiteRight - NZLSG Citation Generator &copy; {new Date().getFullYear()}</p>
        <p className="mt-1">
          <a href="#" className="hover:text-accent">Privacy Policy</a> | 
          <a href="#" className="hover:text-accent">Terms of Service</a> | 
          <a href="#" className="hover:text-accent">Contact</a>
        </p>
      </footer>
    </div>
  );
}
