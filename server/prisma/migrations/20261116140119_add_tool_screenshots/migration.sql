-- DropIndex
DROP INDEX "Tool_name_trgm_idx";

-- AlterTable
ALTER TABLE "Tool" ADD COLUMN     "screenshots" TEXT[] DEFAULT ARRAY[]::TEXT[];
