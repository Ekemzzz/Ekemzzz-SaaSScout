import { Router } from 'express';
import multer from 'multer';
import { authenticate } from '../../middleware/auth.js';
import { uploadLimiter } from '../../middleware/rateLimit.js';
import { ApiError } from '../../utils/ApiError.js';
import { upload } from './uploads.controller.js';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

// Memory storage: the buffer goes straight to Cloudinary, never to disk.
const parser = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) cb(null, true);
    else cb(new ApiError(400, 'Only PNG, JPEG or WebP images are allowed'));
  },
});

// Multer reports its own errors (size cap, unexpected field) outside the
// ApiError envelope — translate them before the central handler sees them.
const parseFile = (req, res, next) => {
  parser.single('file')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      const message = err.code === 'LIMIT_FILE_SIZE'
        ? 'File too large — max 5 MB (logos max 2 MB)'
        : `Upload rejected: ${err.code}`;
      return next(new ApiError(400, message));
    }
    return next(err);
  });
};

const router = Router();

// Limiter sits after authenticate so anonymous probes don't burn the bucket.
router.post('/', authenticate, uploadLimiter, parseFile, upload);

export { router as uploadsRouter };