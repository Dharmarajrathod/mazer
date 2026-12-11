/**
 * ApexCharts Controller Module for PulseOps Dashboard
 * Encapsulates chart creation, reactive timeframe updates, and dark/light theme syncing.
 */

const chartRegistry = new Map()

function isDarkMode() {
  return document.documentElement.getAttribute("data-bs-theme") === "dark"
}

function getThemeTokens() {
  const dark = isDarkMode()
  return {
    mode: dark ? "dark" : "light",
    textColor: dark ? "#cbd5e1" : "#64748b",
    gridColor: dark ? "rgba(148, 163, 184, 0.14)" : "rgba(148, 163, 184, 0.22)",
  }
}

function ensureApexChartsAvailable() {
  if (typeof window.ApexCharts === "undefined") {
    throw new Error("ApexCharts library is not loaded.")
  }
}

function destroyChart(key) {
  const existing = chartRegistry.get(key)
  if (existing) {
    existing.destroy()
    chartRegistry.delete(key)
  }
}

/**
 * Renders or updates the main Revenue & Operating Margin bar/area chart.
 * @param {HTMLElement|null} container
 * @param {{ categories: string[], revenue: number[], cost: number[] }} seriesData
 */
export function renderRevenueChart(container, seriesData) {
  if (!container || !seriesData) return
  ensureApexChartsAvailable()

  const { mode, textColor, gridColor } = getThemeTokens()
  const options = {
    chart: {
      type: "bar",
      height: 310,
      toolbar: { show: false },
      fontFamily: "Nunito, sans-serif",
      background: "transparent",
    },
    theme: { mode },
    colors: ["#4f46e5", "#0ea5e9"],
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: "46%",
      },
    },
    dataLabels: { enabled: false },
    stroke: {
      show: true,
      width: 2,
      colors: ["transparent"],
    },
    series: [
      { name: "Recurring Revenue ($k)", data: seriesData.revenue || [] },
      { name: "Ops & Cloud Spend ($k)", data: seriesData.cost || [] },
    ],
    xaxis: {
      categories: seriesData.categories || [],
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: textColor } },
    },
    yaxis: {
      labels: {
        style: { colors: textColor },
        formatter: (val) => `$${val}k`,
      },
    },
    grid: {
      borderColor: gridColor,
      strokeDashArray: 4,
    },
    legend: {
      position: "top",
      horizontalAlign: "right",
      labels: { colors: textColor },
    },
    tooltip: {
      theme: mode,
      y: { formatter: (val) => `$${val}k` },
    },
  }

  destroyChart("revenue")
  container.innerHTML = ""
  const chart = new window.ApexCharts(container, options)
  chart.render()
  chartRegistry.set("revenue", chart)
}

/**
 * Renders or updates the Acquisition Channels donut chart.
 * @param {HTMLElement|null} container
 * @param {{ labels: string[], series: number[] }} channelData
 */
export function renderChannelChart(container, channelData) {
  if (!container || !channelData) return
  ensureApexChartsAvailable()

  const { mode, textColor } = getThemeTokens()
  const options = {
    chart: {
      type: "donut",
      height: 285,
      fontFamily: "Nunito, sans-serif",
      background: "transparent",
    },
    theme: { mode },
    series: channelData.series || [],
    labels: channelData.labels || [],
    colors: ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b"],
    stroke: { show: false },
    legend: {
      position: "bottom",
      labels: { colors: textColor },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => `${Math.round(val)}%`,
    },
    plotOptions: {
      pie: {
        donut: {
          size: "62%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Share",
              color: textColor,
              formatter: () => "100%",
            },
          },
        },
      },
    },
    tooltip: {
      theme: mode,
      y: { formatter: (val) => `${val}%` },
    },
  }

  destroyChart("channels")
  container.innerHTML = ""
  const chart = new window.ApexCharts(container, options)
  chart.render()
  chartRegistry.set("channels", chart)
}

/**
 * Renders mini area sparklines for each region row.
 * @param {Array<{ id: string, name: string, color: string, sparkline: number[] }>} regions
 */
export function renderRegionSparklines(regions = []) {
  ensureApexChartsAvailable()

  // Clean up any previous region sparklines
  for (const key of Array.from(chartRegistry.keys())) {
    if (key.startsWith("region-")) {
      destroyChart(key)
    }
  }

  const { mode } = getThemeTokens()

  regions.forEach((region) => {
    const el = document.getElementById(`sparkline-${region.id}`)
    if (!el) return

    const options = {
      series: [{ name: region.name, data: region.sparkline || [] }],
      chart: {
        type: "area",
        height: 54,
        sparkline: { enabled: true },
        background: "transparent",
      },
      theme: { mode },
      colors: [region.color || "#4f46e5"],
      stroke: { curve: "smooth", width: 2 },
      fill: {
        type: "gradient",
        gradient: {
          shadeIntensity: 0.4,
          opacityFrom: 0.35,
          opacityTo: 0.02,
        },
      },
      tooltip: {
        theme: mode,
        fixed: { enabled: false },
        x: { show: false },
        y: {
          title: { formatter: () => `${region.name}: ` },
        },
      },
    }

    const chart = new window.ApexCharts(el, options)
    chart.render()
    chartRegistry.set(`region-${region.id}`, chart)
  })
}

/**
 * Syncs all active ApexCharts instances when the user toggles Light/Dark mode.
 */
export function syncChartsTheme() {
  const { mode, textColor, gridColor } = getThemeTokens()

  chartRegistry.forEach((chart, key) => {
    if (key === "revenue") {
      chart.updateOptions(
        {
          theme: { mode },
          xaxis: { labels: { style: { colors: textColor } } },
          yaxis: { labels: { style: { colors: textColor } } },
          grid: { borderColor: gridColor },
          legend: { labels: { colors: textColor } },
          tooltip: { theme: mode },
        },
        false,
        false
      )
    } else if (key === "channels") {
      chart.updateOptions(
        {
          theme: { mode },
          legend: { labels: { colors: textColor } },
          tooltip: { theme: mode },
        },
        false,
        false
      )
    } else {
      chart.updateOptions({ theme: { mode }, tooltip: { theme: mode } }, false, false)
    }
  })
}
