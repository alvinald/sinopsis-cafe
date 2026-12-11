-- CreateTable
CREATE TABLE "stock_checkpoints" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
    "item_id" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "opening_stock" INTEGER NOT NULL DEFAULT 0,
    "stock_in" INTEGER NOT NULL DEFAULT 0,
    "stock_out" INTEGER NOT NULL DEFAULT 0,
    "closing_stock" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "stock_checkpoints_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "stock_checkpoints_item_id_date_key" ON "stock_checkpoints"("item_id", "date");

-- CreateIndex
CREATE INDEX "stock_checkpoints_date_idx" ON "stock_checkpoints"("date");

-- AddForeignKey
ALTER TABLE "stock_checkpoints" ADD CONSTRAINT "stock_checkpoints_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Seed stock report permissions
INSERT INTO "permission" ("id", "resource", "action")
SELECT gen_random_uuid()::text, 'STOCKREPORT', 'VIEW'
WHERE NOT EXISTS (
    SELECT 1 FROM "permission" WHERE "resource" = 'STOCKREPORT' AND "action" = 'VIEW'
);

INSERT INTO "permission" ("id", "resource", "action")
SELECT gen_random_uuid()::text, 'STOCKREPORT', 'UPDATE'
WHERE NOT EXISTS (
    SELECT 1 FROM "permission" WHERE "resource" = 'STOCKREPORT' AND "action" = 'UPDATE'
);

INSERT INTO "role_permission" ("roleId", "permissionId")
SELECT rp."roleId", p."id"
FROM "role_permission" rp
JOIN "permission" source ON source."id" = rp."permissionId"
JOIN "permission" p ON p."resource" = 'STOCKREPORT' AND p."action" = 'VIEW'
WHERE source."resource" = 'STOCKOUT' AND source."action" = 'VIEW'
ON CONFLICT DO NOTHING;

INSERT INTO "role_permission" ("roleId", "permissionId")
SELECT rp."roleId", p."id"
FROM "role_permission" rp
JOIN "permission" source ON source."id" = rp."permissionId"
JOIN "permission" p ON p."resource" = 'STOCKREPORT' AND p."action" = 'UPDATE'
WHERE source."resource" = 'STOCKOUT' AND source."action" = 'UPDATE'
ON CONFLICT DO NOTHING;
