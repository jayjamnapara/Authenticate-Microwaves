// Toggle password visibility
document.getElementById('togglePassword').addEventListener('click', function () {
  const passwordInput = document.getElementById('password');
  const icon = this.querySelector('i');

  if (passwordInput.type === 'password') {
    passwordInput.type = 'text';
    icon.classList.replace('fa-eye', 'fa-eye-slash');
  } else {
    passwordInput.type = 'password';
    icon.classList.replace('fa-eye-slash', 'fa-eye');
  }
});

// Add floating label functionality
document.querySelectorAll('.input-group input').forEach(input => {
  input.addEventListener('focus', () => {
    input.parentElement.classList.add('focused');
  });

  input.addEventListener('blur', () => {
    if (input.value === '') {
      input.parentElement.classList.remove('focused');
    }
  });

  // Initialize on page load if values exist
  if (input.value !== '') {
    input.parentElement.classList.add('focused');
  }
});

// Additional interactive functionality
document.addEventListener('DOMContentLoaded', function () {
  const googleBtn = document.querySelector('.social-btn.google');

  googleBtn.addEventListener('mouseenter', function () {
    this.style.borderColor = '#4285F4';
  });

  googleBtn.addEventListener('mouseleave', function () {
    this.style.borderColor = '#ddd';
  });
});