-- AlterTable
ALTER TABLE "public"."Order" ADD COLUMN     "returnedByUserId" INTEGER;

-- AddForeignKey
ALTER TABLE "public"."Order" ADD CONSTRAINT "Order_returnedByUserId_fkey" FOREIGN KEY ("returnedByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
