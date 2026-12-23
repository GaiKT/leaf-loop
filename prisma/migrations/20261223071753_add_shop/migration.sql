-- AlterTable
ALTER TABLE "Farm" ADD COLUMN     "equipBackground" TEXT,
ADD COLUMN     "equipHat" TEXT,
ADD COLUMN     "equipShirt" TEXT,
ADD COLUMN     "equipTool" TEXT;

-- CreateTable
CREATE TABLE "OwnedItem" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OwnedItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OwnedItem_farmId_itemId_key" ON "OwnedItem"("farmId", "itemId");

-- AddForeignKey
ALTER TABLE "OwnedItem" ADD CONSTRAINT "OwnedItem_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;
