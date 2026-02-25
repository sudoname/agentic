import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import { PrismaClient } from '@agentic-church/database';

// Load .env from project root
dotenv.config({ path: path.join(__dirname, '../../../.env') });

const prisma = new PrismaClient();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
import bibleRouter from './routes/bible';
app.use('/api/bible', bibleRouter);

// Message history endpoint
app.get('/api/messages/:roomId', async (req, res) => {
  try {
    const { roomId } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;
    const before = req.query.before as string; // Message ID for pagination

    const messages = await prisma.message.findMany({
      where: {
        roomId,
        ...(before && { id: { lt: before } }),
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    // Reverse to get chronological order (oldest first)
    const formattedMessages = messages.reverse().map(msg => {
      const displayName = msg.user.displayName || msg.user.username;
      return {
        id: msg.id,
        roomId: msg.roomId,
        userId: msg.userId,
        username: displayName,
        avatar: displayName.split(' ').map(n => n[0]).join('').toUpperCase() || 'U',
        content: msg.content,
        messageType: msg.messageType,
        timestamp: msg.createdAt,
        citations: msg.citations,
      };
    });

    res.json({
      messages: formattedMessages,
      hasMore: messages.length === limit,
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to fetch messages',
    });
  }
});

import { setupAIChatHandlers } from './handlers/ai-chat';

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Setup AI chat handlers
  setupAIChatHandlers(io, socket);

  // Handle room joining
  socket.on('room:join', (roomId: string) => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room ${roomId}`);
  });

  // Handle room leaving
  socket.on('room:leave', (roomId: string) => {
    socket.leave(roomId);
    console.log(`Socket ${socket.id} left room ${roomId}`);
  });

  // Handle message sending
  socket.on('message:send', async (data: { roomId: string; userId: string; content: string }) => {
    try {
      console.log(`Message from ${data.userId} in room ${data.roomId}:`, data.content);

      // Get or create user
      let user = await prisma.user.findUnique({ where: { id: data.userId } });
      if (!user) {
        // Try to find by username if ID lookup fails
        const username = data.userId === 'user1' ? 'john_doe' : 'jane_smith';
        user = await prisma.user.findUnique({ where: { username } });

        if (!user) {
          // Create a temporary user if doesn't exist (until we add proper auth)
          const displayName = data.userId === 'user1' ? 'John Doe' : 'Jane Smith';
          user = await prisma.user.create({
            data: {
              id: data.userId,
              email: `${data.userId}@temp.com`,
              username,
              displayName,
            },
          });
        }
      }

      // Save message to database
      const savedMessage = await prisma.message.create({
        data: {
          roomId: data.roomId,
          userId: data.userId,
          content: data.content,
          messageType: 'user',
        },
      });

      // Broadcast to all clients in the room
      const displayName = user.displayName || user.username;
      const message = {
        id: savedMessage.id,
        roomId: savedMessage.roomId,
        userId: savedMessage.userId,
        username: displayName,
        avatar: displayName.split(' ').map(n => n[0]).join('').toUpperCase() || 'U',
        message: {
          content: savedMessage.content,
          messageType: savedMessage.messageType,
          createdAt: savedMessage.createdAt,
        },
      };

      io.to(data.roomId).emit('message:received', message);
    } catch (error) {
      console.error('Error handling message:', error);
      socket.emit('message:error', {
        error: error instanceof Error ? error.message : 'Failed to send message',
      });
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
