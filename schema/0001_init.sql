-- الجداول الأساسية لمنصة مجلة العروض
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sections (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  name_en    TEXT NOT NULL DEFAULT '',
  color      TEXT NOT NULL DEFAULT '#6FAE2C',
  text_color TEXT NOT NULL DEFAULT '#FFFFFF',
  icon       TEXT NOT NULL DEFAULT '',
  layout     TEXT NOT NULL DEFAULT 'scatter',   -- scatter | tiles | hero
  banner     TEXT NOT NULL DEFAULT '',          -- سطر عريض داخل صفحة القسم (اختياري)
  banner_en  TEXT NOT NULL DEFAULT '',
  sort       INTEGER NOT NULL DEFAULT 0,
  active     INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS products (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  section_id  INTEGER REFERENCES sections(id) ON DELETE SET NULL,
  old_price   REAL,
  new_price   REAL NOT NULL,
  unit        TEXT NOT NULL DEFAULT 'للحبة',
  image       TEXT NOT NULL DEFAULT '',
  size_label  TEXT NOT NULL DEFAULT '',
  note        TEXT NOT NULL DEFAULT '',
  in_magazine INTEGER NOT NULL DEFAULT 1,
  on_cover    INTEGER NOT NULL DEFAULT 0,
  on_back     INTEGER NOT NULL DEFAULT 0,
  highlight   INTEGER NOT NULL DEFAULT 0,
  sort        INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_section ON products(section_id, sort);
CREATE INDEX IF NOT EXISTS idx_products_mag ON products(in_magazine);
