-- The Farmer is gone; the Plant Buddy wears the Items now. Its shirt slot becomes a neck slot, and the
-- shirts a farm already bought turn into the neck piece of the same price and Level.
ALTER TABLE "Farm" RENAME COLUMN "equipShirt" TO "equipNeck";
ALTER TABLE "Farm" DROP COLUMN "farmerName";

UPDATE "Farm"
SET "equipNeck" = CASE "equipNeck"
  WHEN 'apron' THEN 'scarf'
  WHEN 'raincoat' THEN 'bowtie'
  WHEN 'overalls' THEN 'garland'
  ELSE NULL
END
WHERE "equipNeck" IS NOT NULL;

UPDATE "OwnedItem"
SET "itemId" = CASE "itemId"
  WHEN 'apron' THEN 'scarf'
  WHEN 'raincoat' THEN 'bowtie'
  WHEN 'overalls' THEN 'garland'
END
WHERE "itemId" IN ('apron', 'raincoat', 'overalls');
