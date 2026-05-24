require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const dns = require('node:dns');

// Fix for 'ENOTFOUND' errors in some Node.js environments
dns.setDefaultResultOrder('ipv4first');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('CRITICAL: Supabase credentials missing from .env file.');
}

const supabase = createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
    res.send('Green Ajax Backend is running');
});

// Green Ajax Endpoint: Check for updates after a certain timestamp
app.get('/api/check', async (req, res) => {
    const { since } = req.query;
    
    if (!since) {
        return res.status(400).json({ error: 'Timestamp "since" is required' });
    }

    try {
        // Query the latest update timestamp from the 'announcements' table
        const { data, error } = await supabase
            .from('announcements')
            .select('updated_at')
            .order('updated_at', { ascending: false })
            .limit(1);

        if (error) throw error;

        const latestUpdate = data.length > 0 ? new Date(data[0].updated_at).getTime() : 0;
        const clientSince = parseInt(since);

        if (latestUpdate > clientSince) {
            // Data has changed
            res.json({ updated: true, timestamp: latestUpdate });
        } else {
            // Data has NOT changed - Send small response
            res.status(304).end(); // 304 Not Modified
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Fetch all content or delta if `since` is provided
app.get('/api/content', async (req, res) => {
    try {
        const { since } = req.query;
        let query = supabase.from('announcements').select('*').order('updated_at', { ascending: false });
        
        if (since && !isNaN(parseInt(since))) {
            const sinceDate = new Date(parseInt(since)).toISOString();
            query = query.gt('updated_at', sinceDate);
        }

        const { data, error } = await query;

        if (error) throw error;
        res.json(data);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Custom Auth: Signup (No email confirmation needed)
app.post('/api/signup', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and Password are required' });

    try {
        // Check if user already exists
        const { data: existingUser } = await supabase
            .from('user_accounts')
            .select('id')
            .eq('email', email)
            .maybeSingle();

        if (existingUser) return res.status(400).json({ error: 'Account already exists' });

        const { data, error } = await supabase
            .from('user_accounts')
            .insert([{ email, password }]) // In production, hash this password!
            .select();

        if (error) throw error;
        res.status(201).json({ user: data[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Signup failed' });
    }
});

// Custom Auth: Login
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const { data, error } = await supabase
            .from('user_accounts')
            .select('*')
            .eq('email', email)
            .eq('password', password)
            .maybeSingle();

        if (error || !data) return res.status(401).json({ error: 'Invalid email or password' });

        res.json({ user: data });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Login failed' });
    }
});

app.post('/api/content', async (req, res) => {
    const { title, content, media_url, media_type } = req.body;
    
    try {
        const { data, error } = await supabase
            .from('announcements')
            .insert([{ 
                title, 
                content, 
                media_url, 
                media_type, 
                updated_at: new Date().toISOString() 
            }])
            .select();

        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.delete('/api/content/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { error } = await supabase
            .from('announcements')
            .delete()
            .eq('id', id);

        if (error) throw error;
        res.json({ message: 'Content deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
