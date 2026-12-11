/**
 * DOM Renderers for PulseOps Dashboard
 * Renders KPI cards, regional rows, Simple-DataTables ledger, activity feed,
 * loading skeletons, empty states, and error banners cleanly without global leakage.
 */

let subscriptionsDataTable = null

/**
 * Escapes HTML special characters to safely bind external JSON text into templates.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/**
 * Renders 4 KPI cards with trend pills and Bootstrap Icons.
 * @param {HTMLElement|null} container
 * @param {Array<Object>} kpis
 */
export function renderKpis(container, kpis = []) {
  if (!container) return

  if (!kpis.length) {
    container.innerHTML = `
      <div class="col-12">
        <div class="card ops-card">
          <div class="ops-empty-state">
            <i class="bi bi-bar-chart"></i>
            <p class="mb-0">No KPI metrics available for this period.</p>
          </div>
        </div>
      </div>`
    return
  }

  container.innerHTML = kpis
    .map((kpi) => {
      const isUp = kpi.trend === "up"
      const trendIcon = isUp ? "bi-arrow-up-right" : "bi-arrow-down-right"
      const trendClass = isUp ? "is-up" : "is-down"
      return `
        <div class="col-12 col-sm-6 col-lg-3">
          <div class="card ops-kpi-card">
            <div class="card-body p-4">
              <div class="d-flex align-items-start justify-content-between mb-3">
                <div class="ops-kpi-icon ${escapeHtml(kpi.accent || "accent-indigo")}">
                  <i class="bi ${escapeHtml(kpi.icon || "bi-activity")}"></i>
                </div>
                <span class="ops-trend-pill ${trendClass}">
                  <i class="bi ${trendIcon}"></i>
                  ${escapeHtml(kpi.delta)}
                </span>
              </div>
              <p class="text-muted small fw-semibold mb-1">${escapeHtml(kpi.label)}</p>
              <h4 class="fw-extrabold mb-0">${escapeHtml(kpi.value)}</h4>
            </div>
          </div>
        </div>`
    })
    .join("")
}

/**
 * Renders the regional metric rows (sparklines are mounted immediately after via charts.js).
 * @param {HTMLElement|null} container
 * @param {Array<Object>} regions
 */
export function renderRegions(container, regions = []) {
  if (!container) return

  if (!regions.length) {
    container.innerHTML = `
      <div class="ops-empty-state">
        <i class="bi bi-globe"></i>
        <p class="mb-0">No regional traffic data found.</p>
      </div>`
    return
  }

  container.innerHTML = regions
    .map(
      (region) => `
      <div class="ops-region-row">
        <div class="d-flex align-items-center justify-content-between mb-1">
          <div class="d-flex align-items-center gap-2">
            <span class="rounded-circle d-inline-block" style="width: 10px; height: 10px; background: ${escapeHtml(region.color)};"></span>
            <span class="fw-semibold">${escapeHtml(region.name)}</span>
          </div>
          <div class="text-end">
            <span class="fw-bold me-1">${escapeHtml(region.users)}</span>
            <span class="small text-success fw-semibold">${escapeHtml(region.delta)}</span>
          </div>
        </div>
        <div id="sparkline-${escapeHtml(region.id)}"></div>
      </div>`
    )
    .join("")
}

function getStatusBadgeClass(status) {
  switch (status) {
    case "Paid":
      return "bg-light-success text-success"
    case "Pending":
      return "bg-light-warning text-warning"
    case "Past Due":
      return "bg-light-danger text-danger"
    default:
      return "bg-light-secondary text-secondary"
  }
}

/**
 * Applies Mazer's Bootstrap 5 styling adapters to a Simple-DataTables instance.
 * @param {Object} dataTable
 */
function adaptSimpleDataTableToBootstrap(dataTable) {
  const adaptPageDropdown = () => {
    const selector = dataTable.wrapper?.querySelector(".dataTable-selector")
    if (selector && !selector.classList.contains("form-select")) {
      selector.classList.add("form-select", "form-select-sm", "d-inline-block", "w-auto")
    }
  }

  const adaptSearchInput = () => {
    const input = dataTable.wrapper?.querySelector(".dataTable-input")
    if (input && !input.classList.contains("form-control")) {
      input.classList.add("form-control", "form-control-sm")
      input.setAttribute("placeholder", "Search subscriptions...")
    }
  }

  const adaptPagination = () => {
    const paginations =
      dataTable.wrapper?.querySelectorAll("ul.dataTable-pagination-list") || []
    paginations.forEach((ul) => ul.classList.add("pagination", "pagination-primary", "mb-0"))

    const items =
      dataTable.wrapper?.querySelectorAll("ul.dataTable-pagination-list li") || []
    items.forEach((li) => li.classList.add("page-item"))

    const links =
      dataTable.wrapper?.querySelectorAll("ul.dataTable-pagination-list li a") || []
    links.forEach((a) => a.classList.add("page-link"))
  }

  const applyAll = () => {
    adaptPageDropdown()
    adaptSearchInput()
    adaptPagination()
  }

  dataTable.on("datatable.init", applyAll)
  dataTable.on("datatable.update", adaptPagination)
  dataTable.on("datatable.sort", adaptPagination)
  dataTable.on("datatable.page", adaptPagination)
  applyAll()
}

/**
 * Renders the Customer Subscriptions table and binds Simple-DataTables.
 * @param {HTMLElement|null} wrapper
 * @param {Array<Object>} transactions
 * @param {string} activeStatus
 */
export function renderSubscriptionsTable(wrapper, transactions = [], activeStatus = "all") {
  if (!wrapper) return

  if (subscriptionsDataTable) {
    subscriptionsDataTable.destroy()
    subscriptionsDataTable = null
  }

  const filtered =
    activeStatus === "all"
      ? transactions
      : transactions.filter((row) => row.status === activeStatus)

  if (!filtered.length) {
    wrapper.innerHTML = `
      <div class="ops-empty-state">
        <i class="bi bi-inbox"></i>
        <h6 class="fw-bold mb-1">No matching subscriptions</h6>
        <p class="small mb-0">There are no <strong>${escapeHtml(activeStatus)}</strong> invoices in this timeframe.</p>
      </div>`
    return
  }

  const rowsHtml = filtered
    .map(
      (tx) => `
      <tr>
        <td class="fw-semibold text-nowrap">${escapeHtml(tx.id)}</td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <div class="avatar avatar-sm">
              <img src="${escapeHtml(tx.avatar)}" alt="${escapeHtml(tx.customer)}">
            </div>
            <div>
              <div class="fw-semibold lh-sm">${escapeHtml(tx.customer)}</div>
              <div class="text-muted small">${escapeHtml(tx.company)}</div>
            </div>
          </div>
        </td>
        <td><span class="badge bg-light-primary text-primary">${escapeHtml(tx.plan)}</span></td>
        <td class="fw-bold text-nowrap">${escapeHtml(tx.amount)}</td>
        <td><span class="badge ${getStatusBadgeClass(tx.status)}">${escapeHtml(tx.status)}</span></td>
        <td class="text-muted small text-nowrap">${escapeHtml(tx.date)}</td>
      </tr>`
    )
    .join("")

  wrapper.innerHTML = `
    <div class="table-responsive">
      <table class="table table-hover align-middle mb-0" id="subscriptions-table">
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Customer</th>
            <th>Plan</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`

  const tableEl = wrapper.querySelector("#subscriptions-table")
  if (tableEl && typeof window.simpleDatatables !== "undefined") {
    subscriptionsDataTable = new window.simpleDatatables.DataTable(tableEl, {
      searchable: true,
      fixedHeight: false,
      perPage: 6,
      perPageSelect: [6, 10, 20],
    })
    adaptSimpleDataTableToBootstrap(subscriptionsDataTable)
  }
}

/**
 * Renders the Operations Lead summary card.
 * @param {HTMLElement|null} container
 * @param {Object|null} lead
 */
export function renderTeamLead(container, lead) {
  if (!container || !lead) return
  container.innerHTML = `
    <div class="d-flex align-items-center gap-3 mb-3">
      <div class="avatar avatar-lg flex-shrink-0">
        <img src="${escapeHtml(lead.avatar)}" alt="${escapeHtml(lead.name)}">
        ${lead.online ? '<span class="avatar-status bg-success"></span>' : ""}
      </div>
      <div class="min-w-0 flex-grow-1">
        <h5 class="fw-bold mb-0 text-truncate">${escapeHtml(lead.name)}</h5>
        <p class="text-muted small mb-0 text-truncate">${escapeHtml(lead.role)}</p>
      </div>
    </div>
    <div class="d-flex align-items-center justify-content-between pt-2 border-top border-secondary border-opacity-10">
      <span class="badge bg-light-success text-success small text-truncate mw-100">${escapeHtml(lead.handle)}</span>
    </div>`
}

/**
 * Renders the Recent Operations Activity feed.
 * @param {HTMLElement|null} container
 * @param {HTMLElement|null} countBadge
 * @param {Array<Object>} activities
 */
export function renderActivityFeed(container, countBadge, activities = []) {
  if (countBadge) {
    countBadge.textContent = String(activities.length)
  }
  if (!container) return

  if (!activities.length) {
    container.innerHTML = `
      <div class="ops-empty-state">
        <i class="bi bi-bell-slash"></i>
        <p class="small mb-0">No operational events recorded for this period.</p>
      </div>`
    return
  }

  container.innerHTML = activities
    .map(
      (item) => `
      <div class="ops-activity-item">
        <div class="avatar avatar-md flex-shrink-0">
          <img src="${escapeHtml(item.avatar)}" alt="${escapeHtml(item.actor)}">
        </div>
        <div class="flex-grow-1 min-w-0">
          <div class="d-flex align-items-center justify-content-between gap-2 mb-1">
            <span class="fw-bold small text-truncate">${escapeHtml(item.actor)}</span>
            <span class="text-muted" style="font-size: 0.72rem;">${escapeHtml(item.time)}</span>
          </div>
          <p class="small text-muted mb-1 lh-sm">${escapeHtml(item.action)}</p>
          <span class="badge ${escapeHtml(item.badgeClass || "bg-light-primary text-primary")}" style="font-size: 0.68rem;">${escapeHtml(item.badge)}</span>
        </div>
      </div>`
    )
    .join("")
}

/**
 * Shows loading skeleton state across dashboard containers during refresh.
 */
export function showLoadingState({ kpiContainer, regionalContainer, tableWrapper, activityContainer }) {
  if (kpiContainer) {
    kpiContainer.innerHTML = Array.from({ length: 4 })
      .map(
        () => `
        <div class="col-12 col-sm-6 col-lg-3">
          <div class="card ops-kpi-card">
            <div class="card-body p-4">
              <div class="ops-skeleton mb-3" style="height: 18px; width: 60%;"></div>
              <div class="ops-skeleton mb-2" style="height: 28px; width: 80%;"></div>
              <div class="ops-skeleton" style="height: 14px; width: 45%;"></div>
            </div>
          </div>
        </div>`
      )
      .join("")
  }

  if (regionalContainer) {
    regionalContainer.innerHTML = `
      <div class="ops-skeleton mb-3" style="height: 76px;"></div>
      <div class="ops-skeleton mb-3" style="height: 76px;"></div>
      <div class="ops-skeleton" style="height: 76px;"></div>`
  }

  if (tableWrapper) {
    if (subscriptionsDataTable) {
      subscriptionsDataTable.destroy()
      subscriptionsDataTable = null
    }
    tableWrapper.innerHTML = `
      <div class="ops-skeleton mb-2" style="height: 38px;"></div>
      <div class="ops-skeleton mb-2" style="height: 38px;"></div>
      <div class="ops-skeleton mb-2" style="height: 38px;"></div>`
  }

  if (activityContainer) {
    activityContainer.innerHTML = `
      <div class="p-4">
        <div class="ops-skeleton mb-3" style="height: 44px;"></div>
        <div class="ops-skeleton mb-3" style="height: 44px;"></div>
      </div>`
  }
}

/**
 * Toggles the graceful error fallback banner.
 * @param {HTMLElement|null} banner
 * @param {HTMLElement|null} messageEl
 * @param {string|null} errorMessage
 */
export function setErrorBanner(banner, messageEl, errorMessage) {
  if (!banner) return
  if (errorMessage) {
    banner.classList.remove("d-none")
    banner.classList.add("d-flex")
    if (messageEl) messageEl.textContent = errorMessage
  } else {
    banner.classList.add("d-none")
    banner.classList.remove("d-flex")
  }
}
