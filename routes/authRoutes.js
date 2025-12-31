const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');

/* 🔐 LOGIN PAGE */
router.get('/login', (req, res) => {
    res.sendFile('login.html', { root: './views' });
});

router.post('/admin/login', (req, res) => {
    const { email, password } = req.body;

    // check admin table
    if (email === 'admin@gmail.com' && password === 'admin123') {
        req.session.adminId = 1;
        return res.redirect('/admin/dashboard');
    }

    res.send('Invalid admin credentials');
});


/* 🔐 HANDLE LOGIN */
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    db.query(
        'SELECT * FROM lm_users WHERE email_address = ?',
        [email],
        async (err, results) => {
            if (err) {
                console.error(err);
                return res.send('Database error');
            }

            if (results.length === 0) {
                return res.send('Invalid credentials');
            }

            const user = results[0];
            const match = await bcrypt.compare(password, user.login_password);

            if (!match) {
                return res.send('Invalid credentials');
            }

            // ✅ SESSION SET — THIS IS CRITICAL
            req.session.userId = user.user_id;
            req.session.userRole = user.user_role;

            // ✅ REDIRECT BASED ON ROLE
            if (user.user_role === 'ADMIN') {
                res.redirect('/admin/dashboard');
            } else {
                res.redirect('/employee/dashboard');
            }
        }
    );
});

/* =========================
   LOGOUT
========================= */
router.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error(err);
            return res.send('Logout failed');
        }
        res.redirect('/login');
    });
});

module.exports = router;
