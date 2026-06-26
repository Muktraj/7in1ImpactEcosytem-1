// API base URL configuration
const API_URL = 'http://localhost:3001/api';

let activeTab = 'users';
let editId = null;

let users = [];
let events = [];
let blogs = [];

document.addEventListener('DOMContentLoaded', () => {
  // Check auth
  const token = localStorage.getItem('adminToken');
  if (!token) {
    window.location.href = 'index.html';
    return;
  }

  initAdminDashboard();
  fetchData();
});

/* ==========================================================================
   1. Dashboard Navigation and Initialization
   ========================================================================== */
function initAdminDashboard() {
  const logoutBtn = document.getElementById('admin-logout-btn');
  const sidebarButtons = document.querySelectorAll('.admin-sidebar-btn');
  const addBtn = document.getElementById('admin-add-btn');
  const cancelBtn = document.getElementById('form-cancel-btn');
  const formElement = document.getElementById('admin-form-element');

  logoutBtn?.addEventListener('click', () => {
    localStorage.removeItem('adminToken');
    window.location.href = 'index.html';
  });

  // Mobile menu toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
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

  sidebarButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      sidebarButtons.forEach(b => b.classList.remove('admin-sidebar-btn-active'));
      btn.classList.add('admin-sidebar-btn-active');
      activeTab = btn.getAttribute('data-tab');
      resetForm();
      renderActiveTab();
    });
  });

  const settingsBtn = document.querySelector('.admin-sidebar-btn[data-tab="settings"]');
  if (settingsBtn) {
    settingsBtn.addEventListener('click', () => {
      sidebarButtons.forEach(b => b.classList.remove('admin-sidebar-btn-active'));
      settingsBtn.classList.add('admin-sidebar-btn-active');
      activeTab = 'settings';
      resetForm();
      renderActiveTab();
    });
  }

  addBtn?.addEventListener('click', () => {
    showForm();
  });

  cancelBtn?.addEventListener('click', () => {
    resetForm();
  });

  formElement?.addEventListener('submit', handleFormSubmit);

  // Initial tab render
  renderActiveTab();
}

function renderActiveTab() {
  const panelTitle = document.getElementById('admin-panel-title');
  const addBtn = document.getElementById('admin-add-btn');
  const tableContainer = document.getElementById('admin-table-container');

  // Clear form if showing
  const formWrapper = document.getElementById('admin-form-wrapper');
  if (formWrapper) {
    formWrapper.classList.remove('show');
    formWrapper.style.display = 'none';
  }

  if (activeTab === 'users') {
    panelTitle.innerText = 'Users Register';
    addBtn.style.display = '';
    addBtn.innerHTML = '<i class="fa-solid fa-download"></i> Download Excel';
    addBtn.style.backgroundColor = '#10b981';
    addBtn.onclick = downloadExcel;
    renderUsersTable(tableContainer);
  } else if (activeTab === 'events') {
    panelTitle.innerText = 'Events / Campaigns';
    addBtn.style.display = '';
    addBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Create Event';
    addBtn.style.backgroundColor = '';
    addBtn.onclick = () => showForm();
    renderEventsTable(tableContainer);
  } else if (activeTab === 'blogs') {
    panelTitle.innerText = 'Impact Stories & Blogs';
    addBtn.style.display = '';
    addBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Create Blog';
    addBtn.style.backgroundColor = '';
    addBtn.onclick = () => showForm();
    renderBlogsTable(tableContainer);
  } else if (activeTab === 'settings') {
    panelTitle.innerText = 'Settings';
    addBtn.style.display = 'none';
    renderSettingsView(tableContainer);
  }
}

function renderSettingsView(container) {
  const adminId = localStorage.getItem('adminId') || 'admin';
  const adminPassword = localStorage.getItem('adminPassword') || 'AdminPassword123';
  container.innerHTML = `
    <div style="max-width: 500px; margin: 0 auto; padding: 2rem 0;">
      <h3 style="margin-bottom: 1.5rem; color: var(--text-main);">Change Login Credentials</h3>
      <div id="settings-message" style="display: none; padding: 0.75rem 1rem; border-radius: 8px; margin-bottom: 1rem; font-weight: 600;"></div>
      <form id="settings-form" style="display: flex; flex-direction: column; gap: 1.25rem;">
        <div class="form-group">
          <label>Current Admin ID</label>
          <input type="text" value="${adminId}" class="input" readonly style="opacity: 0.7; cursor: not-allowed;" />
        </div>
        <div class="form-group">
          <label>New Admin ID</label>
          <input type="text" id="newAdminId" class="input" required placeholder="Enter new ID" />
        </div>
        <div class="form-group">
          <label>New Admin Password</label>
          <input type="password" id="newAdminPassword" class="input" required placeholder="••••••••" />
        </div>
        <div class="form-group">
          <label>Confirm New Password</label>
          <input type="password" id="confirmNewPassword" class="input" required placeholder="••••••••" />
        </div>
        <button type="submit" class="submit-btn" style="margin-top: 0.5rem; background: var(--gradient-primary); color: var(--text-dark); border: none; font-weight: 700; padding: 0.8rem; border-radius: 8px;">
          Update Credentials
        </button>
      </form>
    </div>
  `;

  const form = document.getElementById('settings-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const newId = document.getElementById('newAdminId').value.trim();
    const newPass = document.getElementById('newAdminPassword').value;
    const confirmPass = document.getElementById('confirmNewPassword').value;
    const messageDiv = document.getElementById('settings-message');

    if (!newId || !newPass || !confirmPass) {
      messageDiv.innerText = 'Please fill in all fields';
      messageDiv.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
      messageDiv.style.color = '#f87171';
      messageDiv.style.display = 'block';
      return;
    }

    if (newPass !== confirmPass) {
      messageDiv.innerText = 'Passwords do not match';
      messageDiv.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
      messageDiv.style.color = '#f87171';
      messageDiv.style.display = 'block';
      return;
    }

    // Persist new credentials
    localStorage.setItem('adminId', newId);
    localStorage.setItem('adminPassword', newPass);

    // Old credentials will no longer work because app.js and admin.js check localStorage adminId & adminPassword!
    messageDiv.innerText = 'Credentials updated successfully!';
    messageDiv.style.backgroundColor = 'rgba(16, 185, 129, 0.2)';
    messageDiv.style.color = '#34d399';
    messageDiv.style.display = 'block';

    form.reset();
    setTimeout(() => {
      renderActiveTab();
    }, 1500);
  });
}

/* ==========================================================================
   2. Fetch Data from API or LocalStorage
   ========================================================================== */
async function fetchData() {
  try {
    const usersRes = await fetch(`${API_URL}/users`);
    const eventsRes = await fetch(`${API_URL}/events`);
    const blogsRes = await fetch(`${API_URL}/blogs`);

    if (usersRes.ok) {
      users = await usersRes.json();
      localStorage.setItem('admin_users', JSON.stringify(users));
    }
    if (eventsRes.ok) {
      events = await eventsRes.json();
      localStorage.setItem('admin_events', JSON.stringify(sanitizeForStorage(events)));
    }
    if (blogsRes.ok) {
      blogs = await blogsRes.json();
      localStorage.setItem('admin_blogs', JSON.stringify(sanitizeForStorage(blogs)));
    }
  } catch (err) {
    console.warn('API is offline, using mock local storage or initial values');
    
    const savedUsers = localStorage.getItem('admin_users');
    if (savedUsers) {
      users = JSON.parse(savedUsers);
    } else {
      users = [
        { id: 1, fullName: 'Amit Sharma', mobileNumber: '9876543210', email: 'amit@volunteer.com', role: 'volunteer' },
        { id: 2, fullName: 'Sneha Rao', mobileNumber: '9123456789', email: 'contact@helpinghands.ngo', role: 'ngo', organizationName: 'Helping Hands India' },
        { id: 3, fullName: 'Rishabh Goel', mobileNumber: '8888888888', email: 'csr@infotech.com', role: 'csr', organizationName: 'InfoTech CSR Foundation' }
      ];
      localStorage.setItem('admin_users', JSON.stringify(users));
    }

    const savedEvents = localStorage.getItem('admin_events');
    if (savedEvents) {
      events = JSON.parse(savedEvents);
    } else {
      events = [
        { id: 1, title: 'Green India Plantation Drive', description: 'Join hands with corporate volunteers to plant 5000+ native saplings in urban areas to combat pollution.', date: 'July 15, 2026', location: 'Sanjay Gandhi National Park, Mumbai', published: true, ngoName: 'Eco-Care Foundation', instagramId: '7in1impact' },
        { id: 2, title: 'Skill Development Workshop for Youth', description: 'CSR-supported mentoring and coding bootcamp session to empower underprivileged youth with digital skills.', date: 'August 02, 2026', location: 'Tech Hub, Bangalore', published: true, ngoName: 'EduFuture India NGO', instagramId: '7in1impact' }
      ];
      localStorage.setItem('admin_events', JSON.stringify(sanitizeForStorage(events)));
    }

    const savedBlogs = localStorage.getItem('admin_blogs');
    if (savedBlogs) {
      blogs = JSON.parse(savedBlogs);
    } else {
      blogs = [
        { id: 1, title: 'The Rise of CSR Partnerships in Rural India', excerpt: 'Exploring how corporations are aligning with local NGOs to construct sustainable educational and healthcare infrastructures.', content: 'Corporate Social Responsibility (CSR) in India has evolved from simple donations to deeply collaborative partnerships...', author: 'Aarav Mehta', date: 'June 18, 2026', published: true, instagramId: '7in1impact' }
      ];
      localStorage.setItem('admin_blogs', JSON.stringify(sanitizeForStorage(blogs)));
    }
  }

  // Refresh active tab layout
  renderActiveTab();
}

function sanitizeForStorage(items) {
  return items.map(item => {
    if (!item) return item;
    const sanitized = { ...item };
    if (typeof sanitized.image === 'string' && sanitized.image.startsWith('data:image/')) {
      sanitized.image = '';
    }
    return sanitized;
  });
}

/* ==========================================================================
   3. Render Tables (Users, Events, Blogs)
   ========================================================================== */
function renderUsersTable(container) {
  if (users.length === 0) {
    container.innerHTML = '<div class="text-center py-4 text-muted">No users registered yet.</div>';
    return;
  }

  let html = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Full Name</th>
          <th>Email</th>
          <th>Role</th>
          <th>Organization</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
  `;

  users.forEach(u => {
    html += `
      <tr>
        <td>${u.id}</td>
        <td style="font-weight: 600;">${u.fullName}</td>
        <td>${u.email}</td>
        <td><span class="admin-badge admin-badge-role">${u.role}</span></td>
        <td>${u.organizationName || '-'}</td>
        <td>
          <div class="admin-actions">
            <button class="admin-action-btn" onclick="editItem(${u.id})" aria-label="Edit User"><i class="fa-solid fa-edit"></i></button>
            <button class="admin-action-btn admin-action-btn-delete" onclick="deleteItem(${u.id})" aria-label="Delete User"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `;
  });

  html += `
      </tbody>
    </table>
  `;
  container.innerHTML = html;
}

function renderEventsTable(container) {
  if (events.length === 0) {
    container.innerHTML = '<div class="text-center py-4 text-muted">No events created yet.</div>';
    return;
  }

  let html = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Title</th>
          <th>Date</th>
          <th>Location</th>
          <th>NGO</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
  `;

  events.forEach(e => {
    html += `
      <tr>
        <td>${e.id}</td>
        <td style="font-weight: 600;">${e.title}</td>
        <td>${e.date}</td>
        <td>${e.location}</td>
        <td>${e.ngoName}</td>
        <td>
          <button 
            onclick="togglePublish(${e.id})"
            class="admin-badge ${e.published ? 'admin-badge-published' : 'admin-badge-draft'}"
            style="border: none; cursor: pointer;"
          >
            ${e.published ? 'Published' : 'Draft'}
          </button>
        </td>
        <td>
          <div class="admin-actions">
            <button class="admin-action-btn" onclick="editItem(${e.id})" aria-label="Edit Event"><i class="fa-solid fa-edit"></i></button>
            <button class="admin-action-btn admin-action-btn-delete" onclick="deleteItem(${e.id})" aria-label="Delete Event"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `;
  });

  html += `
      </tbody>
    </table>
  `;
  container.innerHTML = html;
}

function renderBlogsTable(container) {
  if (blogs.length === 0) {
    container.innerHTML = '<div class="text-center py-4 text-muted">No blogs created yet.</div>';
    return;
  }

  let html = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Title</th>
          <th>Author</th>
          <th>Date</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
  `;

  blogs.forEach(b => {
    html += `
      <tr>
        <td>${b.id}</td>
        <td style="font-weight: 600;">${b.title}</td>
        <td>${b.author}</td>
        <td>${b.date}</td>
        <td>
          <button 
            onclick="togglePublish(${b.id})"
            class="admin-badge ${b.published ? 'admin-badge-published' : 'admin-badge-draft'}"
            style="border: none; cursor: pointer;"
          >
            ${b.published ? 'Published' : 'Draft'}
          </button>
        </td>
        <td>
          <div class="admin-actions">
            <button class="admin-action-btn" onclick="editItem(${b.id})" aria-label="Edit Blog"><i class="fa-solid fa-edit"></i></button>
            <button class="admin-action-btn admin-action-btn-delete" onclick="deleteItem(${b.id})" aria-label="Delete Blog"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `;
  });

  html += `
      </tbody>
    </table>
  `;
  container.innerHTML = html;
}


/* ==========================================================================
   4. Form Management (Add/Edit & Submit Actions)
   ========================================================================= */
function showForm() {
  editId = null;
  const formWrapper = document.getElementById('admin-form-wrapper');
  const formFields = document.getElementById('form-fields-container');
  const formTitle = document.getElementById('form-title');

  formWrapper.classList.add('show');
  formWrapper.style.display = 'block';
  formTitle.innerText = 'New Creation';

  renderFormFields(formFields);
}

function renderFormFields(container, data = null) {
  if (activeTab === 'users') {
    container.innerHTML = `
      <div class="admin-form-grid">
        <div class="form-group">
          <label>Full Name</label>
          <input type="text" id="userFullName" class="input" required value="${data?.fullName || ''}" />
        </div>
        <div class="form-group">
          <label>Mobile Number</label>
          <input type="text" id="userMobile" class="input" required value="${data?.mobileNumber || ''}" />
        </div>
      </div>
      <div class="admin-form-grid">
        <div class="form-group">
          <label>Email Address</label>
          <input type="email" id="userEmail" class="input" required value="${data?.email || ''}" />
        </div>
        <div class="form-group">
          <label>User Role</label>
          <select id="userRole" class="select">
            <option value="volunteer" ${data?.role === 'volunteer' ? 'selected' : ''}>Volunteer</option>
            <option value="ngo" ${data?.role === 'ngo' ? 'selected' : ''}>NGO</option>
            <option value="csr" ${data?.role === 'csr' ? 'selected' : ''}>CSR Company</option>
          </select>
        </div>
      </div>
      <div class="form-group" id="userOrgGroup" style="display: ${data?.role === 'ngo' || data?.role === 'csr' ? 'flex' : 'none'};">
        <label>Organization Name</label>
        <input type="text" id="userOrgName" class="input" value="${data?.organizationName || ''}" />
      </div>
    `;

    const select = document.getElementById('userRole');
    select.addEventListener('change', (e) => {
      const orgGroup = document.getElementById('userOrgGroup');
      const orgInput = document.getElementById('userOrgName');
      if (e.target.value === 'volunteer') {
        orgGroup.style.display = 'none';
        orgInput.removeAttribute('required');
      } else {
        orgGroup.style.display = 'flex';
        orgInput.setAttribute('required', 'true');
      }
    });

  } else if (activeTab === 'events') {
    container.innerHTML = `
      <div class="form-group">
        <label>Event Title</label>
        <input type="text" id="eventTitle" class="input" required value="${data?.title || ''}" />
      </div>
      <div class="form-group">
        <label>Description</label>
        <textarea id="eventDesc" class="textarea" required>${data?.description || ''}</textarea>
      </div>
      <div class="admin-form-grid">
        <div class="form-group">
          <label>Event Date</label>
          <input type="text" id="eventDate" class="input" placeholder="e.g. July 25, 2026" required value="${data?.date || ''}" />
        </div>
        <div class="form-group">
          <label>Instagram ID</label>
          <input type="text" id="eventInstagramId" class="input" placeholder="e.g. 7in1impact" required value="${data?.instagramId || ''}" />
        </div>
      </div>
      <div class="admin-form-grid">
        <div class="form-group">
          <label>Location</label>
          <input type="text" id="eventLocation" class="input" required value="${data?.location || ''}" />
        </div>
        <div class="form-group">
          <label>Organising NGO</label>
          <input type="text" id="eventNgo" class="input" required value="${data?.ngoName || ''}" />
        </div>
      </div>
      <div class="form-group" style="flex-direction: row; gap: 0.75rem; align-items: center;">
        <input type="checkbox" id="pubEvent" ${data?.published ? 'checked' : ''} />
        <label for="pubEvent">Publish Event</label>
      </div>
    `;
  } else if (activeTab === 'blogs') {
    container.innerHTML = `
      <div class="form-group">
        <label>Blog Title</label>
        <input type="text" id="blogTitle" class="input" required value="${data?.title || ''}" />
      </div>
      <div class="form-group">
        <label>Excerpt / Short summary</label>
        <input type="text" id="blogExcerpt" class="input" required value="${data?.excerpt || ''}" />
      </div>
      <div class="form-group">
        <label>Content</label>
        <textarea id="blogContent" class="textarea" required>${data?.content || ''}</textarea>
      </div>
      <div class="admin-form-grid">
        <div class="form-group">
          <label>Author</label>
          <input type="text" id="blogAuthor" class="input" required value="${data?.author || ''}" />
        </div>
        <div class="form-group">
          <label>Publication Date</label>
          <input type="text" id="blogDate" class="input" placeholder="e.g. June 22, 2026" required value="${data?.date || ''}" />
        </div>
      </div>
      <div class="form-group">
        <label>Instagram ID</label>
        <input type="text" id="blogInstagramId" class="input" placeholder="e.g. 7in1impact" required value="${data?.instagramId || ''}" />
      </div>
      <div class="form-group" style="flex-direction: row; gap: 0.75rem; align-items: center;">
        <input type="checkbox" id="pubBlog" ${data?.published ? 'checked' : ''} />
        <label for="pubBlog">Publish Blog</label>
      </div>
    `;
  }
}

function resetForm() {
  const formWrapper = document.getElementById('admin-form-wrapper');
  if (formWrapper) {
    formWrapper.classList.remove('show');
    formWrapper.style.display = 'none';
  }
  document.getElementById('admin-form-element').reset();
  editId = null;
}

window.editItem = function(id) {
  editId = id;
  const formWrapper = document.getElementById('admin-form-wrapper');
  const formFields = document.getElementById('form-fields-container');
  const formTitle = document.getElementById('form-title');

  formWrapper.classList.add('show');
  formWrapper.style.display = 'block';
  formTitle.innerText = 'Edit Item';

  let item = null;
  if (activeTab === 'users') {
    item = users.find(u => u.id === id);
  } else if (activeTab === 'events') {
    item = events.find(e => e.id === id);
  } else if (activeTab === 'blogs') {
    item = blogs.find(b => b.id === id);
  }

  renderFormFields(formFields, item);
}

async function handleFormSubmit(e) {
  e.preventDefault();
  try {
    if (activeTab === 'users') {
      const payload = {
        fullName: document.getElementById('userFullName').value,
        mobileNumber: document.getElementById('userMobile').value,
        email: document.getElementById('userEmail').value,
        role: document.getElementById('userRole').value,
        organizationName: document.getElementById('userRole').value !== 'volunteer' ? document.getElementById('userOrgName').value : undefined,
        password: 'Password123'
      };
      if (editId) {
        const res = await fetch(`${API_URL}/users/${editId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error();
      } else {
        const res = await fetch(`${API_URL}/users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error();
      }
    } else if (activeTab === 'events') {
      const payload = {
        title: document.getElementById('eventTitle').value,
        description: document.getElementById('eventDesc').value,
        image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800',
        date: document.getElementById('eventDate').value,
        location: document.getElementById('eventLocation').value,
        ngoName: document.getElementById('eventNgo').value,
        published: document.getElementById('pubEvent').checked,
        instagramId: document.getElementById('eventInstagramId').value
      };
      if (editId) {
        const res = await fetch(`${API_URL}/events/${editId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error();
      } else {
        const res = await fetch(`${API_URL}/events`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error();
      }
    } else if (activeTab === 'blogs') {
      const payload = {
        title: document.getElementById('blogTitle').value,
        excerpt: document.getElementById('blogExcerpt').value,
        content: document.getElementById('blogContent').value,
        image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=800',
        author: document.getElementById('blogAuthor').value,
        date: document.getElementById('blogDate').value,
        published: document.getElementById('pubBlog').checked,
        instagramId: document.getElementById('blogInstagramId').value
      };
      if (editId) {
        const res = await fetch(`${API_URL}/blogs/${editId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error();
      } else {
        const res = await fetch(`${API_URL}/blogs`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error();
      }
    }
    fetchData();
    resetForm();
  } catch (err) {
    // Offline local persistence mapping
    if (activeTab === 'users') {
      const userFullName = document.getElementById('userFullName').value;
      const userMobile = document.getElementById('userMobile').value;
      const userEmail = document.getElementById('userEmail').value;
      const userRole = document.getElementById('userRole').value;
      const userOrgName = userRole !== 'volunteer' ? document.getElementById('userOrgName').value : undefined;
      
      let updatedUsers;
      if (editId) {
        updatedUsers = users.map(u => u.id === editId ? { ...u, fullName: userFullName, mobileNumber: userMobile, email: userEmail, role: userRole, organizationName: userOrgName } : u);
      } else {
        updatedUsers = [...users, { id: Date.now(), fullName: userFullName, mobileNumber: userMobile, email: userEmail, role: userRole, organizationName: userOrgName }];
      }
      users = updatedUsers;
      localStorage.setItem('admin_users', JSON.stringify(updatedUsers));
    } else if (activeTab === 'events') {
      const eventTitle = document.getElementById('eventTitle').value;
      const eventDesc = document.getElementById('eventDesc').value;
      const eventDate = document.getElementById('eventDate').value;
      const eventLocation = document.getElementById('eventLocation').value;
      const eventNgo = document.getElementById('eventNgo').value;
      const eventPublished = document.getElementById('pubEvent').checked;
      const eventInstagramId = document.getElementById('eventInstagramId').value;

      let updatedEvents;
      if (editId) {
        updatedEvents = events.map(e => e.id === editId ? { ...e, title: eventTitle, description: eventDesc, date: eventDate, location: eventLocation, ngoName: eventNgo, published: eventPublished, instagramId: eventInstagramId } : e);
      } else {
        updatedEvents = [...events, { id: Date.now(), title: eventTitle, description: eventDesc, image: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735', date: eventDate, location: eventLocation, ngoName: eventNgo, published: eventPublished, instagramId: eventInstagramId }];
      }
      events = updatedEvents;
      localStorage.setItem('admin_events', JSON.stringify(sanitizeForStorage(updatedEvents)));
    } else if (activeTab === 'blogs') {
      const blogTitle = document.getElementById('blogTitle').value;
      const blogExcerpt = document.getElementById('blogExcerpt').value;
      const blogContent = document.getElementById('blogContent').value;
      const blogAuthor = document.getElementById('blogAuthor').value;
      const blogDate = document.getElementById('blogDate').value;
      const blogPublished = document.getElementById('pubBlog').checked;
      const blogInstagramId = document.getElementById('blogInstagramId').value;

      let updatedBlogs;
      if (editId) {
        updatedBlogs = blogs.map(b => b.id === editId ? { ...b, title: blogTitle, excerpt: blogExcerpt, content: blogContent, author: blogAuthor, date: blogDate, published: blogPublished, instagramId: blogInstagramId } : b);
      } else {
        updatedBlogs = [...blogs, { id: Date.now(), title: blogTitle, excerpt: blogExcerpt, content: blogContent, image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40', author: blogAuthor, date: blogDate, published: blogPublished, instagramId: blogInstagramId }];
      }
      blogs = updatedBlogs;
      localStorage.setItem('admin_blogs', JSON.stringify(sanitizeForStorage(updatedBlogs)));
    }
    
    fetchData();
    resetForm();
  }
}

window.deleteItem = async function(id) {
  if (!confirm('Are you sure you want to delete this item?')) return;
  try {
    const res = await fetch(`${API_URL}/${activeTab}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error();
    fetchData();
  } catch (err) {
    if (activeTab === 'users') {
      users = users.filter(usr => usr.id !== id);
      localStorage.setItem('admin_users', JSON.stringify(users));
    } else if (activeTab === 'events') {
      events = events.filter(e => e.id !== id);
      localStorage.setItem('admin_events', JSON.stringify(sanitizeForStorage(events)));
    } else if (activeTab === 'blogs') {
      blogs = blogs.filter(b => b.id !== id);
      localStorage.setItem('admin_blogs', JSON.stringify(sanitizeForStorage(blogs)));
    }
    fetchData();
  }
}

window.togglePublish = async function(id) {
  let item = null;
  if (activeTab === 'events') item = events.find(e => e.id === id);
  else if (activeTab === 'blogs') item = blogs.find(b => b.id === id);
  if (!item) return;

  try {
    const endpoint = `${API_URL}/${activeTab}/${id}`;
    const res = await fetch(endpoint, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ published: !item.published })
    });
    if (!res.ok) throw new Error();
    fetchData();
  } catch (err) {
    if (activeTab === 'events') {
      events = events.map(e => e.id === id ? { ...e, published: !e.published } : e);
      localStorage.setItem('admin_events', JSON.stringify(sanitizeForStorage(events)));
    } else if (activeTab === 'blogs') {
      blogs = blogs.map(b => b.id === id ? { ...b, published: !b.published } : b);
      localStorage.setItem('admin_blogs', JSON.stringify(sanitizeForStorage(blogs)));
    }
    fetchData();
  }
}

/* ==========================================================================
   5. CSV/Excel Exporter for Users
   ========================================================================== */
function downloadExcel() {
  if (users.length === 0) {
    alert('No user data to download');
    return;
  }
  
  // Headers
  const headers = ['ID', 'Full Name', 'Email', 'Mobile Number', 'Role', 'Organization Name'];
  
  // Rows
  const rows = users.map(u => [
    u.id,
    `"${(u.fullName || '').replace(/"/g, '""')}"`,
    `"${(u.email || '').replace(/"/g, '""')}"`,
    `"${(u.mobileNumber || '').replace(/"/g, '""')}"`,
    `"${(u.role || '').replace(/"/g, '""')}"`,
    `"${(u.organizationName || '').replace(/"/g, '""')}"`
  ]);
  
  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  
  // Add UTF-8 BOM so Excel displays characters correctly
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'users_list.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
