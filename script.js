// Global variables
let currentUser = null;
const ADMIN_SECRET = 'ADMIN@123';
const FINE_PER_DAY = 5; // ₹5 per day

// Initialize data with sample data
function initData() {
    if (!localStorage.getItem('books')) {
        localStorage.setItem('books', JSON.stringify([
            { id: 1, title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Fiction', total: 5, available: 3 },
            { id: 2, title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', total: 3, available: 1 },
            { id: 3, title: '1984', author: 'George Orwell', category: 'Dystopian', total: 4, available: 0 },
            { id: 4, title: 'Clean Code', author: 'Robert C. Martin', category: 'Programming', total: 2, available: 2 }
        ]));
    }

    if (!localStorage.getItem('students')) {
        localStorage.setItem('students', JSON.stringify([
            { id: 'ST001', name: 'John Doe', class: '10A', contact: '9876543210' },
            { id: 'ST002', name: 'Jane Smith', class: '11B', contact: '9876543211' },
            { id: 'ST003', name: 'Mike Johnson', class: '12A', contact: '9876543212' }
        ]));
    }

    if (!localStorage.getItem('issuedBooks')) {
        localStorage.setItem('issuedBooks', JSON.stringify([]));
    }

    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([
            { username: 'admin', password: 'admin123', role: 'admin' },
            { username: 'user1', password: 'user123', role: 'user' }
        ]));
    }
}

// Auth Functions
function initAuthPage() {
    initData();
    document.getElementById('loginFormElement').addEventListener('submit', loginUser);
    document.getElementById('registerFormElement').addEventListener('submit', registerUser);
    document.getElementById('loginPassword').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') loginUser();
    });
}

function registerUser(e) {
    e.preventDefault();
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;
    const adminKey = document.getElementById('adminKey').value;

    // Check if admin
    if (role === 'admin' && adminKey !== ADMIN_SECRET) {
        showMessage('Invalid Admin Secret Key!', 'error');
        return;
    }

    // Check duplicate username
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.username === username)) {
        showMessage('Username already exists!', 'error');
        return;
    }

    // Save user
    users.push({ username, password, role });
    localStorage.setItem('users', JSON.stringify(users));
    
    showMessage('Registration successful! Please login.', 'success');
    showLogin();
}

function loginUser(e) {
    if (e) e.preventDefault();
    
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    const role = document.getElementById('loginRole').value;

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.username === username && u.password === password && u.role === role);

    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        window.location.href = role === 'admin' ? 'admin.html' : 'home.html';
    } else {
        showMessage('Invalid credentials!', 'error');
    }
}

function showRegister() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
}

function showLogin() {
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('loginForm').classList.remove('hidden');
}

function toggleAdminKey() {
    const role = document.getElementById('regRole').value;
    const adminKeyGroup = document.getElementById('adminKeyGroup');
    const adminKeyInput = document.getElementById('adminKey');
    if (role === 'admin') {
        adminKeyGroup.classList.remove('hidden');
        if (adminKeyInput) adminKeyInput.required = true;
    } else {
        adminKeyGroup.classList.add('hidden');
        if (adminKeyInput) {
            adminKeyInput.value = '';
            adminKeyInput.required = false;
        }
    }
}

// Admin Page Functions
function initAdminPage() {
    currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (!currentUser || currentUser.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }

    loadBooks();
    loadStudents();
    loadIssuedBooks();
    updateIssueForms();
    toggleDarkMode();
}

function initUserPage() {
    currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (!currentUser || currentUser.role !== 'user') {
        window.location.href = 'index.html';
        return;
    }
    document.getElementById('userName').textContent = currentUser.username;
    loadUserDashboard();
    toggleDarkMode();
}

// Navigation
function showDashboard() {
    hideAllSections();
    document.getElementById('dashboard').classList.remove('hidden');
    document.getElementById('dashboard').classList.add('active');
    loadDashboardStats();
}

function showBooks() {
    hideAllSections();
    document.getElementById('books').classList.remove('hidden');
    document.getElementById('books').classList.add('active');
    loadBooks();
}

function showStudents() {
    hideAllSections();
    document.getElementById('students').classList.remove('hidden');
    document.getElementById('students').classList.add('active');
    loadStudents();
}

function showIssued() {
    hideAllSections();
    document.getElementById('issued').classList.remove('hidden');
    document.getElementById('issued').classList.add('active');
    loadIssuedBooks();
}

function showUserDashboard() {
    hideAllSections();
    document.getElementById('userDashboard').classList.remove('hidden');
    document.getElementById('userDashboard').classList.add('active');
    loadUserDashboard();
}

function showUserIssued() {
    hideAllSections();
    document.getElementById('userIssued').classList.remove('hidden');
    document.getElementById('userIssued').classList.add('active');
    loadUserIssuedBooks();
}

function hideAllSections() {
    document.querySelectorAll('.section, .dashboard').forEach(el => {
        el.classList.remove('active');
        el.classList.add('hidden');
    });
    document.querySelectorAll('.sidebar-menu li').forEach(li => li.classList.remove('active'));
}

// Dashboard Stats
function loadDashboardStats() {
    const books = getBooks();
    const issuedBooks = getIssuedBooks();
    const overdueBooks = issuedBooks.filter(ib => isOverdue(ib)).length;
    const currentlyIssued = issuedBooks.filter(ib => ib.status === 'issued').length;

    document.getElementById('totalBooks').textContent = books.reduce((sum, b) => sum + b.total, 0);
    document.getElementById('issuedBooks').textContent = currentlyIssued;
    document.getElementById('availableBooks').textContent = books.reduce((sum, b) => sum + b.available, 0);
    document.getElementById('overdueBooks').textContent = overdueBooks;

    if (document.getElementById('activityChart')) {
        initAdminCharts();
    }
}

function loadUserDashboard() {
    const userIssuedAll = getIssuedBooks().filter(ib => {
        const student = getStudentByIssued(ib);
        return student && currentUser.username.toLowerCase().includes(student.name.toLowerCase());
    });
    const userCurrentlyIssued = userIssuedAll.filter(ib => ib.status === 'issued');
    const overdue = userCurrentlyIssued.filter(ib => isOverdue(ib));
    const totalFine = overdue.reduce((sum, ib) => sum + calculateFine(ib), 0);

    document.getElementById('userIssuedBooks').textContent = userCurrentlyIssued.length;
    document.getElementById('userOverdueBooks').textContent = overdue.length;
    document.getElementById('userTotalFine').textContent = `₹${totalFine}`;

    if (document.getElementById('userActivityChart')) {
        initUserCharts();
    }
}

// Chart.js Implementations
let adminActivityChartInstance = null;
let adminCategoryChartInstance = null;
let userActivityChartInstance = null;

function getChartColors() {
    return {
        primary: '#3b82f6',
        secondary: '#8b5cf6',
        success: '#10b981',
        danger: '#f43f5e',
        warning: '#f59e0b',
        grid: 'rgba(255, 255, 255, 0.05)',
        text: '#a1a1aa'
    };
}

function initAdminCharts() {
    const colors = getChartColors();
    const books = getBooks();
    const issuedBooks = getIssuedBooks();
    
    // Category Data
    const categories = {};
    books.forEach(b => {
        categories[b.category] = (categories[b.category] || 0) + b.total;
    });

    const ctxCategory = document.getElementById('categoryChart').getContext('2d');
    if (adminCategoryChartInstance) adminCategoryChartInstance.destroy();
    adminCategoryChartInstance = new Chart(ctxCategory, {
        type: 'doughnut',
        data: {
            labels: Object.keys(categories).length ? Object.keys(categories) : ['No Data'],
            datasets: [{
                data: Object.keys(categories).length ? Object.values(categories) : [1],
                backgroundColor: [colors.primary, colors.secondary, colors.success, colors.warning, colors.danger],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: colors.text, padding: 20 } }
            },
            cutout: '75%'
        }
    });

    // Activity Data (Mocked Timeline)
    const ctxActivity = document.getElementById('activityChart').getContext('2d');
    if (adminActivityChartInstance) adminActivityChartInstance.destroy();
    adminActivityChartInstance = new Chart(ctxActivity, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Books Issued',
                data: [12, 19, 15, 25, 22, 30, 28], // Mock data
                borderColor: colors.primary,
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }, {
                label: 'Books Returned',
                data: [8, 15, 10, 20, 18, 25, 20], // Mock data
                borderColor: colors.secondary,
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { grid: { color: colors.grid, drawBorder: false }, ticks: { color: colors.text } },
                x: { grid: { display: false }, ticks: { color: colors.text } }
            },
            plugins: {
                legend: { position: 'top', labels: { color: colors.text } }
            }
        }
    });
}

function initUserCharts() {
    const colors = getChartColors();
    const ctx = document.getElementById('userActivityChart').getContext('2d');
    if (userActivityChartInstance) userActivityChartInstance.destroy();
    
    userActivityChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Books Read',
                data: [2, 4, 3, 5, 2, 6], // Mock data
                backgroundColor: colors.primary,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { grid: { color: colors.grid, drawBorder: false }, ticks: { color: colors.text, stepSize: 1 } },
                x: { grid: { display: false }, ticks: { color: colors.text } }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

// Book Management
function showAddBookForm() {
    document.getElementById('addBookForm').classList.remove('hidden');
}

function hideAddBookForm() {
    document.getElementById('addBookForm').classList.add('hidden');
    document.getElementById('bookForm').reset();
}

document.getElementById('bookForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    addBook();
});

function addBook() {
    const title = document.getElementById('bookTitle').value.trim();
    const author = document.getElementById('bookAuthor').value.trim();
    const category = document.getElementById('bookCategory').value.trim();
    const quantity = parseInt(document.getElementById('bookQuantity').value);

    const books = getBooks();
    const newBook = {
        id: Date.now(),
        title,
        author,
        category,
        total: quantity,
        available: quantity
    };

    books.push(newBook);
    localStorage.setItem('books', JSON.stringify(books));
    
    showMessage('Book added successfully!', 'success');
    hideAddBookForm();
    loadBooks();
    loadDashboardStats();
}

function loadBooks(books = getBooks()) {
    const tbody = document.querySelector('#booksTable tbody');
    tbody.innerHTML = '';

    books.forEach(book => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td>${book.total}</td>
            <td>${book.available}</td>
            <td>${book.total - book.available}</td>
            <td>
                <button class="btn-secondary" onclick="deleteBook(${book.id})" style="padding: 6px 12px; font-size: 0.8rem;">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
    });
}

function deleteBook(id) {
    if (confirm('Are you sure you want to delete this book?')) {
        let books = getBooks();
        books = books.filter(b => b.id !== id);
        localStorage.setItem('books', JSON.stringify(books));
        loadBooks();
        loadDashboardStats();
        showMessage('Book deleted successfully!', 'success');
    }
}

function filterBooks() {
    const search = document.getElementById('bookSearch').value.toLowerCase();
    const books = getBooks().filter(book => 
        book.title.toLowerCase().includes(search) ||
        book.author.toLowerCase().includes(search) ||
        book.category.toLowerCase().includes(search)
    );
    loadBooks(books);
}

// Student Management
function showAddStudentForm() {
    document.getElementById('addStudentForm').classList.remove('hidden');
}

function hideAddStudentForm() {
    document.getElementById('addStudentForm').classList.add('hidden');
    document.getElementById('studentForm').reset();
}

document.getElementById('studentForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    addStudent();
});

function addStudent() {
    const name = document.getElementById('studentName').value.trim();
    const id = document.getElementById('studentId').value.trim();
    const studentClass = document.getElementById('studentClass').value.trim();
    const contact = document.getElementById('studentContact').value.trim();

    const students = getStudents();
    if (students.find(s => s.id === id)) {
        showMessage('Student ID already exists!', 'error');
        return;
    }

    const newStudent = { id, name, class: studentClass, contact };
    students.push(newStudent);
    localStorage.setItem('students', JSON.stringify(students));
    
    showMessage('Student added successfully!', 'success');
    hideAddStudentForm();
    loadStudents();
    updateIssueForms();
}

function loadStudents(students = getStudents()) {
    const tbody = document.querySelector('#studentsTable tbody');
    tbody.innerHTML = '';

    students.forEach(student => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.id}</td>
            <td>${student.class}</td>
            <td>${student.contact}</td>
            <td>
                <button class="btn-secondary" onclick="deleteStudent('${student.id}')" style="padding: 6px 12px; font-size: 0.8rem;">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
    });
}

function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        let students = getStudents();
        students = students.filter(s => s.id !== id);
        localStorage.setItem('students', JSON.stringify(students));
        loadStudents();
        updateIssueForms();
        showMessage('Student deleted successfully!', 'success');
    }
}

function filterStudents() {
    const search = document.getElementById('studentSearch').value.toLowerCase();
    const students = getStudents().filter(student => 
        student.name.toLowerCase().includes(search) ||
        student.id.toLowerCase().includes(search)
    );
    loadStudents(students);
}

function getStudentByIssued(issuedBook) {
    return getStudents().find(s => s.id === issuedBook.studentId);
}

// Issue/Return Books
function showIssueForm() {
    document.getElementById('issueForm').classList.remove('hidden');
    updateIssueForms();
}

function hideIssueForm() {
    document.getElementById('issueForm').classList.add('hidden');
    document.getElementById('issueFormElement').reset();
}

function updateIssueForms() {
    // Update student dropdown
    const studentSelect = document.getElementById('issueStudent');
    studentSelect.innerHTML = '<option value="">Select Student</option>';
    getStudents().forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = `${student.id} - ${student.name}`;
        studentSelect.appendChild(option);
    });

    // Update book dropdown (only available books)
    const bookSelect = document.getElementById('issueBook');
    bookSelect.innerHTML = '<option value="">Select Book</option>';
    getBooks().forEach(book => {
        if (book.available > 0) {
            const option = document.createElement('option');
            option.value = book.id;
            option.textContent = `${book.title} by ${book.author} (${book.available} available)`;
            option.dataset.title = book.title;
            bookSelect.appendChild(option);
        }
    });
}

document.getElementById('issueFormElement')?.addEventListener('submit', function(e) {
    e.preventDefault();
    issueBook();
});

function issueBook() {
    const studentId = document.getElementById('issueStudent').value;
    const bookId = document.getElementById('issueBook').value;
    const issueDate = document.getElementById('issueDate').value;
    const dueDate = document.getElementById('dueDate').value;

    if (!studentId || !bookId || !issueDate || !dueDate) {
        showMessage('Please fill all fields!', 'error');
        return;
    }

    // Check book availability
    const book = getBookById(bookId);
    if (!book || book.available <= 0) {
        showMessage('Book not available!', 'error');
        return;
    }

    const issuedBooks = getIssuedBooks();
    const newIssued = {
        id: Date.now(),
        studentId,
        bookId: parseInt(bookId),
        issueDate,
        dueDate,
        status: 'issued'
    };

    issuedBooks.push(newIssued);
    localStorage.setItem('issuedBooks', JSON.stringify(issuedBooks));

    // Update book stock
    updateBookStock(bookId, false);

    showMessage('Book issued successfully!', 'success');
    hideIssueForm();
    loadIssuedBooks();
    loadBooks();
    loadDashboardStats();
}

function loadIssuedBooks() {
    const tbody = document.querySelector('#issuedTable tbody');
    tbody.innerHTML = '';

    const issuedBooks = getIssuedBooks();
    issuedBooks.forEach(issued => {
        const student = getStudentByIssued(issued);
        const book = getBookById(issued.bookId);
        const isOver = isOverdue(issued);
        const fine = calculateFine(issued);

        const row = tbody.insertRow();
        row.className = isOver ? 'overdue' : '';
        row.innerHTML = `
            <td>${student ? student.name : 'Unknown'} (${issued.studentId})</td>
            <td>${book ? book.title : 'Unknown'}</td>
            <td>${formatDate(issued.issueDate)}</td>
            <td>${formatDate(issued.dueDate)}</td>
            <td><span class="status ${issued.status}">${issued.status.toUpperCase()}</span></td>
            <td>₹${fine}</td>
            <td>
                ${issued.status === 'issued' ? 
                    `<button class="btn-secondary" onclick="returnBook(${issued.id})" style="padding: 6px 12px; font-size: 0.8rem;">
                        <i class="fas fa-undo"></i> Return
                    </button>` : ''
                }
            </td>
        `;
    });
}

function returnBook(id) {
    if (confirm('Return this book?')) {
        const issuedBooks = getIssuedBooks();
        const issuedIndex = issuedBooks.findIndex(ib => ib.id === id);
        if (issuedIndex !== -1) {
            const issued = issuedBooks[issuedIndex];
            issued.status = 'returned';
            issued.returnDate = new Date().toISOString().split('T')[0];
            
            localStorage.setItem('issuedBooks', JSON.stringify(issuedBooks));
            
            // Update book stock
            updateBookStock(issued.bookId, true);
            
            loadIssuedBooks();
            loadBooks();
            loadDashboardStats();
            showMessage('Book returned successfully!', 'success');
        }
    }
}

function loadUserIssuedBooks() {
    const tbody = document.querySelector('#userIssuedTable tbody');
    tbody.innerHTML = '';

    const userIssued = getIssuedBooks().filter(ib => {
        const student = getStudentByIssued(ib);
        return student && currentUser.username.toLowerCase().includes(student.name.toLowerCase());
    });

    userIssued.forEach(issued => {
        const book = getBookById(issued.bookId);
        const isOver = isOverdue(issued);
        const fine = calculateFine(issued);

        const row = tbody.insertRow();
        row.className = isOver ? 'overdue' : '';
        row.innerHTML = `
            <td>${book ? book.title : 'Unknown'}</td>
            <td>${formatDate(issued.issueDate)}</td>
            <td>${formatDate(issued.dueDate)}</td>
            <td><span class="status ${issued.status}">${issued.status.toUpperCase()}</span></td>
            <td>₹${fine}</td>
        `;
    });
}

// Utility Functions
function getBooks() {
    return JSON.parse(localStorage.getItem('books') || '[]');
}

function getBookById(id) {
    return getBooks().find(b => b.id === parseInt(id));
}

function getStudents() {
    return JSON.parse(localStorage.getItem('students') || '[]');
}

function getIssuedBooks() {
    return JSON.parse(localStorage.getItem('issuedBooks') || '[]');
}

function updateBookStock(bookId, increase) {
    const books = getBooks();
    const bookIndex = books.findIndex(b => b.id === parseInt(bookId));
    if (bookIndex !== -1) {
        if (increase) {
            books[bookIndex].available++;
        } else {
            books[bookIndex].available--;
        }
        localStorage.setItem('books', JSON.stringify(books));
    }
}

function isOverdue(issued) {
    const dueDate = new Date(issued.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today > dueDate && issued.status === 'issued';
}

function calculateFine(issued) {
    if (!isOverdue(issued)) return 0;
    
    const dueDate = new Date(issued.dueDate);
    const today = new Date();
    const daysOverdue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
    return daysOverdue * FINE_PER_DAY;
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-IN');
}

function showMessage(message, type) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `${type}-msg`;
    msgDiv.textContent = message;
    
    const container = document.querySelector('main') || document.querySelector('.auth-container') || document.body;
    if (container) {
        container.insertBefore(msgDiv, container.firstChild);
    }
    
    setTimeout(() => {
        msgDiv.remove();
    }, 3000);
}

// Table sorting
function sortTable(tableId, columnIndex) {
    const table = document.getElementById(tableId);
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));
    
    rows.sort((a, b) => {
        const aText = a.cells[columnIndex].textContent.trim();
        const bText = b.cells[columnIndex].textContent.trim();
        
        if (!isNaN(aText) && !isNaN(bText)) {
            return parseFloat(aText) - parseFloat(bText);
        }
        return aText.localeCompare(bText);
    });
    
    tbody.innerHTML = '';
    rows.forEach(row => tbody.appendChild(row));
}

// Export data
function exportBooks() {
    const books = getBooks();
    const dataStr = JSON.stringify(books, null, 2);
    downloadData(dataStr, 'books.json');
}

function downloadData(dataStr, filename) {
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
}

// UI Utilities
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = document.getElementById(inputId.replace('Password', 'ToggleIcon'));
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    document.getElementById('darkModeIcon').classList.toggle('fa-moon', !isDark);
    document.getElementById('darkModeIcon').classList.toggle('fa-sun', isDark);
    localStorage.setItem('darkMode', isDark);
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Initialize dark mode preference
function initDarkMode() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark-mode');
        document.getElementById('darkModeIcon').classList.remove('fa-moon');
        document.getElementById('darkModeIcon').classList.add('fa-sun');
    }
}

// Auto-set dates
document.addEventListener('DOMContentLoaded', function() {
    const today = new Date().toISOString().split('T')[0];
    const weekLater = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const issueDateInput = document.getElementById('issueDate');
    const dueDateInput = document.getElementById('dueDate');
    
    if (issueDateInput) issueDateInput.value = today;
    if (dueDateInput) dueDateInput.value = weekLater;
    
    initDarkMode();
});

// Table sorting indicators (bonus feature)
let sortDirections = {};
function sortTable(tableId, columnIndex) {
    const table = document.getElementById(tableId);
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));
    
    // Toggle sort direction
    sortDirections[tableId + '-' + columnIndex] = !sortDirections[tableId + '-' + columnIndex];
    const isAscending = sortDirections[tableId + '-' + columnIndex];
    
    rows.sort((a, b) => {
        const aText = a.cells[columnIndex].textContent.trim();
        const bText = b.cells[columnIndex].textContent.trim();
        
        if (!isNaN(aText) && !isNaN(bText)) {
            return isAscending ? parseFloat(aText) - parseFloat(bText) : parseFloat(bText) - parseFloat(aText);
        }
        return isAscending ? 
            aText.localeCompare(bText) : 
            bText.localeCompare(aText);
    });
    
    tbody.innerHTML = '';
    rows.forEach(row => tbody.appendChild(row));
    
    // Update sort icons
    const headers = table.querySelectorAll('th');
    headers.forEach((th, index) => {
        th.innerHTML = th.textContent.replace(/[\s<][^>]*>$/, '') + ' <i class="fas fa-sort"></i>';
    });
    headers[columnIndex].innerHTML += isAscending ? ' <i class="fas fa-sort-up"></i>' : ' <i class="fas fa-sort-down"></i>';
}