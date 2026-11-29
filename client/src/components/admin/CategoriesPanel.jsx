import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { createCategory, deleteCategory, fetchAdminCategories, queryKeys, updateCategory } from '../../lib/queries';
import { getApiError } from '../../lib/api';
import { collapse, staggerContainer, staggerItem } from '../../lib/motion';
import CategoryIcon from '../ui/CategoryIcon';
import ConfirmDelete from '../ui/ConfirmDelete';
import { EmptyState, ErrorState, SkeletonBlock } from '../ui/States';
import { buttonPrimary, buttonSecondary, cardClass, errorTextClass, inputClass, labelClass } from '../ui/fields';

const EMPTY_FORM = { name: '', description: '', icon: '', sortOrder: '0' };

// Mirrors createCategorySchema / updateCategorySchema: name 2–60 required,
// description ≤500, icon ≤2048, sortOrder int 0–1000. On EDIT empty strings
// become null (nullable there); on CREATE empty optionals are omitted
// entirely — the create schema does not accept null.
function CategoryForm({ initial = EMPTY_FORM, submitLabel, mutation, onDone, mode = 'create' }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    const name = form.name.trim();
    if (name.length < 2 || name.length > 60) next.name = 'Name must be 2–60 characters.';
    const description = form.description.trim();
    if (description.length > 500) next.description = 'Description must be at most 500 characters.';
    const icon = form.icon.trim();
    if (icon.length > 2048) next.icon = 'Icon must be at most 2048 characters.';
    const sortOrder = Number(form.sortOrder);
    if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 1000) next.sortOrder = 'Sort order must be an integer 0–1000.';
    setErrors(next);
    if (Object.keys(next).length) return;
    const payload = { name, sortOrder };
    if (description) payload.description = description;
    else if (mode === 'edit') payload.description = null;
    if (icon) payload.icon = icon;
    else if (mode === 'edit') payload.icon = null;
    mutation.mutate(payload);
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      {mutation.isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {getApiError(mutation.error).message}
        </p>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className={labelClass}>
          Name
          <input
            type="text"
            maxLength={60}
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className={`${inputClass} mt-1`}
            placeholder="e.g. Developer Tools"
          />
          {errors.name && <p className={errorTextClass}>{errors.name}</p>}
        </label>
        <label className={labelClass}>
          Sort order
          <input
            type="number"
            min={0}
            max={1000}
            value={form.sortOrder}
            onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
            className={`${inputClass} mt-1`}
          />
          {errors.sortOrder && <p className={errorTextClass}>{errors.sortOrder}</p>}
        </label>
      </div>
      <label className={labelClass}>
        Description <span className="font-normal text-ink-faint">(optional)</span>
        <textarea
          rows={2}
          maxLength={500}
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className={`${inputClass} mt-1 resize-y`}
        />
        {errors.description && <p className={errorTextClass}>{errors.description}</p>}
      </label>
      <label className={labelClass}>
        Icon name <span className="font-normal text-ink-faint">(optional — e.g. sparkles, code, palette)</span>
        <input
          type="text"
          maxLength={2048}
          value={form.icon}
          onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
          className={`${inputClass} mt-1`}
        />
        {errors.icon && <p className={errorTextClass}>{errors.icon}</p>}
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={mutation.isPending} className={buttonPrimary}>
          {mutation.isPending ? 'Saving…' : submitLabel}
        </button>
        {onDone && (
          <button type="button" onClick={onDone} className={buttonSecondary}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function CategoryRow({ category }) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.adminCategories });
    queryClient.invalidateQueries({ queryKey: ['categories'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
  };

  const save = useMutation({
    mutationFn: (data) => updateCategory(category.id, data),
    onSuccess: () => {
      setEditing(false);
      invalidate();
    },
  });
  const remove = useMutation({
    mutationFn: () => deleteCategory(category.id),
    onSuccess: invalidate,
  });

  return (
    <motion.article variants={staggerItem} className={`${cardClass} p-5`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <CategoryIcon icon={category.icon} />
          <div className="min-w-0">
            <p className="font-display text-base font-bold">{category.name}</p>
            <p className="text-xs text-ink-faint">
              /{category.slug} · {category.toolCount} tool(s) · order {category.sortOrder}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            {editing ? 'Close' : 'Edit'}
          </button>
          <ConfirmDelete disabled={remove.isPending} onConfirm={() => remove.mutate()} />
        </div>
      </div>
      {remove.isError && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {getApiError(remove.error).message}
        </p>
      )}
      <AnimatePresence initial={false}>
        {editing && (
          <motion.div variants={collapse} initial="hidden" animate="visible" exit="exit" className="overflow-hidden">
            <div className="mt-4 border-t border-line pt-4">
              <CategoryForm
                mode="edit"
                initial={{
                  name: category.name,
                  description: category.description ?? '',
                  icon: category.icon ?? '',
                  sortOrder: String(category.sortOrder),
                }}
                submitLabel="Save changes"
                mutation={save}
                onDone={() => setEditing(false)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

// Admin category CRUD. Renames regenerate the slug server-side; delete is
// refused (409) while tools or submissions still reference the category.
export default function CategoriesPanel() {
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.adminCategories,
    queryFn: fetchAdminCategories,
  });

  const create = useMutation({
    mutationFn: (payload) => createCategory(payload),
    onSuccess: () => {
      setCreating(false);
      queryClient.invalidateQueries({ queryKey: queryKeys.adminCategories });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">Counts include tools of every status.</p>
        <button type="button" onClick={() => setCreating((v) => !v)} className={buttonPrimary}>
          {creating ? 'Close' : '+ New category'}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {creating && (
          <motion.div variants={collapse} initial="hidden" animate="visible" exit="exit" className="overflow-hidden">
            <div className={`${cardClass} p-6`}>
              <h2 className="mb-4 font-display text-base font-bold">Create category</h2>
              <CategoryForm submitLabel="Create category" mutation={create} onDone={() => setCreating(false)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isPending ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }, (_, i) => <SkeletonBlock key={i} className="h-20 w-full rounded-card" />)}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.length === 0 ? (
        <EmptyState title="No categories" message="Create the first category to organize the catalog." />
      ) : (
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-4">
          {data.map((category) => <CategoryRow key={category.id} category={category} />)}
        </motion.div>
      )}
    </div>
  );
}