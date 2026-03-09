const express = require('express');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', environment: process.env.ENVIRONMENT || 'unknown' });
});

// Root — Shows PR info and DB status
app.get('/', async (req, res) => {
    try {
        const userCount = await prisma.user.count();
        const postCount = await prisma.post.count();

        res.json({
            app: 'mirage-demo',
            pr: process.env.PR_NUMBER || 'local',
            environment: process.env.ENVIRONMENT || 'development',
            mirage_managed: process.env.MIRAGE_MANAGED === 'true',
            database: {
                connected: true,
                users: userCount,
                posts: postCount,
            },
            message: `🚀 This preview environment was provisioned by Mirage for PR #${process.env.PR_NUMBER || 'local'}.`
        });
    } catch (err) {
        res.status(500).json({
            app: 'mirage-demo',
            database: { connected: false, error: err.message },
        });
    }
});

// List all users
app.get('/api/users', async (req, res) => {
    const users = await prisma.user.findMany({ include: { posts: true } });
    res.json(users);
});

// List all posts
app.get('/api/posts', async (req, res) => {
    const posts = await prisma.post.findMany({ include: { author: true } });
    res.json(posts);
});

// Create a new post (to prove the environment is read/write)
app.post('/api/posts', async (req, res) => {
    const { title, content, authorEmail } = req.body;
    try {
        const post = await prisma.post.create({
            data: {
                title,
                content,
                author: { connect: { email: authorEmail } },
            },
        });
        res.status(201).json(post);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Graceful shutdown
process.on('SIGINT', async () => {
    await prisma.$disconnect();
    process.exit(0);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 mirage-demo running on port ${PORT}`);
    console.log(`   PR: ${process.env.PR_NUMBER || 'local'}`);
    console.log(`   ENV: ${process.env.ENVIRONMENT || 'development'}`);
});
