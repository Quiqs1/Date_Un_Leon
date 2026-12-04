-- Align deployed profile fields with the Prisma schema.
UPDATE "User" SET "busco" = ARRAY[]::TEXT[] WHERE "busco" IS NULL;
ALTER TABLE "User" ALTER COLUMN "busco" SET NOT NULL;

ALTER TABLE "User"
  ADD COLUMN "foto" TEXT,
  ADD COLUMN "preferencias" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
