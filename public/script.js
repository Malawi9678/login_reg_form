// API Base URL
const API_BASE_URL = 'http://localhost:3000/api/auth';

// DOM Elements
const registerForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');
const registerFormContainer = document.getElementById('register-form');
const loginFormContainer = document.getElementById('login-form');
const successMessageContainer = document.getElementById('success-message');
const userInfoElement = document.getElementById('user-info');
const toastContainer = document.getElementById('toast-container');
const passwordInput = document.getElementById('registerPassword');
const passwordStrengthDiv = document.getElementById('password-strength');

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        showSuccessPage(userInfo);
    }

    // Add form event listeners
    registerForm.addEventListener('submit', handleRegister);
    loginForm.addEventListener('submit', handleLogin);
    
    // Add real-time password strength checking
    if (passwordInput) {
        passwordInput.addEventListener('input', debounce(checkPasswordStrength, 300));
    }
});

// Debounce function to limit API calls
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func.apply(this, args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Check password strength in real-time (frontend only)
function checkPasswordStrength() {
    const password = passwordInput.value;
    
    if (!password || password.length === 0) {
        passwordStrengthDiv.style.display = 'none';
        passwordStrengthDiv.className = 'password-strength';
        return;
    }

    // Use local requirements checking for immediate feedback
    const localCheck = checkPasswordRequirements(password);
    displayPasswordRequirements(localCheck);
}

// Display password strength feedback
function displayPasswordStrength(strengthData) {
    const { strength, score, feedback, isValid } = strengthData;
    
    passwordStrengthDiv.style.display = 'block';
    passwordStrengthDiv.className = `password-strength ${strength.replace(' ', '-')} show`;
    
    const strengthText = strength.charAt(0).toUpperCase() + strength.slice(1);
    const color = getStrengthColor(strength);
    
    // Create strength indicators
    const strengthEmojis = {
        'very weak': '🔴',
        'weak': '🟠', 
        'fair': '🟡',
        'good': '🟣',
        'strong': '🟢',
        'very strong': '🔵'
    };
    
    const strengthMessages = {
        'very weak': 'Very weak - easily guessed',
        'weak': 'Weak - add more complexity',
        'fair': 'Fair - could be stronger', 
        'good': 'Good - almost there!',
        'strong': 'Strong - well protected',
        'very strong': 'Very strong - excellent!'
    };
    
    passwordStrengthDiv.innerHTML = `
        <div class="password-strength-bar">
            <div class="password-strength-fill ${strength.replace(' ', '-')}"></div>
        </div>
        <div style="font-weight: 600; color: ${color}; display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
            <span>${strengthEmojis[strength] || '🔴'}</span>
            <span>${strengthMessages[strength] || strengthText}</span>
            <span style="opacity: 0.7;">(${score}/6)</span>
        </div>
        ${feedback.length > 0 ? `
        <div class="password-feedback">
            <ul>${feedback.map(f => `<li>💡 ${f}</li>`).join('')}</ul>
        </div>
        ` : ''}
    `;
}

// Display password weakness from server validation
function displayPasswordWeakness(details, message) {
    passwordStrengthDiv.style.display = 'block';
    const strength = details.strength || 'weak';
    passwordStrengthDiv.className = `password-strength ${strength.replace(' ', '-')} show`;
    
    const color = getStrengthColor(strength);
    const strengthText = strength.charAt(0).toUpperCase() + strength.slice(1);
    
    passwordStrengthDiv.innerHTML = `
        <div class="password-strength-bar">
            <div class="password-strength-fill ${strength.replace(' ', '-')}"></div>
        </div>
        <div style="font-weight: 600; color: ${color}; display: flex; align-items: center; gap: 6px; margin-bottom: 6px;">
            <span>🔴</span>
            <span>${message}</span>
        </div>
        <div class="password-feedback">
            <ul>
                ${details.feedback ? details.feedback.map(f => `<li>💡 ${f}</li>`).join('') : ''}
            </ul>
        </div>
    `;
}

// Display password validation errors in the strength indicator
function displayPasswordValidationErrors(errors) {
    passwordStrengthDiv.style.display = 'block';
    passwordStrengthDiv.className = 'password-strength validation-error show';
    
    const color = getStrengthColor('very weak');
    
    // Group similar errors for better UX
    const errorMessages = errors.map(error => {
        let message = error.message;
        
        // Make error messages more user-friendly
        if (message.includes('special character')) {
            return 'Add a special character (!@#$%^&*...)';
        } else if (message.includes('uppercase')) {
            return 'Add an uppercase letter (A-Z)';
        } else if (message.includes('lowercase')) {
            return 'Add a lowercase letter (a-z)';
        } else if (message.includes('digit') || message.includes('number')) {
            return 'Add a number (0-9)';
        } else if (message.includes('sequential')) {
            return 'Avoid sequential characters (abc, 123)';
        } else if (message.includes('length') || message.includes('8 characters')) {
            return 'Use at least 8 characters';
        }
        return message;
    });
    
    passwordStrengthDiv.innerHTML = `
        <div class="password-strength-bar">
            <div class="password-strength-fill very-weak"></div>
        </div>
        <div style="font-weight: 600; color: ${color}; display: flex; align-items: center; gap: 6px; margin-bottom: 8px;">
            <span>🛡️</span>
            <span>Password Requirements</span>
        </div>
        <div class="password-feedback">
            <ul>
                ${errorMessages.map(message => `<li>� ${message}</li>`).join('')}
            </ul>
        </div>
    `;
}

// Enhanced local password validation for immediate feedback
function checkPasswordRequirements(password) {
    const requirements = [
        {
            test: password.length >= 8,
            message: 'At least 8 characters',
            icon: '📏'
        },
        {
            test: /[a-z]/.test(password),
            message: 'One lowercase letter (a-z)',
            icon: '🔤'
        },
        {
            test: /[A-Z]/.test(password),
            message: 'One uppercase letter (A-Z)', 
            icon: '🔠'
        },
        {
            test: /[0-9]/.test(password),
            message: 'One number (0-9)',
            icon: '🔢'
        },
        {
            test: /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password),
            message: 'One special character (!@#$%...)',
            icon: '🔣'
        },
        {
            test: !/(.)\1{2,}/.test(password) && !/012|123|234|345|456|567|678|789|890|abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz/i.test(password),
            message: 'No sequential characters',
            icon: '🚫'
        }
    ];
    
    const passed = requirements.filter(req => req.test).length;
    const total = requirements.length;
    
    return {
        requirements,
        passed,
        total,
        score: Math.round((passed / total) * 6), // Scale to 0-6 like server response
        strength: getStrengthFromScore(passed, total)
    };
}

function getStrengthFromScore(passed, total) {
    const percentage = passed / total;
    if (percentage <= 0.16) return 'very weak';
    if (percentage <= 0.33) return 'weak';
    if (percentage <= 0.50) return 'fair';
    if (percentage <= 0.66) return 'good';
    if (percentage <= 0.83) return 'strong';
    return 'very strong';
}

// Enhanced password strength display with requirements checklist
function displayPasswordRequirements(requirementsData) {
    const { requirements, passed, total, strength } = requirementsData;
    
    passwordStrengthDiv.style.display = 'block';
    passwordStrengthDiv.className = `password-strength ${strength.replace(' ', '-')} show`;
    
    const strengthEmojis = {
        'very weak': '🔴',
        'weak': '🟠', 
        'fair': '🟡',
        'good': '🟣',
        'strong': '🟢',
        'very strong': '🔵'
    };
    
    const color = getStrengthColor(strength);
    const strengthText = strength.charAt(0).toUpperCase() + strength.slice(1);
    
    passwordStrengthDiv.innerHTML = `
        <div class="password-strength-bar">
            <div class="password-strength-fill ${strength.replace(' ', '-')}"></div>
        </div>
        <div style="font-weight: 600; color: ${color}; display: flex; align-items: center; gap: 6px; margin-bottom: 8px;">
            <span>${strengthEmojis[strength] || '🔴'}</span>
            <span>Password Strength: ${strengthText}</span>
            <span style="opacity: 0.7;">(${passed}/${total})</span>
        </div>
        <div class="password-feedback">
            <ul style="list-style: none; padding-left: 0;">
                ${requirements.map(req => `
                    <li style="display: flex; align-items: center; gap: 8px; margin: 4px 0; color: ${req.test ? '#28a745' : 'inherit'};">
                        <span>${req.test ? '✅' : '⬜'}</span>
                        <span style="${req.test ? 'text-decoration: line-through; opacity: 0.7;' : ''}">${req.message}</span>
                    </li>
                `).join('')}
            </ul>
        </div>
    `;
}

// Get color based on password strength
function getStrengthColor(strength) {
    const colors = {
        'very weak': '#c62828',
        'weak': '#e65100',
        'fair': '#f57f17',
        'good': '#6a1b9a',
        'strong': '#2e7d32',
        'very strong': '#1976d2'
    };
    return colors[strength] || '#666';
}

// Toggle password visibility
function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    const button = input.parentElement.querySelector('.password-toggle');
    const eyeOpen = button.querySelectorAll('.eye-open');
    const eyeClosed = button.querySelectorAll('.eye-closed');
    
    if (input.type === 'password') {
        input.type = 'text';
        // Hide open eye, show closed eye
        eyeOpen.forEach(el => el.style.display = 'none');
        eyeClosed.forEach(el => el.style.display = 'block');
    } else {
        input.type = 'password';
        // Show open eye, hide closed eye
        eyeOpen.forEach(el => el.style.display = 'block');
        eyeClosed.forEach(el => el.style.display = 'none');
    }
}

// Form switching functions
function switchToLogin() {
    registerFormContainer.classList.remove('active');
    loginFormContainer.classList.add('active');
    clearForms();
}

function switchToRegister() {
    loginFormContainer.classList.remove('active');
    registerFormContainer.classList.add('active');
    clearForms();
}

function clearForms() {
    registerForm.reset();
    loginForm.reset();
}

// Registration handler
async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Frontend validation
    if (password !== confirmPassword) {
        showToast('Error', 'Passwords do not match!', 'error');
        return;
    }
    
    // Only prevent submission for extremely weak passwords (less than 3 requirements)
    const passwordCheck = checkPasswordRequirements(password);
    if (passwordCheck.passed < 3) {
        // Just ensure the password strength indicator is visible - no popup
        checkPasswordStrength();
        // Scroll to the password field to show the requirements
        passwordInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
    }
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    setLoading(submitBtn, true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, email, password, confirmPassword })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            showToast('Success', data.message || 'Account created successfully!');
            switchToLogin();
            document.getElementById('loginEmail').value = email;
        } else {
            // Handle specific error types
            if (data.error) {
                const error = data.error;
                if (error.code === 'CONFLICT_ERROR' && error.field === 'email') {
                    showToast('Email Already Exists', 'An account with this email already exists. Please try logging in instead.', 'error');
                } else if (error.code === 'VALIDATION_ERROR' && error.details) {
                    const validationErrors = error.details.map(e => e.message).join('; ');
                    showToast('Validation Error', validationErrors, 'error');
                } else {
                    showToast('Error', error.message || 'Registration failed!', 'error');
                }
            } else {
                showToast('Error', 'Registration failed!', 'error');
            }
        }
    } catch (error) {
        console.error('Registration error:', error);
        showToast('Error', 'Network error. Please check your connection and try again.', 'error');
    } finally {
        setLoading(submitBtn, false);
    }
}

// Login handler
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    setLoading(submitBtn, true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            // Store token and user info
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('userInfo', JSON.stringify(data.data.user));
            
            showToast('Success', data.message || 'Login successful!');
            showSuccessPage(data.data.user);
        } else {
            // Handle specific error types
            if (data.error) {
                const error = data.error;
                if (error.code === 'AUTHENTICATION_ERROR') {
                    showToast('Login Failed', 'Invalid email or password. Please check your credentials and try again.', 'error');
                } else if (error.code === 'VALIDATION_ERROR' && error.details) {
                    const validationErrors = error.details.map(e => e.message).join('; ');
                    showToast('Validation Error', validationErrors, 'error');
                } else {
                    showToast('Error', error.message || 'Login failed!', 'error');
                }
            } else {
                showToast('Error', 'Login failed!', 'error');
            }
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('Error', 'Network error. Please check your connection and try again.', 'error');
    } finally {
        setLoading(submitBtn, false);
    }
}

// Show success page
function showSuccessPage(user) {
    registerFormContainer.classList.remove('active');
    loginFormContainer.classList.remove('active');
    successMessageContainer.classList.add('active');
    
    userInfoElement.innerHTML = `
        <strong>Name:</strong> ${user.name}<br>
        <strong>Email:</strong> ${user.email}<br>
        <strong>Member since:</strong> ${new Date(user.createdAt).toLocaleDateString()}
    `;
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    
    successMessageContainer.classList.remove('active');
    registerFormContainer.classList.add('active');
    
    clearForms();
    showToast('Info', 'You have been logged out.');
}

// Toast notification system
function showToast(title, message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    toast.innerHTML = `
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove toast after 5 seconds
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease-out reverse';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 5000);
}

// Loading state management
function setLoading(button, isLoading) {
    if (isLoading) {
        button.disabled = true;
        button.classList.add('loading');
        button.textContent = '';
    } else {
        button.disabled = false;
        button.classList.remove('loading');
        // Restore button text based on form
        if (button.closest('#registerForm')) {
            button.textContent = 'Create Account';
        } else if (button.closest('#loginForm')) {
            button.textContent = 'Sign In';
        }
    }
}

// Optional: Add real-time password validation
document.getElementById('registerPassword')?.addEventListener('input', function(e) {
    const password = e.target.value;
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const confirmPassword = confirmPasswordInput.value;
    
    // Check if passwords match
    if (confirmPassword && password !== confirmPassword) {
        confirmPasswordInput.style.borderColor = '#dc3545';
        confirmPasswordInput.style.boxShadow = '0 0 0 3px rgba(220, 53, 69, 0.1)';
        showPasswordMatchStatus(confirmPasswordInput, false);
    } else if (confirmPassword && password === confirmPassword) {
        confirmPasswordInput.style.borderColor = '#28a745';
        confirmPasswordInput.style.boxShadow = '0 0 0 3px rgba(40, 167, 69, 0.1)';
        showPasswordMatchStatus(confirmPasswordInput, true);
    } else if (!confirmPassword) {
        confirmPasswordInput.style.borderColor = '#e1e8ed';
        confirmPasswordInput.style.boxShadow = 'none';
        hidePasswordMatchStatus(confirmPasswordInput);
    }
});

document.getElementById('confirmPassword')?.addEventListener('input', function(e) {
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = e.target.value;
    
    if (confirmPassword && password !== confirmPassword) {
        e.target.style.borderColor = '#dc3545';
        e.target.style.boxShadow = '0 0 0 3px rgba(220, 53, 69, 0.1)';
        showPasswordMatchStatus(e.target, false);
    } else if (confirmPassword && password === confirmPassword) {
        e.target.style.borderColor = '#28a745';
        e.target.style.boxShadow = '0 0 0 3px rgba(40, 167, 69, 0.1)';
        showPasswordMatchStatus(e.target, true);
    } else {
        e.target.style.borderColor = '#e1e8ed';
        e.target.style.boxShadow = 'none';
        hidePasswordMatchStatus(e.target);
    }
});

// Show password match status
function showPasswordMatchStatus(input, matches) {
    // Remove existing status
    hidePasswordMatchStatus(input);
    
    const status = document.createElement('div');
    status.className = 'password-match-status';
    status.style.cssText = `
        position: absolute;
        right: 45px;
        top: 50%;
        transform: translateY(-50%);
        font-size: 18px;
        z-index: 3;
        pointer-events: none;
    `;
    
    if (matches) {
        status.textContent = '✓';
        status.style.color = '#28a745';
    } else {
        status.textContent = '✗';
        status.style.color = '#dc3545';
    }
    
    input.parentElement.style.position = 'relative';
    input.parentElement.appendChild(status);
}

// Hide password match status
function hidePasswordMatchStatus(input) {
    const existing = input.parentElement.querySelector('.password-match-status');
    if (existing) {
        existing.remove();
    }
}