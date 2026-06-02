import asyncHandler from "../utils/asyncHandler.js";
import { created } from "../utils/respond.js";
import * as uploadService from "../services/upload.service.js";

export const upload = asyncHandler(async (req, res) => {
  let { image, name, expiration } = req.body;

  // Strip data: URL prefix if the client sent the whole thing.
  // e.g. "data:image/png;base64,iVBORw0..." → "iVBORw0..."
  const m = /^data:[^;]+;base64,(.+)$/.exec(image);
  if (m) image = m[1];

  const result = await uploadService.uploadBase64({ base64: image, name, expiration });
  return created(res, result);
});
