const express = require('express');
const router = express.Router();
const db = require('../config/db');
const path = require('path');

/* =========================
   ADMIN LOGIN PAGE
========================= */
router.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../views/admin_login.html'));
});

/* =========================
   ADMIN LOGIN POST
========================= */
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    const sql = `
        SELECT * FROM lm_users
        WHERE email_address = ?
    `;

    db.query(sql, [email], (err, result) => {
        if (err || result.length === 0) {
            return res.send('Invalid admin credentials');
        }

        const admin = result[0];

        if (password !== admin.login_password) {
            return res.send('Wrong password');
        }

        req.session.adminId = admin.user_id;
        res.redirect('/admin/dashboard');
    });
});

/* =========================
   ADMIN DASHBOARD
========================= */
router.get('/dashboard', (req, res) => {
    if (!req.session.adminId) {
        return res.redirect('/admin/login');
    }
    res.sendFile(path.join(__dirname, '../views/admin_dashboard.html'));
});

/* =========================
   MANAGE LEAVES PAGE
========================= */
router.get('/manage-leaves', (req, res) => {
    if (!req.session.adminId) {
        return res.redirect('/admin/login');
    }
    res.sendFile(path.join(__dirname, '../views/admin_manage_leaves.html'));
});

/* =========================
   FETCH LEAVE DATA (API)
========================= */
router.get('/manage-leaves-data', (req, res) => {
    const sql = `
        SELECT 
            l.leave_id,
            l.leave_type,
            l.start_date,
            l.end_date,
            l.reason,
            l.status,
            u.full_name
        FROM lm_leave_requests l
        JOIN lm_users u ON l.user_id = u.user_id
        ORDER BY l.created_at DESC
    `;

    db.query(sql, (err, rows) => {
        if (err) {
            console.error(err);
            return res.json([]);
        }
        res.json(rows);
    });
});

/* =========================
   APPROVE / REJECT LEAVE
========================= */
router.post('/leave-action', (req, res) => {
    const { leaveId, status } = req.body;

    const sql = `
        UPDATE lm_leave_requests
        SET status = ?
        WHERE leave_id = ?
    `;

    db.query(sql, [status, leaveId], (err) => {
        if (err) {
            console.error(err);
            return res.send('DB error');
        }
        res.redirect('/admin/manage-leaves');
    });
});

/* =========================
   LOGOUT
========================= */
router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

module.exports = router;
