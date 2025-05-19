import { pgTable, text, serial, integer, boolean, timestamp, json, varchar, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for authentication
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: json("sess").notNull(),
    expire: timestamp("expire").notNull(),
  }
);

// Enum for subscription types
export const subscriptionTypeEnum = pgEnum('subscription_type', ['free', 'monthly', 'annual', 'student', 'admin']);

// User model with subscription data
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  email: text("email").unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  profileImageUrl: text("profile_image_url"),
  // Trial data
  trialStartDate: timestamp("trial_start_date"),
  trialDaysLeft: integer("trial_days_left"), // Default 20 days for normal users
  // Subscription information
  subscription: subscriptionTypeEnum("subscription"),
  subscriptionExpiryDate: timestamp("subscription_expiry_date"),
  // Student verification fields
  isStudent: boolean("is_student").default(false),
  studentId: text("student_id"),
  school: text("school"),
  studentVerified: boolean("student_verified").default(false),
  // Admin status
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true
});

export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;

// Document model for direct document creation
export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDocumentSchema = createInsertSchema(documents).pick({
  userId: true,
  title: true,
  content: true,
});

export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

// Reference Types
export const ReferenceType = {
  CASE: "case",
  LEGISLATION: "legislation",
  JOURNAL: "journal",
  BOOK: "book",
  WEB: "web",
} as const;

export type ReferenceTypeValue = typeof ReferenceType[keyof typeof ReferenceType];

// References model - matches the actual database structure exactly
export const references = pgTable("references", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  formattedCitation: text("formatted_citation").notNull(),
  sourceUrl: text("source_url"),
  notes: text("notes"),
  metadata: json("metadata").notNull(), // Store type-specific fields
  createdAt: timestamp("created_at").defaultNow()
});

export const baseReferenceSchema = {
  type: z.enum([
    ReferenceType.CASE,
    ReferenceType.LEGISLATION,
    ReferenceType.JOURNAL,
    ReferenceType.BOOK,
    ReferenceType.WEB,
  ]),
  title: z.string().min(1, "Title is required"),
  sourceUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  notes: z.string().optional(),
};

// Case reference schema
export const caseSchema = z.object({
  ...baseReferenceSchema,
  type: z.literal(ReferenceType.CASE),
  metadata: z.object({
    caseName: z.string().min(1, "Case name is required"),
    year: z.string().min(4, "Valid year is required"),
    court: z.string().min(1, "Court is required"),
    caseNumber: z.string().min(1, "Case number is required"),
    reportSeries: z.string().optional(),
    volumePage: z.string().optional(),
    pinpoint: z.string().optional(), // For paragraph, page or section references
  }),
});

// Legislation reference schema
export const legislationSchema = z.object({
  ...baseReferenceSchema,
  type: z.literal(ReferenceType.LEGISLATION),
  metadata: z.object({
    name: z.string().min(1, "Name is required"),
    year: z.string().min(4, "Valid year is required"),
    section: z.string().optional(),
    jurisdiction: z.string().default("NZ"),
    pinpoint: z.string().optional(), // For specific clause, subsection or paragraph references
  }),
});

// Journal reference schema
export const journalSchema = z.object({
  ...baseReferenceSchema,
  type: z.literal(ReferenceType.JOURNAL),
  metadata: z.object({
    author: z.string().min(1, "Author is required"),
    articleTitle: z.string().min(1, "Article title is required"),
    journalName: z.string().min(1, "Journal name is required"),
    year: z.string().min(4, "Valid year is required"),
    volume: z.string().optional(),
    issue: z.string().optional(),
    startPage: z.string().optional(),
    endPage: z.string().optional(),
    pinpoint: z.string().optional(), // For specific page references
  }),
});

// Book reference schema
export const bookSchema = z.object({
  ...baseReferenceSchema,
  type: z.literal(ReferenceType.BOOK),
  metadata: z.object({
    author: z.string().min(1, "Author is required"),
    title: z.string().min(1, "Title is required"),
    edition: z.string().optional(),
    publisher: z.string().min(1, "Publisher is required"),
    city: z.string().min(1, "City is required"),
    year: z.string().min(4, "Valid year is required"),
    page: z.string().optional(),
    pinpoint: z.string().optional(), // For specific page/paragraph references
  }),
});

// Web source reference schema
export const webSourceSchema = z.object({
  ...baseReferenceSchema,
  type: z.literal(ReferenceType.WEB),
  metadata: z.object({
    author: z.string().optional(),
    title: z.string().min(1, "Title is required"),
    website: z.string().min(1, "Website is required"),
    date: z.string().optional(),
    accessDate: z.string().optional(),
    pinpoint: z.string().optional(), // For specific paragraph/section references
  }),
});

// Combined reference schema
export const insertReferenceSchema = z.discriminatedUnion("type", [
  caseSchema,
  legislationSchema,
  journalSchema,
  bookSchema,
  webSourceSchema,
]);

export const insertReferenceMutationSchema = createInsertSchema(references)
  .omit({ id: true, createdAt: true })
  .extend({
    metadata: z.record(z.any()),
  });

export type InsertReference = z.infer<typeof insertReferenceMutationSchema>;

// Base Reference type from database
type BaseReference = typeof references.$inferSelect;

// Extended Reference type with virtual fields needed by our application
export type Reference = BaseReference & {
  // Virtual fields not in database but needed for application compatibility 
  updatedAt: Date | null;
  userId: string | null;
};

export type CaseReference = z.infer<typeof caseSchema>;
export type LegislationReference = z.infer<typeof legislationSchema>;
export type JournalReference = z.infer<typeof journalSchema>;
export type BookReference = z.infer<typeof bookSchema>;
export type WebSourceReference = z.infer<typeof webSourceSchema>;
