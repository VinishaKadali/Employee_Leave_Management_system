const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const path = require('path');

/* =========================
   AUTH MIDDLEWARE
========================= */
function isEmployeeLoggedIn(req, res, next) {
    if (!req.session || !req.session.userId) {
        return res.redirect('/login');
    }
    next();
}

/* =========================
   EMPLOYEE AUTH PAGE
========================= */
router.get('/auth', (req, res) => {
    res.sendFile(path.join(__dirname, '../views/employee_auth.html'));
});

/* =========================
   REGISTER PAGE
========================= */
router.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, '../views/employee_register.html'));
});

/* =========================
   EMPLOYEE DASHBOARD
========================= */
router.get('/dashboard', isEmployeeLoggedIn, (req, res) => {
    res.sendFile(path.join(__dirname, '../views/employee_dashboard.html'));
});

/* =========================
   EMPLOYEE PROFILE PAGE
========================= */
router.get('/profile', isEmployeeLoggedIn, (req, res) => {
    res.sendFile(path.join(__dirname, '../views/employee_profile.html'));
});

/* =========================
   PROFILE DATA API
========================= */
router.get('/profile-data', isEmployeeLoggedIn, (req, res) => {
    const userId = req.session.userId;

    const sql = `
        SELECT 
            u.full_name,
            u.email_address,
            u.user_role,
            p.department_name
        FROM lm_users u
        INNER JOIN lm_employee_profiles p 
            ON u.user_id = p.user_id
        WHERE u.user_id = ?
    `;

    db.query(sql, [userId], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Server error' });
        }

        if (result.length === 0) {
            return res.status(404).json({ error: 'Profile not found' });
        }

        res.json(result[0]);
    });
});

/* =========================
   EMPLOYEE REGISTRATION
========================= */
router.post('/register', async (req, res) => {
    const { full_name, email, password, department, job_role } = req.body;

    try {
        db.query(
            'SELECT user_id FROM lm_users WHERE email_address = ?',
            [email],
            async (err, result) => {
                if (err) return res.send('Database error');

                if (result.length > 0) {
                    return res.send('Email already registered');
                }

                const hashedPassword = await bcrypt.hash(password, 10);

                db.query(
                    'INSERT INTO lm_users (full_name, email_address, login_password, user_role) VALUES (?, ?, ?, ?)',
                    [full_name, email, hashedPassword, 'EMPLOYEE'],
                    (err, userResult) => {
                        if (err) return res.send('User insert failed');

                        db.query(
                            'INSERT INTO lm_employee_profiles (user_id, department_name, job_title) VALUES (?, ?, ?)',
                            [userResult.insertId, department, job_role],
                            (err) => {
                                if (err) return res.send('Profile insert failed');
                                res.redirect('/login');
                            }
                        );
                    }
                );
            }
        );
    } catch (error) {
        console.error(error);
        res.send('Something went wrong');
    }
});

module.exports = router;
