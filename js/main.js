// --- Global State ---
window.currentUser = null;
window.categories = [];
window.products = [];

// --- Session Management ---
function checkSession() {
    console.log('%c[Main] 5. Checking session...', 'color: #17a2b8;');
    makeRequest('check_session', {}, function(response) {
        if (response.success && response.user) {
            window.currentUser = response.user;
            console.log('[Main] 6. Session found. User is logged in.', window.currentUser);
            showView('homepage');
        } else {
            console.log('[Main] 6. No active session found.');
            showView('landing');
        }
    });
}

// --- App Initialization ---
document.addEventListener('DOMContentLoaded', function() {
    // Show landing quickly while data/session checks run
    showView('landing');

    // Load initial data then check session to possibly switch view
    loadInitialData(function() {
        checkSession();
    });
});
