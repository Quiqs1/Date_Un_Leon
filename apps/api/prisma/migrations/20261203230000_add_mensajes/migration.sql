-- CreateTable
CREATE TABLE "Mensaje" (
    "id_mensaje" SERIAL NOT NULL,
    "id_match" INTEGER NOT NULL,
    "id_emisor" INTEGER NOT NULL,
    "contenido" VARCHAR(1000) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Mensaje_pkey" PRIMARY KEY ("id_mensaje")
);

-- CreateIndex
CREATE INDEX "Mensaje_id_match_id_mensaje_idx" ON "Mensaje"("id_match", "id_mensaje");

-- AddForeignKey
ALTER TABLE "Mensaje" ADD CONSTRAINT "Mensaje_id_match_fkey" FOREIGN KEY ("id_match") REFERENCES "Match"("id_match") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mensaje" ADD CONSTRAINT "Mensaje_id_emisor_fkey" FOREIGN KEY ("id_emisor") REFERENCES "User"("id_user") ON DELETE CASCADE ON UPDATE CASCADE;
