/* empty css   *//* empty css        *//* empty css                 */(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))s(o);new MutationObserver(o=>{for(const n of o)if(n.type==="childList")for(const i of n.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&s(i)}).observe(document,{childList:!0,subtree:!0});function a(o){const n={};return o.integrity&&(n.integrity=o.integrity),o.referrerPolicy&&(n.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?n.credentials="include":o.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function s(o){if(o.ep)return;o.ep=!0;const n=a(o);fetch(o.href,n)}})();const T="assets/static/data/dashboard-data.json";async function A({url:e=T,simulateError:t=!1}={}){try{if(t)throw new Error("Simulated API outage (HTTP 503 Service Unavailable)");const a=await fetch(e,{headers:{Accept:"application/json"},cache:"no-store"});if(!a.ok)throw new Error(`Failed to load dashboard data (HTTP ${a.status} ${a.statusText})`);const s=await a.json();return I(s),s}catch(a){throw new Error(a instanceof Error?a.message:"Unexpected error while loading dashboard data.")}}function I(e){if(!e||typeof e!="object")throw new Error("Dashboard payload is empty or invalid JSON.");if(!e.periods||typeof e.periods!="object")throw new Error("Dashboard payload is missing the 'periods' collection.")}const u=new Map;function M(){return document.documentElement.getAttribute("data-bs-theme")==="dark"}function b(){const e=M();return{mode:e?"dark":"light",textColor:e?"#cbd5e1":"#64748b",gridColor:e?"rgba(148, 163, 184, 0.14)":"rgba(148, 163, 184, 0.22)"}}function y(){if(typeof window.ApexCharts>"u")throw new Error("ApexCharts library is not loaded.")}function w(e){const t=u.get(e);t&&(t.destroy(),u.delete(e))}function H(e,t){if(!e||!t)return;y();const{mode:a,textColor:s,gridColor:o}=b(),n={chart:{type:"bar",height:310,toolbar:{show:!1},fontFamily:"Nunito, sans-serif",background:"transparent"},theme:{mode:a},colors:["#4f46e5","#0ea5e9"],plotOptions:{bar:{borderRadius:6,columnWidth:"46%"}},dataLabels:{enabled:!1},stroke:{show:!0,width:2,colors:["transparent"]},series:[{name:"Recurring Revenue ($k)",data:t.revenue||[]},{name:"Ops & Cloud Spend ($k)",data:t.cost||[]}],xaxis:{categories:t.categories||[],axisBorder:{show:!1},axisTicks:{show:!1},labels:{style:{colors:s}}},yaxis:{labels:{style:{colors:s},formatter:p=>`$${p}k`}},grid:{borderColor:o,strokeDashArray:4},legend:{position:"top",horizontalAlign:"right",labels:{colors:s}},tooltip:{theme:a,y:{formatter:p=>`$${p}k`}}};w("revenue"),e.innerHTML="";const i=new window.ApexCharts(e,n);i.render(),u.set("revenue",i)}function P(e,t){if(!e||!t)return;y();const{mode:a,textColor:s}=b(),o={chart:{type:"donut",height:285,fontFamily:"Nunito, sans-serif",background:"transparent"},theme:{mode:a},series:t.series||[],labels:t.labels||[],colors:["#4f46e5","#0ea5e9","#10b981","#f59e0b"],stroke:{show:!1},legend:{position:"bottom",labels:{colors:s}},dataLabels:{enabled:!0,formatter:i=>`${Math.round(i)}%`},plotOptions:{pie:{donut:{size:"62%",labels:{show:!0,total:{show:!0,label:"Share",color:s,formatter:()=>"100%"}}}}},tooltip:{theme:a,y:{formatter:i=>`${i}%`}}};w("channels"),e.innerHTML="";const n=new window.ApexCharts(e,o);n.render(),u.set("channels",n)}function F(e=[]){y();for(const a of Array.from(u.keys()))a.startsWith("region-")&&w(a);const{mode:t}=b();e.forEach(a=>{const s=document.getElementById(`sparkline-${a.id}`);if(!s)return;const o={series:[{name:a.name,data:a.sparkline||[]}],chart:{type:"area",height:54,sparkline:{enabled:!0},background:"transparent"},theme:{mode:t},colors:[a.color||"#4f46e5"],stroke:{curve:"smooth",width:2},fill:{type:"gradient",gradient:{shadeIntensity:.4,opacityFrom:.35,opacityTo:.02}},tooltip:{theme:t,fixed:{enabled:!1},x:{show:!1},y:{title:{formatter:()=>`${a.name}: `}}}},n=new window.ApexCharts(s,o);n.render(),u.set(`region-${a.id}`,n)})}function O(){const{mode:e,textColor:t,gridColor:a}=b();u.forEach((s,o)=>{o==="revenue"?s.updateOptions({theme:{mode:e},xaxis:{labels:{style:{colors:t}}},yaxis:{labels:{style:{colors:t}}},grid:{borderColor:a},legend:{labels:{colors:t}},tooltip:{theme:e}},!1,!1):o==="channels"?s.updateOptions({theme:{mode:e},legend:{labels:{colors:t}},tooltip:{theme:e}},!1,!1):s.updateOptions({theme:{mode:e},tooltip:{theme:e}},!1,!1)})}let c=null;function l(e){return String(e!=null?e:"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function C(e,t=[]){if(e){if(!t.length){e.innerHTML=`
      <div class="col-12">
        <div class="card ops-card">
          <div class="ops-empty-state">
            <i class="bi bi-bar-chart"></i>
            <p class="mb-0">No KPI metrics available for this period.</p>
          </div>
        </div>
      </div>`;return}e.innerHTML=t.map(a=>{const s=a.trend==="up",o=s?"bi-arrow-up-right":"bi-arrow-down-right",n=s?"is-up":"is-down";return`
        <div class="col-12 col-sm-6 col-lg-3">
          <div class="card ops-kpi-card">
            <div class="card-body p-4">
              <div class="d-flex align-items-start justify-content-between mb-3">
                <div class="ops-kpi-icon ${l(a.accent||"accent-indigo")}">
                  <i class="bi ${l(a.icon||"bi-activity")}"></i>
                </div>
                <span class="ops-trend-pill ${n}">
                  <i class="bi ${o}"></i>
                  ${l(a.delta)}
                </span>
              </div>
              <p class="text-muted small fw-semibold mb-1">${l(a.label)}</p>
              <h4 class="fw-extrabold mb-0">${l(a.value)}</h4>
            </div>
          </div>
        </div>`}).join("")}}function k(e,t=[]){if(e){if(!t.length){e.innerHTML=`
      <div class="ops-empty-state">
        <i class="bi bi-globe"></i>
        <p class="mb-0">No regional traffic data found.</p>
      </div>`;return}e.innerHTML=t.map(a=>`
      <div class="ops-region-row">
        <div class="d-flex align-items-center justify-content-between mb-1">
          <div class="d-flex align-items-center gap-2">
            <span class="rounded-circle d-inline-block" style="width: 10px; height: 10px; background: ${l(a.color)};"></span>
            <span class="fw-semibold">${l(a.name)}</span>
          </div>
          <div class="text-end">
            <span class="fw-bold me-1">${l(a.users)}</span>
            <span class="small text-success fw-semibold">${l(a.delta)}</span>
          </div>
        </div>
        <div id="sparkline-${l(a.id)}"></div>
      </div>`).join("")}}function D(e){switch(e){case"Paid":return"bg-light-success text-success";case"Pending":return"bg-light-warning text-warning";case"Past Due":return"bg-light-danger text-danger";default:return"bg-light-secondary text-secondary"}}function j(e){const t=()=>{var i;const n=(i=e.wrapper)==null?void 0:i.querySelector(".dataTable-selector");n&&!n.classList.contains("form-select")&&n.classList.add("form-select","form-select-sm","d-inline-block","w-auto")},a=()=>{var i;const n=(i=e.wrapper)==null?void 0:i.querySelector(".dataTable-input");n&&!n.classList.contains("form-control")&&(n.classList.add("form-control","form-control-sm"),n.setAttribute("placeholder","Search subscriptions..."))},s=()=>{var m,f,L;(((m=e.wrapper)==null?void 0:m.querySelectorAll("ul.dataTable-pagination-list"))||[]).forEach(g=>g.classList.add("pagination","pagination-primary","mb-0")),(((f=e.wrapper)==null?void 0:f.querySelectorAll("ul.dataTable-pagination-list li"))||[]).forEach(g=>g.classList.add("page-item")),(((L=e.wrapper)==null?void 0:L.querySelectorAll("ul.dataTable-pagination-list li a"))||[]).forEach(g=>g.classList.add("page-link"))},o=()=>{t(),a(),s()};e.on("datatable.init",o),e.on("datatable.update",s),e.on("datatable.sort",s),e.on("datatable.page",s),o()}function x(e,t=[],a="all"){if(!e)return;c&&(c.destroy(),c=null);const s=a==="all"?t:t.filter(i=>i.status===a);if(!s.length){e.innerHTML=`
      <div class="ops-empty-state">
        <i class="bi bi-inbox"></i>
        <h6 class="fw-bold mb-1">No matching subscriptions</h6>
        <p class="small mb-0">There are no <strong>${l(a)}</strong> invoices in this timeframe.</p>
      </div>`;return}const o=s.map(i=>`
      <tr>
        <td class="fw-semibold text-nowrap">${l(i.id)}</td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <div class="avatar avatar-sm">
              <img src="${l(i.avatar)}" alt="${l(i.customer)}">
            </div>
            <div>
              <div class="fw-semibold lh-sm">${l(i.customer)}</div>
              <div class="text-muted small">${l(i.company)}</div>
            </div>
          </div>
        </td>
        <td><span class="badge bg-light-primary text-primary">${l(i.plan)}</span></td>
        <td class="fw-bold text-nowrap">${l(i.amount)}</td>
        <td><span class="badge ${D(i.status)}">${l(i.status)}</span></td>
        <td class="text-muted small text-nowrap">${l(i.date)}</td>
      </tr>`).join("");e.innerHTML=`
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
        <tbody>${o}</tbody>
      </table>
    </div>`;const n=e.querySelector("#subscriptions-table");n&&typeof window.simpleDatatables<"u"&&(c=new window.simpleDatatables.DataTable(n,{searchable:!0,fixedHeight:!1,perPage:6,perPageSelect:[6,10,20]}),j(c))}function N(e,t){!e||!t||(e.innerHTML=`
    <div class="d-flex align-items-center gap-3 mb-3">
      <div class="avatar avatar-lg flex-shrink-0">
        <img src="${l(t.avatar)}" alt="${l(t.name)}">
        ${t.online?'<span class="avatar-status bg-success"></span>':""}
      </div>
      <div class="min-w-0 flex-grow-1">
        <h5 class="fw-bold mb-0 text-truncate">${l(t.name)}</h5>
        <p class="text-muted small mb-0 text-truncate">${l(t.role)}</p>
      </div>
    </div>
    <div class="d-flex align-items-center justify-content-between pt-2 border-top border-secondary border-opacity-10">
      <span class="badge bg-light-success text-success small text-truncate mw-100">${l(t.handle)}</span>
    </div>`)}function $(e,t,a=[]){if(t&&(t.textContent=String(a.length)),!!e){if(!a.length){e.innerHTML=`
      <div class="ops-empty-state">
        <i class="bi bi-bell-slash"></i>
        <p class="small mb-0">No operational events recorded for this period.</p>
      </div>`;return}e.innerHTML=a.map(s=>`
      <div class="ops-activity-item">
        <div class="avatar avatar-md flex-shrink-0">
          <img src="${l(s.avatar)}" alt="${l(s.actor)}">
        </div>
        <div class="flex-grow-1 min-w-0">
          <div class="d-flex align-items-center justify-content-between gap-2 mb-1">
            <span class="fw-bold small text-truncate">${l(s.actor)}</span>
            <span class="text-muted" style="font-size: 0.72rem;">${l(s.time)}</span>
          </div>
          <p class="small text-muted mb-1 lh-sm">${l(s.action)}</p>
          <span class="badge ${l(s.badgeClass||"bg-light-primary text-primary")}" style="font-size: 0.68rem;">${l(s.badge)}</span>
        </div>
      </div>`).join("")}}function q({kpiContainer:e,regionalContainer:t,tableWrapper:a,activityContainer:s}){e&&(e.innerHTML=Array.from({length:4}).map(()=>`
        <div class="col-12 col-sm-6 col-lg-3">
          <div class="card ops-kpi-card">
            <div class="card-body p-4">
              <div class="ops-skeleton mb-3" style="height: 18px; width: 60%;"></div>
              <div class="ops-skeleton mb-2" style="height: 28px; width: 80%;"></div>
              <div class="ops-skeleton" style="height: 14px; width: 45%;"></div>
            </div>
          </div>
        </div>`).join("")),t&&(t.innerHTML=`
      <div class="ops-skeleton mb-3" style="height: 76px;"></div>
      <div class="ops-skeleton mb-3" style="height: 76px;"></div>
      <div class="ops-skeleton" style="height: 76px;"></div>`),a&&(c&&(c.destroy(),c=null),a.innerHTML=`
      <div class="ops-skeleton mb-2" style="height: 38px;"></div>
      <div class="ops-skeleton mb-2" style="height: 38px;"></div>
      <div class="ops-skeleton mb-2" style="height: 38px;"></div>`),s&&(s.innerHTML=`
      <div class="p-4">
        <div class="ops-skeleton mb-3" style="height: 44px;"></div>
        <div class="ops-skeleton mb-3" style="height: 44px;"></div>
      </div>`)}function E(e,t,a){e&&(a?(e.classList.remove("d-none"),e.classList.add("d-flex"),t&&(t.textContent=a)):(e.classList.add("d-none"),e.classList.remove("d-flex")))}const d={data:null,period:"30d",statusFilter:"all",isLoading:!1},r={workspaceLabel:document.getElementById("workspace-name-label"),lastUpdatedLabel:document.getElementById("last-updated-label"),dataSyncBadge:document.getElementById("data-sync-badge"),timeframeSelect:document.getElementById("timeframe-select"),refreshBtn:document.getElementById("refresh-data-btn"),simulateErrorBtn:document.getElementById("simulate-error-btn"),retryBtn:document.getElementById("retry-fetch-btn"),errorBanner:document.getElementById("dashboard-error-banner"),errorMessage:document.getElementById("dashboard-error-message"),kpiContainer:document.getElementById("kpi-cards-container"),revenueChartEl:document.getElementById("chart-revenue-overview"),revenueSubtitle:document.getElementById("revenue-chart-subtitle"),revenuePeriodBadge:document.getElementById("revenue-period-badge"),regionalContainer:document.getElementById("regional-metrics-container"),tableWrapper:document.getElementById("subscriptions-table-wrapper"),teamLeadCard:document.getElementById("team-lead-card"),channelChartEl:document.getElementById("chart-channel-split"),activityContainer:document.getElementById("activity-feed-container"),activityCountBadge:document.getElementById("activity-count-badge"),statusFilterButtons:document.querySelectorAll(".status-filter-btn")};function v(e,t){!r.dataSyncBadge||!r.lastUpdatedLabel||(r.lastUpdatedLabel.textContent=t,r.dataSyncBadge.classList.remove("bg-light-primary","text-primary","bg-light-danger","text-danger","bg-light-warning","text-warning"),e==="error"?r.dataSyncBadge.classList.add("bg-light-danger","text-danger"):e==="loading"?r.dataSyncBadge.classList.add("bg-light-warning","text-warning"):r.dataSyncBadge.classList.add("bg-light-primary","text-primary"))}function S(){if(!d.data)return;const e=d.data.periods[d.period];e&&(r.revenueSubtitle&&e.subtitle&&(r.revenueSubtitle.textContent=e.subtitle),r.revenuePeriodBadge&&e.label&&(r.revenuePeriodBadge.textContent=e.label),C(r.kpiContainer,e.kpis),H(r.revenueChartEl,e.revenueSeries),P(r.channelChartEl,e.channelSplit),k(r.regionalContainer,e.regions),F(e.regions),x(r.tableWrapper,e.transactions,d.statusFilter),$(r.activityContainer,r.activityCountBadge,e.activities))}async function h({simulateError:e=!1}={}){var t,a;if(!d.isLoading){d.isLoading=!0,E(r.errorBanner,r.errorMessage,null),v("loading","Syncing data..."),r.refreshBtn&&(r.refreshBtn.disabled=!0),q({kpiContainer:r.kpiContainer,regionalContainer:r.regionalContainer,tableWrapper:r.tableWrapper,activityContainer:r.activityContainer});try{const s=await A({simulateError:e});d.data=s,r.workspaceLabel&&((t=s.meta)!=null&&t.workspace)&&(r.workspaceLabel.textContent=s.meta.workspace),v("ok",`Synced · ${((a=s.meta)==null?void 0:a.lastUpdated)||"Just now"}`),N(r.teamLeadCard,s.teamLead),S()}catch(s){v("error","Sync Failed"),E(r.errorBanner,r.errorMessage,s.message),C(r.kpiContainer,[]),k(r.regionalContainer,[]),x(r.tableWrapper,[],d.statusFilter),$(r.activityContainer,r.activityCountBadge,[])}finally{d.isLoading=!1,r.refreshBtn&&(r.refreshBtn.disabled=!1)}}}function U(e){r.statusFilterButtons.forEach(t=>{const a=t.dataset.status===e;t.classList.toggle("active",a),t.classList.toggle("btn-primary",a),t.classList.toggle("btn-outline-secondary",!a)})}function R(){var t,a,s,o;(t=r.timeframeSelect)==null||t.addEventListener("change",n=>{d.period=n.target.value,S()}),(a=r.refreshBtn)==null||a.addEventListener("click",()=>{h({simulateError:!1})}),(s=r.simulateErrorBtn)==null||s.addEventListener("click",()=>{h({simulateError:!0})}),(o=r.retryBtn)==null||o.addEventListener("click",()=>{h({simulateError:!1})}),r.statusFilterButtons.forEach(n=>{n.addEventListener("click",()=>{var m,f;const i=n.dataset.status||"all";d.statusFilter=i,U(i);const p=(f=(m=d.data)==null?void 0:m.periods)==null?void 0:f[d.period];p&&x(r.tableWrapper,p.transactions,d.statusFilter)})}),new MutationObserver(n=>{for(const i of n)i.attributeName==="data-bs-theme"&&O()}).observe(document.documentElement,{attributes:!0,attributeFilter:["data-bs-theme"]})}function B(){R(),h({simulateError:!1})}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",B):B();
