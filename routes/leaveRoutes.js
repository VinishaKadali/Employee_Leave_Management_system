const express = require('express');
const path = require('path');
const router = express.Router();
const db = require('../config/db');

/* =========================
   AUTH MIDDLEWARE
========================= */
function isEmployeeLoggedIn(req, res, next) {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    next();
}

/* =========================
   APPLY LEAVE PAGE
========================= */
router.get('/apply', isEmployeeLoggedIn, (req, res) => {
    res.sendFile(path.join(__dirname, '../views/apply_leave.html'));
});

/* =========================
   SUBMIT LEAVE
========================= */
router.post('/apply', isEmployeeLoggedIn, (req, res) => {
    const userId = req.session.userId;
    const { leave_type, start_date, end_date, reason } = req.body;

    const sql = `
        INSERT INTO lm_leave_requests
        (user_id, leave_type, start_date, end_date, reason, status)
        VALUES (?, ?, ?, ?, ?, 'PENDING')
    `;

    db.query(sql, [userId, leave_type, start_date, end_date, reason], (err) => {
        if (err) {
            console.error(err);
            return res.send('Error applying leave');
        }
        res.redirect('/leave/apply?success=1');
    });
});

/* =========================
   LEAVE HISTORY PAGE
========================= */
router.get('/history', isEmployeeLoggedIn, (req, res) => {
    res.sendFile(path.join(__dirname, '../views/leave_history.html'));
});

/* =========================
   LEAVE HISTORY DATA (API)
========================= */
router.get('/history-data', isEmployeeLoggedIn, (req, res) => {
    const userId = req.session.userId;

    const sql = `
        SELECT 
            leave_type,
            start_date,
            end_date,
            status
        FROM lm_leave_requests
        WHERE user_id = ?
        ORDER BY start_date DESC
    `;

    db.query(sql, [userId], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json([]);
        }
        res.json(result);
    });
});

module.exports = router;
