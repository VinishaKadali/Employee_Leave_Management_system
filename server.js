const express = require('express');
const path = require('path');
const session = require('express-session');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const leaveRoutes = require('./routes/leaveRoutes');

const app = express();

/* =========================
   BODY PARSING (MUST BE FIRST)
========================= */
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* =========================
   SESSION CONFIG (BEFORE ROUTES)
========================= */
app.use(session({
    secret: 'leave_mgmt_secret_v2',
    resave: false,
    saveUninitialized: false
}));

/* =========================
   STATIC FILES
========================= */
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'views')));

/* =========================
   ROUTES (ONLY ONCE)
========================= */
app.use('/employee', employeeRoutes);
app.use('/admin', adminRoutes);
app.use('/leave', leaveRoutes);
app.use('/', authRoutes);

/* =========================
   HOME PAGE
========================= */
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

/* =========================
   SERVER START
========================= */
app.listen(3000, () => {
    console.log('✅ Server running on http://localhost:3000');
});
