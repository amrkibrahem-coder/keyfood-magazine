-- أصناف المخزون (تُستورد من ملف Excel من لوحة التحكم)
CREATE TABLE IF NOT EXISTS catalog (
  code     TEXT PRIMARY KEY,           -- الباركود أو رقم الصنف
  barcode  TEXT NOT NULL DEFAULT '',
  item_no  TEXT NOT NULL DEFAULT '',
  name     TEXT NOT NULL,
  norm     TEXT NOT NULL,              -- الاسم بعد التوحيد للبحث
  unit     TEXT NOT NULL DEFAULT '',
  pack     REAL,
  qty      REAL
);
CREATE INDEX IF NOT EXISTS idx_catalog_item ON catalog(item_no);

ALTER TABLE products ADD COLUMN barcode TEXT NOT NULL DEFAULT '';
