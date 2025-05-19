import { users, type User, type InsertUser, references, type Reference, type InsertReference } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { formatCitation } from "./citation";

export interface IStorage {
  // User methods (from original file)
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Reference methods
  getAllReferences(): Promise<Reference[]>;
  getReference(id: number): Promise<Reference | undefined>;
  createReference(reference: InsertReference): Promise<Reference>;
  updateReference(id: number, reference: InsertReference): Promise<Reference | undefined>;
  deleteReference(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllReferences(): Promise<Reference[]> {
    return await db.select().from(references).orderBy(desc(references.createdAt));
  }

  async getReference(id: number): Promise<Reference | undefined> {
    const [reference] = await db.select().from(references).where(eq(references.id, id));
    return reference || undefined;
  }

  async createReference(insertReference: InsertReference): Promise<Reference> {
    // Generate citation
    const formattedCitation = formatCitation({
      ...insertReference,
      id: 0, // Temporary ID for citation generation
      createdAt: new Date()
    });

    // Insert with generated citation
    const [reference] = await db
      .insert(references)
      .values({
        ...insertReference,
        formattedCitation,
        sourceUrl: insertReference.sourceUrl || null,
        notes: insertReference.notes || null
      })
      .returning();
    
    return reference;
  }

  async updateReference(id: number, updateReference: InsertReference): Promise<Reference | undefined> {
    const existing = await this.getReference(id);
    if (!existing) {
      return undefined;
    }
    
    // Generate new citation if metadata has changed
    const formattedCitation = formatCitation({
      ...existing,
      ...updateReference
    });

    const [updated] = await db
      .update(references)
      .set({
        ...updateReference,
        formattedCitation,
        sourceUrl: updateReference.sourceUrl || null,
        notes: updateReference.notes || null
      })
      .where(eq(references.id, id))
      .returning();
    
    return updated;
  }

  async deleteReference(id: number): Promise<boolean> {
    const result = await db
      .delete(references)
      .where(eq(references.id, id))
      .returning({ id: references.id });
    
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
