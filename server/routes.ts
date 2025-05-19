import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  ReferenceType,
  insertReferenceSchema,
  type InsertReference,
  type Reference,
  insertDocumentSchema,
  type InsertDocument,
  type Document,
} from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";
import { formatCitation as formatCitationFromModule } from "./citation";
import { validateReference, identifyCommonErrors } from "./citation-errors";
import { validateExtensionToken, extensionLogin, refreshExtensionToken, saveExtensionReference } from "./extension-routes";

export async function registerRoutes(app: Express): Promise<Server> {
  // API routes prefix
  const apiPrefix = "/api";
  
  // Error handler middleware
  const handleErrors = (fn: (req: Request, res: Response) => Promise<any>) => {
    return async (req: Request, res: Response) => {
      try {
        await fn(req, res);
      } catch (err) {
        if (err instanceof ZodError) {
          const validationError = fromZodError(err);
          res.status(400).json({ message: validationError.message });
        } else {
          console.error(err);
          res.status(500).json({ message: "Internal server error" });
        }
      }
    };
  };
  
  // Create example routes
  app.post(`${apiPrefix}/examples`, handleErrors(async (req, res) => {
    // Example Case citation using UK English spelling
    const exampleCase = {
      type: ReferenceType.CASE,
      title: "R v Smith",
      formattedCitation: "R v Smith [2024] EWHC 453 (QB)",
      sourceUrl: "https://example.com/case/2024/ewhc/453",
      notes: "Important case on procedural fairness in administrative law",
      metadata: {
        caseName: "R v Smith",
        year: "2024",
        court: "EWHC",
        caseNumber: "453",
        reportSeries: "QB",
        volumePage: "2 QB 76"
      }
    };

    // Example Legislation citation using UK English spelling (for NZ jurisdiction)
    const exampleLegislation = {
      type: ReferenceType.LEGISLATION,
      title: "Resource Management Act",
      formattedCitation: "Resource Management Act 1991 (NZ)",
      sourceUrl: "https://www.legislation.govt.nz/act/public/1991/0069/latest/DLM230265.html",
      notes: "Key environmental legislation in New Zealand",
      metadata: {
        name: "Resource Management Act",
        year: "1991",
        section: "s 5",
        jurisdiction: "NZ"
      }
    };

    // Example Journal citation using UK English spelling
    const exampleJournal = {
      type: ReferenceType.JOURNAL,
      title: "The Relevance of Customary Law in Modern Legal Systems",
      formattedCitation: "Jane Smith \"The Relevance of Customary Law in Modern Legal Systems\" (2023) 45 NZLJ 128",
      sourceUrl: "https://journals.example.com/nzlj/2023/45",
      notes: "Analyses the role of customary law in contemporary legal frameworks",
      metadata: {
        author: "Jane Smith",
        articleTitle: "The Relevance of Customary Law in Modern Legal Systems",
        journalName: "New Zealand Law Journal",
        year: "2023",
        volume: "45",
        startPage: "128",
        endPage: "142"
      }
    };

    // Create the examples
    try {
      const savedCase = await storage.createReference(exampleCase);
      const savedLegislation = await storage.createReference(exampleLegislation);
      const savedJournal = await storage.createReference(exampleJournal);
      
      res.status(201).json({
        message: "Example citations created successfully",
        examples: [savedCase, savedLegislation, savedJournal]
      });
    } catch (error) {
      console.error("Error creating example citations:", error);
      res.status(500).json({ message: "Failed to create example citations" });
    }
  }));

  // GET /api/references - Get all references
  app.get(`${apiPrefix}/references`, handleErrors(async (req, res) => {
    const references = await storage.getAllReferences();
    res.json(references);
  }));

  // GET /api/references/:id - Get a specific reference
  app.get(`${apiPrefix}/references/:id`, handleErrors(async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const reference = await storage.getReference(id);
    if (!reference) {
      return res.status(404).json({ message: "Reference not found" });
    }
    res.json(reference);
  }));

  // POST /api/references - Create a new reference
  app.post(`${apiPrefix}/references`, handleErrors(async (req, res) => {
    try {
      console.log("Received reference data:", JSON.stringify(req.body, null, 2));
      
      // Simplify the data handling - no need for complex validation at this point
      // since we're implementing a workaround for database schema differences
      const reference = req.body;
      
      // Create the reference using our updated storage implementation
      const createdReference = await storage.createReference(reference);
      res.status(201).json(createdReference);
    } catch (error) {
      console.error("Error creating reference:", error);
      throw error;
    }
  }));

  // PUT /api/references/:id - Update a reference
  app.put(`${apiPrefix}/references/:id`, handleErrors(async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const reference = insertReferenceSchema.parse(req.body);
    const formattedCitation = formatCitation(reference);
    const updatedReferenceData = {
      ...reference,
      formattedCitation
    };
    const updatedReference = await storage.updateReference(id, updatedReferenceData);
    if (!updatedReference) {
      return res.status(404).json({ message: "Reference not found" });
    }
    res.json(updatedReference);
  }));

  // DELETE /api/references/:id - Delete a reference
  app.delete(`${apiPrefix}/references/:id`, handleErrors(async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const success = await storage.deleteReference(id);
    if (!success) {
      return res.status(404).json({ message: "Reference not found" });
    }
    res.status(204).send();
  }));

  // Document routes
  
  // GET /api/documents - Get all documents
  app.get(`${apiPrefix}/documents`, handleErrors(async (req, res) => {
    // For now, we'll just get documents without user authentication
    // In a real implementation, we'd get the user ID from the session
    const documents = await storage.getAllDocuments("user1");
    res.json(documents);
  }));

  // GET /api/documents/:id - Get a specific document
  app.get(`${apiPrefix}/documents/:id`, handleErrors(async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const document = await storage.getDocument(id);
    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }
    res.json(document);
  }));

  // POST /api/documents - Create a new document
  app.post(`${apiPrefix}/documents`, handleErrors(async (req, res) => {
    const document = insertDocumentSchema.parse(req.body);
    // For now, we'll just create documents without user authentication
    // In a real implementation, we'd get the user ID from the session
    const newDocument = {
      ...document,
      userId: "user1"
    };
    const createdDocument = await storage.createDocument(newDocument);
    res.status(201).json(createdDocument);
  }));

  // PUT /api/documents/:id - Update a document
  app.put(`${apiPrefix}/documents/:id`, handleErrors(async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const document = insertDocumentSchema.parse(req.body);
    const updatedDocument = await storage.updateDocument(id, document);
    if (!updatedDocument) {
      return res.status(404).json({ message: "Document not found" });
    }
    res.json(updatedDocument);
  }));

  // DELETE /api/documents/:id - Delete a document
  app.delete(`${apiPrefix}/documents/:id`, handleErrors(async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const success = await storage.deleteDocument(id);
    if (!success) {
      return res.status(404).json({ message: "Document not found" });
    }
    res.status(204).send();
  }));

  // POST /api/check-citation - Check a citation for errors
  app.post(`${apiPrefix}/check-citation`, handleErrors(async (req, res) => {
    const { referenceType, citation, metadata } = req.body;
    
    if (!referenceType || !citation) {
      return res.status(400).json({ 
        message: "Reference type and citation are required"
      });
    }
    
    // First validate the metadata fields
    const validationResult = validateReference(referenceType, metadata);
    
    // Then check the citation format for common errors
    const citationErrors = identifyCommonErrors(referenceType, citation);
    
    // Return validation results and citation format errors
    res.json({
      success: validationResult.success && citationErrors.length === 0,
      validationErrors: !validationResult.success ? validationResult.errors : {},
      citationErrors
    });
  }));

  // Auth endpoint to get current user status
  app.get(`${apiPrefix}/auth/user`, handleErrors(async (req, res) => {
    // For demo purposes, always return an authenticated user
    // In a production app, we would check req.isAuthenticated()
    const mockUser = {
      id: "1",
      firstName: "Demo",
      lastName: "User",
      email: "demo@example.com",
      isAuthenticated: true,
      subscription: "free",
      subscriptionExpiryDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
      isStudent: false,
      isAdmin: false,
      studentId: null,
      school: null,
      studentVerified: false
    };
    
    res.json(mockUser);
  }));
  
  // Student verification endpoint
  app.post(`${apiPrefix}/verify-student`, handleErrors(async (req, res) => {
    const { studentId, school } = req.body;
    
    if (!studentId || !school) {
      return res.status(400).json({ message: "Student ID and school are required" });
    }
    
    // In a real implementation, this would verify against a database
    // For this demo, we'll always approve
    
    // Return success with discount information
    res.json({ 
      success: true, 
      message: "Student status verified. You now qualify for a 15% discount!",
      discount: 15,
      studentVerified: true
    });
  }));
  
  // Update subscription endpoint
  app.post(`${apiPrefix}/update-subscription`, handleErrors(async (req, res) => {
    const { subscriptionType } = req.body;
    
    if (!subscriptionType || !["free", "monthly", "annual", "student"].includes(subscriptionType)) {
      return res.status(400).json({ message: "Invalid subscription type" });
    }
    
    // Calculate subscription expiry date
    let expiryDate = new Date();
    let basePrice = 0;
    let discountedPrice = 0;
    
    switch (subscriptionType) {
      case "free":
        expiryDate.setDate(expiryDate.getDate() + 20); // 20 days trial
        basePrice = 0;
        discountedPrice = 0;
        break;
      case "monthly":
        expiryDate.setMonth(expiryDate.getMonth() + 1); // 1 month
        basePrice = 8;
        discountedPrice = 6.80; // 15% discount
        break;
      case "annual":
        expiryDate.setFullYear(expiryDate.getFullYear() + 1); // 1 year
        basePrice = 58;
        discountedPrice = 49.30; // 15% discount
        break;
      case "student":
        expiryDate.setMonth(expiryDate.getMonth() + 1); // 1 month
        basePrice = 8;
        discountedPrice = 6.80; // 15% discount
        break;
    }
    
    // In a real implementation, this would update the user in the database
    res.json({
      success: true,
      message: `Subscription updated to ${subscriptionType}`,
      subscription: subscriptionType,
      expiryDate,
      basePrice,
      discountedPrice
    });
  }));

  // Extension API endpoints
  
  // POST /api/auth/extension-login - Handle extension login
  app.post(`${apiPrefix}/auth/extension-login`, handleErrors(async (req, res) => {
    await extensionLogin(req, res);
  }));
  
  // POST /api/auth/validate-token - Validate extension token
  app.post(`${apiPrefix}/auth/validate-token`, handleErrors(async (req, res) => {
    await validateExtensionToken(req, res);
  }));
  
  // POST /api/auth/refresh-token - Refresh extension token
  app.post(`${apiPrefix}/auth/refresh-token`, handleErrors(async (req, res) => {
    await refreshExtensionToken(req, res);
  }));
  
  // POST /api/references/extension - Save reference from extension
  app.post(`${apiPrefix}/references/extension`, handleErrors(async (req, res) => {
    await saveExtensionReference(req, res);
  }));
  
  // GET /api/extension/download - Download the extension package
  app.get(`${apiPrefix}/extension/download`, (req, res) => {
    const extensionPath = './extension/dist/citeright-extension.zip';
    res.download(extensionPath, 'citeright-extension.zip', (err) => {
      if (err) {
        console.error("Error downloading extension:", err);
        res.status(500).json({ message: "Error downloading extension" });
      }
    });
  });
  
  // GET /api/stats - Get statistics
  app.get(`${apiPrefix}/stats`, handleErrors(async (req, res) => {
    const references = await storage.getAllReferences();
    const totalReferences = references.length;
    
    // Count references created in the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentReferences = references.filter(ref => {
      // Handle null created_at dates
      if (!ref.createdAt) return false;
      const createdAt = new Date(ref.createdAt);
      return createdAt > thirtyDaysAgo;
    }).length;
    
    // Count references by type
    const referencesByType = references.reduce<Record<string, number>>((acc, ref) => {
      acc[ref.type] = (acc[ref.type] || 0) + 1;
      return acc;
    }, {});
    
    res.json({
      totalReferences,
      recentReferences,
      exportedReferences: 0, // Placeholder for now
      referencesByType
    });
  }));

  const httpServer = createServer(app);
  return httpServer;
}

// Simplified citation formatting for the API - delegates to citation.ts
function formatCitation(reference: any): string {
  return formatCitationFromModule(reference);
}