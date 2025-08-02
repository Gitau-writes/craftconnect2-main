function register() {
    console.log('%c[Auth] Attempting registration...', 'color: #ffc107;');
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;

    if (!name || !email || !password || !role) {
        alert('Please fill in all fields');
        return;
    }

    makeRequest('register', {name, email, password, role}, function(response) {
        if (response.success) {
            alert('Registration successful! Please login.');
            console.log('%c[Auth] Registration successful.', 'color: #28a745;');
            window.location.reload();
        } else {
            alert('Registration failed: ' + response.message);
            console.error('[Auth] Registration failed:', response.message);
        }
    });
}

function login() {
    console.log('%c[Auth] Attempting login...', 'color: #ffc107;');
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }

    makeRequest('login', {email, password}, function(response) {
        if (response.success) {
            currentUser = response.user;
            console.log('%c[Auth] Login successful. User:', 'color: #28a745;', currentUser);
            window.location.reload();
        } else {
            alert('Invalid credentials');
            console.error('[Auth] Login failed: Invalid credentials');
        }
    });
}

function logout() {
    console.log('%c[Auth] Attempting logout...', 'color: #ffc107;');
    makeRequest('logout', {}, function(response) {
        if (response.success) {
            currentUser = null;
            console.log('%c[Auth] Logout successful.', 'color: #28a745;');
            // Clear other local data if necessary
            window.location.reload();
            // Optionally, force a reload to clear all state
            // window.location.reload();
        } else {
            console.error('Logout failed:', response.message);
            alert('Logout failed. Please try again.');
        }
    });
}
