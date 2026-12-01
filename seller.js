const sellerUi = {
  orders: [],
  ordersLoading: false,
  ordersError: null,
  orderStatus: "all",
  page: 1,
  pageSize: 20,
  total: 0,
  summary: {},
  activeOrder: null,
  activeOrderId: null,
  detailLoading: false,
  detailError: null,
  activeTab: "orders",
  balance: null,
  balanceLoading: false,
  balanceError: null,
  ledger: [],
  ledgerLoading: false,
  ledgerError: null,
  ledgerPage: 1,
  ledgerPageSize: 20,
  ledgerTotal: 0,
  payoutAccount: null,
  payoutAccountLoading: false,
  payoutAccountError: null,
  financeSaving: false,
  payoutRefreshTimer: null,
  listingStats: null,
  listingStatsLoading: false,
  listingStatsError: null,
  listingEditorId: null,
  listingSaving: false,
  csvExporting: null,
};

function sellerEsc(value) {
  return escapeHtml(value == null ? "" : value);
}

function sellerMoney(value) {
  return `${Number(value || 0).toLocaleString("vi-VN")}đ`;
}

function sellerDate(value, withTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", withTime
    ? { dateStyle: "short", timeStyle: "short" }
    : { dateStyle: "medium" }).format(date);
}

function sellerStatusLabel(order) {
  if (order.order_status === "pending_payment") return "Chờ thanh toán";
  const status = order.shipment ? order.shipment.status : order.order_status;
  const labels = {
    pending_confirmation: "Chờ xác nhận",
    preparing: "Chờ bàn giao",
    shipping: "Đang giao",
    out_for_delivery: "Đang giao",
    delivered: "Đã giao",
    completed: "Hoàn tất",
    cancelled: "Đã hủy",
  };
  return labels[status] || "Đang xử lý";
}

function sellerStatusClass(order) {
  if (order.order_status === "pending_payment") return "seller-status seller-status-wait";
  const status = order.shipment ? order.shipment.status : order.order_status;
  if (status === "pending_confirmation") return "seller-status seller-status-wait";
  if (status === "preparing") return "seller-status seller-status-prepare";
  if (["shipping", "out_for_delivery"].includes(status)) return "seller-status seller-status-transit";
  if (["delivered", "completed"].includes(status)) return "seller-status seller-status-done";
  return "seller-status";
}

function sellerOrderPrice(order) {
  return (order.items || []).reduce((total, item) => total + Number(item.price_vnd || 0), 0);
}

function sellerOrdersMarkup() {
  return `
    <section id="section-seller" class="hidden max-w-6xl mx-auto space-y-6 seller-center">
      <header class="seller-center-header">
        <div>
          <span class="seller-eyebrow">SELLER CENTER</span>
          <h2>Đơn bán</h2>
          <p>Quản lý đơn hàng, bàn giao vận chuyển và tin bán của bạn.</p>
        </div>
      </header>
      <nav class="seller-center-tabs" aria-label="Mục quản lý người bán">
        <button type="button" class="seller-center-tab is-active" data-seller-tab="orders" aria-pressed="true">Đơn hàng</button>
        <button type="button" class="seller-center-tab" data-seller-tab="revenue" aria-pressed="false">Doanh thu &amp; đối soát</button>
        <button type="button" class="seller-center-tab" data-seller-tab="listings" aria-pressed="false">Thống kê &amp; tin bán</button>
      </nav>
      <div id="seller-panel-orders" class="seller-panel" data-seller-panel="orders">
        <div class="seller-order-stats" aria-label="Tổng quan đơn bán">
          <article class="seller-surface seller-stat"><span>Chờ xác nhận</span><strong id="seller-order-pending-count">0</strong></article>
          <article class="seller-surface seller-stat"><span>Chờ bàn giao</span><strong id="seller-order-prepare-count">0</strong></article>
          <article class="seller-surface seller-stat"><span>Đang giao</span><strong id="seller-order-transit-count">0</strong></article>
          <article class="seller-surface seller-stat"><span>Hoàn tất tháng này</span><strong id="seller-order-completed-count">0</strong></article>
        </div>
        <div class="seller-order-toolbar">
          <div class="seller-order-filters" role="group" aria-label="Lọc đơn bán">
            <button type="button" class="seller-filter is-active" data-order-filter="all">Tất cả</button>
            <button type="button" class="seller-filter" data-order-filter="pending_confirmation">Chờ xác nhận</button>
            <button type="button" class="seller-filter" data-order-filter="preparing">Chờ bàn giao</button>
            <button type="button" class="seller-filter" data-order-filter="in_transit">Đang giao</button>
            <button type="button" class="seller-filter" data-order-filter="completed">Hoàn tất</button>
          </div>
          <span id="seller-order-total" class="seller-order-total" aria-live="polite"></span>
          <button type="button" class="seller-secondary-button" data-seller-export="orders">Xuất CSV đơn hàng</button>
        </div>
        <div id="seller-orders-list" aria-live="polite"></div>
        <div id="seller-orders-pagination" class="seller-pagination"></div>
        <div id="seller-order-detail" class="seller-order-detail" hidden></div>
      </div>
      <div id="seller-panel-revenue" class="seller-panel" data-seller-panel="revenue" hidden>
        <div class="seller-simulation-banner" role="note">
          <strong>Môi trường mô phỏng</strong>
          <span>Thanh toán và rút tiền chỉ để minh họa, không có giao dịch tiền thật.</span>
        </div>
        <div class="seller-order-stats seller-balance-stats" aria-label="Tổng quan số dư">
          <article class="seller-surface seller-stat"><span>Số dư khả dụng</span><strong id="seller-available-balance">—</strong></article>
          <article class="seller-surface seller-stat"><span>Đang xử lý rút</span><strong id="seller-processing-balance">—</strong></article>
          <article class="seller-surface seller-stat"><span>Đã rút</span><strong id="seller-withdrawn-balance">—</strong></article>
        </div>
        <div id="seller-balance-state" aria-live="polite"></div>
        <div class="seller-finance-grid">
          <section class="seller-surface seller-finance-card">
            <h3>Tài khoản nhận tiền</h3>
            <p class="seller-muted">Chỉ dùng thông tin giả. API chỉ hiển thị 4 số cuối.</p>
            <div id="seller-payout-account-state" aria-live="polite"></div>
            <form id="seller-payout-account-form" class="seller-finance-form">
              <label for="seller-bank-name">Tên ngân hàng</label>
              <input id="seller-bank-name" name="bank_name" type="text" maxlength="80" required placeholder="Ví dụ: Ngân hàng Mô phỏng" />
              <label for="seller-bank-account-number">Số tài khoản giả</label>
              <input id="seller-bank-account-number" name="account_number" type="text" inputmode="numeric" autocomplete="off" maxlength="20" required placeholder="6–20 chữ số" />
              <label for="seller-bank-account-name">Tên chủ tài khoản</label>
              <input id="seller-bank-account-name" name="account_name" type="text" maxlength="100" required placeholder="NGUYEN VAN A" />
              <button type="submit" class="seller-primary-button">Lưu tài khoản giả</button>
            </form>
          </section>
          <section class="seller-surface seller-finance-card">
            <h3>Rút tiền mô phỏng</h3>
            <p class="seller-muted">Yêu cầu sẽ ở trạng thái đang xử lý rồi tự chuyển thành đã thanh toán sau vài giây.</p>
            <form id="seller-payout-form" class="seller-finance-form">
              <label for="seller-payout-amount">Số tiền muốn rút</label>
              <input id="seller-payout-amount" name="amount_vnd" type="number" min="1" step="1" required placeholder="Nhập số tiền lớn hơn 0" />
              <button type="submit" class="seller-primary-button">Tạo yêu cầu rút</button>
            </form>
            <p id="seller-payout-help" class="seller-action-note">Không có hạn mức rút tối thiểu; số tiền không được vượt số dư khả dụng.</p>
          </section>
        </div>
        <section class="seller-surface seller-ledger-section">
          <div class="seller-ledger-heading">
            <div><h3>Sổ giao dịch</h3><p class="seller-muted">Bán hàng, phí sàn, hoàn tiền và rút tiền.</p></div>
            <div class="seller-toolbar-actions">
              <button type="button" class="seller-secondary-button" data-seller-export="ledger">Xuất CSV sổ giao dịch</button>
              <button type="button" class="seller-secondary-button" data-finance-action="retry">Làm mới</button>
            </div>
          </div>
          <div id="seller-ledger-list" aria-live="polite"></div>
          <div id="seller-ledger-pagination" class="seller-pagination"></div>
        </div>
      </div>
      <div id="seller-panel-listings" class="seller-panel" data-seller-panel="listings" hidden>
        <div class="seller-order-stats seller-listing-stats" aria-label="Thống kê người bán">
          <article class="seller-surface seller-stat"><span>Doanh thu 30 ngày</span><strong id="seller-stats-revenue">—</strong></article>
          <article class="seller-surface seller-stat"><span>Đơn hoàn tất</span><strong id="seller-stats-completed">—</strong></article>
          <article class="seller-surface seller-stat"><span>Tỷ lệ khiếu nại</span><strong id="seller-stats-complaints">—</strong></article>
          <article class="seller-surface seller-stat"><span>Điểm uy tín</span><strong id="seller-stats-reputation">—</strong><small id="seller-stats-level"></small></article>
        </div>
        <div id="seller-listing-stats-state" aria-live="polite"></div>
        <div class="seller-listing-toolbar">
          <div class="seller-listing-filters" role="group" aria-label="Lọc tin bán">
            <button type="button" data-seller-filter="available" class="seller-listing-filter">Đang bán</button>
            <button type="button" data-seller-filter="sold" class="seller-listing-filter">Đã bán</button>
            <button type="button" data-seller-filter="cancelled" class="seller-listing-filter">Đã hủy</button>
          </div>
          <button type="button" class="seller-secondary-button" data-seller-export="listings">Xuất CSV tin bán</button>
        </div>
        <div id="seller-listing-editor" class="seller-listing-editor" hidden></div>
        <div id="seller-listings-content" class="seller-listings-content" aria-live="polite"></div>
        <section class="seller-complaints">
          <div>
            <h3>Khiếu nại nhận được</h3>
            <p>Phản hồi khách hàng trong hồ sơ khiếu nại.</p>
          </div>
          <div id="seller-complaints-content" aria-live="polite"></div>
        </section>
      </div>
    </section>`;
}

function mountSellerCenter() {
  const oldSection = document.getElementById("section-seller");
  if (!oldSection) return;
  const holder = document.createElement("div");
  holder.innerHTML = sellerOrdersMarkup();
  oldSection.replaceWith(holder.firstElementChild);
  const section = document.getElementById("section-seller");
  section.addEventListener("click", handleSellerCenterClick);
  section.addEventListener("submit", handleSellerCenterSubmit);
  section.addEventListener("input", handleSellerListingPreviewInput);
}

function sellerSetFormBusy(form, busy, label = "Đang xử lý…") {
  if (!form) return;
  form.setAttribute("aria-busy", String(busy));
  const submit = form.querySelector('button[type="submit"]');
  if (busy && submit && !submit.dataset.sellerIdleLabel) {
    submit.dataset.sellerIdleLabel = submit.textContent;
  }
  form.querySelectorAll("button, input, textarea, select").forEach((control) => {
    if (busy) {
      control.dataset.sellerWasDisabled = control.disabled ? "true" : "false";
      control.disabled = true;
    } else if (control.dataset.sellerWasDisabled !== "true") {
      control.disabled = false;
    }
    delete control.dataset.sellerWasDisabled;
  });
  if (submit) submit.textContent = busy ? label : submit.dataset.sellerIdleLabel || submit.textContent;
}

function handleSellerCenterClick(event) {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.sellerTab) {
    setSellerCenterTab(button.dataset.sellerTab);
  } else if (button.dataset.sellerExport) {
    downloadSellerCsv(button.dataset.sellerExport);
  } else if (button.dataset.orderFilter) {
    sellerUi.orderStatus = button.dataset.orderFilter;
    sellerUi.page = 1;
    renderSellerOrderFilters();
    loadSellerOrders();
  } else if (button.dataset.sellerFilter) {
    setSellerListingFilter(button.dataset.sellerFilter);
  } else if (button.dataset.sellerAction === "retry") {
    if (sellerUi.activeOrderId) openSellerOrder(sellerUi.activeOrderId);
    else loadSellerOrders();
  } else if (button.dataset.sellerAction === "detail") {
    openSellerOrder(button.dataset.orderId);
  } else if (button.dataset.sellerAction === "back") {
    closeSellerOrder();
  } else if (button.dataset.sellerAction === "confirm") {
    confirmSellerOrder(button.dataset.orderId);
  } else if (button.dataset.sellerAction === "ship") {
    submitSellerShipment(button.dataset.orderId);
  } else if (button.dataset.sellerAction === "previous-page") {
    sellerUi.page = Math.max(1, sellerUi.page - 1);
    loadSellerOrders();
  } else if (button.dataset.sellerAction === "next-page") {
    sellerUi.page += 1;
    loadSellerOrders();
  } else if (button.dataset.sellerAction === "new-listing") {
    switchTab("sell");
  } else if (button.dataset.sellerAction === "view-listings") {
    setSellerCenterTab("listings");
  } else if (button.dataset.sellerAction === "retry-listings") {
    loadSellerListings();
    loadSellerStats();
  } else if (button.dataset.listingAction === "edit") {
    openSellerListingEditor(button.dataset.listingId);
  } else if (button.dataset.listingAction === "close-editor") {
    closeSellerListingEditor();
  } else if (button.dataset.listingAction === "cancel") {
    cancelSellerListing(button.dataset.listingId);
  } else if (button.dataset.listingAction === "relist") {
    relistSellerListing(button.dataset.listingId);
  } else if (button.dataset.listingAction === "view-order") {
    viewSellerListingOrder(button.dataset.orderId);
  } else if (button.dataset.financeAction === "retry") {
    loadSellerRevenue();
  } else if (button.dataset.financePage) {
    sellerUi.ledgerPage = Math.max(1, sellerUi.ledgerPage + Number(button.dataset.financePage));
    loadSellerRevenue();
  }
}

function handleSellerCenterSubmit(event) {
  if (event.target.id === "seller-payout-account-form") {
    event.preventDefault();
    saveSellerPayoutAccount(event.target);
  } else if (event.target.id === "seller-payout-form") {
    event.preventDefault();
    createSellerPayout(event.target);
  } else if (event.target.id === "seller-listing-edit-form") {
    event.preventDefault();
    saveSellerListing(event.target);
  }
}

function setSellerCenterTab(tab) {
  if (!["orders", "revenue", "listings"].includes(tab)) return;
  if (tab !== "revenue" && sellerUi.payoutRefreshTimer) {
    clearTimeout(sellerUi.payoutRefreshTimer);
    sellerUi.payoutRefreshTimer = null;
  }
  sellerUi.activeTab = tab;
  document.querySelectorAll(".seller-center-tab").forEach((button) => {
    const active = button.dataset.sellerTab === tab;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  document.querySelectorAll("[data-seller-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.sellerPanel !== tab;
  });
  if (tab === "orders") loadSellerOrders();
  if (tab === "revenue") loadSellerRevenue();
  if (tab === "listings") {
    loadSellerListings();
    loadSellerStats();
    loadSellerComplaints();
  }
}

async function loadSellerRevenue() {
  const panel = document.getElementById("seller-panel-revenue");
  if (!panel || sellerUi.activeTab !== "revenue") return;
  if (sellerUi.payoutRefreshTimer) {
    clearTimeout(sellerUi.payoutRefreshTimer);
    sellerUi.payoutRefreshTimer = null;
  }
  const unavailableMessage = !state.token || !state.user
    ? "Vui lòng đăng nhập để xem doanh thu người bán."
    : isLocalAuthToken(state.token)
      ? "Doanh thu và rút tiền cần kết nối máy chủ; dữ liệu offline không được giả lập."
      : null;
  if (unavailableMessage) {
    sellerUi.balance = null;
    sellerUi.balanceError = unavailableMessage;
    sellerUi.ledger = [];
    sellerUi.ledgerError = unavailableMessage;
    sellerUi.payoutAccount = null;
    sellerUi.payoutAccountError = unavailableMessage;
    sellerUi.balanceLoading = false;
    sellerUi.ledgerLoading = false;
    sellerUi.payoutAccountLoading = false;
    renderSellerRevenue();
    return;
  }
  sellerUi.balanceLoading = true;
  sellerUi.ledgerLoading = true;
  sellerUi.payoutAccountLoading = true;
  sellerUi.balanceError = null;
  sellerUi.ledgerError = null;
  sellerUi.payoutAccountError = null;
  renderSellerRevenue();
  const ledgerParams = new URLSearchParams({
    page: String(sellerUi.ledgerPage),
    page_size: String(sellerUi.ledgerPageSize),
  });
  const results = await Promise.allSettled([
    apiFetch("/api/seller/balance"),
    apiFetch(`/api/seller/ledger?${ledgerParams.toString()}`),
    apiFetch("/api/seller/payout-account"),
  ]);
  const [balanceResult, ledgerResult, accountResult] = results;
  if (balanceResult.status === "fulfilled") {
    sellerUi.balance = balanceResult.value;
    sellerUi.balanceError = null;
  } else {
    sellerUi.balanceError = balanceResult.reason?.message || "Không tải được số dư.";
  }
  if (ledgerResult.status === "fulfilled" && Array.isArray(ledgerResult.value.items)) {
    sellerUi.ledger = ledgerResult.value.items;
    sellerUi.ledgerTotal = Number(ledgerResult.value.total || 0);
    sellerUi.ledgerError = null;
  } else {
    sellerUi.ledgerError = ledgerResult.status === "rejected"
      ? ledgerResult.reason?.message || "Không tải được sổ giao dịch."
      : "Máy chủ trả về sổ giao dịch không hợp lệ.";
  }
  if (accountResult.status === "fulfilled") {
    sellerUi.payoutAccount = accountResult.value;
    sellerUi.payoutAccountError = null;
  } else {
    sellerUi.payoutAccountError = accountResult.reason?.message || "Không tải được tài khoản nhận tiền.";
  }
  sellerUi.balanceLoading = false;
  sellerUi.ledgerLoading = false;
  sellerUi.payoutAccountLoading = false;
  renderSellerRevenue();
  if (Number(sellerUi.balance?.processing_vnd || 0) > 0) {
    sellerUi.payoutRefreshTimer = setTimeout(() => {
      sellerUi.payoutRefreshTimer = null;
      loadSellerRevenue();
    }, 3000);
  }
}

function renderSellerRevenue() {
  const balance = sellerUi.balance;
  const balanceFields = {
    "seller-available-balance": balance?.available_vnd,
    "seller-processing-balance": balance?.processing_vnd,
    "seller-withdrawn-balance": balance?.withdrawn_vnd,
  };
  Object.entries(balanceFields).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) {
      element.textContent = sellerUi.balanceLoading
        ? "…"
        : sellerUi.balance
          ? sellerMoney(value)
          : "—";
    }
  });
  const balanceState = document.getElementById("seller-balance-state");
  if (balanceState) {
    balanceState.innerHTML = sellerUi.balanceLoading
      ? `<div class="seller-loading seller-loading-short" role="status" aria-label="Đang tải số dư"><span></span><span></span><span></span></div>`
      : sellerUi.balanceError
        ? `<div class="seller-state seller-error" role="alert"><p>${sellerEsc(sellerUi.balanceError)}</p><button type="button" class="seller-secondary-button" data-finance-action="retry">Thử lại</button></div>`
        : "";
  }
  const accountState = document.getElementById("seller-payout-account-state");
  if (accountState) {
    accountState.innerHTML = sellerUi.payoutAccountLoading
      ? `<div class="seller-loading seller-loading-short" role="status" aria-label="Đang tải tài khoản nhận tiền"><span></span><span></span><span></span></div>`
      : sellerUi.payoutAccountError
        ? `<div class="seller-state seller-error" role="alert"><p>${sellerEsc(sellerUi.payoutAccountError)}</p><button type="button" class="seller-secondary-button" data-finance-action="retry">Thử lại</button></div>`
        : sellerUi.payoutAccount?.configured
          ? `<dl class="seller-account-summary"><div><dt>Ngân hàng</dt><dd>${sellerEsc(sellerUi.payoutAccount.bank_name)}</dd></div><div><dt>Số tài khoản</dt><dd>${sellerEsc(sellerUi.payoutAccount.account_number_masked)}</dd></div><div><dt>Chủ tài khoản</dt><dd>${sellerEsc(sellerUi.payoutAccount.account_name)}</dd></div></dl>`
          : `<p class="seller-state">Chưa lưu tài khoản nhận tiền giả lập.</p>`;
  }
  const ledger = document.getElementById("seller-ledger-list");
  if (!ledger) return;
  if (sellerUi.ledgerLoading) {
    ledger.innerHTML = `<div class="seller-loading" role="status" aria-label="Đang tải sổ giao dịch"><span></span><span></span><span></span></div>`;
  } else if (sellerUi.ledgerError) {
    ledger.innerHTML = `<div class="seller-state seller-error" role="alert"><p>${sellerEsc(sellerUi.ledgerError)}</p><button type="button" class="seller-primary-button" data-finance-action="retry">Thử lại</button></div>`;
  } else if (!sellerUi.ledger.length) {
    ledger.innerHTML = `<div class="seller-state seller-empty-finance">Chưa có giao dịch. Số dư sẽ được cập nhật khi đơn hàng hoàn tất.</div>`;
  } else {
    const rows = sellerUi.ledger.map((entry) => {
      const amount = Number(entry.amount_vnd || 0);
      const status = entry.type === "payout" && entry.payout_status
        ? `<span class="seller-ledger-status">${entry.payout_status === "paid" ? "Đã thanh toán" : "Đang xử lý"}</span>`
        : "";
      return {
        desktop: `<tr><td><strong>${sellerEsc(entry.title)}</strong>${status}</td><td>${sellerEsc(sellerDate(entry.created_at, true))}</td><td class="${amount < 0 ? "seller-ledger-negative" : "seller-ledger-positive"}">${amount < 0 ? "−" : "+"}${sellerMoney(Math.abs(amount))}</td></tr>`,
        mobile: `<article class="seller-ledger-card"><div><strong>${sellerEsc(entry.title)}</strong>${status}<time>${sellerEsc(sellerDate(entry.created_at, true))}</time></div><strong class="${amount < 0 ? "seller-ledger-negative" : "seller-ledger-positive"}">${amount < 0 ? "−" : "+"}${sellerMoney(Math.abs(amount))}</strong></article>`,
      };
    });
    ledger.innerHTML = `
      <div class="seller-ledger-table-wrap"><table class="seller-ledger-table">
        <thead><tr><th>Giao dịch</th><th>Thời gian</th><th>Số tiền</th></tr></thead>
        <tbody>${rows.map((row) => row.desktop).join("")}</tbody>
      </table></div>
      <div class="seller-ledger-cards">${rows.map((row) => row.mobile).join("")}</div>`;
  }
  const pagination = document.getElementById("seller-ledger-pagination");
  if (pagination) {
    const pageCount = Math.max(1, Math.ceil(sellerUi.ledgerTotal / sellerUi.ledgerPageSize));
    pagination.innerHTML = pageCount > 1
      ? `<button type="button" class="seller-secondary-button" data-finance-page="-1" ${sellerUi.ledgerPage <= 1 ? "disabled" : ""}>Trang trước</button><span>Trang ${sellerUi.ledgerPage} / ${pageCount}</span><button type="button" class="seller-secondary-button" data-finance-page="1" ${sellerUi.ledgerPage >= pageCount ? "disabled" : ""}>Trang sau</button>`
      : "";
  }
}

async function saveSellerPayoutAccount(form) {
  if (sellerUi.financeSaving) return;
  const values = new FormData(form);
  const payload = {
    bank_name: String(values.get("bank_name") || "").trim(),
    account_number: String(values.get("account_number") || "").trim(),
    account_name: String(values.get("account_name") || "").trim(),
  };
  if (!payload.bank_name || payload.bank_name.length > 80) {
    showToast("Vui lòng nhập tên ngân hàng (tối đa 80 ký tự).", "warning");
    form.elements.bank_name.focus();
    return;
  }
  if (!/^\d{6,20}$/.test(payload.account_number)) {
    showToast("Số tài khoản giả phải gồm 6–20 chữ số.", "warning");
    form.elements.account_number.focus();
    return;
  }
  if (!payload.account_name || payload.account_name.length > 100) {
    showToast("Vui lòng nhập tên chủ tài khoản (tối đa 100 ký tự).", "warning");
    form.elements.account_name.focus();
    return;
  }
  sellerUi.financeSaving = true;
  sellerSetFormBusy(form, true, "Đang lưu…");
  try {
    await apiFetch("/api/seller/payout-account", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    form.reset();
    showToast("Đã lưu tài khoản nhận tiền giả lập.", "success");
    await loadSellerRevenue();
  } catch (error) {
    showToast(`Không thể lưu tài khoản nhận tiền: ${error.message}`, "error");
  } finally {
    sellerUi.financeSaving = false;
    sellerSetFormBusy(form, false);
  }
}

async function createSellerPayout(form) {
  if (sellerUi.financeSaving) return;
  const amountVnd = Number(form.elements.amount_vnd.value);
  if (!Number.isSafeInteger(amountVnd) || amountVnd <= 0) {
    showToast("Số tiền rút phải là số nguyên lớn hơn 0.", "warning");
    form.elements.amount_vnd.focus();
    return;
  }
  const available = Number(sellerUi.balance?.available_vnd || 0);
  if (amountVnd > available) {
    showToast("Số tiền rút không được vượt số dư khả dụng.", "warning");
    form.elements.amount_vnd.focus();
    return;
  }
  sellerUi.financeSaving = true;
  sellerSetFormBusy(form, true, "Đang tạo…");
  try {
    await apiFetch("/api/seller/payouts", {
      method: "POST",
      body: JSON.stringify({ amount_vnd: amountVnd }),
    });
    form.reset();
    showToast("Đã tạo yêu cầu rút tiền mô phỏng.", "success");
    await loadSellerRevenue();
  } catch (error) {
    showToast(`Không thể tạo yêu cầu rút: ${error.message}`, "error");
  } finally {
    sellerUi.financeSaving = false;
    sellerSetFormBusy(form, false);
  }
}

function renderSellerOrderFilters() {
  document.querySelectorAll("[data-order-filter]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.orderFilter === sellerUi.orderStatus);
  });
}

async function loadSellerOrders() {
  const section = document.getElementById("section-seller");
  const list = document.getElementById("seller-orders-list");
  if (!section || !list || sellerUi.activeTab !== "orders") return;
  if (!state.token || !state.user) {
    sellerUi.orders = [];
    sellerUi.ordersError = "Vui lòng đăng nhập để xem đơn bán.";
    sellerUi.ordersLoading = false;
    renderSellerOrders();
    return;
  }
  if (isLocalAuthToken(state.token)) {
    sellerUi.orders = [];
    sellerUi.ordersError = "Đơn bán cần kết nối máy chủ; dữ liệu offline không được giả lập.";
    sellerUi.ordersLoading = false;
    renderSellerOrders();
    return;
  }
  sellerUi.ordersLoading = true;
  sellerUi.ordersError = null;
  renderSellerOrders();
  const params = new URLSearchParams({
    page: String(sellerUi.page),
    page_size: String(sellerUi.pageSize),
  });
  if (sellerUi.orderStatus !== "all") params.set("status", sellerUi.orderStatus);
  try {
    const response = await apiFetch(`/api/seller/orders?${params.toString()}`);
    if (!response || !Array.isArray(response.items)) {
      throw new Error("Máy chủ trả về danh sách đơn bán không hợp lệ.");
    }
    sellerUi.orders = response.items;
    sellerUi.total = Number(response.total || 0);
    sellerUi.summary = response.summary || {};
  } catch (error) {
    sellerUi.ordersError = error.message || "Không kết nối được máy chủ.";
  } finally {
    sellerUi.ordersLoading = false;
    renderSellerOrders();
  }
}

function renderSellerOrders() {
  const list = document.getElementById("seller-orders-list");
  if (!list) return;
  const countIds = {
    "seller-order-pending-count": sellerUi.summary.pending_confirmation,
    "seller-order-prepare-count": sellerUi.summary.preparing,
    "seller-order-transit-count": sellerUi.summary.in_transit,
    "seller-order-completed-count": sellerUi.summary.completed_this_month,
  };
  Object.entries(countIds).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = Number(value || 0).toLocaleString("vi-VN");
  });
  renderSellerOrderFilters();
  const total = document.getElementById("seller-order-total");
  if (total) total.textContent = `${sellerUi.total.toLocaleString("vi-VN")} đơn`;
  const pagination = document.getElementById("seller-orders-pagination");
  if (pagination) {
    const pageCount = Math.max(1, Math.ceil(sellerUi.total / sellerUi.pageSize));
    pagination.innerHTML = pageCount > 1
      ? `<button type="button" class="seller-secondary-button" data-seller-action="previous-page" ${sellerUi.page <= 1 ? "disabled" : ""}>Trang trước</button><span>Trang ${sellerUi.page} / ${pageCount}</span><button type="button" class="seller-secondary-button" data-seller-action="next-page" ${sellerUi.page >= pageCount ? "disabled" : ""}>Trang sau</button>`
      : "";
  }
  if (sellerUi.ordersLoading) {
    list.innerHTML = `<div class="seller-loading" role="status" aria-label="Đang tải đơn bán"><span></span><span></span><span></span></div>`;
    return;
  }
  if (sellerUi.ordersError) {
    list.innerHTML = `<div class="seller-state seller-error" role="alert"><p>${sellerEsc(sellerUi.ordersError)}</p><button type="button" class="seller-primary-button" data-seller-action="retry">Thử lại</button></div>`;
    return;
  }
  if (!sellerUi.orders.length) {
    list.innerHTML = `
      <div class="seller-surface seller-empty-state">
        <svg viewBox="0 0 120 96" aria-hidden="true" focusable="false">
          <path d="M22 76h76M31 68V31h58v37M42 43h36M42 53h25" />
          <path d="M54 31c0-13 9-21 22-21 0 12-7 21-22 21ZM54 31c-10-11-21-9-28-3 7 11 17 14 28 3Z" />
        </svg>
        <h3>Chưa có đơn bán nào</h3>
        <p>Khi có người mua sản phẩm của bạn, đơn hàng sẽ xuất hiện tại đây.</p>
        <div class="seller-empty-actions">
          <button type="button" class="seller-primary-button" data-seller-action="new-listing">Đăng tin mới</button>
          <button type="button" class="seller-secondary-button" data-seller-action="view-listings">Xem tin bán</button>
        </div>
      </div>`;
    return;
  }
  const rows = sellerUi.orders.map((order) => {
    const firstItem = order.items && order.items[0];
    const itemTitle = firstItem ? firstItem.title_snapshot : "Sản phẩm";
    const otherItems = Math.max(0, (order.items || []).length - 1);
    const common = `
      <span class="${sellerStatusClass(order)}">${sellerEsc(sellerStatusLabel(order))}</span>
      <span class="seller-order-id">#${sellerEsc(order.order_id)}</span>`;
    const shipmentStatus = order.shipment ? order.shipment.status : "";
    const actionLabel = shipmentStatus === "pending_confirmation"
      ? "Xác nhận"
      : shipmentStatus === "preparing"
        ? "Bàn giao"
        : "Chi tiết";
    const button = `<button type="button" class="seller-primary-button" data-seller-action="detail" data-order-id="${sellerEsc(order.order_id)}">${actionLabel}</button>`;
    return {
      desktop: `<tr>
        <td><div class="seller-order-code">${common}</div></td>
        <td><strong>${sellerEsc(itemTitle)}</strong>${otherItems ? `<span class="seller-muted"> + ${otherItems} sản phẩm</span>` : ""}</td>
        <td>${sellerEsc(order.recipient_name || "—")}<span class="seller-muted">${sellerEsc(order.phone_masked)}</span></td>
        <td>${sellerEsc(sellerDate(order.created_at))}</td>
        <td class="seller-price">${sellerMoney(sellerOrderPrice(order))}</td>
        <td>${button}</td>
      </tr>`,
      mobile: `<article class="seller-surface seller-order-card">
        <div class="seller-order-card-top">${common}<span>${sellerEsc(sellerDate(order.created_at))}</span></div>
        <h3>${sellerEsc(itemTitle)}${otherItems ? ` <span class="seller-muted">+${otherItems}</span>` : ""}</h3>
        <p>Người nhận: ${sellerEsc(order.recipient_name || "—")} · ${sellerEsc(order.phone_masked)}</p>
        <div class="seller-order-card-bottom"><strong>${sellerMoney(sellerOrderPrice(order))}</strong>${button}</div>
      </article>`,
    };
  });
  list.innerHTML = `
    <div class="seller-orders-table-wrap">
      <table class="seller-orders-table">
        <thead><tr><th>Đơn hàng</th><th>Sản phẩm</th><th>Người nhận</th><th>Ngày đặt</th><th>Giá bán</th><th>Thao tác</th></tr></thead>
        <tbody>${rows.map((row) => row.desktop).join("")}</tbody>
      </table>
    </div>
    <div class="seller-orders-cards">${rows.map((row) => row.mobile).join("")}</div>`;
}

async function openSellerOrder(orderId) {
  sellerUi.activeOrderId = orderId;
  sellerUi.activeOrder = null;
  sellerUi.detailLoading = true;
  sellerUi.detailError = null;
  renderSellerOrderDetail();
  try {
    sellerUi.activeOrder = await apiFetch(`/api/seller/orders/${encodeURIComponent(orderId)}`);
    sellerUi.detailError = null;
  } catch (error) {
    sellerUi.detailError = error.message || "Không tải được chi tiết đơn.";
  } finally {
    sellerUi.detailLoading = false;
    renderSellerOrderDetail();
  }
}

function closeSellerOrder() {
  sellerUi.activeOrder = null;
  sellerUi.activeOrderId = null;
  sellerUi.detailError = null;
  renderSellerOrderDetail();
}

function renderSellerOrderDetail() {
  const detail = document.getElementById("seller-order-detail");
  const list = document.getElementById("seller-orders-list");
  const pagination = document.getElementById("seller-orders-pagination");
  if (!detail) return;
  const isOpen = Boolean(sellerUi.activeOrder || sellerUi.detailLoading || sellerUi.detailError);
  detail.hidden = !isOpen;
  if (list) list.hidden = isOpen;
  if (pagination) pagination.hidden = isOpen;
  document.querySelector(".mobile-bottom-nav")?.classList.toggle("seller-order-detail-open", isOpen);
  if (!isOpen) return;
  if (sellerUi.detailLoading) {
    detail.innerHTML = `<div class="seller-loading" role="status" aria-label="Đang tải chi tiết đơn"><span></span><span></span><span></span></div>`;
    return;
  }
  if (sellerUi.detailError) {
    detail.innerHTML = `<div class="seller-state seller-error" role="alert"><button type="button" class="seller-secondary-button" data-seller-action="back">Quay lại</button><p>${sellerEsc(sellerUi.detailError)}</p><button type="button" class="seller-primary-button" data-seller-action="retry">Thử lại</button></div>`;
    return;
  }
  const order = sellerUi.activeOrder;
  if (!order) return;
  const shipment = order.shipment || {};
  const productCards = (order.items || []).map((item) => `
    <article class="seller-product-line">
      <div><h3>${sellerEsc(item.title_snapshot)}</h3><span>Mã sản phẩm: ${sellerEsc(item.product_id)}</span></div>
      <strong>${sellerMoney(item.price_vnd)}</strong>
    </article>`).join("");
  const timeline = (order.timeline || []).map((entry) => `
    <li><span class="seller-timeline-dot" aria-hidden="true"></span><div><strong>${sellerEsc(sellerStatusLabel({ shipment: { status: entry.status } }))}</strong><p>${sellerEsc(entry.note || "")}</p><time>${sellerEsc(sellerDate(entry.created_at, true))}</time></div></li>`).join("");
  const canConfirm = shipment.status === "pending_confirmation" && order.order_status !== "pending_payment";
  const canShip = shipment.status === "preparing";
  let action = "";
  if (canConfirm) {
    action = `<button type="button" class="seller-primary-button seller-action-main" data-seller-action="confirm" data-order-id="${sellerEsc(order.order_id)}">Xác nhận đơn hàng</button>`;
  } else if (canShip) {
    action = `
      <form class="seller-shipment-form" id="seller-shipment-form">
        <label for="seller-carrier-name">Hãng vận chuyển</label>
        <input id="seller-carrier-name" name="carrier_name" type="text" maxlength="60" required autocomplete="organization" placeholder="Ví dụ: Giao Hàng Nhanh" />
        <label for="seller-tracking-code">Mã vận đơn</label>
        <input id="seller-tracking-code" name="tracking_code" type="text" maxlength="40" required autocomplete="off" placeholder="Nhập mã vận đơn" />
        <button type="submit" class="seller-primary-button seller-action-main" data-seller-action="ship" data-order-id="${sellerEsc(order.order_id)}">Xác nhận đã bàn giao</button>
      </form>`;
  } else if (order.order_status === "pending_payment") {
    action = `<p class="seller-action-note">Đơn sẽ sẵn sàng xác nhận sau khi thanh toán được ghi nhận.</p>`;
  } else if (shipment.status === "shipping" || shipment.status === "out_for_delivery") {
    action = `<p class="seller-action-note">Đơn hàng đang được vận chuyển.</p>`;
  } else if (["delivered", "completed"].includes(shipment.status)) {
    action = `<p class="seller-action-note">Đơn hàng đã giao. Trạng thái hoàn tất được cập nhật theo xác nhận nhận hàng.</p>`;
  }
  detail.innerHTML = `
    <div class="seller-detail-heading">
      <button type="button" class="seller-back-button" data-seller-action="back">Quay lại danh sách</button>
      <div><span class="${sellerStatusClass(order)}">${sellerEsc(sellerStatusLabel(order))}</span><h2>Đơn #${sellerEsc(order.order_id)}</h2><p>Đặt ngày ${sellerEsc(sellerDate(order.created_at, true))}</p></div>
    </div>
    <div class="seller-detail-grid">
      <div class="seller-detail-main">
        <section class="seller-surface seller-detail-card">
          <h3>Sản phẩm trong đơn</h3>
          <div class="seller-product-lines">${productCards || "<p>Không có sản phẩm.</p>"}</div>
          <div class="seller-money-breakdown">
            <div><span>Giá bán</span><strong>${sellerMoney(order.sale_total_vnd ?? sellerOrderPrice(order))}</strong></div>
            <div><span>Phí sàn (${sellerEsc((Number(order.platform_fee_rate || 0) * 100).toLocaleString("vi-VN"))}%)</span><strong>−${sellerMoney(order.estimated_fee_vnd)}</strong></div>
            <div class="seller-money-net"><span>Thực nhận dự kiến</span><strong>${sellerMoney(order.estimated_net_vnd)}</strong></div>
            <p>Ước tính theo giá sản phẩm; ghi nhận số dư khi đơn hoàn tất.</p>
          </div>
        </section>
        <section class="seller-surface seller-detail-card">
          <h3>Thông tin người nhận</h3>
          <dl class="seller-recipient">
            <div><dt>Họ tên</dt><dd>${sellerEsc(order.recipient_name || "—")}</dd></div>
            <div><dt>Số điện thoại</dt><dd>${sellerEsc(order.phone_masked || "Đã ẩn")}</dd></div>
            <div><dt>Địa chỉ giao hàng</dt><dd>${sellerEsc(order.shipping_address || "—")}</dd></div>
          </dl>
        </section>
        <section class="seller-surface seller-detail-card">
          <h3>Tiến trình đơn hàng</h3>
          <ol class="seller-timeline">${timeline || `<li><span class="seller-timeline-dot" aria-hidden="true"></span><div><strong>Đơn hàng đã được tạo</strong></div></li>`}</ol>
        </section>
      </div>
      <aside class="seller-detail-side">
        <section class="seller-surface seller-detail-card">
          <h3>Bàn giao vận chuyển</h3>
          ${shipment.carrier_name ? `<p><strong>${sellerEsc(shipment.carrier_name)}</strong></p>` : ""}
          ${shipment.tracking_code ? `<p>Mã vận đơn: <strong>${sellerEsc(shipment.tracking_code)}</strong></p>` : ""}
          ${shipment.shipped_at ? `<p class="seller-muted">Bàn giao ${sellerEsc(sellerDate(shipment.shipped_at, true))}</p>` : ""}
          <div class="seller-detail-action">${action}</div>
        </section>
      </aside>
    </div>`;
  detail.querySelector("#seller-shipment-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    submitSellerShipment(order.order_id);
  });
}

async function confirmSellerOrder(orderId) {
  const button = document.querySelector('[data-seller-action="confirm"]');
  if (button) button.disabled = true;
  try {
    await apiFetch(`/api/seller/orders/${encodeURIComponent(orderId)}/confirm`, { method: "POST" });
    showToast("Đã xác nhận đơn hàng.", "success");
    await loadSellerOrders();
    await openSellerOrder(orderId);
  } catch (error) {
    if (button) button.disabled = false;
    showToast(`Không thể xác nhận đơn: ${error.message}`, "error");
  }
}

async function submitSellerShipment(orderId) {
  const form = document.getElementById("seller-shipment-form");
  if (!form) return;
  const carrierName = form.elements.carrier_name.value.trim();
  const trackingCode = form.elements.tracking_code.value.trim();
  const button = form.querySelector('[data-seller-action="ship"]');
  if (!carrierName || !trackingCode) {
    showToast("Vui lòng nhập hãng vận chuyển và mã vận đơn.", "warning");
    return;
  }
  if (button) button.disabled = true;
  try {
    await apiFetch(`/api/seller/orders/${encodeURIComponent(orderId)}/ship`, {
      method: "POST",
      body: JSON.stringify({ carrier_name: carrierName, tracking_code: trackingCode }),
    });
    showToast("Đã xác nhận bàn giao đơn hàng.", "success");
    await loadSellerOrders();
    await openSellerOrder(orderId);
  } catch (error) {
    if (button) button.disabled = false;
    showToast(`Không thể bàn giao đơn: ${error.message}`, "error");
  }
}

function sellerListingMarkup(listing) {
  const statusLabels = { available: "Đang bán", sold: "Đã bán", cancelled: "Đã hủy" };
  let actions = "";
  if (listing.status === "available") {
    actions = `
      <button type="button" class="seller-primary-button" data-listing-action="edit" data-listing-id="${sellerEsc(listing.id)}">Sửa tin</button>
      <button type="button" class="seller-secondary-button" data-listing-action="cancel" data-listing-id="${sellerEsc(listing.id)}">Hủy tin</button>`;
  } else if (listing.status === "sold" && listing.sold_order_id) {
    actions = `<button type="button" class="seller-secondary-button" data-listing-action="view-order" data-order-id="${sellerEsc(listing.sold_order_id)}">Xem đơn</button>`;
  } else if (listing.status === "cancelled") {
    actions = `<button type="button" class="seller-secondary-button" data-listing-action="relist" data-listing-id="${sellerEsc(listing.id)}">Đăng lại</button>`;
  } else {
    actions = `<span class="seller-listing-status">${sellerEsc(statusLabels[listing.status] || "Không xác định")}</span>`;
  }
  const condition = listing.condition_label
    ? `${listing.condition_label}${listing.condition_score == null ? "" : ` · ${listing.condition_score}%`}`
    : "Chưa có thông tin kiểm định";
  return `
    <article class="seller-surface seller-listing-card">
      <img src="${sellerEsc(normalizeProductImage(listing.image_url))}" alt="${sellerEsc(listing.name)}" loading="lazy" decoding="async" />
      <div class="seller-listing-info">
        <div class="seller-listing-meta"><span class="seller-status seller-status-done">${sellerEsc(statusLabels[listing.status] || "Không xác định")}</span><span>Đăng ngày ${sellerEsc(sellerDate(listing.created_at))}</span></div>
        <h3>${sellerEsc(listing.name)}</h3>
        <p>${sellerEsc(listing.category)} · Size ${sellerEsc(listing.size)} · ${sellerEsc(listing.color)}</p>
        <p>${sellerEsc(listing.description || listing.fit_advice || "")}</p>
        <small>AI kiểm định: ${sellerEsc(condition)}</small>
        <strong>${sellerMoney(listing.price)}</strong>
      </div>
      <div class="seller-listing-actions">${actions}<button type="button" class="seller-secondary-button" data-seller-id="${sellerEsc(state.user?.id || "")}" onclick="openSellerProfile(this.dataset.sellerId)">Quản lý đánh giá</button></div>
    </article>`;
}

function setSellerListingFilter(status) {
  if (!["available", "sold", "cancelled"].includes(status)) return;
  state.sellerListingFilter = status;
  renderSellerListings();
}

async function loadSellerListings() {
  const content = document.getElementById("seller-listings-content");
  if (!content) return;
  if (!state.token) {
    state.sellerListings = [];
    state.sellerListingsError = null;
    state.sellerListingsLoading = false;
    renderSellerListings();
    return;
  }
  state.sellerListingsLoading = true;
  state.sellerListingsError = null;
  renderSellerListings();
  try {
    const response = await apiFetch("/api/seller/listings");
    if (!response || !Array.isArray(response.items)) {
      throw new Error("Backend trả về danh sách tin bán không hợp lệ.");
    }
    state.sellerListings = response.items.map((item) => ({
      ...item,
      name: item.title || item.name,
      condition_percent: item.condition_score,
      image_url: normalizeProductImage(item.image_url),
    }));
  } catch (error) {
    state.sellerListingsError = error.message;
  } finally {
    state.sellerListingsLoading = false;
    renderSellerListings();
  }
}

function renderSellerListings() {
  const content = document.getElementById("seller-listings-content");
  if (!content) return;
  const byStatus = {
    available: state.sellerListings.filter((item) => item.status === "available"),
    sold: state.sellerListings.filter((item) => item.status === "sold"),
    cancelled: state.sellerListings.filter((item) => item.status === "cancelled"),
  };
  document.querySelectorAll(".seller-listing-filter").forEach((button) => {
    const active = button.dataset.sellerFilter === state.sellerListingFilter;
    button.classList.toggle("is-active", active);
  });
  if (!state.token) {
    content.innerHTML = `<div class="seller-state">Vui lòng đăng nhập để xem và quản lý sản phẩm bạn đã đăng bán.</div>`;
  } else if (state.sellerListingsLoading) {
    content.innerHTML = `<div class="seller-loading" role="status" aria-label="Đang tải tin bán"><span></span><span></span><span></span></div>`;
  } else if (state.sellerListingsError) {
    content.innerHTML = `<div class="seller-state seller-error" role="alert"><p>Không tải được tin bán: ${sellerEsc(state.sellerListingsError)}</p><button type="button" class="seller-primary-button" data-seller-action="retry-listings">Thử lại</button></div>`;
  } else {
    const filtered = byStatus[state.sellerListingFilter];
    const emptyMessages = {
      available: "Bạn chưa có sản phẩm nào đang bán.",
      sold: "Chưa có sản phẩm nào được bán.",
      cancelled: "Bạn chưa hủy tin bán nào.",
    };
    content.innerHTML = filtered.length
      ? filtered.map(sellerListingMarkup).join("")
      : state.sellerListingFilter === "available" && state.sellerListings.length === 0
        ? `<div class="seller-empty-state seller-listing-empty">
            <svg viewBox="0 0 120 90" fill="none" aria-hidden="true"><path d="M23 18h74l8 17v39H15V35l8-17Z" stroke="currentColor" stroke-width="3"/><path d="M15 35h26l7 10h24l7-10h26M47 61h26" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <h3>Chưa có tin bán nào</h3>
            <p>Khi đăng sản phẩm, bạn có thể quản lý tin và theo dõi đơn hàng tại đây.</p>
            <div class="seller-empty-actions">
              <button type="button" class="seller-primary-button" data-seller-action="new-listing">Đăng tin mới</button>
              <button type="button" class="seller-secondary-button" data-seller-filter="sold">Xem tin bán</button>
            </div>
          </div>`
        : `<div class="seller-state">${sellerEsc(emptyMessages[state.sellerListingFilter])}</div>`;
  }
  renderSellerListingEditor();
}

async function cancelSellerListing(productId) {
  const listing = state.sellerListings.find((item) => item.id === productId);
  if (!listing || listing.status !== "available") return;
  if (!window.confirm(`Bạn có chắc muốn hủy tin "${listing.name}"? Sản phẩm sẽ không còn hiển thị trên gian hàng.`)) return;
  const button = document.querySelector(`[data-listing-action="cancel"][data-listing-id="${CSS.escape(productId)}"]`);
  if (button) button.disabled = true;
  try {
    const result = await apiFetch(`/api/seller/listings/${encodeURIComponent(productId)}/cancel`, { method: "POST" });
    await syncFromBackend(false);
    await loadSellerListings();
    showToast(result.message || "Đã hủy tin bán.", "success");
  } catch (error) {
    if (button) button.disabled = false;
    showToast(`Không thể hủy tin bán: ${error.message}`, "error");
  }
}

async function relistSellerListing(productId) {
  const button = document.querySelector(`[data-listing-action="relist"][data-listing-id="${CSS.escape(productId)}"]`);
  if (button) button.disabled = true;
  try {
    const result = await apiFetch(
      `/api/seller/listings/${encodeURIComponent(productId)}/relist`,
      { method: "POST" },
    );
    await loadSellerListings();
    showToast(result.message || "Đã đăng lại tin bán.", "success");
  } catch (error) {
    if (button) button.disabled = false;
    showToast(`Không thể đăng lại tin bán: ${error.message}`, "error");
  }
}

function openSellerListingEditor(productId) {
  const listing = state.sellerListings.find((item) => item.id === productId);
  if (!listing || listing.status !== "available") return;
  sellerUi.listingEditorId = productId;
  renderSellerListingEditor();
  document.getElementById("seller-listing-title")?.focus();
}

function closeSellerListingEditor() {
  if (sellerUi.listingSaving) return;
  sellerUi.listingEditorId = null;
  renderSellerListingEditor();
}

function renderSellerListingEditor() {
  const editor = document.getElementById("seller-listing-editor");
  if (!editor) return;
  const listing = state.sellerListings.find((item) => item.id === sellerUi.listingEditorId);
  if (!listing || listing.status !== "available") {
    editor.hidden = true;
    editor.innerHTML = "";
    return;
  }
  editor.hidden = false;
  editor.innerHTML = `
    <section class="seller-surface seller-listing-edit-card" role="region" aria-labelledby="seller-listing-editor-title">
      <div class="seller-listing-editor-heading">
        <div><h3 id="seller-listing-editor-title">Sửa tin bán</h3><p class="seller-muted">Danh mục và kết quả kiểm định AI được khóa.</p></div>
        <button type="button" class="seller-secondary-button" data-listing-action="close-editor">Đóng</button>
      </div>
      <form id="seller-listing-edit-form" data-product-id="${sellerEsc(listing.id)}" class="seller-listing-edit-form">
        <div class="seller-listing-edit-fields">
          <label for="seller-listing-title">Tiêu đề</label>
          <input id="seller-listing-title" name="title" type="text" minlength="3" maxlength="120" required value="${sellerEsc(listing.title || listing.name)}" />
          <label for="seller-listing-description">Mô tả</label>
          <textarea id="seller-listing-description" name="description" rows="4" maxlength="2000">${sellerEsc(listing.description || "")}</textarea>
          <div class="seller-listing-edit-prices">
            <div><label for="seller-listing-price">Giá bán</label><input id="seller-listing-price" name="price" type="number" min="30000" max="100000000" step="1" required value="${sellerEsc(listing.price)}" /></div>
            <div><label for="seller-listing-original-price">Giá gốc</label><input id="seller-listing-original-price" name="original_price" type="number" min="50000" max="100000000" step="1" required value="${sellerEsc(listing.original_price)}" /></div>
          </div>
          <div class="seller-listing-edit-details">
            <div><label for="seller-listing-size">Kích cỡ</label><input id="seller-listing-size" name="size" type="text" maxlength="16" required value="${sellerEsc(listing.size)}" /></div>
            <div><label for="seller-listing-color">Màu sắc</label><input id="seller-listing-color" name="color" type="text" maxlength="80" required value="${sellerEsc(listing.color)}" /></div>
            <div><label for="seller-listing-material">Chất liệu</label><input id="seller-listing-material" name="material" type="text" maxlength="120" required value="${sellerEsc(listing.material)}" /></div>
          </div>
          <label for="seller-listing-image">Ảnh sản phẩm (URL hoặc ảnh JPEG/PNG/WEBP)</label>
          <input id="seller-listing-image" name="image_url" type="text" maxlength="14000000" value="${sellerEsc(listing.image_url || "")}" />
          <p class="seller-muted">Để giữ ảnh hiện tại, không đổi trường này.</p>
          <label for="seller-listing-category-locked">Danh mục (đã khóa)</label>
          <input id="seller-listing-category-locked" type="text" value="${sellerEsc(listing.category)}" disabled />
          <label for="seller-listing-condition-locked">Tình trạng AI kiểm định (đã khóa)</label>
          <input id="seller-listing-condition-locked" type="text" value="${sellerEsc(listing.condition_label)}${listing.condition_score == null ? "" : ` · ${sellerEsc(listing.condition_score)}%`}" disabled />
        </div>
        <aside class="seller-listing-preview">
          <h4>Xem trước tin</h4>
          <img id="seller-listing-preview-image" src="${sellerEsc(normalizeProductImage(listing.image_url))}" alt="" />
          <strong id="seller-listing-preview-title">${sellerEsc(listing.title || listing.name)}</strong>
          <span id="seller-listing-preview-price">${sellerMoney(listing.price)}</span>
          <p id="seller-listing-preview-description">${sellerEsc(listing.description || "")}</p>
        </aside>
        <div class="seller-listing-edit-actions">
          <button type="submit" class="seller-primary-button" ${sellerUi.listingSaving ? "disabled" : ""}>${sellerUi.listingSaving ? "Đang lưu…" : "Lưu thay đổi"}</button>
          <button type="button" class="seller-secondary-button" data-listing-action="close-editor" ${sellerUi.listingSaving ? "disabled" : ""}>Hủy</button>
        </div>
      </form>
    </section>`;
}

function handleSellerListingPreviewInput(event) {
  const form = event.target.closest("#seller-listing-edit-form");
  if (!form) return;
  if (event.target.name === "title") {
    const title = document.getElementById("seller-listing-preview-title");
    if (title) title.textContent = event.target.value;
  } else if (event.target.name === "description") {
    const description = document.getElementById("seller-listing-preview-description");
    if (description) description.textContent = event.target.value;
  } else if (event.target.name === "price") {
    const price = document.getElementById("seller-listing-preview-price");
    if (price) price.textContent = sellerMoney(event.target.value);
  } else if (event.target.name === "image_url") {
    const image = document.getElementById("seller-listing-preview-image");
    if (image && event.target.value) image.src = normalizeProductImage(event.target.value);
  }
}

async function saveSellerListing(form) {
  if (sellerUi.listingSaving) return;
  const values = new FormData(form);
  const price = Number(values.get("price"));
  const originalPrice = Number(values.get("original_price"));
  if (!Number.isSafeInteger(price) || !Number.isSafeInteger(originalPrice)) {
    showToast("Giá bán và giá gốc phải là số nguyên hợp lệ.", "warning");
    return;
  }
  if (price < 30000 || price > 100000000 || originalPrice < 50000 || originalPrice > 100000000) {
    showToast("Giá tin bán phải nằm trong giới hạn được quy định.", "warning");
    (price < 30000 || price > 100000000 ? form.elements.price : form.elements.original_price).focus();
    return;
  }
  if (price > originalPrice) {
    showToast("Giá bán không được cao hơn giá gốc.", "warning");
    form.elements.price.focus();
    return;
  }
  const payload = {
    title: String(values.get("title") || "").trim(),
    description: String(values.get("description") || "").trim(),
    price,
    original_price: originalPrice,
    size: String(values.get("size") || "").trim(),
    color: String(values.get("color") || "").trim(),
    material: String(values.get("material") || "").trim(),
  };
  const imageUrl = String(values.get("image_url") || "").trim();
  const listing = state.sellerListings.find((item) => item.id === form.dataset.productId);
  if (listing && imageUrl !== String(listing.image_url || "").trim()) {
    payload.image_url = imageUrl;
  }
  sellerUi.listingSaving = true;
  form.querySelector('button[type="submit"]').disabled = true;
  try {
    const result = await apiFetch(
      `/api/seller/listings/${encodeURIComponent(form.dataset.productId)}`,
      { method: "PATCH", body: JSON.stringify(payload) },
    );
    sellerUi.listingEditorId = null;
    await loadSellerListings();
    showToast(result.message || "Đã cập nhật tin bán.", "success");
  } catch (error) {
    showToast(`Không thể lưu tin bán: ${error.message}`, "error");
    form.querySelector('button[type="submit"]').disabled = false;
  } finally {
    sellerUi.listingSaving = false;
  }
}

async function viewSellerListingOrder(orderId) {
  if (!orderId) return;
  setSellerCenterTab("orders");
  await openSellerOrder(orderId);
}

async function loadSellerStats() {
  const unavailableMessage = !state.token || !state.user
    ? "Vui lòng đăng nhập để xem thống kê người bán."
    : isLocalAuthToken(state.token)
      ? "Thống kê người bán cần kết nối máy chủ."
      : null;
  if (unavailableMessage) {
    sellerUi.listingStats = null;
    sellerUi.listingStatsError = unavailableMessage;
    sellerUi.listingStatsLoading = false;
    renderSellerStats();
    return;
  }
  sellerUi.listingStatsLoading = true;
  sellerUi.listingStatsError = null;
  renderSellerStats();
  try {
    sellerUi.listingStats = await apiFetch("/api/seller/stats");
  } catch (error) {
    sellerUi.listingStats = null;
    sellerUi.listingStatsError = error.message || "Không tải được thống kê.";
  } finally {
    sellerUi.listingStatsLoading = false;
    renderSellerStats();
  }
}

function renderSellerStats() {
  const stats = sellerUi.listingStats;
  const values = {
    "seller-stats-revenue": stats ? sellerMoney(stats.revenue_30d_vnd) : "—",
    "seller-stats-completed": stats ? Number(stats.completed_orders || 0).toLocaleString("vi-VN") : "—",
    "seller-stats-complaints": stats?.complaint_rate_percent == null ? "—" : `${Number(stats.complaint_rate_percent).toLocaleString("vi-VN")}%`,
    "seller-stats-reputation": stats?.reputation_score == null ? "—" : `${Number(stats.reputation_score).toFixed(2)} / 5`,
    "seller-stats-level": stats?.seller_level
      ? `${sellerEsc(stats.seller_level)} · ${Number(stats.reputation_points || 0).toLocaleString("vi-VN")} điểm`
      : "",
  };
  Object.entries(values).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  });
  const stateElement = document.getElementById("seller-listing-stats-state");
  if (!stateElement) return;
  stateElement.innerHTML = sellerUi.listingStatsLoading
    ? `<div class="seller-loading seller-loading-short" role="status" aria-label="Đang tải thống kê"><span></span><span></span><span></span></div>`
    : sellerUi.listingStatsError
      ? `<div class="seller-state seller-error" role="alert"><p>${sellerEsc(sellerUi.listingStatsError)}</p><button type="button" class="seller-secondary-button" data-seller-action="retry-listings">Thử lại</button></div>`
      : "";
}

async function downloadSellerCsv(kind) {
  const endpoints = {
    orders: ["/api/seller/exports/orders.csv", "seller-orders.csv"],
    ledger: ["/api/seller/exports/ledger.csv", "seller-ledger.csv"],
    listings: ["/api/seller/exports/listings.csv", "seller-listings.csv"],
  };
  const target = endpoints[kind];
  if (!target || sellerUi.csvExporting) return;
  if (!state.token || isLocalAuthToken(state.token)) {
    showToast("Đăng nhập máy chủ để xuất dữ liệu CSV.", "warning");
    return;
  }
  sellerUi.csvExporting = kind;
  document.querySelectorAll("[data-seller-export]").forEach((button) => {
    button.disabled = true;
  });
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort("timeout"), 20000);
  try {
    const response = await fetch(`${API_BASE}${target[0]}`, {
      headers: { Authorization: `Bearer ${state.token}` },
      signal: controller.signal,
    });
    if (!response.ok) {
      let message = `Không thể xuất CSV (HTTP ${response.status}).`;
      try {
        const errorBody = await response.json();
        if (typeof errorBody.detail === "string") message = errorBody.detail;
      } catch {
        // Keep the HTTP error message when the server does not return JSON.
      }
      throw new Error(message);
    }
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement("a");
    link.href = url;
    link.download = target[1];
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Đã tải tệp CSV.", "success");
  } catch (error) {
    const message = controller.signal.reason === "timeout"
      ? "Máy chủ phản hồi chậm. Vui lòng thử lại."
      : error.message;
    showToast(`Không thể xuất CSV: ${message}`, "error");
  } finally {
    window.clearTimeout(timeoutId);
    sellerUi.csvExporting = null;
    document.querySelectorAll("[data-seller-export]").forEach((button) => {
      button.disabled = false;
    });
  }
}

async function loadSellerComplaints() {
  const content = document.getElementById("seller-complaints-content");
  if (!content) return;
  if (!state.token || !state.user || isLocalAuthToken(state.token)) {
    state.sellerComplaints = [];
    state.sellerComplaintsError = null;
    renderSellerComplaints();
    return;
  }
  state.sellerComplaintsLoading = true;
  state.sellerComplaintsError = null;
  renderSellerComplaints();
  try {
    const response = await apiFetch("/api/seller/complaints");
    if (!Array.isArray(response.items)) {
      throw new Error("Máy chủ trả về danh sách khiếu nại không hợp lệ.");
    }
    state.sellerComplaints = response.items;
  } catch (error) {
    state.sellerComplaintsError = error.message || "Không kết nối được máy chủ.";
  } finally {
    state.sellerComplaintsLoading = false;
    renderSellerComplaints();
  }
}

function renderSellerComplaints() {
  const content = document.getElementById("seller-complaints-content");
  if (!content) return;
  if (state.sellerComplaintsLoading) {
    content.innerHTML = `<div class="seller-loading" role="status" aria-label="Đang tải khiếu nại"><span></span><span></span><span></span></div>`;
    return;
  }
  if (state.sellerComplaintsError) {
    content.innerHTML = `<div class="seller-state seller-error" role="alert"><p>${sellerEsc(state.sellerComplaintsError)}</p><button type="button" class="seller-primary-button" onclick="loadSellerComplaints()">Thử lại</button></div>`;
    return;
  }
  if (!state.sellerComplaints.length) {
    content.innerHTML = `<div class="seller-state">Bạn chưa nhận được khiếu nại nào.</div>`;
    return;
  }
  content.innerHTML = state.sellerComplaints.map((item) => {
    const snapshot = item.product_snapshot || {};
    const responseForm = item.status === "open" ? `
      <label class="seller-complaint-label">Phản hồi (10–1.000 ký tự)
        <textarea minlength="10" maxlength="1000" rows="3" class="seller-complaint-note" placeholder="Nêu rõ quan điểm và phương án..."></textarea>
      </label>
      <div class="seller-complaint-actions">
        <button type="button" data-complaint-id="${sellerEsc(item.id)}" onclick="respondToSellerComplaint(this,true)" class="seller-primary-button">Chấp nhận</button>
        <button type="button" data-complaint-id="${sellerEsc(item.id)}" onclick="respondToSellerComplaint(this,false)" class="seller-secondary-button">Phản biện</button>
      </div>` : "";
    return `
      <article data-seller-complaint class="seller-surface seller-complaint-card">
        <div class="seller-complaint-top">${complaintStatusBadge(item.status)}<button type="button" data-complaint-id="${sellerEsc(item.id)}" onclick="openComplaintDetailFromSeller(this.dataset.complaintId)" class="seller-secondary-button">Xem chi tiết</button></div>
        <h4>${sellerEsc(snapshot.title || "Sản phẩm đã mua")}</h4>
        <p>${sellerEsc(complaintReasonLabels[item.reason_code] || item.reason_code)}</p>
        <p>${sellerEsc(item.description)}</p>
        ${responseForm}
      </article>`;
  }).join("");
}

async function respondToSellerComplaint(button, accepted) {
  const note = button.closest("[data-seller-complaint]")?.querySelector(".seller-complaint-note")?.value.trim();
  const complaintId = button.dataset.complaintId;
  if (!note || note.length < 10 || note.length > 1000) {
    showToast("Phản hồi cần có từ 10 đến 1.000 ký tự.", "warning");
    return;
  }
  if (isLocalAuthToken(state.token)) {
    showToast("Phản hồi khiếu nại cần kết nối máy chủ.", "warning");
    return;
  }
  const actions = button.closest(".seller-complaint-actions");
  actions?.querySelectorAll("button").forEach((action) => {
    action.disabled = true;
  });
  button.disabled = true;
  try {
    await apiFetch(`/api/complaints/${encodeURIComponent(complaintId)}/seller-response`, {
      method: "POST",
      body: JSON.stringify({ accepted, note }),
    });
    showToast("Đã gửi phản hồi cho khách hàng.", "success");
    await loadSellerComplaints();
    state.complaintBadgeLoadedAt = 0;
    await refreshComplaintBadge();
  } catch (error) {
    button.disabled = false;
    showToast(`Không thể gửi phản hồi: ${error.message}`, "error");
  }
}

mountSellerCenter();
