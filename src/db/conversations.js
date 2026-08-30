import { query } from './pool.js';

export async function logConversation(sessionId, userMessage, aiResponse, escalated = false) {
  const sql = `
    INSERT INTO conversations (session_id, user_message, ai_response, escalated)
    VALUES ($1, $2, $3, $4)
    RETURNING id
  `;
  const result = await query(sql, [sessionId, userMessage, aiResponse, escalated]);
  return result.rows[0].id;
}

export async function updateFeedback(conversationId, feedbackScore) {
  const sql = `
    UPDATE conversations
    SET feedback_score = $1
    WHERE id = $2
  `;
  await query(sql, [feedbackScore, conversationId]);
}

export async function getConversations() {
  const sql = `
    SELECT id, session_id, user_message, ai_response, feedback_score, escalated, created_at
    FROM conversations
    ORDER BY created_at DESC
  `;
  const result = await query(sql);
  return result.rows;
}
