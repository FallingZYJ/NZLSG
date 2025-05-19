import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertReferenceSchema, 
  Reference, 
  ReferenceType, 
  caseSchema, 
  legislationSchema, 
  journalSchema, 
  bookSchema, 
  webSourceSchema 
} from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";
import { formatCitation as formatCitationFromModule } from "./citation";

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
    // Validate against the schema based on reference type
    let referenceData;
    
    switch (req.body.type) {
      case ReferenceType.CASE:
        referenceData = caseSchema.parse(req.body);
        break;
      case ReferenceType.LEGISLATION:
        referenceData = legislationSchema.parse(req.body);
        break;
      case ReferenceType.JOURNAL:
        referenceData = journalSchema.parse(req.body);
        break;
      case ReferenceType.BOOK:
        referenceData = bookSchema.parse(req.body);
        break;
      case ReferenceType.WEB:
        referenceData = webSourceSchema.parse(req.body);
        break;
      default:
        return res.status(400).json({ message: "Invalid reference type" });
    }

    // Generate the formatted citation
    const formattedCitation = formatCitation(referenceData);

    // Create reference with formatted citation
    const reference = await storage.createReference({
      ...referenceData,
      formattedCitation
    });

    res.status(201).json(reference);
  }));

  // PUT /api/references/:id - Update a reference
  app.put(`${apiPrefix}/references/:id`, handleErrors(async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    // Validate schema based on reference type
    let referenceData;
    
    switch (req.body.type) {
      case ReferenceType.CASE:
        referenceData = caseSchema.parse(req.body);
        break;
      case ReferenceType.LEGISLATION:
        referenceData = legislationSchema.parse(req.body);
        break;
      case ReferenceType.JOURNAL:
        referenceData = journalSchema.parse(req.body);
        break;
      case ReferenceType.BOOK:
        referenceData = bookSchema.parse(req.body);
        break;
      case ReferenceType.WEB:
        referenceData = webSourceSchema.parse(req.body);
        break;
      default:
        return res.status(400).json({ message: "Invalid reference type" });
    }

    // Generate the formatted citation
    const formattedCitation = formatCitation(referenceData);
    
    // Update reference with formatted citation
    const updatedReference = await storage.updateReference(id, {
      ...referenceData,
      formattedCitation
    });
    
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

    const deleted = await storage.deleteReference(id);
    if (!deleted) {
      return res.status(404).json({ message: "Reference not found" });
    }

    res.status(204).send();
  }));

  // GET /api/stats - Get reference statistics
  app.get(`${apiPrefix}/stats`, handleErrors(async (req, res) => {
    const references = await storage.getAllReferences();
    
    // Calculate statistics
    const totalReferences = references.length;
    
    // Recent references (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentReferences = references.filter(ref => {
      const createdAt = new Date(ref.createdAt);
      return createdAt >= sevenDaysAgo;
    }).length;
    
    // Mock exported data for now as we don't track exports
    const exported = Math.min(Math.floor(totalReferences * 0.5), totalReferences);
    
    res.json({
      totalReferences,
      recentReferences,
      exported
    });
  }));

  // Mock route to extract metadata from URL (would normally use a real scraper)
  app.post(`${apiPrefix}/extract`, handleErrors(async (req, res) => {
    const { url } = req.body;
    
    if (!url) {
      return res.status(400).json({ message: "URL is required" });
    }
    
    // In a real implementation, this would scrape the URL and extract metadata
    // For this demo, we return empty data that the user will need to fill in
    res.json({
      title: "",
      type: "",
      metadata: {}
    });
  }));

  const httpServer = createServer(app);

  return httpServer;
}

// Use the imported citation formatter
function formatCitation(reference: any): string {
  if (reference.formattedCitation) {
    return reference.formattedCitation;
  }
  return formatCitationFromModule(reference);
}
