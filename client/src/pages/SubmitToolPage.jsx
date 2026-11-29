import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { fetchCategories, fetchTags, queryKeys, submitTool } from '../lib/queries';
import { getApiError } from '../lib/api';
import { isValidHttpUrl, PRICING_LABELS } from '../lib/format';
import { fadeInUp, scaleIn } from '../lib/motion';
import usePageTitle from '../lib/usePageTitle';
import MediaStep from '../components/submit/MediaStep';
import { buttonPrimary, buttonSecondary, cardClass, errorTextClass, inputClass, labelClass } from '../components/ui/fields';

const STEPS = ['Basics', 'Details', 'Pricing', 'Media', 'Review'];
const MAX_TAGS = 10;

const EMPTY_FORM = {
  name: '',
  tagline: '',
  websiteUrl: '',
  categorySlug: '',
  description: '',
  tags: [],
  pricingModel: 'FREEMIUM',
  startingPrice: '',
  freeTrial: false,
  logoUrl: '',
};

// Client-side mirrors of createToolSchema — the API re-validates everything.
function validateStep(step, form) {
  const errors = {};
  if (step === 0) {
    const name = form.name.trim();
    if (name.length < 2 || name.length > 80) errors.name = 'Name must be 2–80 characters.';
    const tagline = form.tagline.trim();
    if (tagline.length < 5 || tagline.length > 160) errors.tagline = 'Tagline must be 5–160 characters.';
    if (!isValidHttpUrl(form.websiteUrl.trim())) errors.websiteUrl = 'Enter a valid http(s) URL.';
    if (!form.categorySlug) errors.categorySlug = 'Pick a category.';
  }
  if (step === 1) {
    const description = form.description.trim();
    if (description.length < 10 || description.length > 5000) errors.description = 'Description must be 10–5000 characters.';
    if (form.tags.length > MAX_TAGS) errors.tags = `At most ${MAX_TAGS} tags.`;
  }
  if (step === 2) {
    if (form.startingPrice !== '') {
      const price = Number(form.startingPrice);
      if (!Number.isFinite(price) || price < 0 || price > 99999999.99) {
        errors.startingPrice = 'Enter a price between 0 and 99,999,999.99.';
      }
    }
  }
  if (step === 3) {
    if (form.logoUrl && !isValidHttpUrl(form.logoUrl)) errors.logoUrl = 'Logo must be a valid http(s) URL.';
  }
  return errors;
}

function Field({ label, error, hint, children }) {
  return (
    <div>
      <span className={labelClass}>{label}</span>
      <div className="mt-1">{children}</div>
      {hint && !error && <p className="mt-1 text-xs text-ink-faint">{hint}</p>}
      {error && <p className={errorTextClass}>{error}</p>}
    </div>
  );
}

export default function SubmitToolPage() {
  usePageTitle('Submit a tool');
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const { data: categories = [] } = useQuery({
    queryKey: queryKeys.categories,
    queryFn: fetchCategories,
    staleTime: 5 * 60_000,
  });
  const { data: tags = [] } = useQuery({
    queryKey: queryKeys.tags,
    queryFn: fetchTags,
    staleTime: 5 * 60_000,
  });

  const patch = (partial) => setForm((f) => ({ ...f, ...partial }));
  const setField = (field) => (e) => patch({ [field]: e.target.value });

  const goNext = () => {
    const stepErrors = validateStep(step, form);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length === 0) setStep((s) => s + 1);
  };

  const toggleTag = (slug) => {
    const next = form.tags.includes(slug)
      ? form.tags.filter((t) => t !== slug)
      : [...form.tags, slug];
    if (next.length > MAX_TAGS) return;
    patch({ tags: next });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const payload = {
        name: form.name.trim(),
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        websiteUrl: form.websiteUrl.trim(),
        categorySlug: form.categorySlug,
        pricingModel: form.pricingModel,
        freeTrial: form.freeTrial,
        tags: form.tags,
        ...(form.logoUrl ? { logoUrl: form.logoUrl } : {}),
        ...(form.startingPrice !== '' ? { startingPrice: Number(form.startingPrice) } : {}),
      };
      const tool = await submitTool(payload);
      setSubmitted(tool);
    } catch (err) {
      setSubmitError(getApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setSubmitError('');
    setSubmitted(null);
    setStep(0);
  };

  // Success screen — the tool is PENDING until an admin approves it.
  if (submitted) {
    return (
      <div className="mx-auto w-full max-w-xl px-gutter py-section">
        <motion.div variants={scaleIn} initial="hidden" animate="visible" className={`${cardClass} p-8 text-center`}>
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-100 text-2xl">✓</span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">Tool submitted for review</h1>
          <p className="mt-2 text-sm text-ink-muted">
            <span className="font-semibold text-ink">{submitted.name}</span> is now in the moderation
            queue. Once approved it will appear in the public catalog.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={`/tools/${submitted.slug}`} className={buttonPrimary}>Preview listing</Link>
            <button type="button" className={buttonSecondary} onClick={reset}>Submit another</button>
            <Link to="/dashboard" className={buttonSecondary}>My dashboard</Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const categoryName = categories.find((c) => c.slug === form.categorySlug)?.name;

  return (
    <div className="mx-auto w-full max-w-2xl px-gutter py-10">
      <motion.div variants={fadeInUp} initial="hidden" animate="visible">
        <h1 className="text-3xl font-bold tracking-tight">Submit a tool</h1>
        <p className="mt-2 text-ink-muted">
          Five quick steps. Every submission is reviewed before it goes live.
        </p>

        {/* Stepper */}
        <ol className="mt-8 flex items-center gap-2" aria-label="Form progress">
          {STEPS.map((label, i) => (
            <li key={label} className="flex flex-1 flex-col items-center gap-1.5">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                  i < step
                    ? 'bg-brand-600 text-white'
                    : i === step
                      ? 'bg-brand-50 text-brand-700 ring-2 ring-brand-600'
                      : 'bg-surface-muted text-ink-faint'
                }`}
                aria-current={i === step ? 'step' : undefined}
              >
                {i < step ? '✓' : i + 1}
              </span>
              <span className={`hidden text-xs sm:block ${i === step ? 'font-semibold text-brand-700' : 'text-ink-faint'}`}>
                {label}
              </span>
            </li>
          ))}
        </ol>

        {/* Step body */}
        <div className={`${cardClass} mt-6 p-6 sm:p-8`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} variants={fadeInUp} initial="hidden" animate="visible" exit="hidden">
              {step === 0 && (
                <div className="space-y-5">
                  <Field label="Tool name" error={errors.name}>
                    <input type="text" maxLength={80} value={form.name} onChange={setField('name')} className={inputClass} placeholder="e.g. Acme Analytics" />
                  </Field>
                  <Field label="Tagline" error={errors.tagline} hint="One sentence — what does it do? (5–160 characters)">
                    <input type="text" maxLength={160} value={form.tagline} onChange={setField('tagline')} className={inputClass} placeholder="Product analytics for teams that ship fast" />
                  </Field>
                  <Field label="Website URL" error={errors.websiteUrl}>
                    <input type="url" value={form.websiteUrl} onChange={setField('websiteUrl')} className={inputClass} placeholder="https://example.com" />
                  </Field>
                  <Field label="Category" error={errors.categorySlug}>
                    <select value={form.categorySlug} onChange={setField('categorySlug')} className={inputClass}>
                      <option value="">Choose a category…</option>
                      {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                    </select>
                  </Field>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <Field label="Description" error={errors.description} hint={`${form.description.trim().length}/5000 characters (min 10)`}>
                    <textarea rows={7} maxLength={5000} value={form.description} onChange={setField('description')} className={`${inputClass} resize-y`} placeholder="What does the tool do, who is it for, and what makes it different?" />
                  </Field>
                  <Field label={`Tags (${form.tags.length}/${MAX_TAGS})`} error={errors.tags} hint="Optional — pick up to 10 that describe the tool.">
                    <div className="flex flex-wrap gap-1.5">
                      {tags.map((tag) => {
                        const active = form.tags.includes(tag.slug);
                        return (
                          <button
                            key={tag.slug}
                            type="button"
                            onClick={() => toggleTag(tag.slug)}
                            aria-pressed={active}
                            disabled={!active && form.tags.length >= MAX_TAGS}
                            className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                              active
                                ? 'bg-brand-600 text-white'
                                : 'bg-surface-muted text-ink-muted hover:bg-brand-50 hover:text-brand-700 disabled:opacity-40'
                            }`}
                          >
                            {tag.name}
                          </button>
                        );
                      })}
                    </div>
                  </Field>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <Field label="Pricing model">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {Object.entries(PRICING_LABELS).map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => patch({ pricingModel: value, ...(value === 'FREE' ? { startingPrice: '' } : {}) })}
                          aria-pressed={form.pricingModel === value}
                          className={`rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
                            form.pricingModel === value
                              ? 'border-brand-600 bg-brand-50 text-brand-700'
                              : 'border-line bg-surface text-ink-muted hover:border-brand-300'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </Field>
                  {form.pricingModel !== 'FREE' && (
                    <Field label="Starting price (USD/month)" error={errors.startingPrice} hint="Optional — leave blank if unsure.">
                      <input type="number" min="0" max="99999999.99" step="0.01" value={form.startingPrice} onChange={setField('startingPrice')} className={inputClass} placeholder="9.99" />
                    </Field>
                  )}
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-muted">
                    <input type="checkbox" className="accent-brand-600" checked={form.freeTrial} onChange={(e) => patch({ freeTrial: e.target.checked })} />
                    Offers a free trial
                  </label>
                </div>
              )}

              {step === 3 && (
                <MediaStep logoUrl={form.logoUrl} onPatch={patch} />
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <h2 className="font-display text-lg font-bold">Review your listing</h2>
                  {submitError && (
                    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{submitError}</p>
                  )}
                  <dl className="divide-y divide-line text-sm">
                    {[
                      ['Name', form.name],
                      ['Tagline', form.tagline],
                      ['Website', form.websiteUrl],
                      ['Category', categoryName],
                      ['Pricing', `${PRICING_LABELS[form.pricingModel]}${form.startingPrice !== '' ? ` · from $${Number(form.startingPrice)}` : ''}${form.freeTrial ? ' · free trial' : ''}`],
                      ['Tags', form.tags.length ? form.tags.join(', ') : 'None'],
                      ['Media', form.logoUrl ? '1 logo' : 'No logo'],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-4 py-2.5">
                        <dt className="shrink-0 text-ink-muted">{label}</dt>
                        <dd className="break-all text-right font-medium">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Description</h3>
                    <p className="mt-2 max-h-40 overflow-y-auto whitespace-pre-line text-sm leading-6 text-ink-muted">{form.description}</p>
                  </div>
                  <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-800">
                    Submitting creates a pending listing. Our team reviews it before it appears publicly.
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Step navigation */}
          <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
            <button type="button" className={buttonSecondary} onClick={() => setStep((s) => s - 1)} disabled={step === 0 || submitting}>
              Back
            </button>
            {step < STEPS.length - 1 ? (
              <button type="button" className={buttonPrimary} onClick={goNext}>
                Continue
              </button>
            ) : (
              <button type="button" className={buttonPrimary} onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit for review'}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}