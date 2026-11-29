import { useRef, useState } from 'react';
import { uploadImage } from '../../lib/queries';
import { getApiError } from '../../lib/api';
import { isValidHttpUrl } from '../../lib/format';
import { buttonSecondary, inputClass } from '../ui/fields';

const LOGO_MAX_BYTES = 2 * 1024 * 1024;
const ACCEPT = 'image/png,image/jpeg,image/webp';

// Media step: Cloudinary logo upload via POST /uploads with a paste-URL
// fallback (also the only path when the API answers 503 "uploads unconfigured").
export default function MediaStep({ logoUrl, onPatch }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [logoDraft, setLogoDraft] = useState('');
  const logoInput = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    if (file.size > LOGO_MAX_BYTES) {
      setError('File too large — logos max 2 MB.');
      return;
    }
    setBusy(true);
    try {
      const data = await uploadImage(file, 'logo');
      onPatch({ logoUrl: data.url });
    } catch (err) {
      const { status, message } = getApiError(err);
      setError(status === 503 ? 'Uploads are unavailable right now — paste an image URL instead.' : message);
    } finally {
      setBusy(false);
    }
  };

  const addLogoUrl = () => {
    if (!isValidHttpUrl(logoDraft.trim())) {
      setError('Enter a valid http(s) image URL.');
      return;
    }
    setError('');
    onPatch({ logoUrl: logoDraft.trim() });
    setLogoDraft('');
  };

  return (
    <div className="space-y-8">
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      {/* Logo */}
      <section>
        <h3 className="font-display text-sm font-bold">Logo <span className="font-normal text-ink-faint">(optional)</span></h3>
        <div className="mt-3 flex items-center gap-4">
          {logoUrl ? (
            <img src={logoUrl} alt="Logo preview" className="h-16 w-16 rounded-xl border border-line bg-surface object-contain p-1" />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-line text-2xl text-ink-faint">?</span>
          )}
          <div className="flex flex-wrap gap-2">
            <input
              ref={logoInput}
              type="file"
              accept={ACCEPT}
              className="hidden"
              onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }}
            />
            <button type="button" className={buttonSecondary} disabled={busy} onClick={() => logoInput.current?.click()}>
              {busy ? 'Uploading…' : logoUrl ? 'Replace logo' : 'Upload logo'}
            </button>
            {logoUrl && (
              <button type="button" className={buttonSecondary} onClick={() => onPatch({ logoUrl: '' })}>
                Remove
              </button>
            )}
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <input
            type="url"
            value={logoDraft}
            onChange={(e) => setLogoDraft(e.target.value)}
            placeholder="…or paste an image URL"
            className={inputClass}
            aria-label="Logo URL"
          />
          <button type="button" className={`${buttonSecondary} shrink-0`} onClick={addLogoUrl} disabled={!logoDraft.trim()}>
            Add
          </button>
        </div>
        <p className="mt-1 text-xs text-ink-faint">PNG, JPEG or WebP · max 2 MB.</p>
      </section>
    </div>
  );
}