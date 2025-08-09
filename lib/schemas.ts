import { z } from "zod";

// Brandfetch v2 search: array of objects with fields you provided.
// We explicitly model them but keep passthrough for forward compatibility.
export const BrandfetchSearchItemSchema = z
  .object({
    brandId: z.string().optional(),
    claimed: z.boolean().optional(),
    domain: z.string().optional(),
    name: z.string().optional(),
    icon: z.string().optional(),
    _score: z.number().optional(),
    qualityScore: z.number().optional(),
    verified: z.boolean().optional(),
  })
  .passthrough();

export const BrandfetchSearchResponseSchema = z.array(
  BrandfetchSearchItemSchema,
);

// BuiltWith v20: still unknown/variable. Keep a robust, flexible model.
// TODO: This things giant i gotta parse through it all and figure out what is actually saucy
export const BuiltWithTechnologySchema = z
  .object({
    Name: z.string().optional(),
    name: z.string().optional(),
    Icon: z.string().optional(),
    icon: z.string().optional(),
    Slug: z.string().optional(),
    slug: z.string().optional(),
  })
  .passthrough();

export const BuiltWithResponseSchema = z
  .object({
    Results: z
      .array(
        z.object({
          Result: z
            .object({
              Technologies: z.array(BuiltWithTechnologySchema).optional(),
            })
            .partial(),
        }),
      )
      .optional(),
    results: z
      .array(
        z.object({
          technologies: z.array(BuiltWithTechnologySchema).optional(),
        }),
      )
      .optional(),
    Technologies: z.array(BuiltWithTechnologySchema).optional(),
    technologies: z.array(BuiltWithTechnologySchema).optional(),
  })
  .partial();

// Hunter email-finder: match the detailed shape you provided, but only
// the fields we use are truly required in code. Others are optional for resilience.
export const HunterEmailVerificationSchema = z
  .object({
    date: z.string().optional(),
    status: z.string().optional(),
  })
  .partial();

export const HunterEmailFinderDataSchema = z
  .object({
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    email: z.string().email().nullable().optional(),
    score: z.number().optional(),
    domain: z.string().optional(),
    accept_all: z.boolean().optional(),
    position: z.string().nullable().optional(),
    twitter: z.string().nullable().optional(),
    linkedin_url: z.string().nullable().optional(),
    phone_number: z.string().nullable().optional(),
    company: z.string().optional(),
    sources: z.array(z.unknown()).optional(),
    verification: HunterEmailVerificationSchema.optional(),
  })
  .partial();

export const HunterEmailFinderMetaParamsSchema = z
  .object({
    first_name: z.string().nullable().optional(),
    last_name: z.string().nullable().optional(),
    full_name: z.string().nullable().optional(),
    domain: z.string().nullable().optional(),
    company: z.string().nullable().optional(),
    max_duration: z.unknown().nullable().optional(),
  })
  .partial();

export const HunterEmailFinderResponseSchema = z
  .object({
    data: HunterEmailFinderDataSchema.optional(),
    meta: z
      .object({
        params: HunterEmailFinderMetaParamsSchema.optional(),
      })
      .optional(),
  })
  .partial();

// Hunter domain-search (pattern)
export const HunterDomainSearchResponseSchema = z
  .object({
    data: z
      .object({
        pattern: z.string().nullable().optional(),
      })
      .optional(),
  })
  .partial();
