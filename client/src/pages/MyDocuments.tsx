import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, FileText, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function MyDocuments() {
  const [_, navigate] = useNavigate();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState<number | null>(null);

  const { data: documents, isLoading, refetch } = useQuery({
    queryKey: ["/api/documents"],
  });

  const handleDeleteDocument = async (id: number) => {
    setIsDeleting(id);
    try {
      const response = await apiRequest("DELETE", `/api/documents/${id}`);
      
      if (response.ok) {
        toast({
          title: "Document Deleted",
          description: "Your document has been successfully deleted."
        });
        refetch();
      } else {
        const error = await response.json();
        throw new Error(error.message || "Failed to delete document");
      }
    } catch (error) {
      console.error("Error deleting document:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "An error occurred while deleting your document."
      });
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My Documents</h1>
        <Button onClick={() => navigate("/create-document")}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Create Document
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : documents && documents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map((doc: any) => (
            <Card key={doc.id} className="flex flex-col h-full">
              <CardHeader>
                <CardTitle className="flex items-start">
                  <FileText className="h-5 w-5 mr-2 flex-shrink-0 text-primary" />
                  <span className="truncate">{doc.title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="text-sm text-muted-foreground mb-4">
                  Created: {new Date(doc.createdAt).toLocaleDateString()}
                </div>
                <p className="line-clamp-3 text-sm">
                  {doc.content.substring(0, 150)}
                  {doc.content.length > 150 ? "..." : ""}
                </p>
              </CardContent>
              <CardFooter className="border-t pt-4 flex justify-between">
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/edit-document/${doc.id}`}>
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Link>
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={() => handleDeleteDocument(doc.id)}
                  disabled={isDeleting === doc.id}
                >
                  {isDeleting === doc.id ? (
                    <div className="animate-spin h-4 w-4 border-2 border-background border-t-transparent rounded-full" />
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="bg-muted inline-flex p-4 rounded-full mb-4">
            <FileText className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No Documents Yet</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            You haven't created any documents yet. Start by creating your first document with references and citations.
          </p>
          <Button onClick={() => navigate("/create-document")}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Your First Document
          </Button>
        </div>
      )}
    </div>
  );
}