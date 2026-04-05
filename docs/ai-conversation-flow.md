# AI Conversation Flow

## Overview

The result dashboard now uses a dual-role AI architecture:

- `AIAdvisor` shows a brief verdict with a short reason and confidence level.
- `AIChat` shows the detailed consultation and supports follow-up questions.

## Request Sequence

1. The user finishes a solar calculation.
2. No AI request is sent automatically.
3. When the user clicks the AI trigger, the frontend starts two requests in parallel:
   - `POST /api/ai/brief-verdict`
   - `POST /api/ai/analysis`
4. The brief verdict fills the first panel as soon as it returns.
5. The detailed response becomes the first assistant message in the chat panel.
6. Follow-up questions reuse `POST /api/ai/analysis` with:
   - `conversationId`
   - `initialAnalysis`
   - `conversationContext`

## Backend Notes

- Brief verdict responses are cached in memory by a hash of the result payload.
- Detailed chat conversations are stored in memory by `conversationId`.
- AI prompts explicitly avoid any 0-100 alignment score references.

## Frontend Notes

- `useAIAdvice` owns both verdict state and chat state.
- `AIChat` supports:
  - quick-reply suggestions
  - manual text follow-ups
  - conversation reset
  - loading and error states
