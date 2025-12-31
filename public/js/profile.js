fetch('/employee/profile-data')
    .then(res => {
        if (!res.ok) {
            throw new Error('Not logged in');
        }
        return res.json();
    })
    .then(data => {
        document.getElementById('name').innerText = data.full_name;
        document.getElementById('email').innerText = data.email_address;
        document.getElementById('department').innerText = data.department_name;
        document.getElementById('role').innerText = data.user_role;
    })
    .catch(err => {
        document.getElementById('name').innerText = 'Session Expired';
    });
