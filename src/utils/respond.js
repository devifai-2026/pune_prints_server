// Standard response envelope helpers. Keep handlers terse and consistent.

export function ok(res, data, status = 200) {
  return res.status(status).json({ ok: true, data });
}

export function created(res, data) {
  return ok(res, data, 201);
}

export function paginated(res, items, { page, limit, total }) {
  return res.status(200).json({
    ok: true,
    data: items,
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
  });
}
