import { users, type User, type InsertUser, references, type Reference, type InsertReference } from "@shared/schema";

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

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private references: Map<number, Reference>;
  currentUserId: number;
  currentReferenceId: number;

  constructor() {
    this.users = new Map();
    this.references = new Map();
    this.currentUserId = 1;
    this.currentReferenceId = 1;
  }

  // User methods (from original file)
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
  
  // Reference methods
  async getAllReferences(): Promise<Reference[]> {
    return Array.from(this.references.values()).sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }
  
  async getReference(id: number): Promise<Reference | undefined> {
    return this.references.get(id);
  }
  
  async createReference(insertReference: InsertReference): Promise<Reference> {
    const id = this.currentReferenceId++;
    const now = new Date();
    
    const reference: Reference = {
      ...insertReference,
      id,
      createdAt: now
    };
    
    this.references.set(id, reference);
    return reference;
  }
  
  async updateReference(id: number, updateReference: InsertReference): Promise<Reference | undefined> {
    const existing = this.references.get(id);
    
    if (!existing) {
      return undefined;
    }
    
    const updated: Reference = {
      ...existing,
      ...updateReference
    };
    
    this.references.set(id, updated);
    return updated;
  }
  
  async deleteReference(id: number): Promise<boolean> {
    if (!this.references.has(id)) {
      return false;
    }
    
    this.references.delete(id);
    return true;
  }
}

export const storage = new MemStorage();
