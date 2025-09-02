 // Password visibility toggle
 document.querySelector('.password-toggle').addEventListener('click', function() {
    const passwordInput = document.querySelector('input[name="passwordHash"]');
    const icon = this.querySelector('i');
    
    if (passwordInput.type === 'password') {
      passwordInput.type = 'text';
      icon.classList.replace('fa-eye', 'fa-eye-slash');
    } else {
      passwordInput.type = 'password';
      icon.classList.replace('fa-eye-slash', 'fa-eye');
    }
  });