import Setting from "../models/Setting.js";
import { emitCatalog } from "../sockets/emitters.js";

// Keys that are part of the global content/config surface.
export const SETTING_KEYS = {
  DESIGN_FILE_REQUIREMENTS: "design_file_requirements",
  SHIPPING_RETURNS: "shipping_returns",
  DEFAULT_LOW_STOCK_THRESHOLD: "default_low_stock_threshold",
};

export async function getAll() {
  const rows = await Setting.find().sort({ key: 1 });
  return rows.map((r) => r.toJSON());
}

// Return a plain { key: value } map — handy for the storefront/product API.
export async function getMap() {
  const rows = await Setting.find();
  return rows.reduce((acc, r) => {
    acc[r.key] = r.value;
    return acc;
  }, {});
}

export async function get(key, fallback = undefined) {
  const row = await Setting.findOne({ key });
  return row ? row.value : fallback;
}

export async function upsert(key, value, label) {
  const update = { value };
  if (label !== undefined) update.label = label;
  const row = await Setting.findOneAndUpdate(
    { key },
    { $set: update },
    { new: true, upsert: true, runValidators: true }
  );
  emitCatalog("settings:updated", { key, value: row.value });
  return row.toJSON();
}

// Bulk upsert from a { key: value } object.
export async function upsertMany(map) {
  const keys = Object.keys(map);
  await Promise.all(
    keys.map((key) =>
      Setting.findOneAndUpdate({ key }, { $set: { value: map[key] } }, { upsert: true })
    )
  );
  const result = await getMap();
  emitCatalog("settings:updated", result);
  return result;
}

// Effective default threshold (falls back to 10 if unset/invalid).
export async function defaultLowStockThreshold() {
  const v = await get(SETTING_KEYS.DEFAULT_LOW_STOCK_THRESHOLD, 10);
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : 10;
}
