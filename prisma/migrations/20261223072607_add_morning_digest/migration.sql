-- AlterTable
ALTER TABLE "Farm" ADD COLUMN     "digestAttemptDate" DATE,
ADD COLUMN     "digestAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "digestEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "digestFailReason" TEXT,
ADD COLUMN     "digestFailedAt" TIMESTAMP(3),
ADD COLUMN     "digestLastSent" DATE,
ADD COLUMN     "digestTime" TEXT NOT NULL DEFAULT '06:00';
