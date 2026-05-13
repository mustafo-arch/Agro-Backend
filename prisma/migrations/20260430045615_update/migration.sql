/*
  Warnings:

  - A unique constraint covering the columns `[fromUserId,loadId]` on the table `Review` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `loadId` to the `Review` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Review" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "loadId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Review_fromUserId_loadId_key" ON "Review"("fromUserId", "loadId");

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_loadId_fkey" FOREIGN KEY ("loadId") REFERENCES "Load"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
