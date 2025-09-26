export interface PasswordStrengthResult {
  score: number; // 0-5 (0 = very weak, 5 = very strong)
  feedback: string[];
  isValid: boolean;
  strength: 'very weak' | 'weak' | 'fair' | 'good' | 'strong' | 'very strong';
}

export interface PasswordRequirements {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  maxLength?: number;
}

const defaultRequirements: PasswordRequirements = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  maxLength: 128
};

export function validatePasswordStrength(
  password: string,
  requirements: PasswordRequirements = defaultRequirements
): PasswordStrengthResult {
  const feedback: string[] = [];
  let score = 0;

  // Length checks
  if (password.length < requirements.minLength) {
    feedback.push(`Password must be at least ${requirements.minLength} characters long`);
  } else {
    score++;
    if (password.length >= 12) score++; // Bonus for longer passwords
  }

  if (requirements.maxLength && password.length > requirements.maxLength) {
    feedback.push(`Password must not exceed ${requirements.maxLength} characters`);
  }

  // Character type checks
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSpecialChars = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password);

  if (requirements.requireUppercase && !hasUppercase) {
    feedback.push('Password must contain at least one uppercase letter');
  } else if (hasUppercase) {
    score++;
  }

  if (requirements.requireLowercase && !hasLowercase) {
    feedback.push('Password must contain at least one lowercase letter');
  } else if (hasLowercase) {
    score++;
  }

  if (requirements.requireNumbers && !hasNumbers) {
    feedback.push('Password must contain at least one number');
  } else if (hasNumbers) {
    score++;
  }

  if (requirements.requireSpecialChars && !hasSpecialChars) {
    feedback.push('Password must contain at least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?)');
  } else if (hasSpecialChars) {
    score++;
  }

  // Additional security checks
  if (password.length > 0) {
    // Check for common weak patterns
    const commonPasswords = [
      'password', '123456', 'qwerty', 'abc123', 'password123',
      'admin', 'letmein', 'welcome', 'monkey', '1234567890'
    ];
    
    if (commonPasswords.some(common => password.toLowerCase().includes(common))) {
      feedback.push('Password contains common words or patterns');
      score = Math.max(0, score - 2);
    }

    // Check for repeated characters
    if (/(.)\1{2,}/.test(password)) {
      feedback.push('Avoid repeating the same character more than twice');
      score = Math.max(0, score - 1);
    }

    // Check for sequential characters
    const hasSequential = /(?:abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789)/i.test(password);
    if (hasSequential) {
      feedback.push('Avoid sequential characters or numbers');
      score = Math.max(0, score - 1);
    }
  }

  // Determine strength level
  let strength: PasswordStrengthResult['strength'];
  if (score <= 1) strength = 'very weak';
  else if (score === 2) strength = 'weak';
  else if (score === 3) strength = 'fair';
  else if (score === 4) strength = 'good';
  else if (score === 5) strength = 'strong';
  else strength = 'very strong';

  const isValid = feedback.length === 0 && score >= 3; // Require at least 'fair' strength

  if (feedback.length === 0) {
    switch (strength) {
      case 'very strong':
        feedback.push('Excellent! Your password is very strong');
        break;
      case 'strong':
        feedback.push('Great! Your password is strong');
        break;
      case 'good':
        feedback.push('Good password strength');
        break;
      case 'fair':
        feedback.push('Your password meets basic requirements');
        break;
    }
  }

  return {
    score,
    feedback,
    isValid,
    strength
  };
}

export function getPasswordRequirements(): PasswordRequirements {
  return { ...defaultRequirements };
}