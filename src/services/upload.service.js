import config from "../config/env.js";
import ApiError from "../utils/ApiError.js";
import logger from "../config/logger.js";

const IMGBB_ENDPOINT = "https://api.imgbb.com/1/upload";

/**
 * Upload a base64-encoded image to ImgBB.
 *
 * The browser sends base64 (no multipart parsing on our server, no temp files
 * on disk). Server holds the API key and forwards.
 *
 * @param {object} args
 * @param {string} args.base64    Raw base64 (no data:image/... prefix)
 * @param {string} [args.name]    Optional filename hint
 * @param {number} [args.expiration]  Override default expiration (seconds, 0 = forever)
 */
export async function uploadBase64({ base64, name, expiration }) {
  if (!base64) throw ApiError.badRequest("image is required");

  // ImgBB rejects payloads > 32MB. Base64 inflates by ~33% so cap source ~24MB.
  if (base64.length > 32 * 1024 * 1024) {
    throw ApiError.badRequest("Image too large (max 32MB)");
  }

  const form = new FormData();
  form.append("image", base64);
  if (name) form.append("name", name);

  const exp = expiration ?? config.imgbb.defaultExpiration;
  const url = `${IMGBB_ENDPOINT}?key=${encodeURIComponent(config.imgbb.apiKey)}${
    exp > 0 ? `&expiration=${exp}` : ""
  }`;

  let res;
  try {
    res = await fetch(url, { method: "POST", body: form });
  } catch (err) {
    logger.error({ err }, "[upload] network error");
    throw ApiError.internal("Upload service unreachable");
  }

  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    logger.warn({ status: res.status, body: json }, "[upload] imgbb rejected");
    throw ApiError.badRequest(json?.error?.message || "Upload failed");
  }

  const d = json.data;
  return {
    id: d.id,
    url: d.url,
    displayUrl: d.display_url,
    thumbUrl: d.thumb?.url,
    mediumUrl: d.medium?.url,
    width: Number(d.width),
    height: Number(d.height),
    size: Number(d.size),
    mime: d.image?.mime,
    deleteUrl: d.delete_url,
  };
}
