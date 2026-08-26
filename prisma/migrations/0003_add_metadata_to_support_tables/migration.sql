-- AlterTable
ALTER TABLE "SupportSession" ADD COLUMN "metadata" JSONB;

-- AlterTable
ALTER TABLE "SupportTransaction" ADD COLUMN "metadata" JSONB;
