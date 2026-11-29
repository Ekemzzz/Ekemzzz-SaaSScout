import { asyncHandler } from '../../utils/asyncHandler.js';
import * as adminService from './admin.service.js';

// GET /api/v1/admin/ping
// Minimal admin-guarded endpoint proving authenticate + requireAdmin work.
export const ping = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      message: 'Admin access confirmed',
      admin: { id: req.user.id, name: req.user.name, email: req.user.email },
    },
  });
});

// GET /api/v1/admin/submissions — moderation queue, optional status filter.
export const listSubmissions = asyncHandler(async (req, res) => {
  const data = await adminService.listSubmissions(req.validatedQuery);
  res.status(200).json({ success: true, data });
});

// GET /api/v1/admin/submissions/:id — full queue entry for the review screen.
export const getSubmission = asyncHandler(async (req, res) => {
  const data = await adminService.getSubmission(req.params.id);
  res.status(200).json({ success: true, data });
});

// POST /api/v1/admin/submissions/:id/approve — publishes the linked tool.
export const approveSubmission = asyncHandler(async (req, res) => {
  const data = await adminService.reviewSubmission(req.params.id, 'approve', req.user);
  res.status(200).json({ success: true, message: 'Submission approved', data });
});

// POST /api/v1/admin/submissions/:id/reject — hides the tool, keeps the note.
export const rejectSubmission = asyncHandler(async (req, res) => {
  const data = await adminService.reviewSubmission(req.params.id, 'reject', req.user, req.body.adminNote);
  res.status(200).json({ success: true, message: 'Submission rejected', data });
});

// GET /api/v1/admin/categories — all categories with total tool counts.
export const listCategories = asyncHandler(async (req, res) => {
  const data = await adminService.listCategoriesAdmin();
  res.status(200).json({ success: true, data });
});

// POST /api/v1/admin/categories
export const createCategory = asyncHandler(async (req, res) => {
  const data = await adminService.createCategory(req.body);
  res.status(201).json({ success: true, message: 'Category created', data });
});

// PATCH /api/v1/admin/categories/:id — rename regenerates the slug.
export const updateCategory = asyncHandler(async (req, res) => {
  const data = await adminService.updateCategory(req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Category updated', data });
});

// DELETE /api/v1/admin/categories/:id — refused while anything references it.
export const deleteCategory = asyncHandler(async (req, res) => {
  const data = await adminService.deleteCategory(req.params.id);
  res.status(200).json({ success: true, message: 'Category deleted', data });
});

// GET /api/v1/admin/users — user directory with activity counts.
export const listUsers = asyncHandler(async (req, res) => {
  const data = await adminService.listUsers(req.validatedQuery);
  res.status(200).json({ success: true, data });
});

// PATCH /api/v1/admin/users/:id — promote/demote (never yourself).
export const updateUserRole = asyncHandler(async (req, res) => {
  const data = await adminService.updateUserRole(req.params.id, req.body.role, req.user);
  res.status(200).json({ success: true, message: 'Role updated', data });
});

// GET /api/v1/admin/stats — dashboard counters and top tools.
export const stats = asyncHandler(async (req, res) => {
  const data = await adminService.dashboardStats();
  res.status(200).json({ success: true, data });
});