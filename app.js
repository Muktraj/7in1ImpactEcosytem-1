// API base URL configuration
const API_URL = 'http://localhost:3001/api';

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initAuthModal();
  initContactForm();
  loadDynamicFeeds();
});

/* ==========================================================================
   1. Navbar Interaction & Profile Controls
   ========================================================================== */
function initNavbar() {
  const header = document.querySelector('.header-nav');
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');

  // Scroll effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header?.classList.add('header-scrolled');
    } else {
      header?.classList.remove('header-scrolled');
    }
  });

  // Mobile menu toggle
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const icon = menuToggle.querySelector('i');
      if (icon) {
        if (navMenu.classList.contains('open')) {
          icon.className = 'fa-solid fa-xmark fs-4';
        } else {
          icon.className = 'fa-solid fa-bars fs-4';
        }
      }
    });
  }

  // Check login state and render navbar controls
  updateNavbarAuthUI();
}

function updateNavbarAuthUI() {
  const authContainer = document.getElementById('navbar-auth-container');
  if (!authContainer) return;

  const adminToken = localStorage.getItem('adminToken');
  const currentUserStr = localStorage.getItem('currentUser');

  if (adminToken) {
    // Admin Logged In UI
    authContainer.innerHTML = `
      <a href="admin.html" class="nav-link-custom">Admin Panel</a>
      <button class="nav-auth-btn" id="logout-btn">Logout</button>
    `;
    document.getElementById('logout-btn')?.addEventListener('click', logoutUser);
  } else if (currentUserStr) {
    try {
      const currentUser = JSON.parse(currentUserStr);
      // User Logged In UI (Profile Dropdown)
      authContainer.innerHTML = `
        <div class="profile-container">
          <div class="profile-trigger" id="profile-trigger">
            <div class="avatar">
              <i class="fa-solid fa-user" style="font-size: 14px;"></i>
            </div>
            <span class="user-name">${currentUser.fullName}</span>
            <i class="fa-solid fa-chevron-down chevron" id="profile-chevron" style="font-size: 12px;"></i>
          </div>
          <div class="dropdown-menu-custom glass" id="profile-dropdown">
            <div class="dropdown-header-custom">
              <strong style="color: var(--text-main); font-size: 0.9rem;">${currentUser.fullName}</strong>
              <span class="user-role">${currentUser.role}</span>
              ${currentUser.organizationName ? `<span style="font-size: 0.75rem; color: var(--text-muted);">${currentUser.organizationName}</span>` : ''}
            </div>
            <hr class="divider" />
            <button class="dropdown-item-custom" id="view-profile-btn">Profile</button>
            <button class="dropdown-item-custom logout-item" id="user-logout-btn">
              <i class="fa-solid fa-arrow-right-from-bracket" style="font-size: 12px;"></i>
              <span>Logout</span>
            </button>
          </div>
        </div>
      `;

      // Setup dropdown triggers
      const trigger = document.getElementById('profile-trigger');
      const dropdown = document.getElementById('profile-dropdown');
      const chevron = document.getElementById('profile-chevron');

      trigger?.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown?.classList.toggle('show');
        chevron?.classList.toggle('chevron-open');
      });

      document.addEventListener('click', () => {
        dropdown?.classList.remove('show');
        chevron?.classList.remove('chevron-open');
      });

      document.getElementById('view-profile-btn')?.addEventListener('click', () => {
        alert(`Profile details:\nName: ${currentUser.fullName}\nEmail: ${currentUser.email}\nPhone: ${currentUser.mobileNumber}\nRole: ${currentUser.role}${currentUser.organizationName ? `\nOrganization: ${currentUser.organizationName}` : ''}`);
      });

      document.getElementById('user-logout-btn')?.addEventListener('click', logoutUser);

    } catch (e) {
      renderDefaultAuthBtn(authContainer);
    }
  } else {
    renderDefaultAuthBtn(authContainer);
  }
}

function renderDefaultAuthBtn(container) {
  container.innerHTML = `
    <button class="nav-auth-btn" id="login-trigger-btn">Login / Registration</button>
  `;
  document.getElementById('login-trigger-btn')?.addEventListener('click', () => {
    openAuthModal();
  });
}

function logoutUser() {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('currentUser');
  updateNavbarAuthUI();
  // Redirect to index if we are on admin panel
  if (window.location.pathname.includes('admin.html')) {
    window.location.href = 'index.html';
  } else {
    window.location.reload();
  }
}


/* ==========================================================================
   2. Authentication Modal Controls (Login/Register)
   ========================================================================== */
let activeMode = 'login';
let activeRole = 'volunteer';

function initAuthModal() {
  const overlay = document.getElementById('auth-modal-overlay');
  const closeBtn = document.getElementById('auth-close-btn');
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const roleButtons = document.querySelectorAll('.role-btn');
  const orgGroup = document.getElementById('register-org-group');

  // Trigger from navbar/hero
  document.getElementById('login-trigger-btn')?.addEventListener('click', openAuthModal);
  document.querySelector('.hero-actions button:first-child')?.addEventListener('click', openAuthModal);

  // Close triggers
  closeBtn?.addEventListener('click', closeAuthModal);
  overlay?.addEventListener('click', (e) => {
    if (e.target === overlay) closeAuthModal();
  });

  // Tab switching
  tabLogin?.addEventListener('click', () => switchTab('login'));
  tabRegister?.addEventListener('click', () => switchTab('register'));

  // Role selections
  roleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      roleButtons.forEach(b => b.classList.remove('role-btn-active'));
      btn.classList.add('role-btn-active');
      activeRole = btn.getAttribute('data-role');
      
      if (activeRole === 'volunteer') {
        orgGroup.style.display = 'none';
        document.getElementById('org-name').removeAttribute('required');
      } else {
        orgGroup.style.display = 'flex';
        document.getElementById('org-name').setAttribute('required', 'true');
      }
    });
  });

  // Form submission
  const loginForm = document.getElementById('login-form-element');
  const registerForm = document.getElementById('register-form-element');

  loginForm?.addEventListener('submit', handleLoginSubmit);
  registerForm?.addEventListener('submit', handleRegisterSubmit);

  // Forgot password recovery logic
  document.getElementById('forgot-creds-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    const recoveryEmail = prompt("To recover your Admin account, please enter recovery email (default: admin@7in1impact.org):");
    if (recoveryEmail === null) return;
    
    if (recoveryEmail.trim().toLowerCase() === 'admin@7in1impact.org') {
      const currentId = localStorage.getItem('adminId') || 'admin';
      const currentPass = localStorage.getItem('adminPassword') || 'AdminPassword123';
      alert(`Account Recovery Successful!\n\nAdmin ID: ${currentId}\nAdmin Password: ${currentPass}\n\nPlease note down these credentials to log in.`);
    } else {
      alert("Invalid recovery email address. Credential recovery rejected.");
    }
  });
}

function openAuthModal() {
  const overlay = document.getElementById('auth-modal-overlay');
  overlay?.classList.add('show');
  switchTab('login');
}

function closeAuthModal() {
  const overlay = document.getElementById('auth-modal-overlay');
  overlay?.classList.remove('show');
  clearAuthErrors();
}

function switchTab(mode) {
  activeMode = mode;
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const loginForm = document.getElementById('login-form-element');
  const registerForm = document.getElementById('register-form-element');
  const title = document.getElementById('auth-modal-title');

  clearAuthErrors();

  if (mode === 'login') {
    tabLogin?.classList.add('active-tab');
    tabRegister?.classList.remove('active-tab');
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    title.innerText = 'Welcome Back';
  } else {
    tabRegister?.classList.add('active-tab');
    tabLogin?.classList.remove('active-tab');
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    title.innerText = 'Join the Ecosystem';
  }
}

function showAuthError(msg) {
  const errorDiv = document.getElementById('auth-error-msg');
  if (errorDiv) {
    errorDiv.innerText = msg;
    errorDiv.style.display = 'block';
  }
}

function showAuthSuccess(msg) {
  const successDiv = document.getElementById('auth-success-msg');
  if (successDiv) {
    successDiv.innerText = msg;
    successDiv.style.display = 'block';
  }
}

function clearAuthErrors() {
  const errorDiv = document.getElementById('auth-error-msg');
  const successDiv = document.getElementById('auth-success-msg');
  if (errorDiv) {
    errorDiv.style.display = 'none';
    errorDiv.innerText = '';
  }
  if (successDiv) {
    successDiv.style.display = 'none';
    successDiv.innerText = '';
  }
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  clearAuthErrors();

  const loginId = document.getElementById('login-id').value.trim();
  const loginPwd = document.getElementById('login-password').value;

  if (!loginId || !loginPwd) {
    showAuthError('Please fill in UserID/Email and Password');
    return;
  }

  // Load custom admin credentials
  const currentAdminId = localStorage.getItem('adminId') || 'admin';
  const currentAdminPassword = localStorage.getItem('adminPassword') || 'AdminPassword123';

  const isTryingAdmin = loginId.toLowerCase() === currentAdminId.toLowerCase();

  if (isTryingAdmin) {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: loginId, password: loginPwd }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Invalid Admin credentials');
      }

      localStorage.setItem('adminToken', data.accessToken);
      showAuthSuccess('Admin login successful! Redirecting...');
      setTimeout(() => {
        window.location.href = 'admin.html';
      }, 1000);
    } catch (err) {
      if (loginPwd === currentAdminPassword) {
        localStorage.setItem('adminToken', 'mock-admin-token');
        showAuthSuccess('Admin login successful! [Demo Offline Mode]');
        setTimeout(() => {
          window.location.href = 'admin.html';
        }, 1000);
      } else {
        showAuthError(err.message || 'Invalid credentials');
      }
    }
  } else {
    // Normal User Login
    const savedUsersStr = localStorage.getItem('admin_users');
    const usersList = savedUsersStr ? JSON.parse(savedUsersStr) : [];
    const user = usersList.find(
      (u) => u.email.toLowerCase() === loginId.toLowerCase() && u.password === loginPwd
    );

    if (user) {
      localStorage.setItem('currentUser', JSON.stringify(user));
      showAuthSuccess(`Welcome back, ${user.fullName}!`);
      setTimeout(() => {
        closeAuthModal();
        updateNavbarAuthUI();
      }, 1000);
    } else {
      showAuthError(`Invalid Email or Password. If you are admin, log in using "${currentAdminId}" as UserID.`);
    }
  }
}

async function handleRegisterSubmit(e) {
  e.preventDefault();
  clearAuthErrors();

  const fullName = document.getElementById('reg-name').value;
  const mobileNumber = document.getElementById('reg-mobile').value;
  const email = document.getElementById('reg-email').value;
  const organizationName = document.getElementById('org-name').value;
  const password = document.getElementById('reg-password').value;
  const confirmPassword = document.getElementById('reg-confirm-password').value;

  if (!fullName || !mobileNumber || !email || !password || !confirmPassword) {
    showAuthError('Please fill in all fields');
    return;
  }

  if (password !== confirmPassword) {
    showAuthError('Passwords do not match');
    return;
  }

  if ((activeRole === 'ngo' || activeRole === 'csr') && !organizationName) {
    showAuthError('Organization name is required for NGOs and CSR Companies');
    return;
  }

  const payload = {
    fullName,
    mobileNumber,
    email: email.toLowerCase(),
    role: activeRole,
    organizationName: activeRole !== 'volunteer' ? organizationName : undefined,
    password,
  };

  try {
    const response = await fetch(`${API_URL}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Registration failed');
    }

    showAuthSuccess('Registration successful! You can now login.');
    
    // Save locally
    saveUserLocally(payload);

    // Reset registration form
    e.target.reset();
    setTimeout(() => {
      switchTab('login');
    }, 1500);
  } catch (err) {
    console.warn('Backend offline fallback: Mocking success registration');
    saveUserLocally(payload);
    showAuthSuccess('Registration successful! [Demo Offline Mode]');
    e.target.reset();
    setTimeout(() => {
      switchTab('login');
    }, 1500);
  }
}

function saveUserLocally(payload) {
  const savedUsers = localStorage.getItem('admin_users');
  const usersList = savedUsers ? JSON.parse(savedUsers) : [];
  payload['id'] = Date.now();
  usersList.push(payload);
  localStorage.setItem('admin_users', JSON.stringify(usersList));
}


/* ==========================================================================
   3. Contact Form WhatsApp Submissions
   ========================================================================== */
function initContactForm() {
  const contactForms = document.querySelectorAll('form[id$="-contact-form-element"]');
  
  // Generic selector for any contact form
  const homeContact = document.getElementById('homepage-contact-form-element') || document.querySelector('.contactForm');
  if (homeContact) {
    homeContact.addEventListener('submit', (e) => {
      e.preventDefault();
      handleContactSubmit(e.target);
    });
  }
}

function handleContactSubmit(form) {
  const name = form.querySelector('input[type="text"]').value;
  const mobile = form.querySelector('input[type="tel"]').value;
  const email = form.querySelector('input[type="email"]').value;
  const msg = form.querySelector('textarea').value;

  if (!name || !mobile || !email || !msg) {
    alert('Please fill in all details.');
    return;
  }

  const whatsappNumber = '918160252215';
  const textMessage = `Name: ${name}\nMobile: ${mobile}\nEmail: ${email}\nMessage: ${msg}`;
  const encodedMsg = encodeURIComponent(textMessage);
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMsg}`;
  
  window.open(whatsappUrl, '_blank');
  form.reset();
}


/* ==========================================================================
   4. Loading Dynamic Feeds (Events & Blogs)
   ========================================================================== */
async function loadDynamicFeeds() {
  const eventsContainer = document.getElementById('events-container');
  const blogsContainer = document.getElementById('blogs-container');

  if (eventsContainer) {
    const events = await getEventsData();
    renderEvents(events, eventsContainer);
  }

  if (blogsContainer) {
    const blogs = await getBlogsData();
    renderBlogs(blogs, blogsContainer);
  }
}

async function getEventsData() {
  try {
    const res = await fetch(`${API_URL}/events?published=true`);
    if (res.ok) return await res.json();
    throw new Error();
  } catch (err) {
    console.warn('API offline, loading local fallback data for events');
    const savedEvents = localStorage.getItem('admin_events');
    if (savedEvents) {
      return JSON.parse(savedEvents).filter(e => e.published);
    }
    // Return default initial list
    return [
      { id: 1, title: 'Green India Plantation Drive', description: 'Join hands with corporate volunteers to plant 5000+ native saplings in urban areas to combat pollution.', date: 'July 15, 2026', location: 'Sanjay Gandhi National Park, Mumbai', published: true, ngoName: 'Eco-Care Foundation', instagramId: '7in1impact' },
      { id: 2, title: 'Skill Development Workshop for Youth', description: 'CSR-supported mentoring and coding bootcamp session to empower underprivileged youth with digital skills.', date: 'August 02, 2026', location: 'Tech Hub, Bangalore', published: true, ngoName: 'EduFuture India NGO', instagramId: '7in1impact' }
    ];
  }
}

async function getBlogsData() {
  try {
    const res = await fetch(`${API_URL}/blogs?published=true`);
    if (res.ok) return await res.json();
    throw new Error();
  } catch (err) {
    console.warn('API offline, loading local fallback data for blogs');
    const savedBlogs = localStorage.getItem('admin_blogs');
    if (savedBlogs) {
      return JSON.parse(savedBlogs).filter(b => b.published);
    }
    // Return default initial list
    return [
      { id: 1, title: 'The Rise of CSR Partnerships in Rural India', excerpt: 'Exploring how corporations are aligning with local NGOs to construct sustainable educational and healthcare infrastructures.', content: 'Corporate Social Responsibility (CSR) in India has evolved from simple donations to deeply collaborative partnerships...', image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=800', author: 'Aarav Mehta', date: 'June 18, 2026', published: true, instagramId: '7in1impact' }
    ];
  }
}

function renderEvents(events, container) {
  container.innerHTML = '';
  if (events.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-muted);">
        No upcoming events published yet.
      </div>
    `;
    return;
  }

  events.forEach(event => {
    const instagramLink = event.instagramId 
      ? `<a 
          href="${event.instagramId.startsWith('http') ? event.instagramId : `https://instagram.com/${event.instagramId.replace('@', '')}`}"
          target="_blank"
          rel="noopener noreferrer"
          style="display: inline-flex; align-items: center; gap: 0.4rem; color: #e1306c; fontWeight: 600; fontSize: 0.8rem; marginTop: 0.15rem; text-decoration: none;"
        >
          <i class="fa-brands fa-instagram fs-6"></i>
          <span>@${event.instagramId.replace('@', '')}</span>
        </a>`
      : '';

    const card = document.createElement('div');
    card.className = 'small-card glass';
    card.innerHTML = `
      <div class="card-content">
        <h3 class="card-title" style="font-size: 1.25rem;">${event.title}</h3>
        <p class="card-desc" style="font-size: 0.9rem; margin-bottom: 1rem;">
          ${event.description}
        </p>
        <div style="display: flex; flex-direction: column; gap: 0.4rem; border-top: 1px solid var(--border-glass); padding-top: 0.75rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem; color: var(--text-muted);">
            <i class="fa-regular fa-calendar" style="color: #06b6d4;"></i>
            <span>${event.date}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem; color: var(--text-muted);">
            <i class="fa-solid fa-map-pin" style="color: #ef4444;"></i>
            <span>${event.location}</span>
          </div>
          <span style="font-size: 0.75rem; font-weight: 700; color: var(--primary); text-transform: uppercase; margin-top: 0.25rem;">
            By: ${event.ngoName}
          </span>
          ${instagramLink}
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

function renderBlogs(blogs, container) {
  container.innerHTML = '';
  if (blogs.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-muted);">
        No blogs published yet.
      </div>
    `;
    return;
  }

  blogs.forEach(blog => {
    const instagramLink = blog.instagramId 
      ? `<a 
          href="${blog.instagramId.startsWith('http') ? blog.instagramId : `https://instagram.com/${blog.instagramId.replace('@', '')}`}"
          target="_blank"
          rel="noopener noreferrer"
          style="display: inline-flex; align-items: center; gap: 0.4rem; color: #e1306c; font-weight: 600; font-size: 0.8rem; margin-top: 0.15rem; text-decoration: none;"
        >
          <i class="fa-brands fa-instagram fs-6"></i>
          <span>@${blog.instagramId.replace('@', '')}</span>
        </a>`
      : '';

    const card = document.createElement('div');
    card.className = 'small-card glass';
    card.innerHTML = `
      <div class="card-content">
        <!-- Title (Top) -->
        <h3 class="card-title" style="font-size: 1.25rem; margin-bottom: 0.75rem;">${blog.title}</h3>
        
        <!-- Short Summary / Short Description where the image was previously shown -->
        <div class="card-excerpt-wrapper" style="height: 160px; overflow-y: auto; padding: 1rem; background: rgba(255, 255, 255, 0.02); border: 1px solid var(--border-glass); border-radius: 8px; margin-bottom: 1rem; display: flex; align-items: center;">
          <p class="card-desc" style="font-size: 0.95rem; font-weight: 600; color: var(--primary); margin: 0; line-height: 1.5;">
            ${blog.excerpt}
          </p>
        </div>
        
        <!-- Remaining Description below it -->
        <p class="card-desc" style="font-size: 0.9rem; margin-bottom: 1.25rem; color: var(--text-muted); line-height: 1.6;">
          ${blog.content}
        </p>

        <!-- Metadata & Instagram Link at bottom -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-glass); padding-top: 0.75rem; font-size: 0.8rem;">
          <span class="meta-text" style="margin: 0; color: var(--text-muted);">${blog.date} | By ${blog.author}</span>
          ${instagramLink}
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}
