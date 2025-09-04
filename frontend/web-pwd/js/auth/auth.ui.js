// UI functions for authentication
const authUI = {
    /**
     * Update the UI with user information
     * @param {Object} user - User data
     */
    updateAuthUI(user) {
        const userInfo = document.getElementById('userInfo');
        if (userInfo) {
            userInfo.innerHTML = /*html*/ `
                <i class="fas fa-user"></i>
                <span>${user.username} (${user.role})</span>
            `;
        }
    },

    /**
     * Clear authentication UI elements
     */
    clearAuthUI() {
        const userInfo = document.getElementById('userInfo');
        if (userInfo) userInfo.innerHTML = '';
    }
};