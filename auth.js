// Authentication System for Expense Tracker
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.init();

    }

    async init() {
        this.checkSession();
        this.setupEventListeners();
        await this.createDefaultUser();
    }

    // Create a default user for demo purposes
    async createDefaultUser() {
        // console.log('Creating default user...');
        const users = await this.getUsers();
        // console.log('Existing users:', users.map(u => u.username));
        if (!users.find(user => user.username === 'demo')) {
            const defaultUser = {
                id: 'user_' + Date.now(),
                username: 'demo',
                password: 'demo123', // In real app, this would be hashed
                email: 'demo@example.com',
                createdAt: new Date().toISOString()
            };
            users.push(defaultUser);
            // console.log('Saving default user:', defaultUser.username);
            await this.saveUsers(users);
            // console.log('Default user created');
        } else {
            // console.log('Default user already exists');
        }
    }

    // Get all users from server
    async getUsers() {
        try {
            const response = await fetch('/api/users');
            if (response.ok) {
                const data = await response.json();
                return Object.values(data);
            }
            return [];
        } catch (error) {
            console.error('Error getting users:', error);
            return [];
        }
    }

    // Save users to server
    async saveUsers(users) {
        try {
            // For simplicity, save each user individually
            for (const user of users) {
                const response = await fetch('/api/users', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(user),
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(errorText || 'Failed to save user');
                }
            }
        } catch (error) {
            console.error('Error saving users:', error);
            throw error;
        }
    }

    // Register a new user
    async register(username, password, email) {
        username = (username || '').trim();
        password = (password || '').trim();
        email = (email || '').trim();

        if (!username) {
            throw new Error('Username is required');
        }

        if (!email) {
            throw new Error('Email is required');
        }

        if (!password) {
            throw new Error('Password is required');
        }

        if (password.length < 6) {
            throw new Error('Password must be at least 6 characters long');
        }

        const users = [];

        // Check if user already exists
        if (users.find(user => user.username === username)) {
            throw new Error('Username already exists');
        }

        const newUser = {
            id: 'user_' + Date.now(),
            username,
            password, // In real app, hash this password
            email,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        // console.log('Saving new user:', newUser.username);
        await this.saveUsers(users);
        // console.log('User registered successfully');
        return newUser;
    }

    // Login user
    async login(username, password) {
        username = (username || '').trim();
        password = (password || '').trim();

        if (!username || !password) {
            throw new Error('Please enter both username and password');
        }

        const users = await this.getUsers();
        const user = users.find(u => u.username === username && u.password === password);

        if (!user) {
            throw new Error('Invalid username or password');
        }

        // Create session
        this.currentUser = user;
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        sessionStorage.setItem('sessionToken', this.generateToken());

        return user;
    }

    // Logout user
    logout() {
        this.currentUser = null;
        sessionStorage.removeItem('currentUser');
        sessionStorage.removeItem('sessionToken');
        window.location.href = 'login.html';
    }

    // Check if user is logged in
    isLoggedIn() {
        const user = sessionStorage.getItem('currentUser');
        const token = sessionStorage.getItem('sessionToken');

        if (user && token) {
            this.currentUser = JSON.parse(user);
            return true;
        }
        return false;
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Check session and redirect if not authenticated
    checkSession() {
        const currentPage = window.location.pathname.split('/').pop();

        // Pages that don't require authentication
        const publicPages = ['login.html', 'home.html'];

        if (!publicPages.includes(currentPage) && !this.isLoggedIn()) {
            // Auto-login demo user for demo purposes
            this.login('demo', 'demo123').then(() => {
                // Stay on current page
            }).catch((error) => {
                console.error('Auto-login failed:', error);
                window.location.href = 'login.html';
            });
        }

        // If user is logged in and on login page, redirect to dashboard
        if (currentPage === 'login.html' && this.isLoggedIn()) {
            window.location.href = 'index.html';
        }
    }

    // Generate a simple session token
    generateToken() {
        return Math.random().toString(36).substring(2) + Date.now().toString(36);
    }

    // Setup event listeners for login page
    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            const usernameField = document.getElementById('username');
            const passwordField = document.getElementById('password');
            if (usernameField) usernameField.value = '';
            if (passwordField) passwordField.value = '';

            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Register link
        const registerLink = document.getElementById('registerLink');
        if (registerLink) {
            registerLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.showRegisterForm();
            });
        }
    }

    // Handle login form submission
    async handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorMessage = document.getElementById('errorMessage');

        errorMessage.textContent = '';
        errorMessage.style.display = 'none';

        try {
            await this.login(username, password);
            window.location.href = 'index.html';
        } catch (error) {
            errorMessage.textContent = error.message || 'Login failed';
            errorMessage.style.display = 'block';
        }
    }

    // Show registration form
    showRegisterForm() {
        const loginContainer = document.querySelector('.login-container');
        loginContainer.innerHTML = `
            <h1>💰 Register</h1>
            <p>Create your account to get started.</p>

            <form id="registerForm" class="login-form">
                <div class="form-group">
                    <label for="regUsername">Username</label>
                    <input type="text" id="regUsername" placeholder="Choose a username"  autocomplete="off" required>
                </div>

                <div class="form-group">
                    <label for="regEmail">Email</label>
                    <input type="email" id="regEmail" placeholder="Enter your email" required>
                </div>

                <div class="form-group">
                    <label for="regPassword">Password</label>
                    <input type="password" id="regPassword"  placeholder="Create a password" autocomplete="new-password" required>
                </div>

                <div class="form-group">
                    <label for="regConfirmPassword">Confirm Password</label>
                    <input type="password" id="regConfirmPassword" placeholder="Confirm your password" required>
                </div>

                <button type="submit" class="login-btn">Create Account</button>
            </form>

            <div id="errorMessage" class="error-message"></div>

            <div class="register-link">
                <p>Already have an account? <a href="#" id="loginLink">Sign in here</a></p>
            </div>
        `;

        // Setup register form listeners
        const registerForm = document.getElementById('registerForm');
        const loginLink = document.getElementById('loginLink');

        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        loginLink.addEventListener('click', (e) => {
            e.preventDefault();
            location.reload(); // Reload to show login form
        });
    }

    // Handle registration
    async handleRegister() {
        const username = document.getElementById('regUsername').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        const errorMessage = document.getElementById('errorMessage');

        errorMessage.textContent = '';
        errorMessage.style.display = 'none';

        try {
            if (password !== confirmPassword) {
                throw new Error('Passwords do not match');
            }

            await this.register(username, password, email);
            alert('Account created successfully! You can now sign in.');
            location.reload(); // Reload to show login form
        } catch (error) {
            errorMessage.textContent = error.message || 'Registration failed';
            errorMessage.style.display = 'block';
        }
    }
}

// Initialize authentication
const auth = new AuthManager();
