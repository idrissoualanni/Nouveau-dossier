import { z } from 'zod'

export const projectSchema = z.object({
  title: z.string().min(3, "Le titre doit faire au moins 3 caractères").max(100, "Le titre est trop long"),
  description: z.string().max(2000, "La description est trop longue").optional(),
  skills: z.array(z.string()).max(20, "Trop de compétences").default([]).optional(),
  media_urls: z.array(z.string()).optional(),
  journey: z.string().optional(),
  resources: z.array(z.object({
    name: z.string().min(1, "Nom requis"),
    url: z.string().url("URL invalide"),
    type: z.string().optional()
  })).optional(),
})

export const helpRequestSchema = z.object({
  message: z.string().min(10, "Expliquez votre demande en au moins 10 caractères").max(500),
})

export const profileSchema = z.object({
  full_name: z.string().min(2, "Nom trop court").max(50),
  bio: z.string().max(300).optional(),
  location: z.string().max(100).optional(),
  major: z.string().max(100).optional(),
  github_url: z.string().url("URL GitHub invalide").optional().or(z.literal("")),
  linkedin_url: z.string().url("URL LinkedIn invalide").optional().or(z.literal("")),
  portfolio_url: z.string().url("URL Portfolio invalide").optional().or(z.literal("")),
})
