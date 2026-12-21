/**
 * CropConnect - Authentication Module
 * Handles frontend-only form validation, password visibility toggles,
 * role selection, and UI-only feedback for login.html and register.html.
 * No backend requests or credential storage are performed.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  const NAME_REGEX = /^[A-Za-z][A-Za-z\s.'-]{1,}$/;

  /* ------------------------------------------------------------------------
     Shared UI & Validation Helpers
     ------------------------------------------------------------------------ */
  const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));

  const showAlert = (alertEl, type, htmlMessage, scrollIntoView = false) => {
    if (!alertEl) return;
    alertEl.className = `auth-alert is-visible auth-alert--${type}`;
    alertEl.innerHTML = htmlMessage;
    if (scrollIntoView) {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      alertEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'nearest'
      });
    }
  };

  const clearAlert = (alertEl) => {
    if (!alertEl) return;
    alertEl.className = 'auth-alert';
    alertEl.textContent = '';
  };

  const setFieldError = (errorEl, message, inputEl = null) => {
    if (!errorEl) return;
    const group = errorEl.closest('.form-group');
    if (!group) return;

    const targetInput = inputEl || group.querySelector('input, select, textarea');

    if (message) {
      group.classList.add('has-error');
      errorEl.textContent = message;
      if (targetInput) {
        targetInput.setAttribute('aria-invalid', 'true');
      }
    } else {
      group.classList.remove('has-error');
      errorEl.textContent = '';
      if (targetInput) {
        targetInput.removeAttribute('aria-invalid');
      }
    }
  };

  const clearErrorOnEdit = (inputEl, errorEl) => {
    if (!inputEl || !errorEl) return;
    const eventName = inputEl.type === 'checkbox' ? 'change' : 'input';
    inputEl.addEventListener(eventName, () => {
      const group = errorEl.closest('.form-group');
      if (group && group.classList.contains('has-error')) {
        setFieldError(errorEl, '', inputEl);
      }
    });
  };

  const attachBlurValidation = (inputEl, validatorFn) => {
    if (!inputEl || typeof validatorFn !== 'function') return;
    inputEl.addEventListener('blur', () => {
      validatorFn();
    });
  };

  const initPasswordToggle = (toggleBtn, inputEl) => {
    if (!toggleBtn || !inputEl) return;
    const openIcon = toggleBtn.querySelector('.js-eye-open');
    const closedIcon = toggleBtn.querySelector('.js-eye-closed');

    toggleBtn.addEventListener('click', () => {
      const isPassword = inputEl.type === 'password';
      inputEl.type = isPassword ? 'text' : 'password';
      toggleBtn.setAttribute('aria-pressed', String(isPassword));
      toggleBtn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');

      if (openIcon && closedIcon) {
        openIcon.style.display = isPassword ? 'none' : 'block';
        closedIcon.style.display = isPassword ? 'block' : 'none';
      }
    });
  };

  const validateEmailField = (inputEl, errorEl) => {
    const value = inputEl ? inputEl.value.trim() : '';
    if (!value) {
      setFieldError(errorEl, 'Please enter your email address.', inputEl);
      return false;
    }
    const [localPart = '', domainPart = ''] = value.split('@');
    if (
      !EMAIL_REGEX.test(value) ||
      value.includes('..') ||
      localPart.startsWith('.') ||
      localPart.endsWith('.') ||
      domainPart.startsWith('-') ||
      domainPart.endsWith('-')
    ) {
      setFieldError(errorEl, 'Please enter a valid email address (e.g., aarav@example.in).', inputEl);
      return false;
    }
    setFieldError(errorEl, '', inputEl);
    return true;
  };

  const validatePasswordField = (inputEl, errorEl, emptyMsg) => {
    const value = inputEl ? inputEl.value : '';
    if (!value.trim()) {
      setFieldError(errorEl, emptyMsg, inputEl);
      return false;
    }
    if (/\s/.test(value)) {
      setFieldError(errorEl, 'Password cannot contain spaces.', inputEl);
      return false;
    }
    if (value.length < 6) {
      setFieldError(errorEl, 'Password must be at least 6 characters long.', inputEl);
      return false;
    }
    setFieldError(errorEl, '', inputEl);
    return true;
  };

  /* ------------------------------------------------------------------------
     Login Page Logic (login.html)
     ------------------------------------------------------------------------ */
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    const passwordToggle = document.getElementById('toggle-password');
    const forgotLink = document.getElementById('forgot-password-link');
    const formAlert = document.getElementById('auth-alert');
    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');

    // Support both legacy ID icons on login.html and shared class icons
    if (passwordToggle && passwordInput) {
      const eyeOpen = document.getElementById('icon-eye-open');
      const eyeClosed = document.getElementById('icon-eye-closed');
      if (eyeOpen) eyeOpen.classList.add('js-eye-open');
      if (eyeClosed) eyeClosed.classList.add('js-eye-closed');
      initPasswordToggle(passwordToggle, passwordInput);
    }

    if (forgotLink) {
      forgotLink.addEventListener('click', (event) => {
        event.preventDefault();
        showAlert(
          formAlert,
          'info',
          'Password recovery is disabled in this static frontend preview. Please use any valid email and 6+ character password to test the form.'
        );
      });
    }

    clearErrorOnEdit(emailInput, emailError);
    clearErrorOnEdit(passwordInput, passwordError);

    loginForm.addEventListener('submit', (event) => {
      event.preventDefault();
      clearAlert(formAlert);

      const isEmailValid = validateEmailField(emailInput, emailError);
      const isPasswordValid = validatePasswordField(passwordInput, passwordError, 'Please enter your password.');

      if (!isEmailValid || !isPasswordValid) {
        showAlert(formAlert, 'error', 'Please fix the highlighted fields before signing in.');
        if (!isEmailValid && emailInput) {
          emailInput.focus();
        } else if (!isPasswordValid && passwordInput) {
          passwordInput.focus();
        }
        return;
      }

      const selectedRoleEl = loginForm.querySelector('input[name="role"]:checked');
      const roleLabel = selectedRoleEl && selectedRoleEl.value === 'buyer' ? 'Buyer' : 'Farmer';
      const rememberChecked = Boolean(document.getElementById('remember-me')?.checked);
      const emailDisplay = escapeHtml(emailInput.value.trim());

      const rememberNote = rememberChecked ? ' Session preference noted in UI.' : '';
      showAlert(
        formAlert,
        'success',
        `Welcome back! Frontend validation passed for <strong>${roleLabel}</strong> account (${emailDisplay}).${rememberNote} <a href="index.html">Return to marketplace</a>.`
      );
    });
  }

  /* ------------------------------------------------------------------------
     Registration Page Logic (register.html)
     ------------------------------------------------------------------------ */
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    const nameInput = document.getElementById('reg-name');
    const emailInput = document.getElementById('reg-email');
    const phoneInput = document.getElementById('reg-phone');
    const locationInput = document.getElementById('reg-location');
    const passwordInput = document.getElementById('reg-password');
    const confirmInput = document.getElementById('reg-confirm-password');
    const termsCheckbox = document.getElementById('reg-terms');
    const termsLink = document.getElementById('terms-link');
    const formAlert = document.getElementById('register-alert');

    const nameError = document.getElementById('name-error');
    const emailError = document.getElementById('reg-email-error');
    const phoneError = document.getElementById('phone-error');
    const locationError = document.getElementById('location-error');
    const passwordError = document.getElementById('reg-password-error');
    const confirmError = document.getElementById('confirm-password-error');
    const termsError = document.getElementById('terms-error');

    initPasswordToggle(document.getElementById('toggle-reg-password'), passwordInput);
    initPasswordToggle(document.getElementById('toggle-confirm-password'), confirmInput);

    if (termsLink) {
      termsLink.addEventListener('click', (event) => {
        event.preventDefault();
        showAlert(
          formAlert,
          'info',
          '<strong>Terms Preview:</strong> CropConnect connects growers and buyers directly for surplus agricultural produce. This is a static frontend demonstration with no data storage.',
          true
        );
      });
    }

    const validateName = () => {
      const value = nameInput ? nameInput.value.trim() : '';
      if (!value) {
        setFieldError(nameError, 'Full name is required.', nameInput);
        return false;
      }
      if (value.length < 2) {
        setFieldError(nameError, 'Full name should be at least 2 characters.', nameInput);
        return false;
      }
      if (!NAME_REGEX.test(value)) {
        setFieldError(nameError, 'Please enter a valid name using letters only.', nameInput);
        return false;
      }
      setFieldError(nameError, '', nameInput);
      return true;
    };

    const validatePhone = () => {
      const raw = phoneInput ? phoneInput.value.trim() : '';
      if (!raw) {
        setFieldError(phoneError, 'Phone number is required.', phoneInput);
        return false;
      }
      if (/[^0-9\s-]/.test(raw)) {
        setFieldError(phoneError, 'Phone number must contain only digits (10 digits required).', phoneInput);
        return false;
      }
      const digitsOnly = raw.replace(/[\s-]/g, '');
      if (!/^\d{10}$/.test(digitsOnly)) {
        setFieldError(phoneError, 'Phone number must be exactly 10 digits (e.g., 98765 43210).', phoneInput);
        return false;
      }
      setFieldError(phoneError, '', phoneInput);
      return true;
    };

    const validateLocation = () => {
      const value = locationInput ? locationInput.value.trim() : '';
      if (!value) {
        setFieldError(locationError, 'Location is required (city, district, or state).', locationInput);
        return false;
      }
      if (value.length < 2 || !/[A-Za-z]/.test(value)) {
        setFieldError(locationError, 'Please enter a valid city, district, or state name.', locationInput);
        return false;
      }
      setFieldError(locationError, '', locationInput);
      return true;
    };

    const validateConfirmPassword = () => {
      const pwd = passwordInput ? passwordInput.value : '';
      const confirm = confirmInput ? confirmInput.value : '';
      if (!confirm.trim()) {
        setFieldError(confirmError, 'Please confirm your password.', confirmInput);
        return false;
      }
      if (pwd !== confirm) {
        setFieldError(confirmError, 'Passwords do not match. Please try again.', confirmInput);
        return false;
      }
      setFieldError(confirmError, '', confirmInput);
      return true;
    };

    const validateTerms = () => {
      if (!termsCheckbox || !termsCheckbox.checked) {
        setFieldError(termsError, 'Please accept the Terms and Conditions to continue.', termsCheckbox);
        return false;
      }
      setFieldError(termsError, '', termsCheckbox);
      return true;
    };

    clearErrorOnEdit(nameInput, nameError);
    clearErrorOnEdit(emailInput, emailError);
    clearErrorOnEdit(phoneInput, phoneError);
    clearErrorOnEdit(locationInput, locationError);
    clearErrorOnEdit(passwordInput, passwordError);
    clearErrorOnEdit(confirmInput, confirmError);
    clearErrorOnEdit(termsCheckbox, termsError);

    if (passwordInput && confirmInput) {
      passwordInput.addEventListener('input', () => {
        const confirmGroup = confirmError?.closest('.form-group');
        if (confirmInput.value || (confirmGroup && confirmGroup.classList.contains('has-error'))) {
          validateConfirmPassword();
        }
      });
    }

    attachBlurValidation(nameInput, validateName);
    attachBlurValidation(emailInput, () => validateEmailField(emailInput, emailError));
    attachBlurValidation(phoneInput, validatePhone);
    attachBlurValidation(locationInput, validateLocation);
    attachBlurValidation(passwordInput, () => validatePasswordField(passwordInput, passwordError, 'Please create a password.'));
    attachBlurValidation(confirmInput, validateConfirmPassword);

    registerForm.addEventListener('submit', (event) => {
      event.preventDefault();
      clearAlert(formAlert);

      const selectedRoleEl = registerForm.querySelector('input[name="role"]:checked');
      const isRoleValid = Boolean(selectedRoleEl && (selectedRoleEl.value === 'farmer' || selectedRoleEl.value === 'buyer'));

      const checks = [
        { valid: validateName(), el: nameInput },
        { valid: validateEmailField(emailInput, emailError), el: emailInput },
        { valid: validatePhone(), el: phoneInput },
        { valid: validateLocation(), el: locationInput },
        { valid: validatePasswordField(passwordInput, passwordError, 'Please create a password.'), el: passwordInput },
        { valid: validateConfirmPassword(), el: confirmInput },
        { valid: validateTerms(), el: termsCheckbox }
      ];

      const firstInvalid = checks.find((item) => !item.valid);
      if (!isRoleValid || firstInvalid) {
        showAlert(formAlert, 'error', 'Please review the highlighted fields before creating your account.');
        if (firstInvalid && firstInvalid.el) {
          firstInvalid.el.focus();
        }
        return;
      }

      const roleLabel = selectedRoleEl.value === 'buyer' ? 'Buyer' : 'Farmer';
      const fullName = escapeHtml(nameInput.value.trim());
      const locationDisplay = escapeHtml(locationInput.value.trim());

      // UI-only confirmation (no credentials or profile data are saved or sent)
      showAlert(
        formAlert,
        'success',
        `Account preview validated for <strong>${fullName}</strong> (${roleLabel} &bull; ${locationDisplay}). No credentials were stored. <a href="login.html">Proceed to login</a> or <a href="index.html">explore crops</a>.`,
        true
      );
    });
  }
});
