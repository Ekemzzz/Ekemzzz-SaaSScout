import { v2 as cloudinary } from 'cloudinary';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';

// Media uploads. Credentials are optional at boot; the endpoint
// answers 503 until all three are present, so the rest of the API works
// before a Cloudinary account exists.
export const uploadsConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET,
);

if (uploadsConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

// Per-kind storage folder and size ceiling (bytes). The multer layer caps
// everything at 5 MB first; logos get the tighter 2 MB check in the controller.
export const KINDS = {
  logo: { folder: 'saas-directory/logos', maxBytes: 2 * 1024 * 1024 },
  screenshot: { folder: 'saas-directory/screenshots', maxBytes: 5 * 1024 * 1024 },
};

// Streams the in-memory multer buffer to Cloudinary and returns the public
// card the client stores on Tool.logoUrl / Tool.screenshots.
export async function uploadImage(file, kind) {
  if (!uploadsConfigured) {
    throw new ApiError(503, 'Uploads not configured — set Cloudinary credentials in server/.env');
  }
  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: KINDS[kind].folder, resource_type: 'image', allowed_formats: ['png', 'jpg', 'jpeg', 'webp'] },
      (err, uploaded) => (err ? reject(err) : resolve(uploaded)),
    );
    stream.end(file.buffer);
  }).catch((err) => {
    // Cloudinary rejects non-image payloads with http_code 400; anything
    // else on their side is a provider fault, not a client fault.
    if (err.http_code === 400) throw new ApiError(400, 'File is not a valid image');
    throw new ApiError(502, 'Upload provider failed — please try again');
  });
  return {
    kind,
    url: result.secure_url,
    publicId: result.public_id,
    bytes: result.bytes,
    format: result.format,
    width: result.width,
    height: result.height,
  };
}