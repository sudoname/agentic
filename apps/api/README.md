# @agentic-church/api

Backend API server with Socket.IO and AI integration for the Agentic Church platform.

## Features

- **Real-time Communication**: Socket.IO for Discord-style chat rooms
- **AI Bible Study Assistant**: Claude/GPT integration with citation enforcement
- **Bible Database**: Fast queries against 23,000+ verses
- **Citation Validation**: Automatic verification of Bible references
- **Rate Limiting**: Redis-based rate limiting (ready to implement)
- **Scalable Architecture**: Redis adapter for Socket.IO horizontal scaling

## LLM Integration

### Supported Providers

1. **Anthropic Claude** (Recommended)
   - Models: claude-3-opus, claude-3-sonnet, claude-3-haiku
   - Streaming support
   - Function calling ready

2. **OpenAI**
   - Models: gpt-4-turbo-preview, gpt-4, gpt-3.5-turbo
   - Streaming support
   - Function calling ready

### Configuration

Set these environment variables in your `.env` file:

```bash
# LLM Provider Configuration
LLM_PROVIDER=anthropic           # or 'openai'
LLM_API_KEY=your_api_key_here
LLM_MODEL=claude-3-sonnet-20240229  # or 'gpt-4-turbo-preview'
LLM_MAX_TOKENS=2048
LLM_TEMPERATURE=0.7
LLM_STREAM=true
```

### AI Chat Flow

1. **Client sends AI request** via Socket.IO:
```typescript
socket.emit('ai:request', {
  roomId: 'room-123',
  userId: 'user-456',
  message: 'What does John 3:16 say about God\'s love?',
  translation: 'KJV'
});
```

2. **Server streams response**:
```typescript
// Start of response
socket.on('ai:response:start', (data) => {
  console.log('AI is responding...');
});

// Content chunks (streaming)
socket.on('ai:response:chunk', (data) => {
  console.log('Chunk:', data.content);
});

// End with citations
socket.on('ai:response:end', (data) => {
  console.log('Citations:', data.citations);
  // e.g., ["John 3:16", "Romans 5:8"]
});
```

3. **Citation Validation**:
   - AI response is scanned for Bible references
   - References are parsed: "John 3:16" → "JHN.3.16"
   - Database lookup verifies verses exist
   - Citations stored in `citations` table
   - Invalid references are flagged

4. **Message Broadcast**:
   - Complete AI message sent to all room members
   - Includes citations for UI display

### Citation Enforcement

The system enforces accurate Bible citations:

```typescript
// AI Response Example:
"God demonstrated His love in John 3:16, saying 'For God so loved the world...'"

// System Actions:
1. Extract reference: "John 3:16"
2. Normalize: "JHN.3.16"
3. Query database:
   SELECT text FROM bible_verses
   WHERE translation = 'KJV'
   AND bookCode = 'JHN'
   AND chapter = 3
   AND verse = 16

4. Verify AI quoted correctly
5. Store citation in database
6. Display with verse lookup in UI
```

### System Prompt

The AI is instructed to:
- **Always cite verses** when making biblical claims
- **Use exact format**: (Book Chapter:Verse) or (Book Chapter:Verse-EndVerse)
- **Never fabricate** or paraphrase verses
- **Acknowledge uncertainty** if unsure about a reference
- **Remain theologically neutral** across denominations

Example enforced format:
```
✅ "God's love is shown in John 3:16"
✅ "Paul teaches justification (Romans 3:23-24)"
❌ "The Bible says God helps those who help themselves"
❌ "As it says, love conquers all" (no citation)
```

## API Endpoints

### REST Endpoints

#### `GET /health`
Health check endpoint

Response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Socket.IO Events

#### Client → Server

**`ai:request`** - Request AI response
```typescript
{
  roomId: string;
  userId: string;
  message: string;
  translation?: string; // default: 'KJV'
}
```

**`room:join`** - Join a chat room
```typescript
roomId: string
```

**`room:leave`** - Leave a chat room
```typescript
roomId: string
```

#### Server → Client

**`ai:response:start`** - AI started responding
```typescript
{
  roomId: string;
}
```

**`ai:response:chunk`** - Streaming content chunk
```typescript
{
  roomId: string;
  content: string;
}
```

**`ai:response:end`** - Response complete
```typescript
{
  roomId: string;
  citations: string[];
}
```

**`ai:error`** - Error occurred
```typescript
{
  error: string;
}
```

**`message:received`** - New message in room
```typescript
{
  roomId: string;
  message: {
    content: string;
    messageType: 'user' | 'ai' | 'system';
    citations?: string[];
    createdAt: Date;
  };
}
```

## Development

```bash
# Start development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

## Architecture

```
apps/api/src/
├── handlers/
│   └── ai-chat.ts          # Socket.IO AI chat handler
├── services/
│   └── llm/
│       ├── llm-service.ts        # Main LLM service with citation enforcement
│       ├── anthropic-provider.ts # Claude implementation
│       └── openai-provider.ts    # OpenAI implementation
└── index.ts                # Express + Socket.IO server
```

## Citation Storage

Citations are stored with messages for transparency:

```sql
-- Example citation record
INSERT INTO citations (
  message_id,
  reference,      -- "JHN.3.16"
  translation,    -- "KJV"
  start_verse,    -- "JHN.3.16"
  end_verse       -- NULL (single verse)
)
```

## Rate Limiting (TODO)

Planned rate limits:
- **Chat burst**: 10 messages
- **Chat per minute**: 30 messages
- **AI per user per hour**: 20 requests
- **AI per room per hour**: 100 requests
- **Study plan cooldown**: 60 minutes
- **Summary cooldown**: 30 minutes

## Error Handling

AI chat errors are handled gracefully:

```typescript
// User not in room
{ error: "User is not a member of this room" }

// Invalid citation
{ error: "Citation 'InvalidBook 1:1' could not be validated" }

// API error
{ error: "LLM provider error: [details]" }
```

## Performance Considerations

- **Streaming**: Reduces perceived latency
- **Caching**: Bible verses cached in Redis (ready to implement)
- **Batch queries**: Multiple citations validated in parallel
- **Connection pooling**: Prisma handles database connections efficiently

## Security

- User authentication required (TODO)
- Room membership verified before AI requests
- Rate limiting prevents abuse (TODO)
- Citations validated before storage
- API keys never exposed to client

## Testing

Test the AI integration:

```bash
# Start the server
pnpm dev

# In another terminal, test with a WebSocket client
# (requires implementation of test client)
```

## Next Steps

1. ✅ LLM provider abstraction
2. ✅ Claude implementation
3. ✅ OpenAI implementation
4. ✅ Streaming support
5. ✅ Citation extraction
6. ✅ Citation validation
7. ⏳ Rate limiting
8. ⏳ User authentication
9. ⏳ Redis caching for verses
10. ⏳ Usage analytics
