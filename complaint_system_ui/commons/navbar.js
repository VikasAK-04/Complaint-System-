/**
 * Loads the common navbar into a container.
 * @param {string} containerId - The ID of the container element.
 * @param {object} options - Configuration options.
 * @param {string} options.rootPath - Path to the root directory (e.g. './' or '../').
 * @param {string} options.activeLink - The active link identifier.
 */
function loadNavbar(containerId, options = {}) {
    const rootPath = options.rootPath || './';
    const activeLink = options.activeLink || '';
    const role = localStorage.getItem('role') || '';

    let menuItems = '';

    if (role === 'ADMIN') {
        menuItems = `
            <li class="nav-item">
                <a class="nav-link ${activeLink === 'dashboard' ? 'active' : ''}" href="${rootPath}dashboard.html">Dashboard</a>
            </li>
            <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle ${activeLink === 'admin' ? 'active' : ''}" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                    Admin Tools
                </a>
                <ul class="dropdown-menu">
                    <li><a class="dropdown-item" href="${rootPath}admin/users.html">Manage Users</a></li>
                    <li><a class="dropdown-item" href="${rootPath}admin/categories.html">Manage Categories</a></li>
                </ul>
            </li>
        `;
    } else if (role === 'CITIZEN') {
        menuItems = `
            <li class="nav-item">
                <a class="nav-link ${activeLink === 'dashboard' ? 'active' : ''}" href="${rootPath}dashboard.html">Dashboard</a>
            </li>
            <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle ${activeLink === 'citizen' ? 'active' : ''}" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                    Complaints
                </a>
                <ul class="dropdown-menu">
                    <li><a class="dropdown-item" href="${rootPath}citizen/submit_complaint.html">Log a Complaint</a></li>
                    <li><a class="dropdown-item" href="${rootPath}citizen/my_complaints.html">Track My Complaints</a></li>
                </ul>
            </li>
        `;
    } else if (role === 'OFFICER') {
        menuItems = `
            <li class="nav-item">
                <a class="nav-link ${activeLink === 'dashboard' ? 'active' : ''}" href="${rootPath}dashboard.html">Dashboard</a>
            </li>
            <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle ${activeLink === 'officer' ? 'active' : ''}" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                    Officer Tools
                </a>
                <ul class="dropdown-menu">
                    <li><a class="dropdown-item" href="${rootPath}officer/manage_complaints.html">Assign Complaints</a></li>
                </ul>
            </li>
        `;
    } else if (role === 'VENDOR') {
        menuItems = `
            <li class="nav-item">
                <a class="nav-link ${activeLink === 'dashboard' ? 'active' : ''}" href="${rootPath}dashboard.html">Dashboard</a>
            </li>
            <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle ${activeLink === 'vendor' ? 'active' : ''}" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                    Vendor Tasks
                </a>
                <ul class="dropdown-menu">
                    <li><a class="dropdown-item" href="${rootPath}vendor/tasks.html">My Assigned Tasks</a></li>
                </ul>
            </li>
        `;
    } else if (role === 'REPRESENTATIVE') {
        const constituency = localStorage.getItem('constituency') || 'My Area';
        const designation  = localStorage.getItem('designation')  || 'Representative';
        menuItems = `
            <li class="nav-item">
                <a class="nav-link ${activeLink === 'dashboard' ? 'active' : ''}" href="${rootPath}dashboard.html">Dashboard</a>
            </li>
            <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle ${activeLink === 'representative' ? 'active' : ''}" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                    <i class="bi bi-building-fill-check me-1"></i>${designation} Tools
                </a>
                <ul class="dropdown-menu">
                    <li><a class="dropdown-item" href="${rootPath}representative/area_complaints.html">
                        <i class="bi bi-geo-alt-fill me-2 text-danger"></i>Area Complaints
                        <span class="badge ms-2" style="background:#ff6f00;font-size:0.65rem">${constituency}</span>
                    </a></li>
                </ul>
            </li>
        `;
    }

    const navbarHtml = `
    <nav class="navbar navbar-expand-lg sticky-top">
        <div class="container">
            <!-- Logo -->
            <a class="navbar-brand" href="${rootPath}dashboard.html">
                <img src="${rootPath}assets/logo.png" alt="Complaint System Logo">
            </a>

            <!-- Mobile Toggle -->
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent"
                aria-controls="navbarContent" aria-expanded="false" aria-label="Toggle navigation">
                <span class="navbar-toggler-icon"></span>
            </button>

            <!-- Main Menu -->
            <div class="collapse navbar-collapse" id="navbarContent">
                <ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-4">
                    ${menuItems}
                </ul>

                <!-- Profile Dropdown -->
                <div class="dropdown">
                    <button class="profile-btn dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                        <div class="profile-icon">
                            <i class="bi bi-person-fill"></i>
                        </div>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li><h6 class="dropdown-header">Welcome, ${localStorage.getItem('username') || role}</h6></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item text-danger" href="#" onclick="logoutUser()"><i class="bi bi-box-arrow-right me-2"></i>Logout</a></li>
                    </ul>
                </div>
            </div>
        </div>
    </nav>
    `;

    document.getElementById(containerId).innerHTML = navbarHtml;
}

function logoutUser() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('username');
    localStorage.removeItem('constituency');
    localStorage.removeItem('designation');
    window.location.href = '/login.html'; 
}
