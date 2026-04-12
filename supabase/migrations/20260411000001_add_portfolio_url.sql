-- Migration: Add portfolio_url flag
ALTER TABLE public.users 
ADD COLUMN portfolio_url text;
