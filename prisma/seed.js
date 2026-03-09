const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create demo users
    const alice = await prisma.user.upsert({
        where: { email: 'alice@mirage.dev' },
        update: {},
        create: {
            email: 'alice@mirage.dev',
            name: 'Alice (Seeded)',
            posts: {
                create: [
                    {
                        title: 'Welcome to Mirage!',
                        content: 'This post was automatically seeded by the Mirage preview pipeline.',
                        published: true,
                    },
                    {
                        title: 'How Preview Environments Work',
                        content: 'Every PR gets its own isolated database, application, and URL. No manual setup needed.',
                        published: true,
                    },
                ],
            },
        },
    });

    const bob = await prisma.user.upsert({
        where: { email: 'bob@mirage.dev' },
        update: {},
        create: {
            email: 'bob@mirage.dev',
            name: 'Bob (Seeded)',
            posts: {
                create: [
                    {
                        title: 'Testing in Isolation',
                        content: 'Each PR namespace has strict NetworkPolicies. Your data is sandboxed.',
                        published: true,
                    },
                ],
            },
        },
    });

    console.log(`✅ Seeded ${await prisma.user.count()} users and ${await prisma.post.count()} posts.`);
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
