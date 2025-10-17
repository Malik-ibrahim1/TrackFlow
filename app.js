// Application State
let currentUser = null;
let tasks = [];
let users = [];
let teams = [];
let activities = [];
let currentView = 'kanban';
let calendar = null;

// DOM Elements
const appElement = document.getElementById('app');
const authModal = new bootstrap.Modal(document.getElementById('authModal'));
const taskModal = new bootstrap.Modal(document.getElementById('taskModal'));
const teamModal = new bootstrap.Modal(document.getElementById('teamModal'));
const actionToast = new bootstrap.Toast(document.getElementById('actionToast'));
const toastMessage = document.getElementById('toastMessage');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    initializeCalendar();
});

function initializeApp() {
    // Check if user is logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showApp();
    } else {
        showAuthModal();
    }

    // Load data from localStorage
    loadData();
    
    // Initialize theme
    initializeTheme();
    
    // Initialize UI
    updateUI();
    
    // Simulate real-time updates
    setInterval(simulateRealTimeUpdates, 10000);
}

function loadData() {
    // Load appearance settings
    const savedAppearance = localStorage.getItem('flowtrack_appearance');
    if (savedAppearance) {
        const appearance = JSON.parse(savedAppearance);
        document.getElementById('themeSelect').value = appearance.theme || 'light';
        document.getElementById('languageSelect').value = appearance.language || 'en';
        
        // Apply saved theme
        setTheme(appearance.theme || 'light');
    }

    // Load notification settings
    const savedNotifications = localStorage.getItem('flowtrack_notifications');
    if (savedNotifications) {
        const notifications = JSON.parse(savedNotifications);
        document.getElementById('emailNotifications').checked = notifications.email !== false;
        document.getElementById('pushNotifications').checked = notifications.push !== false;
        document.getElementById('taskReminders').checked = notifications.reminders || false;
    }

    // Load users
    const savedUsers = localStorage.getItem('flowtrack_users');
    if (savedUsers) {
        users = JSON.parse(savedUsers);
    } else {
        // Create default users
        users = [
            { id: 1, name: 'John Doe', email: 'john@example.com', avatar: 'JD', role: 'Admin', joinDate: '2023-01-15', bio: 'Full-stack developer with 5 years of experience' },
            { id: 2, name: 'Jane Smith', email: 'jane@example.com', avatar: 'JS', role: 'Member', joinDate: '2023-02-20', bio: 'UI/UX designer passionate about creating beautiful interfaces' },
            { id: 3, name: 'Mike Johnson', email: 'mike@example.com', avatar: 'MJ', role: 'Member', joinDate: '2023-03-10', bio: 'Project manager focused on agile methodologies' }
        ];
        localStorage.setItem('flowtrack_users', JSON.stringify(users));
    }

    // Load tasks
    const savedTasks = localStorage.getItem('flowtrack_tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    } else {
        // Create sample tasks
        tasks = [
            {
                id: 1,
                title: 'Design Homepage',
                description: 'Create wireframes and mockups for the new homepage design',
                priority: 'high',
                status: 'in-progress',
                dueDate: '2024-02-15',
                assignee: users[1],
                category: 'design',
                comments: [
                    {
                        id: 1,
                        text: 'Let\'s use the new color palette for this design',
                        user: 'Jane Smith',
                        timestamp: new Date().getTime() - 86400000
                    }
                ],
                attachments: [],
                createdAt: new Date().getTime() - 86400000,
                updatedAt: new Date().getTime() - 43200000,
                createdBy: 1
            },
            {
                id: 2,
                title: 'Implement User Authentication',
                description: 'Set up login and registration system with JWT tokens',
                priority: 'high',
                status: 'todo',
                dueDate: '2024-02-20',
                assignee: users[0],
                category: 'development',
                comments: [],
                attachments: [],
                createdAt: new Date().getTime() - 172800000,
                updatedAt: new Date().getTime() - 172800000,
                createdBy: 2
            },
            {
                id: 3,
                title: 'Write Documentation',
                description: 'Document the API endpoints and usage examples',
                priority: 'low',
                status: 'done',
                dueDate: '2024-02-10',
                assignee: users[2],
                category: 'general',
                comments: [],
                attachments: [],
                createdAt: new Date().getTime() - 259200000,
                updatedAt: new Date().getTime() - 86400000,
                createdBy: 1
            }
        ];
        localStorage.setItem('flowtrack_tasks', JSON.stringify(tasks));
    }

    // Load teams
    const savedTeams = localStorage.getItem('flowtrack_teams');
    if (savedTeams) {
        teams = JSON.parse(savedTeams);
    } else {
        // Create default teams
        teams = [
            {
                id: 1,
                name: 'Development Team',
                description: 'Frontend and backend development',
                color: '#4361ee',
                members: [1, 2],
                createdAt: new Date().getTime()
            },
            {
                id: 2,
                name: 'Design Team',
                description: 'UI/UX design and prototyping',
                color: '#f72585',
                members: [2, 3],
                createdAt: new Date().getTime()
            }
        ];
        localStorage.setItem('flowtrack_teams', JSON.stringify(teams));
    }

    // Load activities
    const savedActivities = localStorage.getItem('flowtrack_activities');
    if (savedActivities) {
        activities = JSON.parse(savedActivities);
    } else {
        // Create default activities
        activities = [
            { id: 1, type: 'task_created', user: 'John Doe', task: 'Design Homepage', timestamp: new Date().getTime() - 3600000 },
            { id: 2, type: 'task_updated', user: 'Jane Smith', task: 'Fix Login Bug', timestamp: new Date().getTime() - 1800000 },
            { id: 3, type: 'comment_added', user: 'Mike Johnson', task: 'Update Documentation', timestamp: new Date().getTime() - 600000 }
        ];
        localStorage.setItem('flowtrack_activities', JSON.stringify(activities));
    }
}

function saveData() {
    localStorage.setItem('flowtrack_tasks', JSON.stringify(tasks));
    localStorage.setItem('flowtrack_teams', JSON.stringify(teams));
    localStorage.setItem('flowtrack_activities', JSON.stringify(activities));
    localStorage.setItem('flowtrack_users', JSON.stringify(users));
}

// Theme Management
function initializeTheme() {
    const savedTheme = localStorage.getItem('flowtrack_theme') || 'light';
    setTheme(savedTheme);
    
    // Create theme toggle button
    createThemeToggle();
}

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('flowtrack_theme', theme);
    
    // Update FullCalendar theme if it exists
    if (calendar) {
        updateCalendarTheme(theme);
    }
    
    updateThemeToggleIcon();
}

function createThemeToggle() {
    // Remove existing toggle if it exists
    const existingToggle = document.querySelector('.theme-toggle');
    if (existingToggle) {
        existingToggle.remove();
    }
    
    const themeToggle = document.createElement('button');
    themeToggle.className = 'theme-toggle';
    themeToggle.innerHTML = '<i class="bi bi-moon-fill"></i>';
    themeToggle.title = 'Toggle dark mode';
    themeToggle.addEventListener('click', toggleTheme);
    
    document.body.appendChild(themeToggle);
    updateThemeToggleIcon();
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    
    // Update theme select in settings
    document.getElementById('themeSelect').value = newTheme;
}

function updateThemeToggleIcon() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.innerHTML = currentTheme === 'light' 
            ? '<i class="bi bi-moon-fill"></i>' 
            : '<i class="bi bi-sun-fill"></i>';
        themeToggle.title = currentTheme === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
    }
}

function updateCalendarTheme(theme) {
    if (!calendar) return;
    
    // Remove all events and re-add them to refresh colors
    const events = calendar.getEvents();
    calendar.removeAllEvents();
    
    // Re-render with updated theme
    setTimeout(() => {
        calendar.addEventSource(getCalendarEvents());
        calendar.render();
    }, 100);
}

function showAuthModal() {
    authModal.show();
}

function showApp() {
    appElement.classList.remove('d-none');
    document.getElementById('userName').textContent = currentUser.name;
    document.getElementById('userAvatar').textContent = currentUser.name.split(' ').map(n => n[0]).join('');
    
    // Update profile page
    updateProfilePage();
}

function setupEventListeners() {
    // Authentication forms
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);

    // Navigation
    document.querySelectorAll('.dashboard-link, .teams-link, .calendar-link, .profile-link, .settings-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            navigateToPage(page);
        });
    });

    // Task management
    document.getElementById('saveTaskBtn').addEventListener('click', saveTask);
    document.getElementById('addCommentBtn').addEventListener('click', addComment);
    document.getElementById('searchInput').addEventListener('input', filterTasks);
    document.getElementById('priorityFilter').addEventListener('change', filterTasks);
    document.getElementById('assigneeFilter').addEventListener('change', filterTasks);
    document.getElementById('dueDateFilter').addEventListener('change', filterTasks);
    document.getElementById('sortBy').addEventListener('change', updateListView);
    document.getElementById('sortOrder').addEventListener('change', updateListView);

    // View toggles
    document.querySelectorAll('.view-toggle').forEach(toggle => {
        toggle.addEventListener('click', function() {
            document.querySelectorAll('.view-toggle').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            currentView = this.getAttribute('data-view');
            toggleView();
        });
    });

    // Export/Import
    document.getElementById('exportBtn').addEventListener('click', exportData);
    document.getElementById('importBtn').addEventListener('click', importData);

    // Team management
    document.getElementById('saveTeamBtn').addEventListener('click', saveTeam);

    // Calendar
    document.getElementById('monthViewBtn').addEventListener('click', function() {
        if (calendar) calendar.changeView('dayGridMonth');
    });
    document.getElementById('weekViewBtn').addEventListener('click', function() {
        if (calendar) calendar.changeView('timeGridWeek');
    });

    // Profile and settings
    document.getElementById('profileForm').addEventListener('submit', updateProfile);
    document.getElementById('accountSettingsForm').addEventListener('submit', updateAccountSettings);
    document.getElementById('saveNotificationSettings').addEventListener('click', saveNotificationSettings);
    document.getElementById('saveAppearanceSettings').addEventListener('click', saveAppearanceSettings);
    document.getElementById('deleteAccountBtn').addEventListener('click', deleteAccount);
    document.getElementById('clearDataBtn').addEventListener('click', clearData);

    // Task attachment
    document.getElementById('taskAttachment').addEventListener('change', handleFileAttachment);

    // Drag and drop
    setupDragAndDrop();
}

function navigateToPage(page) {
    // Hide all pages
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected page
    document.getElementById(`${page}Page`).classList.add('active');
    
    // Add active class to clicked nav link
    document.querySelector(`.${page}-link`).classList.add('active');
    
    // Show/hide sidebar based on page
    const sidebar = document.querySelector('.dashboard-sidebar');
    if (page === 'dashboard') {
        sidebar.classList.remove('d-none');
    } else {
        sidebar.classList.add('d-none');
    }
    
    // Update page-specific content
    if (page === 'teams') {
        updateTeamsPage();
    } else if (page === 'calendar') {
        updateCalendar();
    } else if (page === 'profile') {
        updateProfilePage();
    } else if (page === 'settings') {
        loadSettings();
    }
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    // Simple validation (in a real app, this would be more secure)
    const user = users.find(u => u.email === email);
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        authModal.hide();
        showApp();
        showToast('Login successful!');
        
        // Add login activity
        addActivity('user_logged_in', currentUser.name, '');
    } else {
        showToast('Invalid credentials!', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;

    // Check if user already exists
    if (users.find(u => u.email === email)) {
        showToast('User with this email already exists!', 'error');
        return;
    }

    // Create new user
    const newUser = {
        id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
        name,
        email,
        avatar: name.split(' ').map(n => n[0]).join(''),
        role: 'Member',
        joinDate: new Date().toISOString().split('T')[0],
        bio: '',
        notifications: {
            email: true,
            push: true,
            reminders: false
        }
    };

    users.push(newUser);
    localStorage.setItem('flowtrack_users', JSON.stringify(users));

    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    authModal.hide();
    showApp();
    
    // Add registration activity
    addActivity('user_registered', currentUser.name, '');
    showToast('Registration successful!');
}

function handleLogout() {
    // Add logout activity
    addActivity('user_logged_out', currentUser.name, '');
    
    currentUser = null;
    localStorage.removeItem('currentUser');
    appElement.classList.add('d-none');
    showAuthModal();
}

function saveTask() {
    const taskId = document.getElementById('taskId').value;
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const priority = document.getElementById('taskPriority').value;
    const status = document.getElementById('taskStatus').value;
    const dueDate = document.getElementById('taskDueDate').value;
    const assigneeId = parseInt(document.getElementById('taskAssignee').value);
    const category = document.getElementById('taskCategory').value;

    if (!title) {
        showToast('Task title is required!', 'error');
        return;
    }

    const assignee = users.find(u => u.id === assigneeId);

    if (taskId) {
        // Update existing task
        const taskIndex = tasks.findIndex(t => t.id === parseInt(taskId));
        if (taskIndex !== -1) {
            const oldTask = tasks[taskIndex];
            tasks[taskIndex] = {
                ...oldTask,
                title,
                description,
                priority,
                status,
                dueDate,
                assignee,
                category,
                updatedAt: new Date().getTime()
            };

            // Add activity
            addActivity('task_updated', currentUser.name, title);
        }
    } else {
        // Create new task
        const newTask = {
            id: tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1,
            title,
            description,
            priority,
            status,
            dueDate,
            assignee,
            category,
            comments: [],
            attachments: [],
            createdAt: new Date().getTime(),
            updatedAt: new Date().getTime(),
            createdBy: currentUser.id
        };

        tasks.push(newTask);

        // Add activity
        addActivity('task_created', currentUser.name, title);
    }

    saveData();
    updateUI();
    taskModal.hide();
    resetTaskForm();
    showToast(`Task ${taskId ? 'updated' : 'created'} successfully!`);
}

function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    document.getElementById('taskId').value = task.id;
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDescription').value = task.description || '';
    document.getElementById('taskPriority').value = task.priority;
    document.getElementById('taskStatus').value = task.status;
    document.getElementById('taskDueDate').value = task.dueDate || '';
    document.getElementById('taskAssignee').value = task.assignee ? task.assignee.id : '';
    document.getElementById('taskCategory').value = task.category;

    // Load comments
    const commentsContainer = document.getElementById('commentsContainer');
    commentsContainer.innerHTML = '';
    if (task.comments && task.comments.length > 0) {
        task.comments.forEach(comment => {
            const commentElement = document.createElement('div');
            commentElement.className = 'comment-item';
            commentElement.innerHTML = `
                <div class="d-flex justify-content-between">
                    <strong>${comment.user}</strong>
                    <small class="text-muted">${formatDate(comment.timestamp)}</small>
                </div>
                <p class="mb-0">${comment.text}</p>
            `;
            commentsContainer.appendChild(commentElement);
        });
    }

    // Load attachments
    const attachmentsContainer = document.getElementById('fileAttachments');
    attachmentsContainer.innerHTML = '';
    if (task.attachments && task.attachments.length > 0) {
        task.attachments.forEach(attachment => {
            const attachmentElement = document.createElement('div');
            attachmentElement.className = 'file-attachment';
            attachmentElement.innerHTML = `
                <i class="bi bi-paperclip me-1"></i>${attachment.name}
                <button type="button" class="btn-close btn-close-sm ms-1" onclick="removeAttachment(${task.id}, ${attachment.id})"></button>
            `;
            attachmentsContainer.appendChild(attachmentElement);
        });
    }

    taskModal.show();
}

function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        const taskIndex = tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            const taskTitle = tasks[taskIndex].title;
            tasks.splice(taskIndex, 1);
            saveData();
            updateUI();
            
            // Add activity
            addActivity('task_deleted', currentUser.name, taskTitle);
            showToast('Task deleted successfully!');
        }
    }
}

function addComment() {
    const commentText = document.getElementById('newComment').value;
    const taskId = document.getElementById('taskId').value;

    if (!commentText.trim()) {
        showToast('Comment cannot be empty!', 'error');
        return;
    }

    const task = tasks.find(t => t.id === parseInt(taskId));
    if (!task) return;

    if (!task.comments) task.comments = [];

    const newComment = {
        id: task.comments.length > 0 ? Math.max(...task.comments.map(c => c.id)) + 1 : 1,
        text: commentText,
        user: currentUser.name,
        timestamp: new Date().getTime()
    };

    task.comments.push(newComment);

    // Update UI
    const commentsContainer = document.getElementById('commentsContainer');
    const commentElement = document.createElement('div');
    commentElement.className = 'comment-item fade-in';
    commentElement.innerHTML = `
        <div class="d-flex justify-content-between">
            <strong>${currentUser.name}</strong>
            <small class="text-muted">Just now</small>
        </div>
        <p class="mb-0">${commentText}</p>
    `;
    commentsContainer.appendChild(commentElement);

    // Clear input
    document.getElementById('newComment').value = '';

    // Add activity
    addActivity('comment_added', currentUser.name, task.title);
    saveData();
    showToast('Comment added successfully!');
}

function handleFileAttachment(e) {
    const files = e.target.files;
    const taskId = document.getElementById('taskId').value;
    
    if (!taskId) {
        showToast('Please save the task before adding attachments', 'error');
        return;
    }

    const task = tasks.find(t => t.id === parseInt(taskId));
    if (!task) return;

    if (!task.attachments) task.attachments = [];

    Array.from(files).forEach(file => {
        const attachment = {
            id: task.attachments.length > 0 ? Math.max(...task.attachments.map(a => a.id)) + 1 : 1,
            name: file.name,
            size: file.size,
            type: file.type,
            uploadedAt: new Date().getTime()
        };

        task.attachments.push(attachment);

        // Update UI
        const attachmentsContainer = document.getElementById('fileAttachments');
        const attachmentElement = document.createElement('div');
        attachmentElement.className = 'file-attachment';
        attachmentElement.innerHTML = `
            <i class="bi bi-paperclip me-1"></i>${file.name}
            <button type="button" class="btn-close btn-close-sm ms-1" onclick="removeAttachment(${task.id}, ${attachment.id})"></button>
        `;
        attachmentsContainer.appendChild(attachmentElement);
    });

    // Clear file input
    e.target.value = '';

    saveData();
    showToast('Files attached successfully!');
}

function removeAttachment(taskId, attachmentId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task || !task.attachments) return;

    const attachmentIndex = task.attachments.findIndex(a => a.id === attachmentId);
    if (attachmentIndex !== -1) {
        task.attachments.splice(attachmentIndex, 1);
        saveData();
        
        // Refresh the task modal if it's open
        if (document.getElementById('taskId').value == taskId) {
            editTask(taskId);
        }
        
        showToast('Attachment removed successfully!');
    }
}

function addActivity(type, user, task) {
    const newActivity = {
        id: activities.length > 0 ? Math.max(...activities.map(a => a.id)) + 1 : 1,
        type,
        user,
        task,
        timestamp: new Date().getTime()
    };

    activities.unshift(newActivity);
    if (activities.length > 20) activities.pop(); // Keep only last 20 activities

    updateActivityFeed();
    saveData();
}

function updateUI() {
    updateTaskLists();
    updateStats();
    updateAssigneeFilter();
    updateTaskAssigneeDropdown();
    updateActivityFeed();
    updateSidebarTeams();
}

function updateTaskLists() {
    // Clear all task lists
    document.getElementById('todoList').innerHTML = '';
    document.getElementById('inProgressList').innerHTML = '';
    document.getElementById('doneList').innerHTML = '';
    document.getElementById('taskListContainer').innerHTML = '';

    // Count tasks by status
    let todoCount = 0;
    let inProgressCount = 0;
    let doneCount = 0;

    // Filter tasks based on current filters
    const filteredTasks = filterTasksByCriteria();

    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        
        if (currentView === 'kanban') {
            // Add to appropriate column based on status
            if (task.status === 'todo') {
                document.getElementById('todoList').appendChild(taskElement);
                todoCount++;
            } else if (task.status === 'in-progress') {
                document.getElementById('inProgressList').appendChild(taskElement);
                inProgressCount++;
            } else if (task.status === 'done') {
                document.getElementById('doneList').appendChild(taskElement);
                doneCount++;
            }
        } else {
            // Add to list view
            const listItem = createListViewItem(task);
            document.getElementById('taskListContainer').appendChild(listItem);
            
            // Still count for stats
            if (task.status === 'todo') todoCount++;
            else if (task.status === 'in-progress') inProgressCount++;
            else if (task.status === 'done') doneCount++;
        }
    });

    // Update counts
    document.getElementById('todoCount').textContent = todoCount;
    document.getElementById('inProgressCount').textContent = inProgressCount;
    document.getElementById('doneCount').textContent = doneCount;
}

function createTaskElement(task) {
    const taskElement = document.createElement('div');
    taskElement.className = `task-card priority-${task.priority} fade-in`;
    taskElement.setAttribute('data-task-id', task.id);
    taskElement.draggable = true;

    const dueDate = task.dueDate ? new Date(task.dueDate) : null;
    const isOverdue = dueDate && dueDate < new Date() && task.status !== 'done';
    const isDueToday = dueDate && dueDate.toDateString() === new Date().toDateString();

    taskElement.innerHTML = `
        <div class="d-flex justify-content-between align-items-start mb-2">
            <h6 class="mb-0">${task.title}</h6>
            <div class="task-actions">
                <button class="btn btn-sm btn-outline-secondary me-1" onclick="editTask(${task.id})">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${task.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        </div>
        <p class="small text-muted mb-2">${task.description || 'No description'}</p>
        <div class="d-flex justify-content-between align-items-center">
            <span class="badge bg-${getPriorityColor(task.priority)} badge-priority">${task.priority}</span>
            <div class="task-assignee">
                ${task.assignee ? `
                    <div class="user-avatar small">${task.assignee.avatar}</div>
                    <small>${task.assignee.name}</small>
                ` : '<small class="text-muted">Unassigned</small>'}
            </div>
        </div>
        ${dueDate ? `
            <div class="task-due mt-2 ${isOverdue ? 'text-danger' : isDueToday ? 'text-warning' : 'text-muted'}">
                <i class="bi bi-calendar-event me-1"></i>
                Due: ${formatDate(dueDate)}
                ${isOverdue ? '<span class="badge bg-danger ms-1">Overdue</span>' : ''}
                ${isDueToday && !isOverdue ? '<span class="badge bg-warning ms-1">Due Today</span>' : ''}
            </div>
        ` : ''}
        ${task.comments && task.comments.length > 0 ? `
            <div class="task-due mt-2">
                <i class="bi bi-chat-text me-1"></i>
                ${task.comments.length} comment${task.comments.length !== 1 ? 's' : ''}
            </div>
        ` : ''}
        ${task.attachments && task.attachments.length > 0 ? `
            <div class="task-due mt-2">
                <i class="bi bi-paperclip me-1"></i>
                ${task.attachments.length} attachment${task.attachments.length !== 1 ? 's' : ''}
            </div>
        ` : ''}
    `;

    return taskElement;
}

function createListViewItem(task) {
    const listItem = document.createElement('div');
    listItem.className = `list-view-item priority-${task.priority} fade-in`;
    listItem.setAttribute('data-task-id', task.id);

    const dueDate = task.dueDate ? new Date(task.dueDate) : null;
    const isOverdue = dueDate && dueDate < new Date() && task.status !== 'done';
    const isDueToday = dueDate && dueDate.toDateString() === new Date().toDateString();

    listItem.innerHTML = `
        <div class="row align-items-center">
            <div class="col-md-5">
                <h6 class="mb-1">${task.title}</h6>
                <p class="small text-muted mb-0">${task.description || 'No description'}</p>
            </div>
            <div class="col-md-2">
                <span class="badge bg-${getStatusColor(task.status)}">${formatStatus(task.status)}</span>
            </div>
            <div class="col-md-2">
                <span class="badge bg-${getPriorityColor(task.priority)}">${task.priority}</span>
            </div>
            <div class="col-md-2">
                ${dueDate ? `
                    <div class="${isOverdue ? 'text-danger' : isDueToday ? 'text-warning' : 'text-muted'}">
                        ${formatDate(dueDate)}
                        ${isOverdue ? '<span class="badge bg-danger ms-1">Overdue</span>' : ''}
                        ${isDueToday && !isOverdue ? '<span class="badge bg-warning ms-1">Today</span>' : ''}
                    </div>
                ` : '<span class="text-muted">No due date</span>'}
            </div>
            <div class="col-md-1">
                <div class="d-flex justify-content-end">
                    <button class="btn btn-sm btn-outline-secondary me-1" onclick="editTask(${task.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${task.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `;

    return listItem;
}

function updateStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
    const overdueTasks = tasks.filter(t => {
        if (!t.dueDate || t.status === 'done') return false;
        return new Date(t.dueDate) < new Date();
    }).length;

    document.getElementById('totalTasks').textContent = totalTasks;
    document.getElementById('completedTasks').textContent = completedTasks;
    document.getElementById('inProgressTasks').textContent = inProgressTasks;
    document.getElementById('overdueTasks').textContent = overdueTasks;
}

function updateAssigneeFilter() {
    const assigneeFilter = document.getElementById('assigneeFilter');
    assigneeFilter.innerHTML = '<option value="all">All Assignees</option>';
    
    users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = user.name;
        assigneeFilter.appendChild(option);
    });
}

function updateTaskAssigneeDropdown() {
    const taskAssignee = document.getElementById('taskAssignee');
    taskAssignee.innerHTML = '<option value="">Unassigned</option>';
    
    users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = user.name;
        taskAssignee.appendChild(option);
    });
}

function updateActivityFeed() {
    const activityFeed = document.getElementById('activityFeed');
    activityFeed.innerHTML = '';

    // Show only the 5 most recent activities
    const recentActivities = activities.slice(0, 5);
    
    if (recentActivities.length === 0) {
        activityFeed.innerHTML = '<p class="text-muted">No recent activity</p>';
        return;
    }
    
    recentActivities.forEach(activity => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        
        let activityText = '';
        let activityIcon = 'bi-circle-fill';
        
        switch (activity.type) {
            case 'task_created':
                activityText = `<strong>${activity.user}</strong> created task <strong>${activity.task}</strong>`;
                activityIcon = 'bi-plus-circle';
                break;
            case 'task_updated':
                activityText = `<strong>${activity.user}</strong> updated task <strong>${activity.task}</strong>`;
                activityIcon = 'bi-pencil';
                break;
            case 'task_deleted':
                activityText = `<strong>${activity.user}</strong> deleted task <strong>${activity.task}</strong>`;
                activityIcon = 'bi-trash';
                break;
            case 'comment_added':
                activityText = `<strong>${activity.user}</strong> commented on <strong>${activity.task}</strong>`;
                activityIcon = 'bi-chat';
                break;
            case 'user_logged_in':
                activityText = `<strong>${activity.user}</strong> logged in`;
                activityIcon = 'bi-box-arrow-in-right';
                break;
            case 'user_logged_out':
                activityText = `<strong>${activity.user}</strong> logged out`;
                activityIcon = 'bi-box-arrow-left';
                break;
            case 'user_registered':
                activityText = `<strong>${activity.user}</strong> joined the team`;
                activityIcon = 'bi-person-plus';
                break;
            default:
                activityText = `<strong>${activity.user}</strong> performed an action`;
        }
        
        activityItem.innerHTML = `
            <div class="d-flex">
                <div class="flex-shrink-0">
                    <i class="bi ${activityIcon} text-primary"></i>
                </div>
                <div class="flex-grow-1 ms-3">
                    <p class="mb-1">${activityText}</p>
                    <small class="text-muted">${formatDate(activity.timestamp)}</small>
                </div>
            </div>
        `;
        
        activityFeed.appendChild(activityItem);
    });
}

function updateSidebarTeams() {
    const sidebarTeams = document.getElementById('sidebarTeams');
    sidebarTeams.innerHTML = '';
    
    teams.forEach(team => {
        const teamTasks = tasks.filter(task => 
            task.assignee && team.members.includes(task.assignee.id)
        );
        const activeTasks = teamTasks.filter(task => task.status !== 'done').length;
        
        const teamItem = document.createElement('a');
        teamItem.href = '#';
        teamItem.className = 'list-group-item list-group-item-action d-flex justify-content-between align-items-center';
        teamItem.innerHTML = `
            ${team.name}
            <span class="badge bg-primary rounded-pill">${activeTasks}</span>
        `;
        sidebarTeams.appendChild(teamItem);
    });
}

function filterTasks() {
    updateTaskLists();
}

function filterTasksByCriteria() {
    const priorityFilter = document.getElementById('priorityFilter').value;
    const assigneeFilter = document.getElementById('assigneeFilter').value;
    const dueDateFilter = document.getElementById('dueDateFilter').value;
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();

    return tasks.filter(task => {
        // Search filter
        if (searchTerm && !task.title.toLowerCase().includes(searchTerm) && 
            !task.description.toLowerCase().includes(searchTerm)) {
            return false;
        }

        // Priority filter
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
            return false;
        }

        // Assignee filter
        if (assigneeFilter !== 'all') {
            if (!task.assignee || task.assignee.id !== parseInt(assigneeFilter)) {
                return false;
            }
        }

        // Due date filter
        if (dueDateFilter !== 'all' && task.dueDate) {
            const dueDate = new Date(task.dueDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            const startOfWeek = new Date(today);
            startOfWeek.setDate(today.getDate() - today.getDay());
            
            const endOfWeek = new Date(today);
            endOfWeek.setDate(today.getDate() + (6 - today.getDay()));
            
            const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
            const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

            if (dueDateFilter === 'today' && dueDate.getTime() !== today.getTime()) {
                return false;
            } else if (dueDateFilter === 'week' && (dueDate < startOfWeek || dueDate > endOfWeek)) {
                return false;
            } else if (dueDateFilter === 'month' && (dueDate < startOfMonth || dueDate > endOfMonth)) {
                return false;
            } else if (dueDateFilter === 'overdue' && (dueDate >= today || task.status === 'done')) {
                return false;
            }
        }

        return true;
    });
}

function updateListView() {
    if (currentView !== 'list') return;
    
    const sortBy = document.getElementById('sortBy').value;
    const sortOrder = document.getElementById('sortOrder').value;
    
    const filteredTasks = filterTasksByCriteria();
    
    // Sort tasks
    filteredTasks.sort((a, b) => {
        let aValue, bValue;
        
        if (sortBy === 'dueDate') {
            aValue = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
            bValue = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
        } else if (sortBy === 'priority') {
            const priorityValues = { high: 3, medium: 2, low: 1 };
            aValue = priorityValues[a.priority] || 0;
            bValue = priorityValues[b.priority] || 0;
        } else if (sortBy === 'status') {
            const statusValues = { todo: 1, 'in-progress': 2, done: 3 };
            aValue = statusValues[a.status] || 0;
            bValue = statusValues[b.status] || 0;
        } else {
            aValue = a.title.toLowerCase();
            bValue = b.title.toLowerCase();
        }
        
        if (sortOrder === 'asc') {
            return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        } else {
            return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
        }
    });
    
    // Update list view
    const taskListContainer = document.getElementById('taskListContainer');
    taskListContainer.innerHTML = '';
    
    filteredTasks.forEach(task => {
        const listItem = createListViewItem(task);
        taskListContainer.appendChild(listItem);
    });
}

function toggleView() {
    if (currentView === 'kanban') {
        document.getElementById('kanbanView').classList.remove('d-none');
        document.getElementById('listView').classList.add('d-none');
    } else {
        document.getElementById('kanbanView').classList.add('d-none');
        document.getElementById('listView').classList.remove('d-none');
        updateListView();
    }
}

// Teams Page Functions
function updateTeamsPage() {
    const teamsContainer = document.getElementById('teamsContainer');
    teamsContainer.innerHTML = '';
    
    if (teams.length === 0) {
        teamsContainer.innerHTML = `
            <div class="col-12">
                <div class="text-center py-5">
                    <i class="bi bi-people display-1 text-muted"></i>
                    <h4 class="mt-3">No Teams Yet</h4>
                    <p class="text-muted">Create your first team to start collaborating</p>
                    <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#teamModal">
                        <i class="bi bi-plus-circle me-2"></i> Create Team
                    </button>
                </div>
            </div>
        `;
        return;
    }
    
    teams.forEach(team => {
        const teamCard = document.createElement('div');
        teamCard.className = 'col-md-6 mb-4';
        
        // Calculate team progress
        const teamTasks = tasks.filter(task => 
            task.assignee && team.members.includes(task.assignee.id)
        );
        const completedTasks = teamTasks.filter(task => task.status === 'done').length;
        const progress = teamTasks.length > 0 ? (completedTasks / teamTasks.length) * 100 : 0;
        
        teamCard.innerHTML = `
            <div class="team-card">
                <div class="team-header" style="background-color: ${team.color}">
                    <h5>${team.name}</h5>
                    <p class="mb-0">${team.description}</p>
                </div>
                <div class="team-members">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h6>Team Members</h6>
                        <span class="badge bg-secondary">${team.members.length} members</span>
                    </div>
                    <div class="d-flex flex-wrap mb-3">
                        ${team.members.map(memberId => {
                            const member = users.find(u => u.id === memberId);
                            return member ? `
                                <div class="d-flex align-items-center me-3 mb-2">
                                    <div class="member-avatar">${member.avatar}</div>
                                    <span>${member.name}</span>
                                </div>
                            ` : '';
                        }).join('')}
                    </div>
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <small class="text-muted">Team Progress</small>
                        <small class="text-muted">${Math.round(progress)}%</small>
                    </div>
                    <div class="team-progress">
                        <div class="team-progress-bar" style="width: ${progress}%; background-color: ${team.color}"></div>
                    </div>
                    <div class="d-flex justify-content-between mt-3">
                        <button class="btn btn-sm btn-outline-primary" onclick="editTeam(${team.id})">
                            <i class="bi bi-pencil me-1"></i> Edit
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteTeam(${team.id})">
                            <i class="bi bi-trash me-1"></i> Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        teamsContainer.appendChild(teamCard);
    });
    
    // Update team members selection in modal
    updateTeamMembersSelection();
}

function saveTeam() {
    const teamId = document.getElementById('teamId').value;
    const name = document.getElementById('teamName').value;
    const description = document.getElementById('teamDescription').value;
    const color = document.getElementById('teamColor').value;
    
    // Get selected members
    const selectedMembers = [];
    document.querySelectorAll('#teamMembersSelection input:checked').forEach(checkbox => {
        selectedMembers.push(parseInt(checkbox.value));
    });

    if (!name) {
        showToast('Team name is required!', 'error');
        return;
    }

    if (selectedMembers.length === 0) {
        showToast('Please select at least one team member!', 'error');
        return;
    }

    if (teamId) {
        // Update existing team
        const teamIndex = teams.findIndex(t => t.id === parseInt(teamId));
        if (teamIndex !== -1) {
            teams[teamIndex] = {
                ...teams[teamIndex],
                name,
                description,
                color,
                members: selectedMembers,
                updatedAt: new Date().getTime()
            };
        }
    } else {
        // Create new team
        const newTeam = {
            id: teams.length > 0 ? Math.max(...teams.map(t => t.id)) + 1 : 1,
            name,
            description,
            color,
            members: selectedMembers,
            createdAt: new Date().getTime(),
            updatedAt: new Date().getTime()
        };

        teams.push(newTeam);
    }

    saveData();
    updateTeamsPage();
    updateSidebarTeams();
    teamModal.hide();
    resetTeamForm();
    showToast(`Team ${teamId ? 'updated' : 'created'} successfully!`);
}

function editTeam(teamId) {
    const team = teams.find(t => t.id === teamId);
    if (!team) return;

    document.getElementById('teamId').value = team.id;
    document.getElementById('teamName').value = team.name;
    document.getElementById('teamDescription').value = team.description || '';
    document.getElementById('teamColor').value = team.color;

    // Check the team members
    document.querySelectorAll('#teamMembersSelection input').forEach(checkbox => {
        checkbox.checked = team.members.includes(parseInt(checkbox.value));
    });

    teamModal.show();
}

function deleteTeam(teamId) {
    if (confirm('Are you sure you want to delete this team? This action cannot be undone.')) {
        const teamIndex = teams.findIndex(t => t.id === teamId);
        if (teamIndex !== -1) {
            const teamName = teams[teamIndex].name;
            teams.splice(teamIndex, 1);
            saveData();
            updateTeamsPage();
            updateSidebarTeams();
            showToast('Team deleted successfully!');
        }
    }
}

function updateTeamMembersSelection() {
    const teamMembersSelection = document.getElementById('teamMembersSelection');
    teamMembersSelection.innerHTML = '';
    
    users.forEach(user => {
        const memberCheckbox = document.createElement('div');
        memberCheckbox.className = 'form-check';
        memberCheckbox.innerHTML = `
            <input class="form-check-input" type="checkbox" value="${user.id}" id="teamMember${user.id}">
            <label class="form-check-label" for="teamMember${user.id}">
                ${user.name} (${user.email})
            </label>
        `;
        teamMembersSelection.appendChild(memberCheckbox);
    });
}

function resetTeamForm() {
    document.getElementById('teamForm').reset();
    document.getElementById('teamId').value = '';
    document.getElementById('teamColor').value = '#4361ee';
}

// Calendar Page Functions
function initializeCalendar() {
    const calendarEl = document.getElementById('calendar');
    
    calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'dayGridMonth',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay'
        },
        events: getCalendarEvents(),
        eventClick: function(info) {
            // When a task event is clicked, open the task modal
            const taskId = info.event.extendedProps.taskId;
            if (taskId) {
                editTask(taskId);
            }
        },
        eventDisplay: 'block',
        eventTimeFormat: {
            hour: '2-digit',
            minute: '2-digit',
            meridiem: false
        }
    });
    
    calendar.render();
}

function updateCalendar() {
    if (calendar) {
        calendar.removeAllEvents();
        calendar.addEventSource(getCalendarEvents());
        calendar.render();
    }
}

function getCalendarEvents() {
    return tasks
        .filter(task => task.dueDate)
        .map(task => {
            const dueDate = new Date(task.dueDate);
            // Set time to end of day for all-day events
            dueDate.setHours(23, 59, 59, 999);
            
            return {
                title: task.title,
                start: task.dueDate,
                end: task.dueDate,
                allDay: true,
                backgroundColor: getPriorityColor(task.priority) === 'danger' ? '#f72585' : 
                               getPriorityColor(task.priority) === 'warning' ? '#f8961e' : '#4cc9f0',
                borderColor: getPriorityColor(task.priority) === 'danger' ? '#f72585' : 
                            getPriorityColor(task.priority) === 'warning' ? '#f8961e' : '#4cc9f0',
                textColor: '#ffffff',
                extendedProps: {
                    taskId: task.id
                }
            };
        });
}

// Profile Page Functions
function updateProfilePage() {
    if (!currentUser) return;
    
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profileAvatar').textContent = currentUser.avatar;
    document.getElementById('memberSince').textContent = new Date(currentUser.joinDate).getFullYear();
    
    // Fill profile form
    const nameParts = currentUser.name.split(' ');
    document.getElementById('profileFirstName').value = nameParts[0] || '';
    document.getElementById('profileLastName').value = nameParts.slice(1).join(' ') || '';
    document.getElementById('profileEmailInput').value = currentUser.email;
    document.getElementById('profileBio').value = currentUser.bio || '';
    
    // Update user statistics
    updateUserStatistics();
    
    // Update user activity feed
    updateUserActivityFeed();
}

function updateProfile(e) {
    e.preventDefault();
    
    const firstName = document.getElementById('profileFirstName').value;
    const lastName = document.getElementById('profileLastName').value;
    const email = document.getElementById('profileEmailInput').value;
    const bio = document.getElementById('profileBio').value;
    
    const updatedName = `${firstName} ${lastName}`.trim();
    
    if (!updatedName) {
        showToast('Name is required!', 'error');
        return;
    }
    
    if (!email) {
        showToast('Email is required!', 'error');
        return;
    }

    // Update current user
    currentUser.name = updatedName;
    currentUser.email = email;
    currentUser.bio = bio;
    currentUser.avatar = updatedName.split(' ').map(n => n[0]).join('');
    
    // Update in users array
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
    }
    
    // Save to localStorage
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('flowtrack_users', JSON.stringify(users));
    
    // Update UI
    document.getElementById('userName').textContent = currentUser.name;
    document.getElementById('userAvatar').textContent = currentUser.avatar;
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profileAvatar').textContent = currentUser.avatar;
    
    showToast('Profile updated successfully!');
}

function updateUserStatistics() {
    const userTasks = tasks.filter(task => task.createdBy === currentUser.id);
    const userTasksCreated = userTasks.length;
    const userTasksCompleted = userTasks.filter(task => task.status === 'done').length;
    const userTasksInProgress = userTasks.filter(task => task.status === 'in-progress').length;
    
    document.getElementById('userTasksCreated').textContent = userTasksCreated;
    document.getElementById('userTasksCompleted').textContent = userTasksCompleted;
}

function updateUserActivityFeed() {
    const userActivityFeed = document.getElementById('userActivityFeed');
    userActivityFeed.innerHTML = '';
    
    // Filter activities for current user
    const userActivities = activities.filter(activity => 
        activity.user === currentUser.name
    ).slice(0, 5); // Show only 5 most recent
    
    if (userActivities.length === 0) {
        userActivityFeed.innerHTML = '<p class="text-muted">No recent activity</p>';
        return;
    }
    
    userActivities.forEach(activity => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        
        let activityText = '';
        let activityIcon = 'bi-circle-fill';
        
        switch (activity.type) {
            case 'task_created':
                activityText = `You created task <strong>${activity.task}</strong>`;
                activityIcon = 'bi-plus-circle';
                break;
            case 'task_updated':
                activityText = `You updated task <strong>${activity.task}</strong>`;
                activityIcon = 'bi-pencil';
                break;
            case 'task_deleted':
                activityText = `You deleted task <strong>${activity.task}</strong>`;
                activityIcon = 'bi-trash';
                break;
            case 'comment_added':
                activityText = `You commented on <strong>${activity.task}</strong>`;
                activityIcon = 'bi-chat';
                break;
            case 'user_logged_in':
                activityText = `You logged in`;
                activityIcon = 'bi-box-arrow-in-right';
                break;
            case 'user_logged_out':
                activityText = `You logged out`;
                activityIcon = 'bi-box-arrow-left';
                break;
            default:
                activityText = `You performed an action`;
        }
        
        activityItem.innerHTML = `
            <div class="d-flex">
                <div class="flex-shrink-0">
                    <i class="bi ${activityIcon} text-primary"></i>
                </div>
                <div class="flex-grow-1 ms-3">
                    <p class="mb-1">${activityText}</p>
                    <small class="text-muted">${formatDate(activity.timestamp)}</small>
                </div>
            </div>
        `;
        
        userActivityFeed.appendChild(activityItem);
    });
}

// Settings Page Functions
function loadSettings() {
    // Load current settings into the form
    document.getElementById('settingsEmail').value = currentUser.email;
    
    // Load appearance settings
    const savedAppearance = localStorage.getItem('flowtrack_appearance');
    if (savedAppearance) {
        const appearance = JSON.parse(savedAppearance);
        document.getElementById('themeSelect').value = appearance.theme || 'light';
        document.getElementById('languageSelect').value = appearance.language || 'en';
    }
    
    // Load notification settings
    const savedNotifications = localStorage.getItem('flowtrack_notifications');
    if (savedNotifications) {
        const notifications = JSON.parse(savedNotifications);
        document.getElementById('emailNotifications').checked = notifications.email !== false;
        document.getElementById('pushNotifications').checked = notifications.push !== false;
        document.getElementById('taskReminders').checked = notifications.reminders || false;
    }
}

function updateAccountSettings(e) {
    e.preventDefault();
    
    const email = document.getElementById('settingsEmail').value;
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Simple validation (in a real app, this would be more secure)
    if (newPassword && newPassword !== confirmPassword) {
        showToast('New passwords do not match!', 'error');
        return;
    }
    
    if (newPassword && !currentPassword) {
        showToast('Current password is required to set a new password!', 'error');
        return;
    }
    
    // Update email if changed
    if (email !== currentUser.email) {
        // Check if email is already taken
        if (users.find(u => u.email === email && u.id !== currentUser.id)) {
            showToast('Email is already taken!', 'error');
            return;
        }
        
        currentUser.email = email;
        
        // Update in users array
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex].email = email;
        }
    }
    
    // Save to localStorage
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('flowtrack_users', JSON.stringify(users));
    
    // Clear password fields
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';
    
    showToast('Account settings updated successfully!');
}

function saveNotificationSettings() {
    const emailNotifications = document.getElementById('emailNotifications').checked;
    const pushNotifications = document.getElementById('pushNotifications').checked;
    const taskReminders = document.getElementById('taskReminders').checked;
    
    // Save to localStorage
    const notificationSettings = {
        email: emailNotifications,
        push: pushNotifications,
        reminders: taskReminders
    };
    
    localStorage.setItem('flowtrack_notifications', JSON.stringify(notificationSettings));
    
    showToast('Notification preferences saved!');
}

function saveAppearanceSettings() {
    const theme = document.getElementById('themeSelect').value;
    const language = document.getElementById('languageSelect').value;
    
    // Save to localStorage
    const appearanceSettings = {
        theme,
        language
    };
    
    localStorage.setItem('flowtrack_appearance', JSON.stringify(appearanceSettings));
    
    // Apply theme immediately
    setTheme(theme);
    
    showToast('Appearance settings saved!');
}

function deleteAccount() {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone and will remove all your data.')) {
        if (confirm('This will permanently delete your account and all associated data. Are you absolutely sure?')) {
            // Remove user from users array
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            if (userIndex !== -1) {
                users.splice(userIndex, 1);
            }
            
            // Remove user from teams
            teams.forEach(team => {
                const memberIndex = team.members.indexOf(currentUser.id);
                if (memberIndex !== -1) {
                    team.members.splice(memberIndex, 1);
                }
            });
            
            // Reassign tasks created by this user
            tasks.forEach(task => {
                if (task.createdBy === currentUser.id) {
                    task.createdBy = null;
                }
                if (task.assignee && task.assignee.id === currentUser.id) {
                    task.assignee = null;
                }
            });
            
            // Remove user's activities
            activities = activities.filter(activity => activity.user !== currentUser.name);
            
            // Save data
            localStorage.setItem('flowtrack_users', JSON.stringify(users));
            localStorage.setItem('flowtrack_teams', JSON.stringify(teams));
            localStorage.setItem('flowtrack_tasks', JSON.stringify(tasks));
            localStorage.setItem('flowtrack_activities', JSON.stringify(activities));
            
            // Logout
            handleLogout();
            
            showToast('Account deleted successfully!');
        }
    }
}

function clearData() {
    if (confirm('Are you sure you want to clear all data? This will remove all tasks, teams, and activities but keep your account.')) {
        if (confirm('This will permanently delete all your tasks, teams, and activities. This action cannot be undone.')) {
            // Clear all data except users
            tasks = [];
            teams = [];
            activities = [];
            
            // Save empty data
            saveData();
            
            // Update UI
            updateUI();
            updateTeamsPage();
            updateCalendar();
            
            showToast('All data cleared!');
        }
    }
}

function setupDragAndDrop() {
    const taskLists = document.querySelectorAll('.task-list');
    
    taskLists.forEach(list => {
        list.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('drag-over');
        });
        
        list.addEventListener('dragleave', function() {
            this.classList.remove('drag-over');
        });
        
        list.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');
            
            const taskId = e.dataTransfer.getData('text/plain');
            const newStatus = this.getAttribute('data-status');
            
            updateTaskStatus(taskId, newStatus);
        });
    });
    
    // Add drag start event to task cards (delegated)
    document.addEventListener('dragstart', function(e) {
        if (e.target.classList.contains('task-card')) {
            e.target.classList.add('dragging');
            e.dataTransfer.setData('text/plain', e.target.getAttribute('data-task-id'));
        }
    });
    
    document.addEventListener('dragend', function(e) {
        if (e.target.classList.contains('task-card')) {
            e.target.classList.remove('dragging');
        }
    });
}

function updateTaskStatus(taskId, newStatus) {
    const task = tasks.find(t => t.id === parseInt(taskId));
    if (!task) return;
    
    const oldStatus = task.status;
    task.status = newStatus;
    task.updatedAt = new Date().getTime();
    
    saveData();
    updateUI();
    
    // Add activity
    addActivity('task_updated', currentUser.name, task.title);
    showToast(`Task moved to ${formatStatus(newStatus)}`);
}

function resetTaskForm() {
    document.getElementById('taskForm').reset();
    document.getElementById('taskId').value = '';
    document.getElementById('commentsContainer').innerHTML = '';
    document.getElementById('fileAttachments').innerHTML = '';
    document.getElementById('taskAttachment').value = '';
}

function exportData() {
    const data = {
        tasks: tasks,
        users: users,
        teams: teams,
        activities: activities,
        exportDate: new Date().toISOString(),
        version: '1.0'
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `flowtrack-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    showToast('Data exported successfully!');
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                const data = JSON.parse(event.target.result);
                
                // Validate the data structure
                if (!data.tasks || !data.users || !data.teams || !data.activities) {
                    throw new Error('Invalid data format');
                }
                
                if (confirm('This will replace all your current data. Are you sure you want to continue?')) {
                    tasks = data.tasks;
                    users = data.users;
                    teams = data.teams;
                    activities = data.activities;
                    
                    saveData();
                    updateUI();
                    updateTeamsPage();
                    updateCalendar();
                    showToast('Data imported successfully!');
                }
            } catch (error) {
                showToast('Error importing data! The file may be corrupted or in the wrong format.', 'error');
                console.error(error);
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

function simulateRealTimeUpdates() {
    // In a real app, this would connect to a WebSocket or use Server-Sent Events
    // For this demo, we'll just update the activity feed with a simulated activity
    if (Math.random() > 0.7 && currentUser) { // 30% chance of update, only if user is logged in
        const activitiesText = [
            'updated the project timeline',
            'commented on the design mockups',
            'completed the user authentication feature',
            'reported a bug in the dashboard',
            'assigned a new task to the team',
            'reviewed the latest pull request',
            'deployed to production',
            'created new documentation',
            'fixed critical security issue',
            'optimized database queries'
        ];
        
        const randomActivity = activitiesText[Math.floor(Math.random() * activitiesText.length)];
        const randomUser = users[Math.floor(Math.random() * users.length)];
        
        // Don't show activities for the current user
        if (randomUser.id !== currentUser.id) {
            addActivity('task_updated', randomUser.name, randomActivity);
            showToast(`${randomUser.name} ${randomActivity}`, 'info');
        }
    }
}

function showToast(message, type = 'success') {
    toastMessage.textContent = message;
    
    const toastHeader = document.querySelector('#actionToast .toast-header');
    const toastIcon = toastHeader.querySelector('i');
    
    // Reset classes
    toastIcon.className = 'bi me-2';
    
    if (type === 'error') {
        toastIcon.classList.add('bi-exclamation-triangle', 'text-danger');
    } else if (type === 'info') {
        toastIcon.classList.add('bi-info-circle', 'text-info');
    } else if (type === 'warning') {
        toastIcon.classList.add('bi-exclamation-triangle', 'text-warning');
    } else {
        toastIcon.classList.add('bi-check-circle', 'text-success');
    }
    
    actionToast.show();
}

// Utility functions
function formatDate(date) {
    if (typeof date === 'number') {
        date = new Date(date);
    }
    
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffMinutes = Math.floor(diffTime / (1000 * 60));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffMinutes < 1) {
        return 'Just now';
    } else if (diffMinutes < 60) {
        return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
        return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    } else if (diffDays === 1) {
        return 'Yesterday';
    } else if (diffDays < 7) {
        return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    } else {
        return date.toLocaleDateString();
    }
}

function getPriorityColor(priority) {
    switch (priority) {
        case 'high': return 'danger';
        case 'medium': return 'warning';
        case 'low': return 'success';
        default: return 'secondary';
    }
}

function getStatusColor(status) {
    switch (status) {
        case 'todo': return 'secondary';
        case 'in-progress': return 'primary';
        case 'done': return 'success';
        default: return 'secondary';
    }
}

function formatStatus(status) {
    switch (status) {
        case 'todo': return 'To Do';
        case 'in-progress': return 'In Progress';
        case 'done': return 'Done';
        default: return status;
    }
}

// Make functions available globally for onclick handlers
window.editTask = editTask;
window.deleteTask = deleteTask;
window.editTeam = editTeam;
window.deleteTeam = deleteTeam;
window.removeAttachment = removeAttachment;