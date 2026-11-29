import { asyncHandler } from '../../utils/asyncHandler.js';
import * as toolsService from './tools.service.js';

// GET /api/v1/tools — public catalog browse (APPROVED only).
export const listTools = asyncHandler(async (req, res) => {
  const data = await toolsService.listTools(req.validatedQuery);
  res.status(200).json({ success: true, data });
});

// GET /api/v1/tools/:slug — public detail; owners/admins also see pending tools.
export const getTool = asyncHandler(async (req, res) => {
  const tool = await toolsService.getToolBySlug(req.params.slug, req.user);
  res.status(200).json({ success: true, data: { tool } });
});

// GET /api/v1/tools/trending — most viewed/clicked approved tools.
export const trending = asyncHandler(async (req, res) => {
  const data = await toolsService.trendingTools(req.validatedQuery);
  res.status(200).json({ success: true, data });
});

// POST /api/v1/tools/:slug/click — outbound website click counter.
export const click = asyncHandler(async (req, res) => {
  const data = await toolsService.recordClick(req.params.slug);
  res.status(200).json({ success: true, data });
});

// GET /api/v1/tools/:slug/alternatives — similar tools by category/tags.
export const alternatives = asyncHandler(async (req, res) => {
  const data = await toolsService.getAlternatives(req.params.slug, req.validatedQuery);
  res.status(200).json({ success: true, data });
});

// GET /api/v1/tools/compare?slugs=a,b,c — side-by-side comparison.
export const compare = asyncHandler(async (req, res) => {
  const data = await toolsService.compareTools(req.validatedQuery.slugs);
  res.status(200).json({ success: true, data });
});

// POST /api/v1/tools — authenticated submission; new tools start as PENDING.
export const createTool = asyncHandler(async (req, res) => {
  const tool = await toolsService.createTool(req.body, req.user);
  res.status(201).json({ success: true, message: 'Tool submitted — pending review', data: { tool } });
});

// PATCH /api/v1/tools/:id — owner or admin.
export const updateTool = asyncHandler(async (req, res) => {
  const tool = await toolsService.updateTool(req.params.id, req.body, req.user);
  res.status(200).json({ success: true, data: { tool } });
});

// DELETE /api/v1/tools/:id — owner or admin.
export const deleteTool = asyncHandler(async (req, res) => {
  await toolsService.deleteTool(req.params.id, req.user);
  res.status(200).json({ success: true, message: 'Tool deleted' });
});
