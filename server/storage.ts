import { users, type User, type UpsertUser, references, type Reference, type InsertReference, documents, type Document, type InsertDocument } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { formatCitation } from "./citation";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserSubscription(userId: string, subscriptionData: { 
    subscriptionType: string; 
    subscriptionExpiresAt: Date 
  }): Promise<User>;
  updateStudentStatus(userId: string, studentData: {
    isStudent: boolean;
    studentId: string;
    school: string;
    studentVerified: boolean;
  }): Promise<User>;
  updateAdminStatus(userId: string, isAdmin: boolean): Promise<User>;
  
  // Reference methods
  getAllReferences(userId?: string): Promise<Reference[]>;
  getReference(id: number): Promise<Reference | undefined>;
  createReference(reference: InsertReference): Promise<Reference>;
  updateReference(id: number, reference: InsertReference): Promise<Reference | undefined>;
  deleteReference(id: number): Promise<boolean>;
  
  // Document methods
  getAllDocuments(userId: string): Promise<Document[]>;
  getDocument(id: number): Promise<Document | undefined>;
  createDocument(document: InsertDocument): Promise<Document>;
  updateDocument(id: number, document: Partial<InsertDocument>): Promise<Document | undefined>;
  deleteDocument(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // Set default trial period (20 days free) for new users
    const now = new Date();
    const trialEndDate = new Date(now);
    trialEndDate.setDate(now.getDate() + 20);
    
    // Add default subscription data if not provided
    const userWithDefaults = {
      ...userData,
      subscription: userData.subscription || 'free',
      subscriptionExpiryDate: userData.subscriptionExpiryDate || trialEndDate,
    };
    
    const [user] = await db
      .insert(users)
      .values(userWithDefaults)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userWithDefaults,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }
  
  async updateUserSubscription(userId: string, subscriptionData: { 
    subscriptionType: string; 
    subscriptionExpiresAt: Date 
  }): Promise<User> {
    // Update user's subscription information
    const [updatedUser] = await db
      .update(users)
      .set({
        subscription: subscriptionData.subscriptionType as any, // Cast to enum type
        subscriptionExpiryDate: subscriptionData.subscriptionExpiresAt,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    
    return updatedUser;
  }
  
  async updateStudentStatus(userId: string, studentData: {
    isStudent: boolean;
    studentId: string;
    school: string;
    studentVerified: boolean;
  }): Promise<User> {
    // Update student verification information
    const [updatedUser] = await db
      .update(users)
      .set({
        isStudent: studentData.isStudent,
        studentId: studentData.studentId,
        school: studentData.school,
        studentVerified: studentData.studentVerified,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    
    return updatedUser;
  }
  
  async updateAdminStatus(userId: string, isAdmin: boolean): Promise<User> {
    // Update admin status and set appropriate subscription
    const [updatedUser] = await db
      .update(users)
      .set({
        isAdmin: isAdmin,
        // If user is now an admin, set subscription to admin type with no expiry
        ...(isAdmin ? {
          subscription: "admin" as any, // Cast to enum type
          subscriptionExpiryDate: null, // No expiry for admins
        } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    
    return updatedUser;
  }

  // Reference methods
  async getAllReferences(userId?: string): Promise<Reference[]> {
    try {
      // Use Drizzle ORM to avoid SQL syntax issues with 'references' being a reserved keyword
      const results = await db.select({
        id: references.id,
        type: references.type,
        title: references.title,
        formattedCitation: references.formattedCitation,
        sourceUrl: references.sourceUrl,
        notes: references.notes,
        metadata: references.metadata,
        createdAt: references.createdAt
      }).from(references).orderBy(desc(references.createdAt));
      
      // Fill in missing fields expected by our model
      return results.map(ref => ({
        ...ref,
        updatedAt: ref.createdAt,
        userId: "1"
      })) as Reference[];
    } catch (error) {
      console.error("Error in getAllReferences:", error);
      return [];
    }
  }

  async getReference(id: number): Promise<Reference | undefined> {
    try {
      // Use Drizzle ORM to avoid SQL syntax issues with 'references' being a reserved keyword
      const [ref] = await db.select({
        id: references.id,
        type: references.type,
        title: references.title,
        formattedCitation: references.formattedCitation,
        sourceUrl: references.sourceUrl,
        notes: references.notes,
        metadata: references.metadata,
        createdAt: references.createdAt
      }).from(references).where(eq(references.id, id));
      
      if (!ref) return undefined;
      
      // Fill in missing fields expected by our model
      return {
        ...ref,
        updatedAt: ref.createdAt,
        userId: "1"
      } as Reference;
    } catch (error) {
      console.error("Error in getReference:", error);
      return undefined;
    }
  }

  async createReference(insertReference: InsertReference): Promise<Reference> {
    try {
      // First, generate the formatted citation if not provided
      const citation = insertReference.formattedCitation || formatCitation({
        ...insertReference,
        id: 0,
        createdAt: new Date()
      });

      // Use a simplified approach - only include fields that exist in the database
      const [insertedReference] = await db.insert(references).values({
        type: insertReference.type,
        title: insertReference.title,
        formattedCitation: citation,
        sourceUrl: insertReference.sourceUrl || null,
        notes: insertReference.notes || null,
        metadata: insertReference.metadata || {}
      }).returning();

      if (!insertedReference) {
        throw new Error("Failed to create reference");
      }

      // Return with virtual fields added for UI compatibility
      return {
        ...insertedReference,
        updatedAt: insertedReference.createdAt,
        userId: "1"
      };
    } catch (error) {
      console.error("Error creating reference:", error);
      throw error;
    }
  }

  async updateReference(id: number, updateReference: InsertReference): Promise<Reference | undefined> {
    try {
      const existing = await this.getReference(id);
      if (!existing) {
        return undefined;
      }
      
      // Generate new citation if metadata has changed
      const formattedCitation = formatCitation({
        ...existing,
        ...updateReference
      });

      // Only include fields that actually exist in the database
      const updateData = {
        type: updateReference.type,
        title: updateReference.title,
        formattedCitation,
        sourceUrl: updateReference.sourceUrl || null,
        notes: updateReference.notes || null,
        metadata: updateReference.metadata || {}
        // No updatedAt field in the database
      };

      const [updated] = await db
        .update(references)
        .set(updateData)
        .where(eq(references.id, id))
        .returning();
      
      // Add missing fields that are expected by the Reference type
      return {
        ...updated,
        updatedAt: updated.createdAt, // Use createdAt as updatedAt
        userId: "1" // Default userId
      } as Reference;
    } catch (error) {
      console.error("Error in updateReference:", error);
      return undefined;
    }
  }

  async deleteReference(id: number): Promise<boolean> {
    const result = await db
      .delete(references)
      .where(eq(references.id, id))
      .returning({ id: references.id });
    
    return result.length > 0;
  }

  // Document methods
  async getAllDocuments(userId: string): Promise<Document[]> {
    return await db.select()
      .from(documents)
      .where(eq(documents.userId, userId))
      .orderBy(desc(documents.updatedAt));
  }

  async getDocument(id: number): Promise<Document | undefined> {
    const [document] = await db.select().from(documents).where(eq(documents.id, id));
    return document || undefined;
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const [document] = await db
      .insert(documents)
      .values({
        ...insertDocument,
      })
      .returning();
    
    return document;
  }

  async updateDocument(id: number, updateDocument: Partial<InsertDocument>): Promise<Document | undefined> {
    const existing = await this.getDocument(id);
    if (!existing) {
      return undefined;
    }
    
    const [updated] = await db
      .update(documents)
      .set({
        ...updateDocument,
        updatedAt: new Date(),
      })
      .where(eq(documents.id, id))
      .returning();
    
    return updated;
  }

  async deleteDocument(id: number): Promise<boolean> {
    const result = await db
      .delete(documents)
      .where(eq(documents.id, id))
      .returning({ id: documents.id });
    
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
