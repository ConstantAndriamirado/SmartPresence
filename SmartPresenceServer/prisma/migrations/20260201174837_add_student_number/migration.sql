/*
  Warnings:

  - A unique constraint covering the columns `[student_number]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "gender" TEXT,
ADD COLUMN     "student_number" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "User_student_number_key" ON "User"("student_number");
