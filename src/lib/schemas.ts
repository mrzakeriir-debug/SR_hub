import { z } from 'zod';

/**
 * Validation schemas for type-safe data validation
 */

// PICO Criteria Schema
export const PICOSchema = z.object({
  population: z.string().min(1, 'Population is required'),
  intervention: z.string().min(1, 'Intervention is required'),
  comparison: z.string().min(1, 'Comparison is required'),
  outcome: z.string().min(1, 'Outcome is required'),
});

// Paper Schema
export const PaperSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Title is required'),
  abstract: z.string().optional(),
  authors: z.string().optional(),
  journal: z.string().optional(),
  year: z.string().optional(),
  pubmedId: z.string().optional(),
  doiId: z.string().optional(),
});

// Screening Decision Schema
export const ScreeningDecisionSchema = z.enum(['INCLUDED', 'EXCLUDED', 'UNCERTAIN']);

// Extraction Field Schema
export const ExtractionFieldSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  type: z.enum(['text', 'number', 'boolean', 'select']),
  options: z.array(z.string()).optional(),
});

// Project Schema
export const ProjectSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Project name is required'),
  description: z.string().optional(),
  pico: PICOSchema,
  papers: z.array(PaperSchema).default([]),
  extractionFields: z.array(ExtractionFieldSchema).default([]),
  createdAt: z.string(),
  updatedAt: z.string(),
});

// Login Request Schema
export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

// Signup Request Schema
export const SignupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
});

export type PICO = z.infer<typeof PICOSchema>;
export type Paper = z.infer<typeof PaperSchema>;
export type ScreeningDecision = z.infer<typeof ScreeningDecisionSchema>;
export type ExtractionField = z.infer<typeof ExtractionFieldSchema>;
export type Project = z.infer<typeof ProjectSchema>;
