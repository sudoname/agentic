import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Create sample users
  const user1 = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      email: 'john@example.com',
      username: 'john_doe',
      displayName: 'John Doe',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'jane@example.com' },
    update: {},
    create: {
      email: 'jane@example.com',
      username: 'jane_smith',
      displayName: 'Jane Smith',
    },
  });

  console.log('Created users:', { user1: user1.username, user2: user2.username });

  // Create sample workspace
  const workspace = await prisma.workspace.upsert({
    where: { id: 'sample-workspace-1' },
    update: {},
    create: {
      id: 'sample-workspace-1',
      name: 'Bible Study Community',
      description: 'A community for Bible study and discussion',
      ownerId: user1.id,
    },
  });

  console.log('Created workspace:', workspace.name);

  // Add workspace members
  await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId: user1.id,
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      userId: user1.id,
      role: 'owner',
    },
  });

  await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId: user2.id,
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      userId: user2.id,
      role: 'member',
    },
  });

  console.log('Added workspace members');

  // Create sample rooms
  const room1 = await prisma.room.upsert({
    where: { id: 'general-study-room' },
    update: {},
    create: {
      id: 'general-study-room',
      workspaceId: workspace.id,
      name: 'General Study',
      description: 'General Bible study discussions',
      isPublic: true,
    },
  });

  const room2 = await prisma.room.upsert({
    where: { id: 'new-testament-room' },
    update: {},
    create: {
      id: 'new-testament-room',
      workspaceId: workspace.id,
      name: 'New Testament',
      description: 'Focused on New Testament study',
      isPublic: true,
    },
  });

  console.log('Created rooms:', { room1: room1.name, room2: room2.name });

  // Add room members
  await prisma.roomMember.upsert({
    where: {
      roomId_userId: {
        roomId: room1.id,
        userId: user1.id,
      },
    },
    update: {},
    create: {
      roomId: room1.id,
      userId: user1.id,
      role: 'admin',
    },
  });

  await prisma.roomMember.upsert({
    where: {
      roomId_userId: {
        roomId: room1.id,
        userId: user2.id,
      },
    },
    update: {},
    create: {
      roomId: room1.id,
      userId: user2.id,
      role: 'member',
    },
  });

  await prisma.roomMember.upsert({
    where: {
      roomId_userId: {
        roomId: room2.id,
        userId: user1.id,
      },
    },
    update: {},
    create: {
      roomId: room2.id,
      userId: user1.id,
      role: 'admin',
    },
  });

  console.log('Added room members');
  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
