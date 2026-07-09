// ── Stage definitions for the Amazon-style tracker ──────────────────────────
const STAGES = [
    { key: 'CREATED',              icon: 'bi-plus-circle-fill',      label: 'Submitted' },
    { key: 'VERIFIED',             icon: 'bi-patch-check-fill',       label: 'Verified' },
    { key: 'ASSIGNED',             icon: 'bi-person-check-fill',      label: 'Assigned' },
    { key: 'IN_PROGRESS',          icon: 'bi-tools',                  label: 'In Progress' },
    { key: 'RESOLVED',             icon: 'bi-check-circle-fill',      label: 'Resolved' },
    { key: 'CLOSED',               icon: 'bi-lock-fill',              label: 'Closed' },
];

const STATUS_ORDER = {
    CREATED: 0, VERIFIED: 1, INSPECTION_SCHEDULED: 1, INSPECTION_COMPLETED: 2,
    ASSIGNED: 2, IN_PROGRESS: 3, RESOLVED: 4, ESCALATED: 4, CLOSED: 5
};

function getStatusBadge(status) {
    const map = {
        CREATED:               ['bg-info text-dark',       'Submitted'],
        VERIFIED:              ['bg-primary text-white',   'Verified'],
        INSPECTION_SCHEDULED:  ['bg-warning text-dark',    'Inspection Scheduled'],
        INSPECTION_COMPLETED:  ['bg-warning text-dark',    'Inspection Done'],
        ASSIGNED:              ['bg-primary text-white',   'Assigned'],
        IN_PROGRESS:           ['text-white',              'In Progress'],
        RESOLVED:              ['bg-success text-white',   'Resolved'],
        ESCALATED:             ['bg-danger text-white',    'Escalated'],
        CLOSED:                ['bg-dark text-white',      'Closed'],
    };
    const [cls, label] = map[status] || ['bg-secondary text-white', status];
    const style = status === 'IN_PROGRESS' ? ' style="background:#ff6f00"' : '';
    return `<span class="badge ${cls}"${style}>${label}</span>`;
}

function getPriorityBadge(priority) {
    const labels = { CRITICAL: '🔴 Critical', HIGH: '🟠 High', MEDIUM: '🟡 Medium', LOW: '🟢 Low' };
    return `<span class="priority-badge priority-${priority || 'MEDIUM'}">${labels[priority] || '🟡 Medium'}</span>`;
}

function buildTracker(status) {
    const currentOrder = STATUS_ORDER[status] ?? 0;
    const isEscalated  = status === 'ESCALATED';

    let html = '<div class="tracker-wrap">';
    STAGES.forEach((stage, idx) => {
        const stageOrder = STATUS_ORDER[stage.key];
        let cls;
        if      (stageOrder < currentOrder)  cls = 'done';
        else if (stageOrder === currentOrder) cls = isEscalated && stage.key === 'RESOLVED' ? 'pending' : 'current';
        else                                  cls = 'pending';

        html += `
            <div class="tracker-step ${cls}">
                <div class="step-line"></div>
                <div class="step-circle"><i class="bi ${stage.icon}"></i></div>
                <div class="step-label">${stage.label}</div>
            </div>`;
    });
    html += '</div>';
    return html;
}

// ── Main load ─────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
    if (!localStorage.getItem('token') || localStorage.getItem('role') !== 'CITIZEN') {
        window.location.href = '../login.html';
        return;
    }
    loadNavbar('navbar-placeholder', { rootPath: '../', activeLink: 'citizen' });
    loadMyComplaints();
});

async function loadMyComplaints() {
    const container = document.getElementById('complaintsContainer');
    container.innerHTML = `
        <div class="text-center py-5">
            <div class="spinner-border" style="color:#ff6f00" role="status"></div>
            <p class="text-muted mt-3">Loading your complaints…</p>
        </div>`;

    try {
        const res = await apiFetch('/complaints/my', { method: 'GET' });
        if (!res || !res.ok) throw new Error('API error');

        const complaints = await res.json();
        if (complaints.length === 0) {
            container.innerHTML = `
                <div class="text-center py-5">
                    <i class="bi bi-inbox" style="font-size:3rem;color:#dee2e6"></i>
                    <h6 class="text-muted mt-3">No complaints submitted yet</h6>
                    <a href="submit_complaint.html" class="btn btn-sm mt-2" style="background:#ff6f00;color:#fff">
                        <i class="bi bi-plus-circle me-1"></i>Log a Complaint
                    </a>
                </div>`;
            return;
        }

        container.innerHTML = '';
        complaints.forEach((c, i) => {
            const dateStr    = new Date(c.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
            const updatedStr = c.updatedAt ? new Date(c.updatedAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) : dateStr;
            const isEscalated = c.status === 'ESCALATED';
            const evidenceHtml = c.evidenceImageData ? `
                <div class="mb-3">
                    <div class="fw-semibold small mb-2"><i class="bi bi-image me-1 text-primary"></i>Evidence Photo</div>
                    <img src="${c.evidenceImageData}" alt="Evidence photo" class="img-fluid rounded border" style="max-height:260px;object-fit:cover">
                </div>` : '';

            const escalatedBanner = isEscalated ? `
                <div class="escalated-banner mb-3">
                    <i class="bi bi-exclamation-triangle-fill fs-5"></i>
                    <div>
                        <div>This complaint has been <strong>Escalated to Authority</strong></div>
                        <small style="opacity:0.85">A representative has flagged this issue for urgent attention.</small>
                    </div>
                </div>` : '';

            container.innerHTML += `
                <div class="complaint-card card mb-3" id="card-${c.complaintId}">
                    <!-- Header (click to expand) -->
                    <div class="card-header d-flex align-items-center gap-3 py-3 px-4"
                         data-bs-toggle="collapse" data-bs-target="#tracker-${c.complaintId}"
                         aria-expanded="${i === 0 ? 'true' : 'false'}">
                        <div class="rounded-3 p-2" style="background:rgba(255,111,0,0.1)">
                            <i class="bi bi-ticket-detailed-fill" style="color:#ff6f00;font-size:1.3rem"></i>
                        </div>
                        <div class="flex-grow-1">
                            <div class="d-flex align-items-center gap-2 flex-wrap">
                                <span class="fw-bold text-dark">${c.title}</span>
                                ${getStatusBadge(c.status)}
                                ${getPriorityBadge(c.priority)}
                            </div>
                            <small class="text-muted">#${c.complaintId} · ${c.categoryName || 'General'} · Logged ${dateStr}</small>
                        </div>
                        <i class="bi bi-chevron-down text-muted ms-2" style="transition:.2s" id="chevron-${c.complaintId}"></i>
                    </div>

                    <!-- Collapsible body with tracker -->
                    <div class="collapse ${i === 0 ? 'show' : ''}" id="tracker-${c.complaintId}">
                        <div class="card-body px-4 pb-4 pt-2">
                            ${escalatedBanner}

                            <!-- Info row -->
                            <div class="row g-2 mb-3">
                                <div class="col-md-6">
                                    <div class="d-flex align-items-start gap-2 p-3 rounded-3" style="background:#f8f9fa">
                                        <i class="bi bi-geo-alt-fill text-danger mt-1"></i>
                                        <div>
                                            <div class="fw-semibold small">Location</div>
                                            <div class="text-muted small">${c.location || 'Not specified'}</div>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="d-flex align-items-start gap-2 p-3 rounded-3" style="background:#f8f9fa">
                                        <i class="bi bi-calendar3 text-primary mt-1"></i>
                                        <div>
                                            <div class="fw-semibold small">Last Updated</div>
                                            <div class="text-muted small">${updatedStr}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Description -->
                            <p class="text-muted small px-1 mb-3">${c.description}</p>
                            ${evidenceHtml}

                            <!-- ── Amazon-Style Tracker ── -->
                            <div class="px-1">
                                <div class="fw-semibold small text-uppercase text-muted mb-2" style="letter-spacing:.05em">
                                    <i class="bi bi-map-fill me-1" style="color:#ff6f00"></i>Complaint Progress
                                </div>
                                ${buildTracker(c.status)}
                            </div>
                        </div>
                    </div>
                </div>`;
        });

        // Rotate chevron icons on collapse toggle
        document.querySelectorAll('[data-bs-toggle="collapse"]').forEach(header => {
            const targetId = header.getAttribute('data-bs-target').replace('#', '');
            const collapseEl = document.getElementById(targetId);
            const id = targetId.replace('tracker-', '');
            const chevron = document.getElementById(`chevron-${id}`);
            if (collapseEl && chevron) {
                collapseEl.addEventListener('show.bs.collapse',  () => chevron.style.transform = 'rotate(180deg)');
                collapseEl.addEventListener('hide.bs.collapse',  () => chevron.style.transform = 'rotate(0deg)');
            }
        });

    } catch (e) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <i class="bi bi-exclamation-triangle me-2"></i>Failed to load complaints. Please try again.
            </div>`;
    }
}
