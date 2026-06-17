// script.js

// State Management
let currentUser = null;

// DOM Elements
const app = document.getElementById('app');
const loginPage = document.getElementById('loginPage');
const dashboardContainer = document.getElementById('dashboardContainer');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const sidebarNav = document.getElementById('sidebarNav');
const dashboardTitle = document.getElementById('dashboardTitle');
const welcomeMessage = document.getElementById('welcomeMessage');
const dashboardContent = document.getElementById('dashboardContent');
const logoutButton = document.getElementById('logoutButton');
const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');
const openSidebarBtn = document.getElementById('openSidebarBtn');
const sidebar = document.getElementById('sidebar');

let attendanceChartInstance = null; 

// --- Initialization & Mobile Setup ---
document.addEventListener('DOMContentLoaded', () => {
    loginForm.addEventListener('submit', handleLogin);
    logoutButton.addEventListener('click', handleLogout);
    mobileLogoutBtn?.addEventListener('click', handleLogout);
    openSidebarBtn?.addEventListener('click', toggleMobileSidebar);
    lucide.createIcons();
});

function toggleMobileSidebar() {
    sidebar.classList.toggle('open');
}

// --- Authentication ---
async function handleLogin(e) {
    e.preventDefault();
    const role = e.target.role.value;
    const username = e.target.username.value;
    const password = e.target.password.value;

    if (!role) {
        loginError.textContent = 'Please select a role.';
        loginError.classList.remove('hidden');
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, role }),
        });
        const data = await response.json();

        if (response.ok && data.success) {
            currentUser = data.user;
            loginPage.classList.add('hidden');
            dashboardContainer.classList.remove('hidden');
            dashboardContainer.classList.add('flex');
            loadDashboard();
            loginError.classList.add('hidden');
        } else {
            loginError.textContent = data.message || 'Invalid username, password, or role.';
            loginError.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Login failed:', error);
        loginError.textContent = 'Login failed. Server not reachable.';
        loginError.classList.remove('hidden');
    }
}

function handleLogout() {
    currentUser = null;
    loginPage.classList.remove('hidden');
    dashboardContainer.classList.add('hidden');
    dashboardContainer.classList.remove('flex');
    loginForm.reset();
}

// --- Dashboard Loading ---
function loadDashboard() {
    if (!currentUser) return;

    welcomeMessage.textContent = `Welcome back, ${currentUser.name}!`;
    setupSidebar();

    switch (currentUser.role) {
        case 'admin':
            loadAdminDashboard();
            break;
        case 'teacher':
            loadTeacherDashboard();
            break;
        case 'student':
            loadStudentDashboard();
            break;
        case 'lab_assistant':
            loadLabAssistantDashboard();
            break;
    }
}

function setupSidebar() {
    const navs = {
        admin: [
            { icon: 'layout-dashboard', text: 'Dashboard', page: 'admin-dashboard' },
            { icon: 'users', text: 'Manage Users', page: 'admin-users' },
            { icon: 'hard-drive', text: 'Lab Inventory', page: 'admin-inventory' },
            { icon: 'wrench', text: 'Maintenance', page: 'admin-maintenance' },
            { icon: 'message-square', text: 'Feedback', page: 'admin-feedback' },
        ],
        teacher: [
            { icon: 'layout-dashboard', text: 'Dashboard', page: 'teacher-dashboard' },
            { icon: 'calendar-check', text: 'Attendance', page: 'teacher-attendance' },
            { icon: 'wrench', text: 'Report Issue', page: 'teacher-report' },
            { icon: 'calendar-days', text: 'Schedule', page: 'teacher-schedule' },
        ],
        student: [
            { icon: 'layout-dashboard', text: 'Dashboard', page: 'student-dashboard' },
            { icon: 'calendar-check', text: 'My Attendance', page: 'student-attendance' },
            { icon: 'message-square', text: 'Submit Feedback', page: 'student-feedback' },
        ],
        lab_assistant: [
            { icon: 'layout-dashboard', text: 'Dashboard', page: 'lab-assistant-dashboard' },
            { icon: 'tool', text: 'My Assignments', page: 'lab-assistant-assignments' },
        ]
    };
    
    sidebarNav.innerHTML = navs[currentUser.role].map((item, index) => `
        <button data-page="${item.page}" class="nav-item w-full flex items-center space-x-3 p-3 rounded-xl ${index === 0 ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-inner' : 'text-gray-700'} hover:bg-gray-100 transition-colors">
            <i data-lucide="${item.icon}" class="h-5 w-5"></i>
            <span>${item.text}</span>
        </button>
    `).join('');
    
    lucide.createIcons();

    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const page = e.currentTarget.dataset.page;
            
            // Close sidebar on mobile after clicking
            if (window.innerWidth < 1024) {
                 sidebar.classList.remove('open');
            }

            document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('bg-indigo-50', 'text-indigo-700', 'font-semibold', 'shadow-inner'));
            e.currentTarget.classList.add('bg-indigo-50', 'text-indigo-700', 'font-semibold', 'shadow-inner');
            
            switch (page) {
                case 'admin-dashboard': loadAdminDashboard(); break;
                case 'admin-users': renderUsersPage(); break;
                case 'admin-inventory': renderInventoryPage(); break;
                case 'admin-maintenance': renderMaintenancePage(); break;
                case 'admin-feedback': renderFeedbackPage(); break;
                case 'teacher-dashboard': loadTeacherDashboard(); break;
                case 'teacher-attendance': renderAttendancePage(); break;
                case 'teacher-report': renderReportIssuePage(); break;
                case 'teacher-schedule': renderTeacherSchedulePage(); break;
                case 'student-dashboard': loadStudentDashboard(); break;
                case 'student-attendance': renderStudentAttendancePage(); break;
                case 'student-feedback': renderStudentFeedbackPage(); break;
                case 'lab-assistant-dashboard': loadLabAssistantDashboard(); break;
                case 'lab-assistant-assignments': renderLabAssistantAssignments(); break;
            }
        });
    });
}

// --- Admin Dashboard ---
async function loadAdminDashboard() {
    dashboardTitle.textContent = "Admin Dashboard";
    
    try {
        const [computersRes, maintenanceRes, attendanceRes] = await Promise.all([
            fetch('http://localhost:3000/api/computers'),
            fetch('http://localhost:3000/api/maintenance'),
            fetch('http://localhost:3000/api/attendance')
        ]);
        
        const computers = await computersRes.json();
        const maintenance = await maintenanceRes.json();
        const attendance = await attendanceRes.json();

        const operational = computers.filter(c => c.status === 'operational').length;
        const maintenanceCount = computers.filter(c => c.status === 'maintenance').length;
        const outOfOrder = computers.filter(c => c.status === 'out-of-order').length;
        const pendingRequests = maintenance.filter(m => m.status === 'pending').length;

        dashboardContent.innerHTML = `
            <div class="grid dashboard-grid gap-6">
                <!-- Stat Card: Operational Computers -->
                <div class="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500 flex items-center justify-between transition-transform hover:scale-[1.03]">
                    <div>
                        <p class="text-sm text-gray-500 font-medium">Operational Computers</p>
                        <p class="text-4xl font-bold text-gray-900 mt-1">${operational}</p>
                    </div>
                    <div class="bg-green-100 p-3 rounded-full shadow-inner"><i data-lucide="check-circle" class="h-8 w-8 text-green-600"></i></div>
                </div>
                <!-- Stat Card: Under Maintenance -->
                <div class="bg-white p-6 rounded-xl shadow-lg border-l-4 border-yellow-500 flex items-center justify-between transition-transform hover:scale-[1.03]">
                    <div>
                        <p class="text-sm text-gray-500 font-medium">Under Maintenance</p>
                        <p class="text-4xl font-bold text-gray-900 mt-1">${maintenanceCount}</p>
                    </div>
                    <div class="bg-yellow-100 p-3 rounded-full shadow-inner"><i data-lucide="wrench" class="h-8 w-8 text-yellow-600"></i></div>
                </div>
                <!-- Stat Card: Out of Order -->
                <div class="bg-white p-6 rounded-xl shadow-lg border-l-4 border-red-500 flex items-center justify-between transition-transform hover:scale-[1.03]">
                    <div>
                        <p class="text-sm text-gray-500 font-medium">Out of Order</p>
                        <p class="text-4xl font-bold text-gray-900 mt-1">${outOfOrder}</p>
                    </div>
                    <div class="bg-red-100 p-3 rounded-full shadow-inner"><i data-lucide="x-circle" class="h-8 w-8 text-red-600"></i></div>
                </div>
                <!-- Stat Card: Pending Requests -->
                 <div class="bg-white p-6 rounded-xl shadow-lg border-l-4 border-indigo-500 flex items-center justify-between transition-transform hover:scale-[1.03]">
                    <div>
                        <p class="text-sm text-gray-500 font-medium">Pending Requests</p>
                        <p class="text-4xl font-bold text-gray-900 mt-1">${pendingRequests}</p>
                    </div>
                    <div class="bg-indigo-100 p-3 rounded-full shadow-inner"><i data-lucide="alert-circle" class="h-8 w-8 text-indigo-600"></i></div>
                </div>
            </div>
            <div class="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- Chart Card -->
                <div class="bg-white p-6 rounded-xl shadow-lg border-t-2 border-gray-200">
                    <h3 class="font-bold text-xl mb-4 text-gray-800">Lab Usage (Attendance Trend)</h3>
                    <div class="h-72">
                       <canvas id="attendanceChart"></canvas>
                    </div>
                </div>
                <!-- Recent Maintenance Card -->
                <div class="bg-white p-6 rounded-xl shadow-lg border-t-2 border-gray-200">
                    <h3 class="font-bold text-xl mb-4 text-gray-800">Recent Maintenance Activity</h3>
                    <div class="space-y-4">
                    ${maintenance.slice(0, 3).map(req => `
                        <div class="flex justify-between items-center p-3 rounded-lg border-l-4 ${req.status === 'pending' ? 'border-yellow-500 bg-yellow-50' : 'border-green-500 bg-green-50'} transition-shadow hover:shadow-md">
                            <div>
                                <p class="font-semibold text-gray-800">PC: ${req.computerId}</p>
                                <p class="text-sm text-gray-600">${req.issue}</p>
                            </div>
                            <span class="px-3 py-1 text-xs font-semibold rounded-full ${req.status === 'pending' ? 'bg-yellow-200 text-yellow-900' : 'bg-green-200 text-green-900'}">${req.status.toUpperCase()}</span>
                        </div>
                    `).join('')}
                    </div>
                </div>
            </div>
        `;
        lucide.createIcons();
        renderAttendanceChart(attendance);
    } catch (error) {
        console.error('Failed to load admin dashboard data:', error);
        dashboardContent.innerHTML = `<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load dashboard data. Please check the server connection and console for details.</p>`;
    }
}

function renderAttendanceChart(attendanceData) {
    if (attendanceChartInstance) {
        attendanceChartInstance.destroy();
    }

    const canvas = document.getElementById('attendanceChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const dataByDate = attendanceData.reduce((acc, record) => {
        acc[record.date] = (acc[record.date] || 0) + (record.status === 'present' ? 1 : 0);
        return acc;
    }, {});

    const sortedLabels = Object.keys(dataByDate).sort();
    const sortedData = sortedLabels.map(label => dataByDate[label]);
    
    attendanceChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sortedLabels,
            datasets: [{
                label: 'Students Present',
                data: sortedData,
                backgroundColor: 'rgba(99, 102, 241, 0.7)',
                borderColor: 'rgba(99, 102, 241, 1)',
                borderWidth: 1,
                borderRadius: 5
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 }
                }
            },
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// --- User Management Functions ---
async function renderUsersPage() {
    dashboardTitle.textContent = "Manage Users";
    try {
        const response = await fetch('http://localhost:3000/api/users');
        const users = await response.json();
        
        dashboardContent.innerHTML = `
            <div class="flex justify-between items-center mb-6">
                <h3 class="font-bold text-2xl text-gray-800">All Users</h3>
                <button id="addUserBtn" class="bg-indigo-600 text-white py-2 px-4 rounded-lg shadow-md hover:bg-indigo-700 transition-colors transform hover:scale-[1.02]">
                    <i data-lucide="user-plus" class="h-5 w-5 inline mr-1"></i> Add New User
                </button>
            </div>
            <div class="bg-white p-6 rounded-xl shadow-lg overflow-x-auto">
                <table class="w-full text-sm text-left">
                    <thead class="text-xs text-gray-700 uppercase bg-gray-100 border-b-2 border-gray-300">
                        <tr>
                            <th scope="col" class="px-6 py-3">Name</th>
                            <th scope="col" class="px-6 py-3">Username</th>
                            <th scope="col" class="px-6 py-3">Role</th>
                            <th scope="col" class="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                    ${users.map(user => `
                        <tr class="bg-white border-b hover:bg-gray-50 transition-colors" data-user-id="${user.id}">
                            <td class="px-6 py-4 font-medium text-gray-900">${user.name}</td>
                            <td class="px-6 py-4">${user.username}</td>
                            <td class="px-6 py-4 capitalize">
                                <span class="font-semibold text-xs py-1 px-3 rounded-full ${user.role === 'admin' ? 'bg-pink-100 text-pink-800' : user.role === 'teacher' ? 'bg-blue-100 text-blue-800' : user.role === 'student' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}">
                                    ${user.role}
                                </span>
                            </td>
                            <td class="px-6 py-4">
                                <button class="text-indigo-600 hover:text-indigo-800 edit-btn font-medium" data-user-id="${user.id}">Edit</button>
                                <button class="text-red-600 hover:text-red-800 ml-4 delete-btn font-medium" data-user-id="${user.id}">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        
        lucide.createIcons();

        document.getElementById('addUserBtn').addEventListener('click', renderAddUserForm);

        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', handleDeleteUser);
        });

        document.querySelectorAll('.edit-btn').forEach(button => {
            button.addEventListener('click', handleEditUser);
        });

    } catch (error) {
        console.error('Failed to fetch users:', error);
        dashboardContent.innerHTML = '<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load user data.</p>';
    }
}

async function handleDeleteUser(event) {
    const userId = event.target.dataset.userId;
    if (confirm('Are you sure you want to delete this user? This action is irreversible.')) {
        try {
            const response = await fetch(`http://localhost:3000/api/users/delete/${userId}`, {
                method: 'DELETE',
            });
            const data = await response.json();
            if (data.success) {
                alert(data.message);
                renderUsersPage();
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            alert('An error occurred. Please try again.');
        }
    }
}

async function handleEditUser(event) {
    const userId = event.target.dataset.userId;
    const userRow = document.querySelector(`tr[data-user-id="${userId}"]`);
    const username = userRow.children[1].textContent;
    const role = userRow.children[2].textContent.trim().toLowerCase();
    const name = userRow.children[0].textContent;

    const newName = prompt("Enter new full name:", name);
    const newUsername = prompt("Enter new username:", username);
    const newRole = prompt("Enter new role (admin, teacher, student, lab_assistant):", role);

    if (newName && newUsername && newRole) {
        try {
            const response = await fetch(`http://localhost:3000/api/users/edit/${userId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: newUsername, name: newName, role: newRole })
            });
            const data = await response.json();
            if (data.success) {
                alert(data.message);
                renderUsersPage();
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error('Error updating user:', error);
            alert('An error occurred. Please try again.');
        }
    }
}

function renderAddUserForm() {
    dashboardTitle.textContent = "Add New User";
    dashboardContent.innerHTML = `
        <div class="bg-white p-8 rounded-xl shadow-lg max-w-lg mx-auto border-t-4 border-indigo-500">
            <h3 class="font-bold text-2xl mb-6 text-gray-800">New User Details</h3>
            <form id="addUserForm" class="space-y-5">
                <div>
                    <label for="newUsername" class="block text-sm font-medium text-gray-700">Username</label>
                    <input type="text" id="newUsername" name="newUsername" required class="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-inner focus:ring-indigo-500 focus:border-indigo-500">
                </div>
                <div>
                    <label for="newPassword" class="block text-sm font-medium text-gray-700">Password</label>
                    <input type="password" id="newPassword" name="newPassword" required class="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-inner focus:ring-indigo-500 focus:border-indigo-500">
                </div>
                <div>
                    <label for="fullName" class="block text-sm font-medium text-gray-700">Full Name (Characters only)</label>
                    <input type="text" id="fullName" name="fullName" required pattern="[a-zA-Z ]+" title="Only letters, numbers, and spaces are allowed" class="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-inner focus:ring-indigo-500 focus:border-indigo-500">
                    <p class="mt-1 text-xs text-gray-500">Only letters and spaces allowed</p>
                </div>
                <div>
                    <label for="role" class="block text-sm font-medium text-gray-700">Role</label>
                    <select id="role" name="role" required class="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-inner focus:ring-indigo-500 focus:border-indigo-500">
                        <option value="student">Student</option>
                        <option value="teacher">Teacher</option>
                        <option value="admin">Admin</option>
                        <option value="lab_assistant">Lab Assistant</option>
                    </select>
                </div>
                <button type="submit" class="w-full mt-4 py-3 px-4 rounded-lg shadow-lg font-medium text-white bg-green-600 hover:bg-green-700 transition-transform transform hover:scale-[1.01]">
                    Create User Account
                </button>
            </form>
        </div>
    `;

    const addUserForm = document.getElementById('addUserForm');
    addUserForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('newUsername').value;
        const password = document.getElementById('newPassword').value;
        const name = document.getElementById('fullName').value;
        const role = document.getElementById('role').value;

        // Validate name - alphanumeric only
        const namePattern = /^[a-zA-Z0-9 ]+$/;
        if (!namePattern.test(name)) {
            alert('Name must contain only letters, numbers, and spaces.');
            return;
        }

        try {
            const response = await fetch('http://localhost:3000/api/users/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, role, name })
            });
            const data = await response.json();
            if (data.success) {
                alert(data.message);
                renderUsersPage();
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error('Error adding user:', error);
            alert('An error occurred. Please try again.');
        }
    });
}

// --- Lab/Inventory Functions ---
async function renderInventoryPage() {
    renderLabsPage(); 
}

async function renderLabsPage() {
    dashboardTitle.textContent = "Lab Inventory Overview";
    try {
        const response = await fetch('http://localhost:3000/api/labs');
        const labs = await response.json();

        const labsHtml = labs.map(lab => `
            <div class="bg-white p-6 rounded-xl shadow-lg border-b-4 border-indigo-300 cursor-pointer lab-card transition-transform hover:scale-[1.03] hover:shadow-xl" data-lab-id="${lab.id}">
                <div class="flex items-center space-x-3">
                    <i data-lucide="hard-hat" class="h-6 w-6 text-indigo-500"></i>
                    <h3 class="font-bold text-xl text-gray-800">${lab.name}</h3>
                </div>
                <p class="text-sm text-gray-500 mt-2">Click to view status of 10 PCs</p>
            </div>
        `).join('');

        dashboardContent.innerHTML = `
            <div class="grid dashboard-grid gap-6">
                ${labsHtml}
            </div>
        `;
        lucide.createIcons();

        document.querySelectorAll('.lab-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const labId = e.currentTarget.dataset.labId;
                renderLabComputers(labId);
            });
        });
    } catch (error) {
        console.error('Failed to load labs:', error);
        dashboardContent.innerHTML = '<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load labs.</p>';
    }
}

async function renderLabComputers(labId) {
    const labName = `Lab ${labId}`;
    dashboardTitle.textContent = `Lab Inventory - ${labName}`;
    try {
        const response = await fetch(`http://localhost:3000/api/labs/${labId}/computers`);
        const computers = await response.json();

        const computersHtml = computers.map(pc => `
            <div class="p-3 rounded-lg text-center border-2 shadow-sm transform transition-transform duration-200 hover:scale-[1.05] ${
                pc.status === 'operational' ? 'border-green-400 bg-green-50 text-green-800' :pc.status === 'maintenance' ? 'border-yellow-400 bg-yellow-50 text-yellow-800' :'border-red-400 bg-red-50 text-red-800'
          
            }">
                <p class="font-semibold text-lg">${pc.id.replace('L'+labId+'-', 'PC-')}</p>
                <p class="text-xs capitalize font-medium">${pc.status.replace('-', ' ')}</p>
            </div>
        `).join('');

        dashboardContent.innerHTML = `
            <div class="mb-6 flex justify-start">
                <button id="backToLabsBtn" class="bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors shadow-md">
                    <i data-lucide="arrow-left" class="h-4 w-4 inline mr-1"></i> Back to Labs
                </button>
            </div>
            <div class="bg-white p-6 rounded-xl shadow-lg border-t-4 border-indigo-500">
                <h3 class="font-bold text-xl mb-6 text-gray-800">Computer Status (10 PCs)</h3>
                <div class="grid grid-cols-2 sm:grid-cols-5 md:grid-cols-5 lg:grid-cols-10 gap-4">
                    ${computersHtml}
                </div>
            </div>
        `;
        lucide.createIcons();
        document.getElementById('backToLabsBtn').addEventListener('click', renderLabsPage);
    } catch (error) {
        console.error('Failed to load lab computers:', error);
        dashboardContent.innerHTML = '<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load computer data.</p>';
    }
}

// --- Maintenance Functions ---
async function renderMaintenancePage() {
    dashboardTitle.textContent = "Maintenance Requests - Lab Selection";
    try {
        const labsRes = await fetch('http://localhost:3000/api/labs');
        const labs = await labsRes.json();
        
        const labsHtml = labs.map(lab => `
            <div class="bg-white p-6 rounded-xl shadow-lg border-l-4 border-orange-500 cursor-pointer lab-maintenance-card transition-transform hover:scale-[1.03] hover:shadow-xl" data-lab-id="${lab.id}">
                <div class="flex items-center space-x-3">
                    <i data-lucide="tool" class="h-6 w-6 text-orange-500"></i>
                    <h3 class="font-bold text-xl text-gray-800">${lab.name}</h3>
                </div>
                <p class="text-sm text-gray-500 mt-2">Click to view and manage issues in this lab.</p>
            </div>
        `).join('');

        dashboardContent.innerHTML = `
            <div class="grid dashboard-grid gap-6">
                ${labsHtml}
            </div>
        `;
        lucide.createIcons();

        document.querySelectorAll('.lab-maintenance-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const labId = e.currentTarget.dataset.labId;
                renderMaintenanceForLab(labId, 'active');
            });
        });
    } catch (error) {
        console.error('Failed to load maintenance data:', error);
        dashboardContent.innerHTML = '<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load maintenance data.</p>';
    }
}

async function renderMaintenanceForLab(labId, viewType = 'active') {
    const labName = `Lab ${labId}`;
    dashboardTitle.textContent = `Maintenance for ${labName}`;
    try {
        const [maintenanceRes, labAssistantsRes] = await Promise.all([
            fetch(`http://localhost:3000/api/maintenance/lab/${labId}`),
            fetch('http://localhost:3000/api/lab-assistants')
        ]);
        let maintenance = await maintenanceRes.json();
        const labAssistants = await labAssistantsRes.json();
        
        // Filter based on view type
        if (viewType === 'active') {
            maintenance = maintenance.filter(m => m.status !== 'resolved');
        } else {
            maintenance = maintenance.filter(m => m.status === 'resolved');
        }
        
        const maintenanceHtml = maintenance.map(req => `
            <div class="p-4 rounded-xl shadow-md ${req.status === 'pending' ? 'bg-yellow-50 border-yellow-400' : 'bg-green-50 border-green-400'} border-l-4 transition-transform hover:scale-[1.01] duration-200">
                <div class="flex justify-between items-start mb-3">
                    <p class="font-extrabold text-lg text-gray-900">${req.computerId.replace('L'+labId+'-', 'PC-')}</p>
                    <span class="px-3 py-1 text-xs font-semibold rounded-full ${req.status === 'pending' ? 'bg-yellow-200 text-yellow-900' : 'bg-green-200 text-green-900'}">
                        ${req.status.toUpperCase()}
                    </span>
                </div>
                <p class="text-gray-700 mb-2 font-medium">${req.issue}</p>
                <div class="text-sm text-gray-600 space-y-1 border-t pt-2">
                    <p>Reported: <span class="font-semibold">${req.reportedByName || 'N/A'} (on ${req.date})</span></p>
                    <p>Assigned: <span class="font-semibold text-indigo-700">${req.assignedToName || 'Not Assigned'}</span></p>
                    <p>Resolved By: <span class="font-semibold text-green-700">${req.resolvedByName || 'N/A'}</span></p>
                </div>
                ${req.status !== 'resolved' ? `
                <div class="flex space-x-2 mt-4 pt-3 border-t">
                    ${req.status === 'pending' && currentUser.role === 'admin' ? `
                        <button class="flex-1 bg-indigo-600 text-white py-2 px-3 text-sm rounded-lg hover:bg-indigo-700 assign-btn shadow-md" data-issue-id="${req.id}">
                            Assign LA
                        </button>
                    ` : ''}
                    ${(req.status === 'pending' || req.status === 'in_progress') && ((currentUser.role === 'lab_assistant' && req.assignedToName) || currentUser.role === 'admin') ? `
                        <button class="flex-1 bg-green-600 text-white py-2 px-3 text-sm rounded-lg hover:bg-green-700 resolve-btn shadow-md" data-issue-id="${req.id}">
                            Mark Resolved
                        </button>
                    ` : ''}
                </div>
                ` : ''}
            </div>
        `).join('');

        dashboardContent.innerHTML = `
            <div class="mb-6 flex justify-between items-center">
                <button id="backToLabsMaintBtn" class="bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors shadow-md">
                    <i data-lucide="arrow-left" class="h-4 w-4 inline mr-1"></i> Back to Labs
                </button>
                <div class="flex space-x-4">
                    <button id="activeTabBtn" class="px-4 py-2 rounded-lg font-semibold ${viewType === 'active' ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700'}">
                        Active
                    </button>
                    <button id="resolvedTabBtn" class="px-4 py-2 rounded-lg font-semibold ${viewType === 'resolved' ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700'}">
                        Resolved
                    </button>
                </div>
            </div>
            ${maintenance.length === 0 ? `
                <div class="bg-white p-8 rounded-xl shadow-lg text-center">
                    <p class="text-gray-500 text-lg">No ${viewType === 'active' ? 'active' : 'resolved'} maintenance requests for this lab.</p>
                </div>
            ` : `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                ${maintenanceHtml}
            </div>
            `}
        `;
        
        lucide.createIcons();
        document.getElementById('backToLabsMaintBtn').addEventListener('click', renderMaintenancePage);
        
        // Tab buttons for this lab view
        document.getElementById('activeTabBtn').addEventListener('click', () => renderMaintenanceForLab(labId, 'active'));
        document.getElementById('resolvedTabBtn').addEventListener('click', () => renderMaintenanceForLab(labId, 'resolved'));

        document.querySelectorAll('.assign-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const issueId = e.target.dataset.issueId;
                renderAssignModal(issueId, labAssistants, labId, viewType);
            });
        });
        
        document.querySelectorAll('.resolve-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const issueId = e.target.dataset.issueId;
                handleResolveIssue(issueId, labId);
            });
        });

    } catch (error) {
        console.error('Failed to load maintenance for lab:', error);
        dashboardContent.innerHTML = '<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load maintenance data.</p>';
    }
}

async function renderAssignModal(issueId, labAssistants, labId, viewType = 'active') {
    const labAssistantsHtml = labAssistants.map(assistant => `
        <option value="${assistant.id}">${assistant.name} (ID: ${assistant.id})</option>
    `).join('');

    const modalHtml = `
        <div id="assignModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div class="bg-white p-8 rounded-xl shadow-xl w-full max-w-md border-t-4 border-indigo-600">
                <h3 class="text-2xl font-bold mb-4 text-gray-900">Assign Issue #${issueId}</h3>
                <form id="assignForm" class="space-y-4">
                    <div>
                        <label for="assistant" class="block text-sm font-medium text-gray-700">Select Lab Assistant</label>
                        <select id="assistant" name="assistant" required class="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-inner focus:ring-indigo-500 focus:border-indigo-500">
                            <option value="">-- Choose Assistant --</option>
                            ${labAssistantsHtml}
                        </select>
                    </div>
                    <div class="flex justify-end space-x-3 pt-3">
                        <button type="button" id="closeModal" class="py-2 px-4 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-colors">Cancel</button>
                        <button type="submit" class="py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">Assign Now</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    document.getElementById('modalsContainer').innerHTML = modalHtml;

    document.getElementById('closeModal').addEventListener('click', () => {
        document.getElementById('modalsContainer').innerHTML = '';
    });

    document.getElementById('assignForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const assignedTo = document.getElementById('assistant').value;
        const response = await fetch(`http://localhost:3000/api/maintenance/assign/${issueId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ assignedTo })
        });
        const data = await response.json();
        if (data.success) {
            alert(data.message);
            document.getElementById('modalsContainer').innerHTML = '';
            renderMaintenanceForLab(labId, viewType); // Refresh current lab view
        } else {
            alert('Failed to assign issue.');
        }
    });
}

async function handleResolveIssue(issueId, labId) {
    if (confirm('Confirm resolution for this issue. Mark as resolved?')) {
        try {
            const response = await fetch(`http://localhost:3000/api/maintenance/resolve/${issueId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ resolvedBy: currentUser.id })
            });

            if (response.ok) {
                alert('Issue successfully marked as resolved!');
                renderMaintenanceForLab(labId, 'active'); // Refresh current lab view
            } else {
                alert('Failed to mark issue as resolved.');
            }
        } catch (error) {
            console.error('Resolution failed:', error);
            alert('An error occurred during resolution.');
        }
    }
}

// --- Lab Assistant Dashboard ---
async function loadLabAssistantDashboard() {
    dashboardTitle.textContent = "Lab Assistant Dashboard";
    welcomeMessage.textContent = `Welcome back, ${currentUser.name}! View and resolve your assigned maintenance issues.`;
    
    try {
        const assignmentsRes = await fetch(`http://localhost:3000/api/maintenance/assigned-to/${currentUser.id}`);
        const assignments = await assignmentsRes.json();
        
        const pendingCount = assignments.filter(a => a.status === 'pending').length;
        
        dashboardContent.innerHTML = `
            <div class="grid dashboard-grid gap-6">
                <div class="bg-white p-6 rounded-xl shadow-lg border-l-4 border-orange-500 flex items-center justify-between transition-transform hover:scale-[1.03]">
                    <div>
                        <p class="text-sm text-gray-500 font-medium">My Pending Assignments</p>
                        <p class="text-4xl font-bold text-gray-900 mt-1">${pendingCount}</p>
                    </div>
                    <div class="bg-orange-100 p-3 rounded-full shadow-inner"><i data-lucide="tool" class="h-8 w-8 text-orange-600"></i></div>
                </div>
            </div>
            <div class="mt-8 bg-white p-6 rounded-xl shadow-lg border-t-2 border-gray-200">
                <h3 class="font-bold text-xl mb-4 text-gray-800">Quick Action</h3>
                <button onclick="renderLabAssistantAssignments()" class="w-full text-center bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors shadow-md">
                    Manage My Assignments
                </button>
            </div>
        `;
        lucide.createIcons();
    } catch (error) {
        console.error('Failed to load LA dashboard data:', error);
        dashboardContent.innerHTML = `<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load dashboard data. Please check the server connection and console for details.</p>`;
    }
}

async function renderLabAssistantAssignments() {
    dashboardTitle.textContent = "My Maintenance Assignments";
    try {
        const assignmentsRes = await fetch(`http://localhost:3000/api/maintenance/assigned-to/${currentUser.id}`);
        const assignments = await assignmentsRes.json();
        
        const assignmentListHtml = assignments.map(req => `
            <div class="p-4 rounded-xl shadow-md ${req.status === 'pending' ? 'bg-yellow-50 border-yellow-400' : 'bg-green-50 border-green-400'} border-l-4">
                <div class="flex justify-between items-start">
                    <div>
                        <p class="font-extrabold text-lg text-gray-900">${req.computerId} - ${req.issue}</p>
                        <p class="text-xs text-gray-500 mt-1">Reported: ${req.date}</p>
                    </div>
                    ${req.status === 'pending' ? `
                        <button class="bg-green-600 text-white text-sm py-2 px-3 rounded-lg hover:bg-green-700 la-resolve-btn shadow-md" data-issue-id="${req.id}">
                            Mark Fixed
                        </button>
                    ` : `
                        <span class="text-sm font-semibold text-green-700 bg-green-200 py-1 px-3 rounded-full">Resolved</span>
                    `}
                </div>
            </div>
        `).join('') || '<p class="text-gray-500 text-center p-4 bg-white rounded-xl shadow-md">No maintenance issues are currently assigned to you. Keep up the good work!</p>';

        dashboardContent.innerHTML = `
            <div class="space-y-4">
                ${assignmentListHtml}
            </div>
        `;
        
        document.querySelectorAll('.la-resolve-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const issueId = e.target.dataset.issueId;
                handleResolveIssueLA(issueId);
            });
        });

    } catch (error) {
        console.error('Failed to load LA assignments:', error);
        dashboardContent.innerHTML = `<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load assignments. Please check the server connection.</p>`;
    }
}

async function handleResolveIssueLA(issueId) {
    if (confirm('Confirm resolution for this issue. Mark as resolved?')) {
        try {
            const response = await fetch(`http://localhost:3000/api/maintenance/resolve/${issueId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ resolvedBy: currentUser.id })
            });

            if (response.ok) {
                alert('Issue successfully marked as resolved!');
                renderLabAssistantAssignments(); // Refresh LA assignments
            } else {
                alert('Failed to mark issue as resolved.');
            }
        } catch (error) {
            console.error('Resolution failed:', error);
            alert('An error occurred during resolution.');
        }
    }
}


// --- Other Base Functions (Unchanged Logic) ---
async function renderFeedbackPage() {
    dashboardTitle.textContent = "User Feedback";
    try {
        const [feedbackRes, usersRes] = await Promise.all([
            fetch('http://localhost:3000/api/feedback'),
            fetch('http://localhost:3000/api/users')
        ]);
        const feedback = await feedbackRes.json();
        const users = await usersRes.json();

        const getUser = (id) => users.find(u => u.id === id);
        
        dashboardContent.innerHTML = `
            <div class="bg-white p-6 rounded-xl shadow-lg border-t-4 border-indigo-300">
                <h3 class="font-bold text-xl mb-4 text-gray-800">Feedback & Suggestions</h3>
                <div class="space-y-4">
                    ${feedback.map(f => {
                        const user = getUser(f.userId);
                        return `
                        <div class="p-4 rounded-lg bg-gray-50 border shadow-inner">
                            <div class="flex justify-between items-start">
                                <div>
                                    <p class="font-semibold text-gray-900">${user ? user.name : 'N/A'} 
                                        <span class="text-xs text-gray-500 font-normal py-1 px-2 rounded-full bg-gray-100">${f.type.toUpperCase()}</span>
                                    </p>
                                    <p class="mt-2 text-gray-700">${f.message}</p>
                                </div>
                                <span class="text-xs text-gray-500">${f.date}</span>
                            </div>
                        </div>
                    `}).join('')}
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Failed to fetch feedback data:', error);
        dashboardContent.innerHTML = '<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load feedback data.</p>';
    }
}
async function loadTeacherDashboard() {
    dashboardTitle.textContent = "Teacher Dashboard";
    
    try {
        const [scheduleRes, maintenanceRes] = await Promise.all([
            fetch(`http://localhost:3000/api/schedule/teacher/${currentUser.id}`),
            fetch(`http://localhost:3000/api/maintenance/reported-by/${currentUser.id}`)
        ]);

        const myClasses = await scheduleRes.json();
        const pendingReports = await maintenanceRes.json();

        dashboardContent.innerHTML = `
            <div class="grid dashboard-grid gap-6">
                <div class="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500 flex items-center justify-between transition-transform hover:scale-[1.03]">
                    <div>
                        <p class="text-sm text-gray-500 font-medium">My Lab Classes this Week</p>
                        <p class="text-4xl font-bold text-gray-900 mt-1">${myClasses.length}</p>
                    </div>
                    <div class="bg-blue-100 p-3 rounded-full shadow-inner"><i data-lucide="calendar" class="h-8 w-8 text-blue-600"></i></div>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-lg border-l-4 border-yellow-500 flex items-center justify-between transition-transform hover:scale-[1.03]">
                    <div>
                        <p class="text-sm text-gray-500 font-medium">My Pending Reports</p>
                        <p class="text-4xl font-bold text-gray-900 mt-1">${pendingReports.length}</p>
                    </div>
                    <div class="bg-yellow-100 p-3 rounded-full shadow-inner"><i data-lucide="alert-circle" class="h-8 w-8 text-yellow-600"></i></div>
                </div>
            </div>
            <div class="mt-8 bg-white p-6 rounded-xl shadow-lg border-t-2 border-gray-200">
                <h3 class="font-bold text-xl mb-4 text-gray-800">Quick Actions</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button onclick="renderAttendancePage()" class="text-center bg-indigo-600 text-white py-3 px-4 rounded-lg hover:bg-indigo-700 transition-colors shadow-md transform hover:scale-[1.01]">Mark Attendance</button>
                    <button onclick="renderReportIssuePage()" class="text-center bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 transition-colors shadow-md transform hover:scale-[1.01]">Report an Issue</button>
                </div>
            </div>
        `;
        lucide.createIcons();
    } catch (error) {
        console.error('Failed to load teacher dashboard data:', error);
        dashboardContent.innerHTML = `<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load dashboard data. Please check the server connection.</p>`;
    }
}
async function renderAttendancePage() {
    dashboardTitle.textContent = "Mark Attendance";
    try {
        const response = await fetch('http://localhost:3000/api/students');
        const students = await response.json();

        dashboardContent.innerHTML = `
            <div class="bg-white p-6 rounded-xl shadow-lg border-t-4 border-indigo-500">
                <h3 class="font-bold text-xl mb-6 text-gray-800">Mark Student Attendance for ${new Date().toLocaleDateString()}</h3>
                <form id="attendanceForm" class="space-y-4">
                    ${students.map(student => `
                        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                            <label for="student-${student.id}" class="font-medium text-gray-900">${student.name}</label>
                            <div class="flex space-x-6">
                                <label class="flex items-center space-x-2 text-green-700 font-semibold cursor-pointer">
                                    <input type="radio" name="student-${student.id}" value="present" class="form-radio text-green-600 h-4 w-4" checked>
                                    <span>Present</span>
                                </label>
                                <label class="flex items-center space-x-2 text-red-700 font-semibold cursor-pointer">
                                    <input type="radio" name="student-${student.id}" value="absent" class="form-radio text-red-600 h-4 w-4">
                                    <span>Absent</span>
                                </label>
                            </div>
                        </div>
                    `).join('')}
                    <button type="submit" class="w-full mt-6 py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors transform hover:scale-[1.01]">
                        Submit Attendance
                    </button>
                </form>
            </div>
        `;

        const attendanceForm = document.getElementById('attendanceForm');
        attendanceForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(attendanceForm);
            const attendanceRecords = [];
            for (const [key, value] of formData.entries()) {
                const studentId = key.split('-')[1];
                attendanceRecords.push({ studentId, status: value });
            }

            try {
                const submitResponse = await fetch('http://localhost:3000/api/attendance/mark', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ records: attendanceRecords, teacherId: currentUser.id })
                });

                if (submitResponse.ok) {
                    alert('Attendance submitted successfully!');
                    renderAttendancePage();
                } else {
                    alert('Failed to submit attendance.');
                }
            } catch (error) {
                console.error('Submission failed:', error);
                alert('An error occurred during submission.');
            }
        });

    } catch (error) {
        console.error('Failed to fetch student data:', error);
        dashboardContent.innerHTML = '<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load student data.</p>';
    }
}
async function renderReportIssuePage() {
    dashboardTitle.textContent = "Report an Issue";
    try {
        const labsResponse = await fetch('http://localhost:3000/api/labs');
        const labs = await labsResponse.json();

        dashboardContent.innerHTML = `
            <div class="bg-white p-8 rounded-xl shadow-lg max-w-lg mx-auto border-t-4 border-red-500">
                <h3 class="font-bold text-2xl mb-6 text-gray-800">Report a Faulty Computer</h3>
                <form id="reportIssueForm" class="space-y-5">
                    <div>
                        <label for="labId" class="block text-sm font-medium text-gray-700">Select Lab *</label>
                        <select id="labId" name="labId" required class="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-inner focus:ring-red-500 focus:border-red-500">
                            <option value="">-- Select Lab First --</option>
                            ${labs.map(lab => `<option value="${lab.id}">${lab.name} - ${lab.location || ''}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label for="computerId" class="block text-sm font-medium text-gray-700">Select Computer *</label>
                        <select id="computerId" name="computerId" required disabled class="mt-1 block w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg shadow-inner focus:ring-red-500 focus:border-red-500">
                            <option value="">-- Select Lab First --</option>
                        </select>
                        <p class="mt-1 text-xs text-gray-500">Please select a lab first to see available computers</p>
                    </div>
                    <div>
                        <label for="issueDescription" class="block text-sm font-medium text-gray-700">Issue Description *</label>
                        <textarea id="issueDescription" name="issueDescription" rows="4" required class="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-inner focus:ring-red-500 focus:border-red-500" placeholder="e.g., The mouse is not working."></textarea>
                    </div>
                    <button type="submit" class="w-full mt-4 py-3 px-4 border border-transparent rounded-lg shadow-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-transform transform hover:scale-[1.01]">
                        Submit Critical Report
                    </button>
                </form>
            </div>
        `;

        // Load computers when lab is selected
        const labSelect = document.getElementById('labId');
        const computerSelect = document.getElementById('computerId');
        
        labSelect.addEventListener('change', async (e) => {
            const labId = e.target.value;
            if (labId) {
                try {
                    const computersResponse = await fetch(`http://localhost:3000/api/labs/${labId}/computers`);
                    const computers = await computersResponse.json();
                    
                    computerSelect.innerHTML = '<option value="">-- Select Computer --</option>';
                    computers.forEach(pc => {
                        const option = document.createElement('option');
                        option.value = pc.id;
                        option.textContent = `Computer ${pc.id} (${pc.status})`;
                        computerSelect.appendChild(option);
                    });
                    computerSelect.disabled = false;
                    computerSelect.classList.remove('bg-gray-100');
                    computerSelect.classList.add('bg-gray-50');
                } catch (error) {
                    console.error('Failed to load computers:', error);
                    computerSelect.innerHTML = '<option value="">Error loading computers</option>';
                }
            } else {
                computerSelect.innerHTML = '<option value="">-- Select Lab First --</option>';
                computerSelect.disabled = true;
                computerSelect.classList.add('bg-gray-100');
                computerSelect.classList.remove('bg-gray-50');
            }
        });

        const reportIssueForm = document.getElementById('reportIssueForm');
        reportIssueForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const computerId = document.getElementById('computerId').value;
            const issueDescription = document.getElementById('issueDescription').value;

            if (!computerId) {
                alert('Please select both a lab and a computer.');
                return;
            }

            try {
                const reportResponse = await fetch('http://localhost:3000/api/report-issue', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ computerId, issue: issueDescription, reportedBy: currentUser.id })
                });

                const data = await reportResponse.json();
                if (reportResponse.ok && data.success) {
                    alert('Issue reported successfully! The admin has been notified.');
                    renderReportIssuePage();
                } else {
                    alert(data.message || 'Failed to report issue.');
                }
            } catch (error) {
                console.error('Report submission failed:', error);
                alert('An error occurred. Please try again.');
            }
        });

    } catch (error) {
        console.error('Failed to fetch lab data:', error);
        dashboardContent.innerHTML = '<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load lab data.</p>';
    }
}
async function renderTeacherSchedulePage() {
    dashboardTitle.textContent = "My Lab Schedule";
    try {
        const response = await fetch(`http://localhost:3000/api/schedule/teacher/${currentUser.id}`);
        const mySchedule = await response.json();

        dashboardContent.innerHTML = `
            <div class="bg-white p-6 rounded-xl shadow-lg border-t-4 border-blue-500">
                <h3 class="font-bold text-xl mb-4 text-gray-800">My Weekly Schedule</h3>
                <div class="overflow-x-auto">
                    <table class="w-full text-sm text-left">
                        <thead class="text-xs text-gray-700 uppercase bg-gray-100 border-b-2 border-gray-300">
                            <tr>
                                <th scope="col" class="px-6 py-3">Day</th>
                                <th scope="col" class="px-6 py-3">Time</th>
                                <th scope="col" class="px-6 py-3">Course</th>
                            </tr>
                        </thead>
                        <tbody>
                        ${mySchedule.map(s => `
                            <tr class="bg-white border-b hover:bg-gray-50 transition-colors">
                                <td class="px-6 py-4 font-medium text-gray-900">${s.day}</td>
                                <td class="px-6 py-4">${s.time}</td>
                                <td class="px-6 py-4">${s.course}</td>
                            </tr>
                        `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Failed to fetch schedule data:', error);
        dashboardContent.innerHTML = '<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load schedule data.</p>';
    }
}
async function loadStudentDashboard() {
    dashboardTitle.textContent = "Student Dashboard";
    
    try {
        const response = await fetch(`http://localhost:3000/api/attendance/student/${currentUser.id}`);
        const myAttendance = await response.json();

        const presentCount = myAttendance.filter(a => a.status === 'present').length;
        const totalClasses = myAttendance.length;
        const attendancePercentage = totalClasses > 0 ? ((presentCount / totalClasses) * 100).toFixed(1) : 'N/A';

        dashboardContent.innerHTML = `
            <div class="grid dashboard-grid gap-6">
                <div class="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500 flex items-center justify-between transition-transform hover:scale-[1.03]">
                    <div>
                        <p class="text-sm text-gray-500 font-medium">My Attendance Percentage</p>
                        <p class="text-4xl font-bold text-gray-900 mt-1">${attendancePercentage}%</p>
                    </div>
                    <div class="bg-green-100 p-3 rounded-full shadow-inner"><i data-lucide="check-circle" class="h-8 w-8 text-green-600"></i></div>
                </div>
            </div>
             <div class="mt-8 bg-white p-6 rounded-xl shadow-lg border-t-2 border-gray-200">
                <h3 class="font-bold text-xl mb-4 text-gray-800">Lab Rules & Regulations</h3>
                <ul class="list-disc list-inside space-y-2 text-gray-600 ml-4">
                    <li class="hover:text-gray-900 transition-colors">No food or drinks allowed near the computers.</li>
                    <li class="hover:text-gray-900 transition-colors">Save your work frequently. The lab is not responsible for lost data.</li>
                    <li class="hover:text-gray-900 transition-colors">Do not install any unauthorized software.</li>
                    <li class="hover:text-gray-900 transition-colors">Log off from the computer after you are done.</li>
                    <li class="hover:text-gray-900 transition-colors">Report any issues to the lab instructor or admin immediately.</li>
                </ul>
            </div>
        `;
        lucide.createIcons();
    } catch (error) {
        console.error('Failed to load student dashboard data:', error);
        dashboardContent.innerHTML = `<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load dashboard data. Please check the server connection.</p>`;
    }
}
async function renderStudentAttendancePage() {
    dashboardTitle.textContent = "My Attendance Record";
    try {
        const [attendanceRes, usersRes] = await Promise.all([
            fetch(`http://localhost:3000/api/attendance/student/${currentUser.id}`),
            fetch('http://localhost:3000/api/users')
        ]);
        const myRecords = await attendanceRes.json();
        const users = await usersRes.json();
        
        const getTeacherName = (id) => {
            const teacher = users.find(u => u.id === id);
            return teacher ? teacher.name : 'N/A';
        };

        dashboardContent.innerHTML = `
            <div class="bg-white p-6 rounded-xl shadow-lg border-t-4 border-indigo-500">
                <h3 class="font-bold text-xl mb-4 text-gray-800">My Detailed Attendance History</h3>
                <div class="overflow-x-auto">
                    <table class="w-full text-sm text-left">
                        <thead class="text-xs text-gray-700 uppercase bg-gray-100 border-b-2 border-gray-300">
                            <tr>
                                <th scope="col" class="px-6 py-3">Date</th>
                                <th scope="col" class="px-6 py-3">Status</th>
                                <th scope="col" class="px-6 py-3">Marked By</th>
                            </tr>
                        </thead>
                        <tbody>
                        ${myRecords.map(rec => `
                            <tr class="bg-white border-b hover:bg-gray-50 transition-colors">
                                <td class="px-6 py-4 font-medium text-gray-900">${rec.date}</td>
                                <td class="px-6 py-4">
                                    <span class="capitalize px-3 py-1 text-xs font-semibold rounded-full ${rec.status === 'present' ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}">${rec.status}</span>
                                </td>
                                <td class="px-6 py-4 text-gray-700">${getTeacherName(rec.teacherId)}</td>
                            </tr>
                        `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Failed to fetch attendance data:', error);
        dashboardContent.innerHTML = '<p class="text-red-500 text-center p-10 bg-white rounded-xl shadow-lg">Failed to load attendance data.</p>';
    }
}
async function renderStudentFeedbackPage() {
    dashboardTitle.textContent = "Submit Feedback";
    dashboardContent.innerHTML = `
        <div class="bg-white p-8 rounded-xl shadow-lg max-w-lg mx-auto border-t-4 border-blue-500">
            <h3 class="font-bold text-2xl mb-6 text-gray-800">Share Your Feedback or Suggestions</h3>
            <form id="feedbackForm" class="space-y-5">
                <div>
                    <label for="feedbackMessage" class="block text-sm font-medium text-gray-700">Message</label>
                    <textarea id="feedbackMessage" name="feedbackMessage" rows="5" required class="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-inner focus:ring-blue-500 focus:border-blue-500" placeholder="Your feedback helps us improve..."></textarea>
                </div>
                <button type="submit" class="w-full mt-4 py-3 px-4 border border-transparent rounded-lg shadow-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-transform transform hover:scale-[1.01]">
                    Submit Feedback
                </button>
            </form>
        </div>
    `;

    const feedbackForm = document.getElementById('feedbackForm');
    feedbackForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const feedbackMessage = document.getElementById('feedbackMessage').value;

        try {
            const response = await fetch('http://localhost:3000/api/feedback/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUser.id, message: feedbackMessage, type: 'feedback' })
            });

            if (response.ok) {
                alert('Feedback submitted successfully!');
                renderStudentFeedbackPage();
            } else {
                alert('Failed to submit feedback.');
            }
        } catch (error) {
            console.error('Feedback submission failed:', error);
            alert('An error occurred. Please try again.');
        }
    });
}

