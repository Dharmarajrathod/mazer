/**
 * Data Service for PulseOps Dashboard
 * Handles asynchronous JSON fetching, schema validation, and graceful error reporting.
 */

const DEFAULT_DATA_URL = "assets/static/data/dashboard-data.json"

/**
 * Fetches and validates dashboard data from the configured JSON source.
 * @param {Object} [options]
 * @param {string} [options.url] - Override data endpoint URL.
 * @param {boolean} [options.simulateError] - Trigger a simulated network error for fallback testing.
 * @returns {Promise<Object>} Parsed dashboard dataset.
 */
export async function fetchDashboardData({
  url = DEFAULT_DATA_URL,
  simulateError = false,
} = {}) {
  try {
    if (simulateError) {
      throw new Error("Simulated API outage (HTTP 503 Service Unavailable)")
    }

    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    })

    if (!response.ok) {
      throw new Error(
        `Failed to load dashboard data (HTTP ${response.status} ${response.statusText})`
      )
    }

    const payload = await response.json()
    validateDashboardSchema(payload)
    return payload
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? error.message
        : "Unexpected error while loading dashboard data."
    )
  }
}

/**
 * Basic structural guard to catch malformed payloads early.
 * @param {unknown} payload
 */
function validateDashboardSchema(payload) {
  if (!payload || typeof payload !== "object") {
    throw new Error("Dashboard payload is empty or invalid JSON.")
  }
  if (!payload.periods || typeof payload.periods !== "object") {
    throw new Error("Dashboard payload is missing the 'periods' collection.")
  }
}
