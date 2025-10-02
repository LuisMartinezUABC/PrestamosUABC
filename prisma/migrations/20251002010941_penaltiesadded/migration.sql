-- AlterTable
ALTER TABLE "public"."Penalty" ADD COLUMN     "durationDays" INTEGER,
ADD COLUMN     "expiresAt" TIMESTAMP(3),
ADD COLUMN     "unlimited" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "amount" SET DEFAULT 0;
