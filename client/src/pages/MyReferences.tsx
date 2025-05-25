import { useQuery, useMutation } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import SearchAndFilter from "@/components/SearchAndFilter";
import ReferenceCard from "@/components/ReferenceCard";
import { BookIcon, PlusCircleIcon } from "lucide-react";
import { useState } from "react";
import { Reference, ReferenceType } from "@shared/schema";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export default function MyReferences() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const { toast } = useToast();

  // Fetch references
  const { data: references, isLoading } = useQuery<Reference[]>({
    queryKey: ["/api/references"],
  });

  // Delete reference mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/references/${id}`);
      return id;
    },
    onSuccess: () => {
      toast({
        title: "Reference deleted",
        description: "The reference has been deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/references"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to delete reference: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Filter references based on search and type
  const filteredReferences =
    references?.filter((ref) => {
      const matchesSearch =
        searchQuery === "" ||
        ref.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ref.formattedCitation.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType = typeFilter === "" || ref.type === typeFilter;

      return matchesSearch && matchesType;
    }) || [];

  // Pagination
  const totalPages = Math.ceil(filteredReferences.length / itemsPerPage);
  const paginatedReferences = filteredReferences.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  // Handle search and filter
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page on new search
  };

  const handleFilterChange = (type: string) => {
    setTypeFilter(type);
    setCurrentPage(1); // Reset to first page on new filter
  };

  // Handle reference deletion
  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this reference?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-primary mb-2">
          My References
        </h1>
        <p className="text-secondary">
          Manage and organize your saved citations
        </p>
      </div>

      {/* Actions Bar */}
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Button
            className="bg-accent text-white hover:bg-accent/90"
            onClick={() => navigate("/new-reference")}
          >
            <PlusCircleIcon className="mr-2 h-4 w-4" /> Add New Reference
          </Button>
        </div>

        <div className="text-sm text-secondary">
          {!isLoading &&
            `Showing ${filteredReferences.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} - 
            ${Math.min(currentPage * itemsPerPage, filteredReferences.length)} 
            of ${filteredReferences.length} references`}
        </div>
      </div>

      {/* Search and Filter */}
      <SearchAndFilter
        onSearch={handleSearch}
        onFilterChange={handleFilterChange}
        searchValue={searchQuery}
        typeValue={typeFilter}
      />

      {/* Reference Cards */}
      <div className="space-y-4 mt-4">
        {isLoading ? (
          <>
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </>
        ) : paginatedReferences.length > 0 ? (
          paginatedReferences.map((reference) => (
            <ReferenceCard
              key={reference.id}
              reference={reference}
              onDelete={() => handleDelete(reference.id)}
              onEdit={() => navigate(`/edit-reference/${reference.id}`)}
            />
          ))
        ) : (
          <div className="text-center py-8 bg-white rounded-lg shadow-md">
            <BookIcon className="mx-auto h-12 w-12 text-neutral-dark" />
            <h3 className="mt-2 text-lg font-semibold">No references found</h3>
            <p className="text-secondary mt-1">
              {searchQuery || typeFilter
                ? "Try adjusting your search or filter criteria"
                : "Create your first reference to get started"}
            </p>
            {!searchQuery && !typeFilter && (
              <Button
                className="mt-4 bg-accent text-white hover:bg-accent/90"
                onClick={() => navigate("/new-reference")}
              >
                <PlusCircleIcon className="mr-2 h-4 w-4" /> Create New Reference
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  className={
                    currentPage === 1 ? "pointer-events-none opacity-50" : ""
                  }
                />
              </PaginationItem>

              {Array.from({ length: Math.min(totalPages, 5) }).map(
                (_, index) => {
                  // Show first page, last page, current page, and pages adjacent to current
                  let pageToShow = index + 1;

                  if (totalPages > 5) {
                    if (currentPage <= 3) {
                      // Near start
                      pageToShow = index + 1;
                      if (index === 4) pageToShow = totalPages;
                    } else if (currentPage >= totalPages - 2) {
                      // Near end
                      pageToShow = index === 0 ? 1 : totalPages - 4 + index;
                    } else {
                      // Middle
                      pageToShow =
                        index === 0
                          ? 1
                          : index === 4
                            ? totalPages
                            : currentPage + index - 2;
                    }

                    // Add ellipsis
                    if (
                      (index === 1 && pageToShow !== 2) ||
                      (index === 3 && pageToShow !== totalPages - 1)
                    ) {
                      return (
                        <PaginationItem key={`ellipsis-${index}`}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      );
                    }
                  }

                  return (
                    <PaginationItem key={pageToShow}>
                      <PaginationLink
                        onClick={() => setCurrentPage(pageToShow)}
                        isActive={currentPage === pageToShow}
                      >
                        {pageToShow}
                      </PaginationLink>
                    </PaginationItem>
                  );
                },
              )}

              <PaginationItem>
                <PaginationNext
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : ""
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
