import express from 'express';
import { createConsent, getConsent, updateConsent, deleteConsent } from '../controllers/consentController.js';
import csrfProtection, { csrfErrorHandler } from '../middleware/csrfMiddleware.js';

const router = express.Router();

// Write operations protected by centralized CSRF (SameSite=None in prod)
router.post('/', csrfProtection, createConsent);
router.get('/', getConsent);
router.put('/', csrfProtection, updateConsent);
router.delete('/', deleteConsent);

// Map EBADCSRFTOKEN -> 403 JSON (never 500)
router.use(csrfErrorHandler);

export default router;
