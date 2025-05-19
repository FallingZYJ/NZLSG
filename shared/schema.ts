import { pgTable, text, serial, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User model (kept from original)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Reference Types
export const ReferenceType = {
  CASE: "case",
  LEGISLATION: "legislation",
  JOURNAL: "journal",
  BOOK: "book",
  WEB: "web",
} as const;

export type ReferenceTypeValue = typeof ReferenceType[keyof typeof ReferenceType];

// References model
export const references = pgTable("references", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  formattedCitation: text("formatted_citation").notNull(),
  sourceUrl: text("source_url"),
  notes: text("notes"),
  metadata: json("metadata").notNull(), // Store type-specific fields
  createdAt: timestamp("created_at").defaultNow(),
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
    jurisdiction: z.string().optional(),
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
export type Reference = typeof references.$inferSelect;

export type CaseReference = z.infer<typeof caseSchema>;
export type LegislationReference = z.infer<typeof legislationSchema>;
export type JournalReference = z.infer<typeof journalSchema>;
export type BookReference = z.infer<typeof bookSchema>;
export type WebSourceReference = z.infer<typeof webSourceSchema>;
