import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import { z } from "zod";
import { ReferenceType, insertReferenceSchema } from "@shared/schema";

// Secret for JWT signing (should be in environment variables in production)
const JWT_SECRET = process.env.JWT_SECRET || "citeright-extension-secret";

// Extension login validation schema
const extensionLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

// Validate extension token
export const validateExtensionToken = async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ valid: false, message: "No token provided" });
    }
    
    const token = authHeader.split(' ')[1];
    
    // Verify token
    jwt.verify(token, JWT_SECRET, async (err: any, decoded: any) => {
      if (err) {
        return res.status(401).json({ valid: false, message: "Invalid token" });
      }
      
      // Check if user exists
      const userId = decoded.userId;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(401).json({ valid: false, message: "User not found" });
      }
      
      return res.json({ valid: true, userId });
    });
  } catch (error) {
    console.error("Token validation error:", error);
    return res.status(500).json({ valid: false, message: "Internal server error" });
  }
};

// Extension login
export const extensionLogin = async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validationResult = extensionLoginSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({ message: "Invalid login data" });
    }
    
    const { email, password } = validationResult.data;
    
    // In a real implementation, we would verify the password
    // For demo purposes, we'll just check if the user exists
    const user = await storage.getUserByEmail(email);
    
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    // Create a token valid for 7 days
    const token = jwt.sign(
      { userId: user.id },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    return res.json({
      token,
      userId: user.id
    });
  } catch (error) {
    console.error("Extension login error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Refresh extension token
export const refreshExtensionToken = async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: "No token provided" });
    }
    
    const token = authHeader.split(' ')[1];
    
    // Verify token
    jwt.verify(token, JWT_SECRET, async (err: any, decoded: any) => {
      if (err) {
        // Allow refresh if token is expired but not for other errors
        if (err.name !== 'TokenExpiredError') {
          return res.status(401).json({ message: "Invalid token" });
        }
      }
      
      // Check if user exists
      const userId = decoded.userId || req.body.userId;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }
      
      // Create a new token valid for 7 days
      const newToken = jwt.sign(
        { userId: user.id },
        JWT_SECRET,
        { expiresIn: '7d' }
      );
      
      return res.json({ token: newToken });
    });
  } catch (error) {
    console.error("Token refresh error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Save reference from extension
export const saveExtensionReference = async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: "No token provided" });
    }
    
    const token = authHeader.split(' ')[1];
    
    // Verify token
    jwt.verify(token, JWT_SECRET, async (err: any, decoded: any) => {
      if (err) {
        return res.status(401).json({ message: "Invalid token" });
      }
      
      // Check if user exists
      const userId = decoded.userId;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }
      
      // Process the reference data
      const { reference } = req.body;
      
      if (!reference || !reference.type) {
        return res.status(400).json({ message: "Invalid reference data" });
      }
      
      // Transform web reference data to proper format
      let referenceData: any = {
        userId: user.id,
        type: ReferenceType.WEB,
        metadata: {}
      };
      
      if (reference.type === 'web') {
        referenceData.metadata = {
          title: reference.title || '',
          url: reference.url || '',
          author: reference.authors || '',
          siteName: reference.publication || '',
          accessDate: reference.dateAccessed || new Date().toISOString().split('T')[0]
        };
      } else {
        // For other reference types, validate with the schema
        try {
          referenceData.type = reference.type;
          referenceData.metadata = reference.metadata;
          
          // Validate with the schema
          const validationResult = insertReferenceSchema.safeParse(referenceData);
          
          if (!validationResult.success) {
            return res.status(400).json({ 
              message: "Invalid reference data",
              errors: validationResult.error.format()
            });
          }
        } catch (error) {
          return res.status(400).json({ message: "Invalid reference format" });
        }
      }
      
      // Create the reference
      const savedReference = await storage.createReference(referenceData);
      
      return res.status(201).json({
        id: savedReference.id,
        message: "Reference saved successfully"
      });
    });
  } catch (error) {
    console.error("Save reference error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};