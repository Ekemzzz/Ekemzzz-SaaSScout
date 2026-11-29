import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiError } from '../../utils/ApiError.js';
import * as uploadsService from './uploads.service.js';

// POST /api/v1/uploads — multipart/form-data with a "file" field and an
// optional "kind" field (logo | screenshot, default logo). Type and size
// guards run before the provider call, so they hold even unconfigured.
export const upload = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Attach an image in the "file" field (multipart/form-data)');
  const kind = req.body?.kind ?? 'logo';
  if (!Object.hasOwn(uploadsService.KINDS, kind)) {
    throw new ApiError(400, 'kind must be "logo" or "screenshot"');
  }
  if (req.file.size > uploadsService.KINDS[kind].maxBytes) {
    throw new ApiError(400, kind === 'logo' ? 'Logo too large — max 2 MB' : 'Screenshot too large — max 5 MB');
  }
  const data = await uploadsService.uploadImage(req.file, kind);
  res.status(201).json({ success: true, message: 'Upload complete', data });
});