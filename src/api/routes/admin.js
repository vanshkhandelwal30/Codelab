import { Router } from 'express';
import { getConversations } from '../../db/conversations.js';

const router = Router();

// In a real app, this would be protected by JWT or session middleware.
// For demonstration, we'll just expose the endpoint.
router.get('/conversations', async (req, res) => {
  try {
    const rows = await getConversations();
    res.json(rows);
  } catch (error) {
    console.error('Failed to fetch conversations:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
