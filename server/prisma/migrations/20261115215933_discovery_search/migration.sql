-- AlterTable
ALTER TABLE "Tool" ADD COLUMN     "clickCount" INTEGER NOT NULL DEFAULT 0;

-- CreateExtension
-- Trigram matching for typo-tolerant search (Phase 5).
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateIndex
-- Full-text search over name + tagline + description. The service query must
-- use this exact expression so Postgres can match the index.
CREATE INDEX "Tool_search_fts_idx" ON "Tool" USING GIN (to_tsvector('english', coalesce("name",'') || ' ' || coalesce("tagline",'') || ' ' || coalesce("description",'')));

-- CreateIndex
-- Trigram index on name: powers similarity() fuzzy match and ILIKE '%...%'.
CREATE INDEX "Tool_name_trgm_idx" ON "Tool" USING GIN ("name" gin_trgm_ops);
