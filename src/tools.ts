import { z } from "zod"

/**
 * Tool input schemas for the Study Journal MCP server.
 *
 * These mirror the validation rules enforced by the Study Journal REST API
 * (`personal-study-tracker/server.ts`) and the data model in
 * (`personal-study-tracker/src/types/study.ts`).
 */

// Shared primitives ---------------------------------------------------------

const idSchema = z.string().min(1).describe("Resource ID (resolve via journal_get)")

const dateSchema = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
    .describe("Date in YYYY-MM-DD format")

const colorSchema = z
    .enum(["slate", "blue", "emerald", "amber", "rose", "violet"])
    .describe("Category color")

const statusSchema = z
    .enum(["planned", "in_progress", "completed"])
    .describe("Concept status")

const prioritySchema = z
    .enum(["low", "medium", "high"])
    .describe("Concept priority")

const customFieldSchema = z.object({
    id: z.string().min(1).optional().describe("Existing custom field ID (omit to create one)"),
    label: z.string().min(1).max(60).describe("Custom field label"),
    value: z.string().max(240).optional().describe("Custom field value"),
})

const settingsSchema = z.object({
    journalTitle: z.string().min(1).max(60).describe("Journal title"),
    weekStartsOn: z.enum(["monday", "sunday"]).describe("First day of the week"),
    defaultCategoryId: z.string().min(1).nullable().describe("Default category ID"),
})

const categorySchema = z.object({
    id: z.string().min(1),
    name: z.string().min(1).max(80),
    description: z.string().max(400),
    color: colorSchema,
    customFields: z.array(customFieldSchema),
    createdAt: z.string().min(1).describe("ISO 8601 timestamp"),
    updatedAt: z.string().min(1).describe("ISO 8601 timestamp"),
})

const conceptSchema = z.object({
    id: z.string().min(1),
    categoryId: z.string().min(1),
    title: z.string().min(1).max(140),
    description: z.string().max(500),
    status: statusSchema,
    priority: prioritySchema.nullable(),
    createdAt: z.string().min(1).describe("ISO 8601 timestamp"),
    completedAt: z.string().min(1).nullable().describe("ISO 8601 timestamp"),
    updatedAt: z.string().min(1).describe("ISO 8601 timestamp"),
})

const learningLogSchema = z.object({
    id: z.string().min(1),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
    categoryId: z.string().min(1),
    conceptId: z.string().min(1).nullable(),
    content: z.string().min(1).max(2000),
    createdAt: z.string().min(1).describe("ISO 8601 timestamp"),
    updatedAt: z.string().min(1).describe("ISO 8601 timestamp"),
})

// Health & journal ----------------------------------------------------------

export const healthCheckInput = {}

export const journalGetInput = {}

// Categories ----------------------------------------------------------------

export const categoryCreateInput = {
    name: z
        .string()
        .min(1)
        .max(80)
        .describe("Category name (required, unique case-insensitive, max 80 characters)"),
    description: z.string().max(400).optional().describe("Category description"),
    color: colorSchema.optional(),
    customFields: z
        .array(customFieldSchema)
        .optional()
        .describe("Optional custom fields for the category"),
}

export const categoryUpdateInput = {
    id: idSchema,
    name: z
        .string()
        .min(1)
        .max(80)
        .optional()
        .describe("Category name (unique case-insensitive, max 80 characters)"),
    description: z.string().max(400).optional().describe("Category description"),
    color: colorSchema.optional(),
    customFields: z
        .array(customFieldSchema)
        .optional()
        .describe("Replacement custom fields for the category"),
}

export const categoryDeleteInput = {
    id: idSchema.describe(
        "ID of the category to delete. Destructive: also deletes all of its concepts and logs."
    ),
}

// Concepts ------------------------------------------------------------------

export const conceptCreateInput = {
    categoryId: idSchema.describe("Category ID the concept belongs to"),
    title: z.string().min(1).max(140).describe("Concept title (max 140 characters)"),
    description: z.string().max(500).optional().describe("Concept description"),
    status: statusSchema.optional(),
    priority: z
        .enum(["low", "medium", "high"])
        .nullable()
        .optional()
        .describe("Concept priority; null clears it"),
}

export const conceptUpdateInput = {
    id: idSchema.describe("ID of the concept to update"),
    title: z
        .string()
        .min(1)
        .max(140)
        .optional()
        .describe("Concept title (max 140 characters)"),
    description: z.string().max(500).optional().describe("Concept description"),
    status: statusSchema.optional(),
    priority: z
        .enum(["low", "medium", "high"])
        .nullable()
        .optional()
        .describe("Concept priority; null clears it"),
}

export const conceptDeleteInput = {
    id: idSchema.describe(
        "ID of the concept to delete. Logs are preserved and their conceptId is cleared."
    ),
}

// Learning logs -------------------------------------------------------------

export const logCreateInput = {
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe("Date in YYYY-MM-DD"),
    categoryId: z.string().min(1).describe("Category ID (resolve via journal_get)"),
    content: z.string().min(1).max(2000).describe("What was studied"),
    conceptId: z.string().nullable().optional().describe("Concept ID; must belong to category"),
}

export const logUpdateInput = {
    id: idSchema.describe("ID of the log entry to update"),
    date: dateSchema.optional(),
    categoryId: z
        .string()
        .min(1)
        .optional()
        .describe("New category ID; the concept must belong to it"),
    conceptId: z
        .string()
        .nullable()
        .optional()
        .describe("Concept ID; must belong to the selected category, null clears it"),
    content: z.string().min(1).max(2000).optional().describe("What was studied"),
}

export const logDeleteInput = {
    id: idSchema.describe("ID of the log entry to delete"),
}

// Settings & data management ------------------------------------------------

export const settingsUpdateInput = {
    journalTitle: z.string().min(1).max(60).optional().describe("Journal title"),
    weekStartsOn: z.enum(["monday", "sunday"]).optional().describe("First day of the week"),
    defaultCategoryId: z
        .string()
        .min(1)
        .nullable()
        .optional()
        .describe("Default category ID; null clears it"),
}

export const journalImportInput = {
    version: z.number().int().nonnegative().describe("Database schema version"),
    categories: z.array(categorySchema).describe("Full list of categories"),
    concepts: z.array(conceptSchema).describe("Full list of concepts"),
    logs: z.array(learningLogSchema).describe("Full list of learning logs"),
    settings: settingsSchema.describe("Journal settings"),
}

export const journalResetInput = {
    mode: z
        .enum(["empty", "sample"])
        .describe("Reset to an empty journal or the sample dataset. High risk: replaces the whole database."),
}
