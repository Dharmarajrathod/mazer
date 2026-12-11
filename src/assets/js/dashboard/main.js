/**
 * PulseOps Executive Dashboard — Entry Point (ES6 Module)
 * Coordinates data fetching, reactive timeframe/filter state, charts, and theme sync.
 */

import { fetchDashboardData } from "./dataService.js"
import {
  renderChannelChart,
  renderRegionSparklines,
  renderRevenueChart,
  syncChartsTheme,
} from "./charts.js"
import {
  renderActivityFeed,
  renderKpis,
  renderRegions,
  renderSubscriptionsTable,
  renderTeamLead,
  setErrorBanner,
  showLoadingState,
} from "./renderers.js"

const state = {
  data: null,
  period: "30d",
  statusFilter: "all",
  isLoading: false,
}

const dom = {
  workspaceLabel: document.getElementById("workspace-name-label"),
  lastUpdatedLabel: document.getElementById("last-updated-label"),
  dataSyncBadge: document.getElementById("data-sync-badge"),
  timeframeSelect: document.getElementById("timeframe-select"),
  refreshBtn: document.getElementById("refresh-data-btn"),
  simulateErrorBtn: document.getElementById("simulate-error-btn"),
  retryBtn: document.getElementById("retry-fetch-btn"),
  errorBanner: document.getElementById("dashboard-error-banner"),
  errorMessage: document.getElementById("dashboard-error-message"),
  kpiContainer: document.getElementById("kpi-cards-container"),
  revenueChartEl: document.getElementById("chart-revenue-overview"),
  revenueSubtitle: document.getElementById("revenue-chart-subtitle"),
  revenuePeriodBadge: document.getElementById("revenue-period-badge"),
  regionalContainer: document.getElementById("regional-metrics-container"),
  tableWrapper: document.getElementById("subscriptions-table-wrapper"),
  teamLeadCard: document.getElementById("team-lead-card"),
  channelChartEl: document.getElementById("chart-channel-split"),
  activityContainer: document.getElementById("activity-feed-container"),
  activityCountBadge: document.getElementById("activity-count-badge"),
  statusFilterButtons: document.querySelectorAll(".status-filter-btn"),
}

function updateSyncBadge(status, label) {
  if (!dom.dataSyncBadge || !dom.lastUpdatedLabel) return
  dom.lastUpdatedLabel.textContent = label
  dom.dataSyncBadge.classList.remove(
    "bg-light-primary",
    "text-primary",
    "bg-light-danger",
    "text-danger",
    "bg-light-warning",
    "text-warning"
  )

  if (status === "error") {
    dom.dataSyncBadge.classList.add("bg-light-danger", "text-danger")
  } else if (status === "loading") {
    dom.dataSyncBadge.classList.add("bg-light-warning", "text-warning")
  } else {
    dom.dataSyncBadge.classList.add("bg-light-primary", "text-primary")
  }
}

function renderActivePeriod() {
  if (!state.data) return
  const periodData = state.data.periods[state.period]
  if (!periodData) return

  if (dom.revenueSubtitle && periodData.subtitle) {
    dom.revenueSubtitle.textContent = periodData.subtitle
  }
  if (dom.revenuePeriodBadge && periodData.label) {
    dom.revenuePeriodBadge.textContent = periodData.label
  }

  renderKpis(dom.kpiContainer, periodData.kpis)
  renderRevenueChart(dom.revenueChartEl, periodData.revenueSeries)
  renderChannelChart(dom.channelChartEl, periodData.channelSplit)
  renderRegions(dom.regionalContainer, periodData.regions)
  renderRegionSparklines(periodData.regions)
  renderSubscriptionsTable(dom.tableWrapper, periodData.transactions, state.statusFilter)
  renderActivityFeed(dom.activityContainer, dom.activityCountBadge, periodData.activities)
}

async function loadDashboard({ simulateError = false } = {}) {
  if (state.isLoading) return
  state.isLoading = true

  setErrorBanner(dom.errorBanner, dom.errorMessage, null)
  updateSyncBadge("loading", "Syncing data...")
  if (dom.refreshBtn) dom.refreshBtn.disabled = true

  showLoadingState({
    kpiContainer: dom.kpiContainer,
    regionalContainer: dom.regionalContainer,
    tableWrapper: dom.tableWrapper,
    activityContainer: dom.activityContainer,
  })

  try {
    const payload = await fetchDashboardData({ simulateError })
    state.data = payload

    if (dom.workspaceLabel && payload.meta?.workspace) {
      dom.workspaceLabel.textContent = payload.meta.workspace
    }
    updateSyncBadge("ok", `Synced · ${payload.meta?.lastUpdated || "Just now"}`)

    renderTeamLead(dom.teamLeadCard, payload.teamLead)
    renderActivePeriod()
  } catch (error) {
    updateSyncBadge("error", "Sync Failed")
    setErrorBanner(dom.errorBanner, dom.errorMessage, error.message)

    // Render graceful empty fallbacks instead of stuck skeletons
    renderKpis(dom.kpiContainer, [])
    renderRegions(dom.regionalContainer, [])
    renderSubscriptionsTable(dom.tableWrapper, [], state.statusFilter)
    renderActivityFeed(dom.activityContainer, dom.activityCountBadge, [])
  } finally {
    state.isLoading = false
    if (dom.refreshBtn) dom.refreshBtn.disabled = false
  }
}

function setActiveStatusButton(status) {
  dom.statusFilterButtons.forEach((btn) => {
    const isMatch = btn.dataset.status === status
    btn.classList.toggle("active", isMatch)
    btn.classList.toggle("btn-primary", isMatch)
    btn.classList.toggle("btn-outline-secondary", !isMatch)
  })
}

function bindEvents() {
  dom.timeframeSelect?.addEventListener("change", (event) => {
    state.period = event.target.value
    renderActivePeriod()
  })

  dom.refreshBtn?.addEventListener("click", () => {
    loadDashboard({ simulateError: false })
  })

  dom.simulateErrorBtn?.addEventListener("click", () => {
    loadDashboard({ simulateError: true })
  })

  dom.retryBtn?.addEventListener("click", () => {
    loadDashboard({ simulateError: false })
  })

  dom.statusFilterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextStatus = btn.dataset.status || "all"
      state.statusFilter = nextStatus
      setActiveStatusButton(nextStatus)
      const periodData = state.data?.periods?.[state.period]
      if (periodData) {
        renderSubscriptionsTable(dom.tableWrapper, periodData.transactions, state.statusFilter)
      }
    })
  })

  // Keep ApexCharts synchronized with Mazer's light/dark theme switcher
  const themeObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.attributeName === "data-bs-theme") {
        syncChartsTheme()
      }
    }
  })

  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-bs-theme"],
  })
}

function init() {
  bindEvents()
  loadDashboard({ simulateError: false })
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init)
} else {
  init()
}
