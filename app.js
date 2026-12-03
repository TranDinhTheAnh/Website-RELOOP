
      const UI_ICON_PATHS = Object.freeze({
        alertTriangle: '<path d="m10.3 3.9-8.1 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.8-3.1l-8.1-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/>',
        arrowLeft: '<path d="M19 12H5m6 6-6-6 6-6"/>',
        arrowRight: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
        award: '<circle cx="12" cy="8" r="5"/><path d="m8.5 12-1 9 4.5-2 4.5 2-1-9"/>',
        check: '<path d="m5 12 4 4L19 6"/>',
        close: '<path d="m18 6-12 12M6 6l12 12"/>',
        fileText: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
        grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
        leaf: '<path d="M20 4c-7 0-13 3-13 9a5 5 0 0 0 5 5c6 0 8-7 8-14Z"/><path d="M4 21c2-5 5-8 10-11"/>',
        list: '<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
        mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
        message: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
        package: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9"/>',
        recycle: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2"/>',
        search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
        shieldCheck: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
        shoppingBag: '<path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
        shirt: '<path d="M8 5a4 4 0 0 1 8 0"/><path d="M6 8h12l2 12H4L6 8Z"/><path d="M8 8l4 4 4-4"/>',
        sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/>',
        star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>',
        ticket: '<path d="M2 9a3 3 0 0 0 0 6v4h20v-4a3 3 0 0 1 0-6V5H2v4Z"/><path d="M13 5v2m0 4v2m0 4v2"/>',
      });

      function renderUiIcon(name, size = 20, filled = false) {
        const iconSizeClass = { 16: "icon-sm", 20: "icon-md", 24: "icon-lg" }[size];
        const pathMarkup = UI_ICON_PATHS[name];
        if (!iconSizeClass || !pathMarkup) {
          throw new RangeError(`Unsupported UI icon: ${name} (${size}px)`);
        }
        return `<svg class="icon ${iconSizeClass}" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" aria-hidden="true" focusable="false">${pathMarkup}</svg>`;
      }

      const API_BASE =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"
          ? "http://127.0.0.1:8000"
          : "https://website-reloop-1.onrender.com";
      localStorage.removeItem("reloop_local_listings");

      // Application State
      const state = {
        backendOnline: false,
        introApiProductCount: null,
        token: localStorage.getItem("reloop_token") || null,
        user: null,
        products: [],
        visibleLimit: 16,
        selectedCategory: "Tất cả",
        cart: [],
        wardrobe: [],
        orders: [],
        selectedOrderId: null,
        orderListScrollY: 0,
        ordersFilter: "all",
        ordersViewMode:
          localStorage.getItem("reloop_orders_view") === "list" ? "list" : "grid",
        ordersLastRenderMode: null,
        ordersLoading: false,
        ordersError: null,
        ordersPollTimer: null,
        orderClockTimer: null,
        orderServerOffset: 0,
        reviewFeatureAvailable: null,
        reviewEligible: [],
        reviewAllowedTags: [],
        reviewRewardPointsRemaining: 100,
        reviewEligibleError: null,
        reviewEligibleLoading: false,
        reviewSubmitting: false,
        reviewDraft: null,
        reviewProfileSellerId: null,
        reviewListFilter: "all",
        reviewListCursor: null,
        reviewListItems: [],
        reviewListLoading: false,
        reviewProfile: null,
        complaints: [],
        complaintsLoading: false,
        complaintsError: null,
        complaintFilter: "all",
        activeComplaint: null,
        sellerComplaints: [],
        sellerComplaintsLoading: false,
        sellerComplaintsError: null,
        pendingComplaintItem: null,
        pendingComplaintFiles: [],
        complaintSubmitting: false,
        complaintBadgeLoadedAt: 0,
        sellerListings: [],
        sellerListingsLoading: false,
        sellerListingsError: null,
        sellerListingFilter: "available",
        vouchers: [],
        notifications: [],
        notificationsRefreshInFlight: false,
        notificationsRefreshErrorLogged: false,
        notificationsRefreshTimer: null,
        notificationsRefreshController: null,
        notificationsPollingToken: null,
        notificationsRetryDelay: 5000,
        unreadMessageCount: null,
        aiRecommendationIds: null,
        aiRecommendations: [],
        conversations: [],
        activeConversationId: null,
        messagesRefreshTimer: null,
        messagesRefreshInFlight: false,
        messagesRefreshErrorLogged: false,
        messagesRenderedConversationId: null,
        messagesRenderedIds: "",
        messagesSocket: null,
        messagesSocketConnecting: false,
        messagesSocketConnectingToken: null,
        messagesReconnectTimer: null,
        messagesReconnectAttempts: 0,
        messagesHeartbeatTimer: null,
        messagesHeartbeatTimeoutTimer: null,
        messagesVisibilityHandler: null,
        messagesSocketAuthFailedToken: null,
        typingIndicatorTimer: null,
        lastTypingSentAt: 0,
        charityProjects: [],
        charityProjectsError: "Đang tải các dự án quỹ...",
        impactData: null,
        impactSource: null,
        impactError: null,
        impactLoadedAt: 0,
        impactLoading: false,
        impactRequestId: 0,
        platformImpact: null,
        platformImpactError: null,
        platformImpactLoadedAt: 0,
        platformImpactPromise: null,
        activeContextProductId: null,
        chatHistory: [],
        activeStylistWardrobeId: null,
        aiStylistCache: new Map(),
        aiStylistRequestId: 0,
        reconsignTargetItem: null,
        pendingSellImageUrl:
          "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80",
        pendingSellFile: null,
        pendingReconsignPhotos: [],
      };

      let sellerModulePromise = null;
      let sellerModuleLoading = false;

      function ensureSellerModule() {
        if (typeof loadSellerOrders === "function") return Promise.resolve();
        if (sellerModulePromise) return sellerModulePromise;

        sellerModulePromise = new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "/seller.js";
          script.onload = resolve;
          script.onerror = () => {
            sellerModulePromise = null;
            reject(new Error("Không thể tải mã Trung tâm người bán."));
          };
          document.head.append(script);
        });
        return sellerModulePromise;
      }

      function loadSellerCenter() {
        if (typeof loadSellerOrders === "function") {
          loadSellerOrders();
          return;
        }
        if (sellerModuleLoading) return;

        sellerModuleLoading = true;
        ensureSellerModule()
          .then(() => {
            sellerModuleLoading = false;
            const section = document.getElementById("section-seller");
            if (section && !section.classList.contains("hidden")) {
              loadSellerOrders();
            }
          })
          .catch((error) => {
            sellerModuleLoading = false;
            console.error("Could not load seller center", error);
            showToast("Không thể tải Trung tâm người bán. Vui lòng thử lại.", "error");
          });
      }

      function checkIsAdmin(userObj) {
        return Boolean(userObj && userObj.isAdmin);
      }

      // Remove account data from the previous local-only authentication flow.
      localStorage.removeItem("reloop_accounts_db");
      localStorage.removeItem("reloop_user");
      if (isLocalAuthToken(state.token)) {
        state.token = null;
        localStorage.removeItem("reloop_token");
      }

      // Curated high-quality fashion imagery pool for rich catalog display
      const FASHION_IMAGES = [
        "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80",
        "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80",
        "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80",
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80",
        "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=600&q=80",
        "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80",
        "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=80",
        "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=600&q=80",
      ];

      function normalizeProductImage(
        imageUrl,
        fallbackUrl = FASHION_IMAGES[0],
      ) {
        if (!imageUrl || typeof imageUrl !== "string") return fallbackUrl;
        const value = imageUrl.trim();
        if (
          /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(value)
        )
          return value;
        try {
          const parsed = new URL(value, API_BASE);
          if (parsed.protocol === "http:" || parsed.protocol === "https:")
            return parsed.href;
        } catch {
          return fallbackUrl;
        }
        return fallbackUrl;
      }

      function handleImageFallback(img) {
        if (!img || img.dataset.fallbackApplied === "true") return;
        img.dataset.fallbackApplied = "true";
        img.src = FASHION_IMAGES[0];
      }

      document.addEventListener(
        "error",
        (event) => {
          if (event.target instanceof HTMLImageElement) {
            handleImageFallback(event.target);
          }
        },
        true,
      );

      function buildFallbackCatalog() {
        const templates = [
          {
            name: "Áo Sơ Mi Linen Cổ Đức Tự Nhiên",
            cat: "Áo",
            trend: "Minimalist Thanh Lịch",
            color: "Trắng kem",
            mat: "100% Linen hữu cơ",
            orig: 580000,
            price: 245000,
            cond: 96,
            cycle: 2,
            img: FASHION_IMAGES[0],
          },
          {
            name: "Áo Thun Cotton Hữu Cơ Đen Cổ Tròn",
            cat: "Áo",
            trend: "Dạo Phố Cuối Tuần",
            color: "Đen than",
            mat: "100% Organic Cotton",
            orig: 420000,
            price: 180000,
            cond: 96,
            cycle: 1,
            img: FASHION_IMAGES[4],
          },
          {
            name: "Áo Len Tăm Mỏng Cổ Tròn Minimalist",
            cat: "Áo",
            trend: "Minimalist Thanh Lịch",
            color: "Nâu yến mạch",
            mat: "Sợi tre Bamboo",
            orig: 490000,
            price: 195000,
            cond: 94,
            cycle: 1,
            img: FASHION_IMAGES[4],
          },
          {
            name: "Quần Jeans Ống Đứng Vintage Wash",
            cat: "Quần",
            trend: "Dạo Phố Cuối Tuần",
            color: "Xanh chàm nhạt",
            mat: "100% Cotton Denim",
            orig: 720000,
            price: 280000,
            cond: 92,
            cycle: 1,
            img: FASHION_IMAGES[2],
          },
          {
            name: "Quần Tây Ống Suông Cạp Cao",
            cat: "Quần",
            trend: "Công Sở Hiện Đại",
            color: "Đen tuyền",
            mat: "Wool pha Viscose",
            orig: 680000,
            price: 265000,
            cond: 95,
            cycle: 2,
            img: FASHION_IMAGES[6],
          },
          {
            name: "Quần Culottes Đen Dáng Suông",
            cat: "Quần",
            trend: "Minimalist Thanh Lịch",
            color: "Đen tuyền",
            mat: "Tencel tuyết mưa",
            orig: 720000,
            price: 310000,
            cond: 93,
            cycle: 2,
            img: FASHION_IMAGES[2],
          },
          {
            name: "Váy Midi Lụa Satin Xếp Ly Mềm",
            cat: "Váy",
            trend: "Minimalist Thanh Lịch",
            color: "Xanh bơ nhạt",
            mat: "Lụa Tencel sinh học",
            orig: 840000,
            price: 330000,
            cond: 97,
            cycle: 2,
            img: FASHION_IMAGES[3],
          },
          {
            name: "Váy Midi Xếp Ly Xanh Olive",
            cat: "Váy",
            trend: "Minimalist Thanh Lịch",
            color: "Xanh Olive",
            mat: "Tencel mềm mịn",
            orig: 720000,
            price: 310000,
            cond: 92,
            cycle: 3,
            img: FASHION_IMAGES[3],
          },
          {
            name: "Váy Sơ Mi Cổ Bẻ Hoa Nhí",
            cat: "Váy",
            trend: "Dạo Phố Cuối Tuần",
            color: "Kem hoa nhí",
            mat: "Cotton voan",
            orig: 660000,
            price: 295000,
            cond: 93,
            cycle: 2,
            img: FASHION_IMAGES[3],
          },
          {
            name: "Blazer Dáng Suông Vải Đũi Nhật",
            cat: "Áo khoác",
            trend: "Công Sở Hiện Đại",
            color: "Be cát",
            mat: "Linen pha Cotton",
            orig: 950000,
            price: 390000,
            cond: 95,
            cycle: 2,
            img: FASHION_IMAGES[1],
          },
          {
            name: "Áo Khoác Da Lộn Dáng Ngắn",
            cat: "Áo khoác",
            trend: "Dạo Phố Cuối Tuần",
            color: "Nâu cognac",
            mat: "Da thuần chay tái chế",
            orig: 1150000,
            price: 460000,
            cond: 91,
            cycle: 3,
            img: FASHION_IMAGES[5],
          },
          {
            name: "Áo Khoác Trench Ngắn Màu Be",
            cat: "Áo khoác",
            trend: "Công Sở Hiện Đại",
            color: "Be cổ điển",
            mat: "Kaki cotton chống nhăn",
            orig: 1150000,
            price: 460000,
            cond: 95,
            cycle: 1,
            img: FASHION_IMAGES[1],
          },
          {
            name: "Set Áo Ghi Lê & Túi Tote Canvas",
            cat: "Set & Phụ kiện",
            trend: "Dạo Phố Cuối Tuần",
            color: "Kem mộc",
            mat: "Canvas hữu cơ",
            orig: 650000,
            price: 250000,
            cond: 96,
            cycle: 1,
            img: FASHION_IMAGES[7],
          },
          {
            name: "Set Áo Croptop & Chân Váy Trắng",
            cat: "Set & Phụ kiện",
            trend: "Dạo Phố Cuối Tuần",
            color: "Trắng kem",
            mat: "Cotton linen",
            orig: 690000,
            price: 280000,
            cond: 94,
            cycle: 2,
            img: FASHION_IMAGES[7],
          },
          {
            name: "Set Đồ Lười Kẻ Caro & Túi Vải",
            cat: "Set & Phụ kiện",
            trend: "Dạo Phố Cuối Tuần",
            color: "Be xanh",
            mat: "Cotton kẻ caro",
            orig: 620000,
            price: 265000,
            cond: 93,
            cycle: 2,
            img: FASHION_IMAGES[7],
          },
        ];
        const list = [];
        for (let i = 0; i < templates.length; i++) {
          const t = templates[i % templates.length];
          const variantNum = Math.floor(i / templates.length) + 1;
          list.push({
            id: `prod-${i + 1}`,
            name: variantNum > 1 ? `${t.name} #${variantNum}` : t.name,
            category: t.cat,
            trend: t.trend,
            color: t.color,
            material: t.mat,
            size: ["S", "M", "L", "FreeSize"][i % 4],
            original_price: t.orig,
            price: t.price + (i % 3) * 15000,
            condition_percent: Math.max(85, t.cond - (i % 5)),
            cycle: i % 3 === 0 ? 2 : i % 7 === 0 ? 3 : 1,
            image_url: t.img,
            condition_note:
              "Bề mặt vải mịn đẹp, đường may chắc chắn, đã khử khuẩn hơi nước chuẩn RE:LOOP.",
          });
        }
        return list;
      }

      // =========================================================
      // API HELPER (CONNECTED TO http://127.0.0.1:8000)
      // =========================================================
      async function apiFetch(path, options = {}) {
        const headers = options.headers ? { ...options.headers } : {};
        if (state.token) {
          headers["Authorization"] = `Bearer ${state.token}`;
        }
        if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
          headers["Content-Type"] = "application/json";
        }
        let res;
        try {
          res = await fetch(`${API_BASE}${path}`, { ...options, headers });
        } catch (netErr) {
          const err = new Error("Không thể kết nối máy chủ Backend.");
          err.isNetworkError = true;
          throw err;
        }
        const text = await res.text();
        let data = {};
        try {
          data = text ? JSON.parse(text) : {};
        } catch {
          data = { raw: text };
        }
        if (!res.ok) {
          const detail = data.detail;
          let errorMessage;
          if (typeof detail === "string") {
            errorMessage = detail;
          } else if (Array.isArray(detail)) {
            const fieldLabels = {
              name: "Họ và tên",
              email: "Email",
              password: "Mật khẩu",
              height: "Chiều cao",
              weight: "Cân nặng",
            };
            errorMessage = detail
              .map((issue) => {
                const field = Array.isArray(issue.loc)
                  ? issue.loc[issue.loc.length - 1]
                  : null;
                const label = fieldLabels[field] || field;
                return `${label ? `${label}: ` : ""}${issue.msg || "Dữ liệu không hợp lệ"}`;
              })
              .join("; ");
          } else if (detail && typeof detail === "object") {
            errorMessage = detail.message || JSON.stringify(detail);
          }
          const err = new Error(
            errorMessage || data.message || `HTTP ${res.status}`,
          );
          err.status = res.status;
          err.isHttpError = true;
          throw err;
        }
        return data;
      }

      function updateBackendIndicator(online, detailText) {
        state.backendOnline = online;
        const dot = document.getElementById("api-status-dot");
        const txt = document.getElementById("api-status-text");
        const barDot = document.getElementById("admin-bar-status-dot");
        const barTxt = document.getElementById("admin-bar-status-text");

        if (online) {
          if (dot)
            dot.className =
              "inline-block w-2 h-2 rounded-full bg-eco-500 shrink-0";
          if (txt)
            txt.textContent = detailText || "Backend Online (127.0.0.1:8000)";
          if (barDot)
            barDot.className = "inline-block w-2 h-2 rounded-full bg-eco-400";
          if (barTxt)
            barTxt.textContent =
              detailText || "Đã kết nối Backend FastAPI (127.0.0.1:8000)";
        } else {
          if (dot)
            dot.className =
              "inline-block w-2 h-2 rounded-full bg-amber-500 shrink-0";
          if (txt) txt.textContent = detailText || "Backend Offline";
          if (barDot)
            barDot.className = "inline-block w-2 h-2 rounded-full bg-amber-400";
          if (barTxt)
            barTxt.textContent =
              detailText ||
              "Chế độ Offline (Chưa phát hiện server 127.0.0.1:8000)";
        }
      }

      async function loadCharityProjects() {
        try {
          const response = await apiFetch("/api/charity/projects");
          if (!Array.isArray(response.projects)) {
            throw new Error("Máy chủ trả về danh sách dự án quỹ không hợp lệ.");
          }
          state.charityProjects = response.projects.map((project) => ({
            id: project.id,
            title: project.name,
            desc: project.description,
            raised: project.raised_vnd,
            goal: project.goal_vnd,
          }));
          state.charityProjectsError = null;
        } catch (error) {
          state.charityProjects = [];
          state.charityProjectsError =
            error.message || "Không tải được dự án quỹ.";
        }
        renderGreenSection();
      }

      async function syncFromBackend(showToastMsg = false) {
        if (showToastMsg && !checkIsAdmin(state.user)) {
          showToast(
            "Tính năng đồng bộ Backend chỉ dành cho tài khoản Quản trị viên (Admin).",
            "warning",
          );
          return;
        }

        try {
          void loadCharityProjects();
          const prodRes = await apiFetch("/api/products?limit=200");
          const rawProducts = Array.isArray(prodRes)
            ? prodRes
            : prodRes.items || prodRes.products || [];
          state.introApiProductCount = rawProducts.length;
          window.updateIntroProductCount?.(rawProducts.length);
          updateBackendIndicator(
            true,
            `Đã kết nối Backend FastAPI • ${rawProducts.length} sản phẩm từ máy chủ`,
          );

          const mapped = rawProducts.map((p, idx) => ({
            id: p.id || `api-p-${idx}`,
            name: p.name || p.title || "Trang phục tuần hoàn",
            category: p.category || "Áo",
            trend: p.trend || p.style_trend || "",
            color: p.color || "Tự nhiên",
            material: p.material || "Cotton hữu cơ",
            size: p.size || "M",
            original_price:
              p.original_price || Math.round((p.price || 220000) * 2.2),
            price: p.price || 220000,
            condition_percent:
              p.condition_percent ?? p.condition_score ?? p.condition ?? 95,
            cycle: p.cycle ?? p.lifecycle_count ?? 1,
            created_at: p.created_at || p.createdAt || null,
            status: p.status || "available",
            seller_id: p.seller_id || null,
            seller_name: p.seller_name || null,
            review_summary: p.review_summary || null,
            description: p.description || "",
            image_url: normalizeProductImage(
              p.image_url,
              FASHION_IMAGES[idx % FASHION_IMAGES.length],
            ),
            condition_note:
              p.condition_note ||
              p.ai_note ||
              "Đã kiểm định chất lượng bởi hệ thống AI RE:LOOP.",
          }));

          state.products =
            mapped.length >= 15
              ? mapped
              : [
                  ...mapped,
                  ...buildFallbackCatalog().slice(0, 15 - mapped.length),
                ];

          if (state.token) {
            try {
              const me = await apiFetch("/api/auth/me");
              const u = me.user || me;
              const previousUserId = state.user?.id || null;
              const mergedUser = {
                id: u.id,
                name: u.full_name || u.name || "Thành viên RE:LOOP",
                email: u.email,
                points: u.green_points ?? u.points ?? 450,
                co2_saved: u.co2_saved ?? 0,
                water_saved: u.water_saved ?? 0,
                height: u.height_cm || u.height || 165,
                weight: u.weight_kg || u.weight || 55,
                emailVerified:
                  u.email_verified === undefined
                    ? true
                    : u.email_verified === true || u.email_verified === 1,
                isAdmin: Boolean(me.is_admin ?? u.is_admin),
              };
              state.user = mergedUser;
              if (previousUserId !== mergedUser.id) invalidateImpactState();
              state.notifications = Array.isArray(me.notifications)
                ? me.notifications
                : [];
              renderNotifications();
              if (Array.isArray(me.wardrobe)) {
                state.wardrobe = me.wardrobe
                  .filter((item) => !item.reconsigned)
                  .map((item) => ({
                    id: item.id,
                    source_product_id: item.source_product_id,
                    name: item.name || item.title,
                    category: item.category,
                    color: item.color,
                    material: item.material,
                    size: item.size,
                    price: item.price ?? item.paid_price,
                    original_price: item.original_price,
                    condition_percent:
                      item.condition_percent ?? item.condition_score ?? 95,
                    cycle: item.cycle,
                    purchased_at: item.purchased_at,
                    image_url: item.image_url,
                  }));
              }
              state.orders = [];
              state.ordersError = null;
              state.complaints = [];
              state.complaintBadgeLoadedAt = 0;
              if (Array.isArray(me.active_vouchers)) {
                state.vouchers = me.active_vouchers;
              }
            } catch (e) {
              console.warn("Token expired or /api/auth/me format:", e.message);
              if (e.status === 401 || e.status === 404) {
                state.token = null;
                state.user = null;
                localStorage.removeItem("reloop_token");
              }
            }
          }

          if (showToastMsg)
            showToast(
              "Admin: Đã đồng bộ dữ liệu mới nhất từ server 127.0.0.1:8000!",
              "success",
            );
        } catch (err) {
          state.charityProjects = [];
          state.charityProjectsError =
            "Không kết nối được máy chủ để tải dự án quỹ.";
          updateBackendIndicator(
            false,
            "Đang chạy dữ liệu cục bộ (Server 127.0.0.1:8000 chưa phản hồi)",
          );
          if (state.products.length === 0) {
            state.products = buildFallbackCatalog();
          }
          if (showToastMsg)
            showToast(
              "Admin: Không kết nối được tới 127.0.0.1:8000. Hãy kiểm tra terminal!",
              "warning",
            );
        }

        refreshAllUI();
        if (state.token && !isLocalAuthToken(state.token)) {
          await loadConversations(true);
        }
      }

      // =========================================================
      // AUTHENTICATION (BACKEND-ONLY REGISTRATION AND LOGIN)
      // =========================================================
      let currentAuthMode = "login";

      function showAuthError(msg, action = null) {
        const box = document.getElementById("auth-error-box");
        if (!box) return;
        if (msg) {
          box.replaceChildren();
          const message = document.createElement("span");
          message.textContent = msg;
          box.appendChild(message);
          if (action) {
            const actionContainer = document.createElement("div");
            actionContainer.className = "mt-1.5";
            const button = document.createElement("button");
            button.type = "button";
            button.className =
              "btn btn-sm btn-tertiary underline font-bold text-rose-800 hover:text-rose-950";
            button.textContent = action.label;
            if (action.icon) {
              button.prepend(
                document.createRange().createContextualFragment(
                  renderUiIcon(action.icon, 16),
                ),
              );
            }
            button.addEventListener("click", () => action.run());
            actionContainer.appendChild(button);
            box.appendChild(actionContainer);
          }
          box.classList.remove("hidden");
        } else {
          box.replaceChildren();
          box.classList.add("hidden");
        }
      }

      function switchToRegisterWithEmail(prefillEmail = "") {
        openAuthModal("register", true);
        if (prefillEmail) {
          document.getElementById("auth-email").value = prefillEmail;
          document.getElementById("auth-password").value = "";
          document.getElementById("auth-name").focus();
        }
      }

      function switchToLoginWithEmail(prefillEmail = "") {
        openAuthModal("login", true);
        if (prefillEmail) {
          document.getElementById("auth-email").value = prefillEmail;
          document.getElementById("auth-password").value = "";
          document.getElementById("auth-password").focus();
        }
      }

      function setAuthPasswordVisibility(isVisible) {
        const passInput = document.getElementById("auth-password");
        const toggle = document.getElementById("auth-password-toggle");
        const label = isVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu";

        passInput.type = isVisible ? "text" : "password";
        toggle.setAttribute("aria-label", label);
        toggle.setAttribute("title", label);
        toggle.setAttribute("aria-pressed", String(isVisible));
        document
          .getElementById("auth-password-eye")
          .classList.toggle("hidden", isVisible);
        document
          .getElementById("auth-password-eye-off")
          .classList.toggle("hidden", !isVisible);
      }

      function toggleAuthPasswordVisibility() {
        const passInput = document.getElementById("auth-password");
        setAuthPasswordVisibility(passInput.type === "password");
      }

      function openAuthModal(mode = "login", preserveInputs = false) {
        currentAuthMode = mode;
        showAuthError("");
        const modal = document.getElementById("auth-modal");
        const regFields = document.getElementById("auth-register-fields");
        const nameInput = document.getElementById("auth-name");
        const emailInput = document.getElementById("auth-email");
        const passInput = document.getElementById("auth-password");
        const passwordField = document.getElementById("auth-password-field");
        setAuthPasswordVisibility(false);
        const modeTabs = document.getElementById("auth-mode-tabs");
        const forgotLink = document.getElementById("forgot-password-link");
        const forgotBackLink = document.getElementById(
          "forgot-password-back-link",
        );
        const emailHelp = document.getElementById("auth-email-help");
        const title = document.getElementById("auth-modal-title");
        const subtitle = document.getElementById("auth-modal-subtitle");
        const btn = document.getElementById("auth-submit-btn");
        const tabLogin = document.getElementById("tab-auth-login");
        const tabReg = document.getElementById("tab-auth-register");

        if (!preserveInputs) {
          nameInput.value = "";
          emailInput.value = "";
          passInput.value = "";
        }

        modal.classList.remove("hidden");
        const isForgotPassword = mode === "forgot-password";
        modeTabs.classList.toggle("hidden", isForgotPassword);
        passwordField.classList.toggle("hidden", isForgotPassword);
        passInput.required = !isForgotPassword;
        forgotLink.classList.toggle("hidden", mode !== "login");
        forgotBackLink.classList.toggle("hidden", !isForgotPassword);

        if (mode === "register") {
          regFields.classList.remove("hidden");
          nameInput.required = true;
          title.textContent = "Tạo tài khoản RE:LOOP";
          subtitle.textContent =
            "Đăng ký thành viên mới để nhận ngay +100 Điểm Xanh";
          emailHelp.textContent =
            "Bạn sẽ nhận liên kết xác minh qua email để kích hoạt tài khoản.";
          btn.textContent = "Đăng ký & Nhận +100 Điểm Xanh";
          tabReg.className =
            "py-2 rounded-lg text-xs font-bold bg-white text-ink-900 shadow-xs";
          tabLogin.className =
            "py-2 rounded-lg text-xs font-semibold text-ink-600";
        } else if (isForgotPassword) {
          regFields.classList.add("hidden");
          nameInput.required = false;
          passInput.value = "";
          title.textContent = "Quên mật khẩu?";
          subtitle.textContent =
            "Chúng tôi sẽ gửi liên kết bảo mật đến email của bạn";
          emailHelp.textContent =
            "Nhập email đã đăng ký. Hãy kiểm tra cả hộp thư Spam.";
          btn.textContent = "Gửi liên kết đặt lại";
        } else {
          regFields.classList.add("hidden");
          nameInput.required = false;
          title.textContent = "Đăng nhập RE:LOOP";
          subtitle.textContent =
            "Truy cập tủ đồ số, Điểm Xanh và ưu đãi thành viên";
          emailHelp.textContent = "Dùng email bạn đã đăng ký trên RE:LOOP.";
          btn.textContent = "Đăng nhập ngay";
          tabLogin.className =
            "py-2 rounded-lg text-xs font-bold bg-white text-ink-900 shadow-xs";
          tabReg.className =
            "py-2 rounded-lg text-xs font-semibold text-ink-600";
        }
      }

      function closeAuthModal() {
        showAuthError("");
        setAuthPasswordVisibility(false);
        document.getElementById("auth-modal").classList.add("hidden");
      }

      async function resendVerificationEmail(email) {
        try {
          const response = await apiFetch("/api/auth/resend-verification", {
            method: "POST",
            body: JSON.stringify({ email }),
          });
          showAuthError(response.message);
          showToast(response.message, "success");
        } catch (error) {
          const message = `Không thể gửi lại email xác minh: ${error.message}`;
          showAuthError(message);
          showToast(message, "error");
        }
      }

      async function handleAuthSubmit(e) {
        e.preventDefault();
        showAuthError("");

        const rawEmail = document.getElementById("auth-email").value.trim();
        const email = rawEmail.toLowerCase();
        const emailInput = document.getElementById("auth-email");
        const password = document.getElementById("auth-password").value;
        const fullNameInput = document.getElementById("auth-name").value.trim();
        const height =
          Number(document.getElementById("auth-height").value) || 165;
        const weight =
          Number(document.getElementById("auth-weight").value) || 55;

        if (!email) {
          showAuthError("Vui lòng nhập địa chỉ Email.");
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          emailInput.setCustomValidity("Vui lòng nhập địa chỉ email hợp lệ.");
          emailInput.reportValidity();
          showAuthError("Vui lòng nhập địa chỉ email hợp lệ.");
          return;
        }
        emailInput.setCustomValidity("");

        if (currentAuthMode === "forgot-password") {
          try {
            const response = await apiFetch("/api/auth/forgot-password", {
              method: "POST",
              body: JSON.stringify({ email: rawEmail }),
            });
            document.getElementById("auth-email-help").textContent =
              response.message;
            showToast(
              "Nếu email thuộc tài khoản hợp lệ, hướng dẫn sẽ được gửi đến hộp thư (kể cả Spam).",
              "success",
            );
          } catch (error) {
            const message = error.isNetworkError
              ? "Không thể kết nối máy chủ. Vui lòng thử lại sau."
              : `Không thể gửi yêu cầu đặt lại mật khẩu: ${error.message || "Vui lòng thử lại."}`;
            showAuthError(message);
            showToast(message, "error");
          }
          return;
        }

        if (!password) {
          showAuthError("Vui lòng nhập mật khẩu.");
          return;
        }

        // =========================================================
        // ACCOUNT REGISTRATION FLOW
        // =========================================================
        if (currentAuthMode === "register") {
          if (!fullNameInput) {
            showAuthError("Vui lòng nhập Họ và tên của bạn để tạo tài khoản.");
            return;
          }
          if (password.length < 6) {
            showAuthError("Mật khẩu phải có ít nhất 6 ký tự.");
            return;
          }

          let backendRes;
          try {
            backendRes = await apiFetch("/api/auth/register", {
              method: "POST",
              body: JSON.stringify({
                name: fullNameInput,
                email: rawEmail,
                password,
                height,
                weight,
              }),
            });
          } catch (err) {
            if (err.isHttpError) {
              // Backend explicitly rejected registration (e.g., email already registered in SQLite)
              const detail = (err.message || "").toLowerCase();
              if (
                detail.includes("exist") ||
                detail.includes("already") ||
                detail.includes("registered") ||
                detail.includes("tồn tại") ||
                err.status === 400 ||
                err.status === 409
              ) {
                showAuthError(
                  `Tài khoản với email "${rawEmail}" đã tồn tại trên máy chủ!`,
                  {
                    label: "Chuyển sang Đăng nhập",
                    icon: "arrowRight",
                    run: () => switchToLoginWithEmail(rawEmail),
                  },
                );
                showToast("Email đã được đăng ký trước đó!", "warning");
              } else {
                showAuthError(`Đăng ký không thành công: ${err.message}`);
              }
              return;
            }
            const message = err.isNetworkError
              ? "Chưa nhận được phản hồi từ máy chủ nên chưa xác nhận được tài khoản đã tạo hay chưa. Nếu tài khoản đã được tạo, hãy kiểm tra Gmail (kể cả Spam) và xác minh email trước khi đăng nhập. Nếu chưa nhận được thư, hãy đăng nhập để yêu cầu gửi lại email xác minh."
              : `Đăng ký không thành công: ${err.message || "Lỗi không xác định."}`;
            showAuthError(message);
            showToast(message, err.isNetworkError ? "warning" : "error");
            return;
          }

          document.getElementById("auth-password").value = "";
          const registrationMessage = backendRes.email_sent
            ? backendRes.message
            : `${backendRes.message} ${backendRes.email_notice || "Email chưa được gửi; bạn có thể thử gửi lại."}`;
          showAuthError(registrationMessage, {
            label: "Gửi lại email xác minh",
            run: () => resendVerificationEmail(email),
          });
          showToast(
            backendRes.email_sent
              ? "Đã gửi email xác minh. Hãy kiểm tra Gmail, kể cả Spam."
              : "Tài khoản đã tạo nhưng email xác minh chưa được gửi.",
            backendRes.email_sent ? "success" : "warning",
          );
          return;
        }

        // =========================================================
        // ACCOUNT LOGIN FLOW
        // =========================================================
        let backendLoginRes = null;
        try {
          backendLoginRes = await apiFetch("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ email: rawEmail, password }),
          });
        } catch (err) {
          if (err.isHttpError) {
            if (
              err.status === 404 ||
              (err.message || "").toLowerCase().includes("not found") ||
              (err.message || "").toLowerCase().includes("không tồn tại")
            ) {
              showAuthError(
                `Tài khoản "${rawEmail}" không tồn tại trong hệ thống!`,
                {
                  label: "Tạo tài khoản mới với email này",
                  icon: "arrowRight",
                  run: () => switchToRegisterWithEmail(rawEmail),
                },
              );
            } else if (err.status === 401) {
              showAuthError("Email hoặc mật khẩu chưa chính xác.");
            } else if (
              err.status === 403 &&
              (err.message || "").toLowerCase().includes("xác minh")
            ) {
              showAuthError(err.message, {
                label: "Gửi lại email xác minh",
                run: () => resendVerificationEmail(email),
              });
            } else {
              showAuthError(`Đăng nhập không thành công: ${err.message}`);
            }
            showToast("Đăng nhập thất bại!", "warning");
            return;
          }
          const message = err.isNetworkError
            ? "Không thể kết nối backend. Vui lòng kiểm tra máy chủ và thử đăng nhập lại."
            : `Đăng nhập không thành công: ${err.message || "Lỗi không xác định."}`;
          showAuthError(message);
          showToast(message, "error");
          return;
        }

        const accessToken = backendLoginRes.access_token;
        if (typeof accessToken !== "string" || !accessToken.trim()) {
          const message = "Backend không trả về phiên đăng nhập hợp lệ.";
          showAuthError(message);
          showToast(message, "error");
          return;
        }

        const u = backendLoginRes.user || {};
        state.token = accessToken;
        state.user = {
          id: u.id,
          name: u.full_name || u.name || rawEmail.split("@")[0],
          email: u.email || rawEmail,
          points: u.green_points ?? u.points ?? 0,
          co2_saved: u.co2_saved ?? 0,
          water_saved: u.water_saved ?? 0,
          height: u.height_cm || u.height || 165,
          weight: u.weight_kg || u.weight || 55,
          emailVerified:
            u.email_verified === undefined
              ? true
              : u.email_verified === true || u.email_verified === 1,
          isAdmin: Boolean(u.is_admin),
        };
        invalidateImpactState();
        localStorage.setItem("reloop_token", state.token);
        closeAuthModal();
        refreshAllUI();
        showToast(`Chào mừng ${state.user.name} quay lại!`, "success");
        await syncFromBackend(false);
        if (!document.getElementById("section-green").classList.contains("hidden")) {
          await loadImpactData(true);
        }
      }

      async function logoutUser() {
        let revocationError = null;
        if (state.token && !isLocalAuthToken(state.token)) {
          try {
            await apiFetch("/api/auth/logout", { method: "POST" });
          } catch (error) {
            revocationError = error;
            console.warn("Không thể thu hồi phiên đăng nhập trên Backend:", error.message);
          }
        }
        stopNotificationsPolling();
        const messagesSection = document.getElementById("section-messages");
        if (messagesSection && !messagesSection.classList.contains("hidden")) {
          switchTab("store");
        }
        closeMessagesSocket();
        state.token = null;
        state.user = null;
        invalidateImpactState();
        state.notifications = [];
        state.conversations = [];
        state.unreadMessageCount = 0;
        state.activeConversationId = null;
        renderConversations();
        document.getElementById("conversation-thread").textContent =
          "Chọn một hội thoại để xem tin nhắn.";
        localStorage.removeItem("reloop_token");
        localStorage.removeItem("reloop_user");
        toggleUserDropdown(false);
        toggleNotifications(false);
        refreshAllUI();
        if (!document.getElementById("section-green").classList.contains("hidden")) {
          loadImpactData(true);
        }
        showToast(
          revocationError
            ? "Đã đăng xuất trên thiết bị này nhưng chưa thu hồi được phiên trên máy chủ."
            : "Đã đăng xuất tài khoản.",
          revocationError ? "warning" : "info",
        );
      }

      function toggleUserDropdown(force) {
        const el = document.getElementById("user-dropdown");
        if (typeof force === "boolean") {
          el.classList.toggle("hidden", !force);
        } else {
          el.classList.toggle("hidden");
        }
        if (!el.classList.contains("hidden")) refreshComplaintBadge();
      }

      function updateComplaintBadge(items) {
        const badge = document.getElementById("complaint-open-count");
        if (!badge) return;
        const activeCount = items.filter((item) =>
          ["open", "seller_responded", "escalated"].includes(item.status),
        ).length;
        badge.textContent = activeCount > 99 ? "99+" : String(activeCount);
        badge.classList.toggle("hidden", activeCount === 0);
        state.complaintBadgeLoadedAt = Date.now();
      }

      async function refreshComplaintBadge() {
        const badge = document.getElementById("complaint-open-count");
        if (!badge || !state.token || isLocalAuthToken(state.token)) return;
        if (Date.now() - state.complaintBadgeLoadedAt < 30000) return;
        state.complaintBadgeLoadedAt = Date.now();
        try {
          const endpoint = checkIsAdmin(state.user)
            ? "/api/admin/complaints"
            : "/api/complaints/mine";
          const response = await apiFetch(endpoint);
          const items = Array.isArray(response.items) ? response.items : [];
          updateComplaintBadge(items);
        } catch (error) {
          state.complaintBadgeLoadedAt = 0;
          showToast(`Không tải được số khiếu nại: ${error.message}`, "error");
        }
      }

      function toggleNotifications(force) {
        const el = document.getElementById("notifications-panel");
        if (typeof force === "boolean") {
          el.classList.toggle("hidden", !force);
        } else {
          el.classList.toggle("hidden");
        }
        if (!el.classList.contains("hidden")) {
          toggleUserDropdown(false);
        }
      }

      function formatNotificationDate(value) {
        if (!value) return "Vừa xong";
        const date = new Date(value);
        return Number.isNaN(date.getTime())
          ? value
          : date.toLocaleString("vi-VN");
      }

      async function openAdminUsers() {
        if (!checkIsAdmin(state.user)) {
          showToast(
            "Chức năng này chỉ dành cho tài khoản Quản trị viên.",
            "warning",
          );
          return;
        }
        switchTab("admin-users");
        await loadAdminUsers();
      }

      async function loadAdminUsers() {
        if (!checkIsAdmin(state.user)) {
          showToast(
            "Chức năng này chỉ dành cho tài khoản Quản trị viên.",
            "warning",
          );
          switchTab("store");
          return;
        }

        const status = document.getElementById("admin-users-status");
        const list = document.getElementById("admin-users-list");
        status.textContent = "Đang tải danh sách tài khoản...";
        list.innerHTML = `
          <tr>
            <td colspan="4" class="px-4 py-8 text-center text-xs text-ink-500">
              Đang tải...
            </td>
          </tr>`;

        try {
          const response = await apiFetch("/api/admin/users");
          if (!Array.isArray(response.items)) {
            throw new Error("Máy chủ trả về danh sách tài khoản không hợp lệ.");
          }
          status.textContent = `Tổng cộng ${response.items.length.toLocaleString("vi-VN")} tài khoản`;
          if (response.items.length === 0) {
            list.innerHTML = `
              <tr>
                <td colspan="4" class="px-4 py-8 text-center text-xs text-ink-500">
                  Chưa có tài khoản nào.
                </td>
              </tr>`;
            return;
          }

          list.innerHTML = response.items
            .map(
              (account) => `
                <tr>
                  <td class="px-4 py-3 font-medium text-ink-900">${escapeHtml(account.name || "—")}</td>
                  <td class="px-4 py-3 text-ink-700">${escapeHtml(account.email || "—")}</td>
                  <td class="px-4 py-3 text-ink-600">${escapeHtml(account.created_at ? formatNotificationDate(account.created_at) : "—")}</td>
                  <td class="px-4 py-3">
                    ${
                      account.is_admin
                        ? '<span class="text-xs font-semibold text-ink-500">Tài khoản quản trị</span>'
                        : `<button type="button" data-user-id="${escapeHtml(account.id)}" onclick="deleteAdminUser(this.dataset.userId)" class="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50">Xóa</button>`
                    }
                  </td>
                </tr>`,
            )
            .join("");
        } catch (error) {
          status.textContent = "Không tải được danh sách tài khoản.";
          list.innerHTML = `
            <tr>
              <td colspan="4" class="px-4 py-8 text-center text-xs text-rose-700">
                ${escapeHtml(error.message || "Đã xảy ra lỗi khi tải dữ liệu.")}
              </td>
            </tr>`;
          showToast(`Không tải được tài khoản: ${error.message}`, "error");
        } finally {
          await loadAdminCodOrders();
        }
      }

      async function deleteAdminUser(userId) {
        if (!checkIsAdmin(state.user)) {
          showToast("Chức năng này chỉ dành cho tài khoản Quản trị viên.", "warning");
          return;
        }
        if (
          !window.confirm(
            "Xóa vĩnh viễn tài khoản này cùng đơn hàng, tin nhắn, khiếu nại và dữ liệu liên quan? Tin đăng đã có người mua sẽ được ẩn khỏi sàn nhưng giữ lại để bảo toàn lịch sử của người mua. Thao tác này không thể hoàn tác.",
          )
        ) {
          return;
        }

        try {
          const result = await apiFetch(
            `/api/admin/users/${encodeURIComponent(userId)}`,
            { method: "DELETE" },
          );
          showToast(
            [result.message, result.storage_cleanup_warning].filter(Boolean).join(" "),
            result.storage_cleanup_warning ? "warning" : "success",
          );
          await loadAdminUsers();
        } catch (error) {
          showToast(`Không thể xóa tài khoản: ${error.message}`, "error");
        }
      }

      async function loadAdminCodOrders() {
        const status = document.getElementById("admin-cod-orders-status");
        const list = document.getElementById("admin-cod-orders-list");
        if (!status || !list || !checkIsAdmin(state.user)) return;
        status.textContent = "Đang tải đơn COD...";
        list.innerHTML = `<p class="p-4 text-sm text-ink-500">Đang tải...</p>`;
        try {
          const response = await apiFetch("/api/admin/orders/cod");
          if (!Array.isArray(response.items)) {
            throw new Error("Máy chủ trả về danh sách đơn COD không hợp lệ.");
          }
          status.textContent = `${response.items.length} đơn COD đang chờ giao hàng`;
          if (!response.items.length) {
            list.innerHTML = `<p class="p-4 text-sm text-ink-500">Không có đơn COD cần xử lý.</p>`;
            return;
          }
          list.innerHTML = response.items.map((order) => `
            <article class="space-y-2 p-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <strong class="text-sm text-ink-900">Đơn #${escapeHtml(order.id)}</strong>
                <strong class="text-sm text-eco-700">${formatVND(order.total_vnd)}</strong>
              </div>
              <p class="text-sm text-ink-800">${escapeHtml(order.items.map((item) => item.title).join(", "))}</p>
              <p class="text-xs text-ink-600">${escapeHtml(order.recipient_name)} · ${escapeHtml(order.phone)} · ${escapeHtml(order.shipping_address)}</p>
              <div class="flex flex-wrap gap-2">
                <button type="button" data-order-id="${escapeHtml(order.id)}" onclick="updateCodOrder(this.dataset.orderId,'complete',this)" class="min-h-11 rounded-xl bg-eco-600 px-4 py-2 text-xs font-semibold text-white">Xác nhận đã giao</button>
                <button type="button" data-order-id="${escapeHtml(order.id)}" onclick="updateCodOrder(this.dataset.orderId,'cancel',this)" class="min-h-11 rounded-xl border border-rose-300 px-4 py-2 text-xs font-semibold text-rose-700">Hủy đơn</button>
              </div>
            </article>
          `).join("");
        } catch (error) {
          status.textContent = "Không tải được đơn COD.";
          list.innerHTML = `<p class="p-4 text-sm text-rose-700">${escapeHtml(error.message || "Đã xảy ra lỗi.")}</p>`;
        }
      }

      async function updateCodOrder(orderId, action, button) {
        if (!checkIsAdmin(state.user) || !orderId || !button || button.disabled) return;
        button.disabled = true;
        try {
          const result = await apiFetch(
            `/api/admin/orders/${encodeURIComponent(orderId)}/${action}-cod`,
            { method: "POST" },
          );
          showToast(result.message || "Đã cập nhật đơn COD.", "success");
          await Promise.all([loadAdminCodOrders(), loadMyOrders()]);
        } catch (error) {
          showToast(`Không thể cập nhật đơn COD: ${error.message}`, "error");
        } finally {
          button.disabled = false;
        }
      }

      function escapeHtml(value) {
        return String(value ?? "").replace(
          /[&<>"']/g,
          (char) =>
            ({
              "&": "&amp;",
              "<": "&lt;",
              ">": "&gt;",
              '"': "&quot;",
              "'": "&#039;",
            })[char],
        );
      }

      const reviewCriterionLabels = {
        accuracy: "Đúng mô tả",
        quality: "Chất lượng",
        packaging: "Đóng gói",
        communication: "Giao tiếp",
      };

      function reviewModalContent() {
        return document.getElementById("seller-review-modal-content");
      }

      function closeSellerReviewModal() {
        const modal = document.getElementById("seller-review-modal");
        modal?.classList.add("hidden");
        (state.reviewDraft?.photos || []).forEach((photo) => {
            if (photo.previewUrl) URL.revokeObjectURL(photo.previewUrl);
        });
        state.reviewDraft = null;
        state.reviewSubmitting = false;
      }

      function reviewStatus(message, isError = false) {
        const status = reviewModalContent()?.querySelector("[data-rv-status]");
        if (!status) return;
        status.textContent = message;
        status.className = isError
            ? "mt-3 text-sm text-rose-700"
            : "mt-3 text-sm text-eco-800";
      }

      async function reviewGetWithRetry(path) {
        let lastError;
        for (let attempt = 0; attempt < 3; attempt += 1) {
            const controller = new AbortController();
            const timeout = window.setTimeout(() => controller.abort(), 15000);
            try {
              if (attempt > 0) reviewStatus("Đang đánh thức máy chủ…");
              return await apiFetch(path, { signal: controller.signal });
            } catch (error) {
              lastError = error;
              if (!error.isNetworkError || attempt === 2) throw error;
              reviewStatus("Đang đánh thức máy chủ…");
              await new Promise((resolve) =>
                window.setTimeout(resolve, 1200 * (attempt + 1)),
              );
            } finally {
              window.clearTimeout(timeout);
            }
        }
        throw lastError || new Error("Không thể tải dữ liệu đánh giá.");
      }

      async function loadEligibleReviews() {
        if (!state.token || isLocalAuthToken(state.token)) {
            state.reviewEligible = [];
            state.reviewFeatureAvailable = false;
            renderPurchasedOrders();
            return;
        }
        if (state.reviewEligibleLoading) return;
        state.reviewEligibleLoading = true;
        try {
            const response = await reviewGetWithRetry("/api/reviews/eligible");
            state.reviewEligible = Array.isArray(response.items)
              ? response.items
              : [];
            state.reviewAllowedTags = Array.isArray(response.allowed_tags)
              ? response.allowed_tags
              : [];
            state.reviewRewardPointsRemaining = Math.max(
              0,
              Number(response.reward_points_remaining) || 0,
            );
            state.reviewFeatureAvailable = true;
            state.reviewEligibleError = null;
        } catch (error) {
            state.reviewEligible = [];
            state.reviewFeatureAvailable = false;
            state.reviewEligibleError = error.isNetworkError
              ? "Chưa kết nối được máy chủ đánh giá. Hãy thử tải lại đơn hàng."
              : Number(error.status) >= 500
                ? "Máy chủ đang gặp sự cố khi tải đánh giá. Hãy thử lại sau."
                : null;
        } finally {
            state.reviewEligibleLoading = false;
            renderPurchasedOrders();
        }
      }

      function eligibleReviewFor(order, item) {
        return state.reviewEligible.find(
            (entry) =>
              entry.order_id === order.order_id &&
              entry.product_id === item.product_id,
        );
      }

      function reviewImageUrl(value) {
        if (typeof value !== "string" || !value.trim()) return "";
        if (/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(value)) {
            return value;
        }
        try {
            const url = new URL(value, API_BASE);
            return ["http:", "https:"].includes(url.protocol) ? url.href : "";
        } catch {
            return "";
        }
      }

      function sellerRatingMarkup(sellerId, summary, compact = false) {
        if (!sellerId || !summary) return "";
        const count = Math.max(0, Number(summary.review_count) || 0);
        const score = Number(summary.score);
        const label = summary.badge || (count < 3 ? "Người bán mới" : "");
        const scoreText = Number.isFinite(score)
            ? score.toLocaleString("vi-VN", {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })
            : "4,2";
        const text =
            count < 3
              ? `${scoreText} sao · ${label}`
              : `${scoreText} sao · ${count} đánh giá${label ? ` · ${label}` : ""}`;
        return `<button type="button" class="rv-link ${compact ? "text-[11px]" : "text-xs"} font-semibold text-eco-700 underline-offset-2 hover:underline" data-seller-id="${escapeHtml(sellerId)}" onclick="openSellerProfile(this.dataset.sellerId)" aria-label="Xem hồ sơ người bán: ${escapeHtml(text)}">${renderUiIcon("star", 16, true)} ${escapeHtml(text)}</button>`;
      }

      function renderSellerProfile(profile) {
        const content = reviewModalContent();
        if (!content) return;
        state.reviewProfile = profile;
        const level = profile.level || {};
        const thresholds = [0, 500, 1500, 3000, 6000];
        const baseXp = thresholds[Math.max(0, (Number(level.level) || 1) - 1)] || 0;
        const nextXp = Number(level.xp_next);
        const progress = Number.isFinite(nextXp)
            ? Math.max(0, Math.min(100, ((Number(level.xp) - baseXp) / (nextXp - baseXp)) * 100))
            : 100;
        const score = Number(profile.score);
        const scoreText = Number.isFinite(score)
            ? score.toLocaleString("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
            : "4,2";
        const scorePercent = Number.isFinite(score)
            ? Math.max(0, Math.min(100, (score / 5) * 100))
            : 84;
        const badges = Array.isArray(profile.badges) ? profile.badges : [];
        const criteria = profile.criteria_scores || {};
        const dist = profile.rating_distribution || {};
        const initials = String(profile.name || "R")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0] || "")
            .join("")
            .toUpperCase();
        const badgesMarkup = badges.length
            ? badges.map((badge) => `<span class="rv-badge-shine inline-flex min-h-9 items-center rounded-full bg-eco-50 px-3 py-1 text-xs font-bold text-eco-800">${escapeHtml(badge.name)}</span>`).join("")
            : `<span class="inline-flex min-h-9 items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-ink-600">${escapeHtml(profile.status_label || "Đang xây dựng uy tín")}</span>`;
        const criterionMarkup = Object.entries(reviewCriterionLabels)
            .map(([key, label]) => {
              const value = Number(criteria[key]);
              const percentage = Number.isFinite(value)
                ? Math.max(0, Math.min(100, (value / 5) * 100))
                : 0;
              return `<div class="rv-row grid grid-cols-[7rem_minmax(0,1fr)_2.5rem] items-center gap-2 text-xs"><span>${label}</span><span class="rv-progress h-2 overflow-hidden rounded-full bg-slate-100"><span style="transform:scaleX(${percentage / 100})"></span></span><strong class="text-right">${Number.isFinite(value) ? escapeHtml(value.toLocaleString("vi-VN", { maximumFractionDigits: 1 })) : "—"}</strong></div>`;
            })
            .join("");
        const aiSummary = profile.ai_summary
            ? `<p class="rv-ai-summary text-sm leading-6 text-ink-700">${escapeHtml(profile.ai_summary)}</p>`
            : `<p class="rv-ai-summary text-sm leading-6 text-ink-600">Chưa đủ đánh giá để tổng hợp. Tóm tắt sẽ xuất hiện khi người bán có ít nhất 5 đánh giá.</p>`;
        content.innerHTML = `
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="text-xs font-bold uppercase tracking-[.16em] text-eco-700">Hồ sơ người bán</p>
                <h2 id="rv-title" class="mt-1 break-words text-xl font-extrabold">${escapeHtml(profile.name)}</h2>
                <p class="mt-1 text-xs text-ink-500">Tham gia ${escapeHtml(formatOrderDate(profile.joined_at))}</p>
              </div>
              <button type="button" class="btn btn-icon btn-tertiary" onclick="closeSellerReviewModal()" aria-label="Đóng hồ sơ người bán" title="Đóng hồ sơ người bán">${renderUiIcon("close")}</button>
            </div>
            <section class="rv-card rv-profile-card mt-5 grid gap-5 p-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center sm:p-5">
              <div class="flex items-center justify-center">
                <div class="relative grid h-28 w-28 place-items-center">
                  <span class="rv-orbit" aria-hidden="true"></span>
                  <span class="grid h-20 w-20 place-items-center rounded-full bg-eco-100 text-3xl font-extrabold text-eco-800">${escapeHtml(initials)}</span>
                  <span class="absolute -bottom-1 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-eco-800 shadow">${renderUiIcon("star", 16, true)} ${scoreText}</span>
                </div>
              </div>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">${badgesMarkup}</div>
                <div class="mt-4 flex items-center justify-between gap-3 text-xs"><span class="font-bold">Cấp ${escapeHtml(level.level || 1)} · ${escapeHtml(level.name || "Hạt Giống")}</span><span class="text-ink-500">${escapeHtml(level.xp || 0)} XP${Number.isFinite(nextXp) ? ` / ${escapeHtml(nextXp)} XP` : " · Tối đa"}</span></div>
                <div class="rv-progress mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><span style="transform:scaleX(${progress / 100})"></span></div>
              </div>
            </section>
            <div class="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div class="rv-card p-3 text-center"><strong class="block text-lg">${escapeHtml(profile.stats?.sold_items ?? 0)}</strong><span class="text-[11px] text-ink-500">Món bán thành công</span></div>
              <div class="rv-card p-3 text-center"><strong class="block text-lg">${escapeHtml(profile.stats?.new_lifecycle_items ?? 0)}</strong><span class="text-[11px] text-ink-500">Có vòng đời mới</span></div>
              <div class="rv-card p-3 text-center"><strong class="block text-lg">${profile.stats?.message_response_rate == null ? "—" : `${escapeHtml(profile.stats.message_response_rate)}%`}</strong><span class="text-[11px] text-ink-500">Tỉ lệ phản hồi tin nhắn</span></div>
            </div>
            <section class="rv-card mt-4 p-4">
              <div class="flex flex-wrap items-center justify-between gap-3"><div class="flex items-center gap-3"><div class="rv-score-ring" style="--rv-score:${scorePercent}%"><span class="rv-score-value text-xl font-extrabold text-eco-800">${scoreText}</span></div><div><p class="text-xs font-semibold text-ink-500">Điểm uy tín</p><p class="mt-1 text-xs text-ink-600">Trung bình trên 5 sao</p></div></div><p class="text-xs text-ink-500">${escapeHtml(profile.review_count || 0)} đánh giá ${profile.is_new_seller ? "· Người bán mới" : ""}</p></div>
              <div class="mt-4 space-y-3">${criterionMarkup}</div>
              <div class="mt-4 grid grid-cols-5 gap-1 text-center text-[10px] text-ink-500">${[5, 4, 3, 2, 1].map((rating) => `<span>${rating}${renderUiIcon("star", 16, true)}<br>${escapeHtml(dist[String(rating)] || 0)}</span>`).join("")}</div>
            </section>
            <section class="rv-card mt-4 p-4"><p class="text-xs font-bold uppercase tracking-wide text-eco-700">AI tóm tắt đánh giá</p><div class="mt-2">${aiSummary}</div></section>
            <section class="mt-5">
              <div class="flex flex-wrap items-center justify-between gap-3"><h3 class="text-lg font-extrabold">Đánh giá của người mua</h3><span class="text-xs text-ink-500">${escapeHtml(profile.review_count || 0)} tổng cộng</span></div>
              <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Lọc đánh giá">${[["all", "Tất cả"], ["photo", "Có ảnh"], ["5", "5 sao"], ["low", "Dưới 4 sao"]].map(([value, label]) => `<button type="button" data-filter="${value}" onclick="changeSellerReviewFilter(this.dataset.filter)" aria-pressed="${state.reviewListFilter === value}" class="rv-filter min-h-11 rounded-full border px-3 text-xs font-semibold ${state.reviewListFilter === value ? "border-eco-700 bg-eco-700 text-white" : "border-slate-200 bg-white text-ink-700"}">${label}</button>`).join("")}</div>
              <div class="mt-3 space-y-3" data-rv-review-list>${state.reviewListLoading ? `<div class="rv-card animate-pulse h-24 bg-slate-100" role="status" aria-label="Đang tải đánh giá"></div>` : renderReviewCards(state.reviewListItems, state.reviewProfileSellerId)}</div>
              <div class="mt-3 flex items-center justify-between gap-3"><p data-rv-status class="text-sm text-ink-500" role="status"></p>${state.reviewListCursor ? `<button type="button" class="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold" onclick="loadMoreSellerReviews()" ${state.reviewListLoading ? "disabled" : ""}>Xem thêm</button>` : ""}</div>
            </section>`;
      }

      function renderReviewCards(reviews, sellerId) {
        if (!reviews.length) {
            return `<div class="rv-card p-6 text-center text-sm text-ink-500">Chưa có đánh giá phù hợp.</div>`;
        }
        return reviews.map((review) => {
            const tags = (Array.isArray(review.tags) ? review.tags : [])
              .map((tag) => `<span class="inline-flex rounded-full bg-eco-50 px-2.5 py-1 text-[11px] font-semibold text-eco-800">${escapeHtml(tag)}</span>`)
              .join("");
            const photos = (Array.isArray(review.photos) ? review.photos : [])
              .map((photo) => reviewImageUrl(photo))
              .filter(Boolean)
              .map((photo) => `<img src="${escapeHtml(photo)}" alt="Ảnh do người mua gửi kèm đánh giá" loading="lazy" decoding="async" width="88" height="88" class="h-[5.5rem] w-[5.5rem] rounded-xl object-cover" />`)
              .join("");
            const reply = review.seller_reply
              ? `<div class="mt-3 rounded-xl bg-slate-50 p-3"><p class="text-[11px] font-bold text-ink-700">Phản hồi của người bán</p><p class="mt-1 whitespace-pre-wrap text-sm text-ink-700">${escapeHtml(review.seller_reply)}</p></div>`
              : "";
            const replyForm = state.user?.id === sellerId && !review.seller_reply
              ? `<form class="mt-3 grid gap-2" onsubmit="submitSellerReply(event,this)"><label class="sr-only" for="rv-reply-${escapeHtml(review.id)}">Phản hồi đánh giá</label><textarea id="rv-reply-${escapeHtml(review.id)}" name="reply" maxlength="500" required class="min-h-20 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm" placeholder="Viết phản hồi (tối đa 500 ký tự)"></textarea><button type="submit" class="min-h-11 justify-self-start rounded-xl bg-eco-700 px-4 text-sm font-bold text-white" data-review-id="${escapeHtml(review.id)}">Gửi phản hồi</button></form>`
              : "";
            const photosBlock = photos
              ? `<div class="mt-3 flex flex-wrap gap-2">${photos}</div>`
              : "";
            return `<article class="rv-card p-4"><div class="flex flex-wrap items-start justify-between gap-2"><div><p class="font-bold text-sm">${escapeHtml(review.buyer_display_name)}</p><p class="mt-1 text-xs text-ink-500">${Array.from({ length: Math.max(0, Math.min(5, Number(review.rating) || 0)) }, () => renderUiIcon("star", 16, true)).join("")} · ${escapeHtml(formatOrderDate(review.created_at))}</p></div><button type="button" class="min-h-11 rounded-xl px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50" onclick="toggleReviewReport(this)" aria-label="Báo cáo đánh giá của ${escapeHtml(review.buyer_display_name)}">Báo cáo</button></div><p class="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-ink-700">${escapeHtml(review.comment || "Người mua không để lại nhận xét.")}</p>${tags ? `<div class="mt-3 flex flex-wrap gap-2">${tags}</div>` : ""}${photosBlock}${reply}<div class="rv-report-box hidden mt-3 rounded-xl border border-rose-200 bg-rose-50/50 p-3"><label class="block text-xs font-semibold" for="rv-report-${escapeHtml(review.id)}">Lý do báo cáo</label><textarea id="rv-report-${escapeHtml(review.id)}" maxlength="300" class="mt-1 min-h-16 w-full rounded-lg border border-slate-200 p-2 text-sm" placeholder="Mô tả lý do (3–300 ký tự)"></textarea><button type="button" data-review-id="${escapeHtml(review.id)}" onclick="submitReviewReport(this)" class="mt-2 min-h-11 rounded-xl bg-rose-700 px-4 text-xs font-bold text-white">Gửi báo cáo</button></div>${replyForm}</article>`;
        }).join("");
      }

      async function openSellerProfile(sellerId) {
        if (!sellerId) return;
        const modal = document.getElementById("seller-review-modal");
        const content = reviewModalContent();
        state.reviewProfileSellerId = String(sellerId);
        state.reviewListFilter = "all";
        state.reviewListCursor = null;
        state.reviewListItems = [];
        state.reviewListLoading = true;
        content.innerHTML = `<div class="flex items-center justify-between gap-3"><h2 id="rv-title" class="text-xl font-extrabold">Đang tải hồ sơ người bán…</h2><button type="button" class="btn btn-icon btn-tertiary" onclick="closeSellerReviewModal()" aria-label="Đóng hồ sơ" title="Đóng hồ sơ">${renderUiIcon("close")}</button></div><div class="rv-card mt-4 h-40 animate-pulse bg-slate-100" role="status" aria-label="Đang tải hồ sơ người bán"></div><p data-rv-status class="mt-3 text-sm text-ink-500" role="status"></p>`;
        modal.classList.remove("hidden");
        try {
            const profile = await reviewGetWithRetry(
              `/api/sellers/${encodeURIComponent(sellerId)}/profile`,
            );
            if (state.reviewProfileSellerId !== String(sellerId)) return;
            renderSellerProfile(profile);
            await loadSellerReviewPage("all", true);
        } catch (error) {
            if (state.reviewProfileSellerId !== String(sellerId)) return;
            const errorMessage = error.status === 404
              ? "Hồ sơ đánh giá chưa khả dụng trên máy chủ hiện tại."
              : error.isNetworkError
                ? "Máy chủ chưa phản hồi. Vui lòng thử lại."
                : error.message || "Không thể tải hồ sơ người bán.";
            content.innerHTML = `<div class="flex items-center justify-between gap-3"><h2 id="rv-title" class="text-xl font-extrabold">Hồ sơ người bán</h2><button type="button" class="btn btn-icon btn-tertiary" onclick="closeSellerReviewModal()" aria-label="Đóng hồ sơ" title="Đóng hồ sơ">${renderUiIcon("close")}</button></div><div class="rv-card mt-4 p-5 text-sm text-rose-700" role="alert">${escapeHtml(errorMessage)}<button type="button" class="ml-2 min-h-11 underline" data-seller-id="${escapeHtml(sellerId)}" onclick="openSellerProfile(this.dataset.sellerId)">Thử lại</button></div><div data-rv-status></div>`;
        } finally {
            state.reviewListLoading = false;
            const moreButton = reviewModalContent()?.querySelector(
              'button[onclick="loadMoreSellerReviews()"]',
            );
            if (moreButton) moreButton.disabled = false;
        }
      }

      async function loadSellerReviewPage(filter = state.reviewListFilter, reset = false) {
        if (reset) {
            state.reviewListItems = [];
            state.reviewListCursor = null;
        }
        state.reviewListLoading = true;
        const query = new URLSearchParams({ filter, limit: "10" });
        if (!reset && state.reviewListCursor) query.set("cursor", state.reviewListCursor);
        try {
            const response = await reviewGetWithRetry(
              `/api/sellers/${encodeURIComponent(state.reviewProfileSellerId)}/reviews?${query}`,
            );
            const items = Array.isArray(response.items) ? response.items : [];
            state.reviewListItems = reset
              ? items
              : state.reviewListItems.concat(items);
            state.reviewListCursor = response.next_cursor || null;
            if (state.reviewProfile?.seller_id === state.reviewProfileSellerId) {
              const profile = state.reviewProfile;
              renderSellerProfile(profile);
            } else {
              const list = reviewModalContent()?.querySelector("[data-rv-review-list]");
              if (list) list.innerHTML = renderReviewCards(
                state.reviewListItems,
                state.reviewProfileSellerId,
              );
            }
        } catch (error) {
            const list = reviewModalContent()?.querySelector("[data-rv-review-list]");
            if (list) {
              list.innerHTML = `<div class="rv-card p-4 text-sm text-rose-700" role="alert">${error.isNetworkError ? "Chưa thể kết nối máy chủ để tải đánh giá." : escapeHtml(error.message || "Không thể tải đánh giá.")} <button type="button" class="underline" onclick="loadSellerReviewPage(state.reviewListFilter,true)">Thử lại</button></div>`;
            }
        } finally {
            state.reviewListLoading = false;
            const moreButton = reviewModalContent()?.querySelector(
              'button[onclick="loadMoreSellerReviews()"]',
            );
            if (moreButton) moreButton.disabled = false;
        }
      }

      function changeSellerReviewFilter(filter) {
        if (!["all", "photo", "5", "low"].includes(filter)) return;
        state.reviewListFilter = filter;
        loadSellerReviewPage(filter, true);
      }

      function loadMoreSellerReviews() {
        if (state.reviewListCursor && !state.reviewListLoading) {
            loadSellerReviewPage(state.reviewListFilter, false);
        }
      }

      function openReviewComposer(entry) {
        if (!state.token) {
            showAuthModal("login");
            return;
        }
        state.reviewDraft = {
            orderId: entry.order_id,
            productId: entry.product_id,
            sellerId: entry.seller_id,
            productTitle: entry.product_title,
            remainingDays: entry.remaining_days,
            allowedTags: state.reviewAllowedTags,
            pointsRemaining: state.reviewRewardPointsRemaining,
            rating: 0,
            criteria: { accuracy: 0, quality: 0, packaging: 0, communication: 0 },
            tags: [],
            photos: [],
        };
        state.reviewSubmitting = false;
        renderReviewComposer();
        document.getElementById("seller-review-modal").classList.remove("hidden");
      }

      function renderReviewComposer(statusMessage = "") {
        const draft = state.reviewDraft;
        const content = reviewModalContent();
        if (!draft || !content) return;
        const tags = draft.allowedTags.map((tag) => `<button type="button" aria-pressed="${draft.tags.includes(tag)}" onclick="toggleReviewTag(this.dataset.reviewTag)" data-review-tag="${escapeHtml(tag)}" class="min-h-11 rounded-full border px-3 text-xs font-semibold ${draft.tags.includes(tag) ? "border-eco-700 bg-eco-50 text-eco-800" : "border-slate-200 bg-white text-ink-700"}">${escapeHtml(tag)}</button>`).join("");
        const criteria = Object.entries(reviewCriterionLabels).map(([key, label]) => `<div class="rv-row flex flex-wrap items-center justify-between gap-2"><span class="min-w-28 text-sm font-semibold">${label}</span><div class="flex gap-1" role="radiogroup" aria-label="${label}">${[1,2,3,4,5].map((value) => `<button type="button" role="radio" aria-checked="${draft.criteria[key] === value}" aria-label="${value} trên 5" data-criterion="${key}" data-value="${value}" onclick="selectReviewCriterion('${key}',${value})" onkeydown="reviewRadioKeydown(event,this)" class="rv-criterion-dot grid place-items-center rounded-full border border-slate-200 text-xs font-bold">${value}</button>`).join("")}</div></div>`).join("");
        const previews = draft.photos.map((photo, index) => `<div class="relative"><img src="${escapeHtml(photo.previewUrl)}" alt="Ảnh đánh giá ${index + 1}" width="88" height="88" class="h-[5.5rem] w-[5.5rem] rounded-xl object-cover"><button type="button" onclick="removeReviewPhoto(${index})" class="btn btn-icon btn-danger absolute -right-2 -top-2" aria-label="Xóa ảnh ${index + 1}" title="Xóa ảnh ${index + 1}">${renderUiIcon("close")}</button></div>`).join("");
        const commentLength = String(draft.comment || "").length;
        const points = Math.min(
            Number(draft.pointsRemaining) || 0,
            10 + (draft.photos.length ? 10 : 0) + (commentLength > 20 ? 10 : 0),
        );
        content.innerHTML = `
            <div class="flex items-start justify-between gap-3"><div class="min-w-0"><p class="text-xs font-bold uppercase tracking-[.16em] text-eco-700">Trải nghiệm mua hàng</p><h2 id="rv-title" class="mt-1 break-words text-xl font-extrabold">Đánh giá người bán</h2><p class="mt-1 break-words text-sm text-ink-600">${escapeHtml(draft.productTitle)} · Còn ${escapeHtml(draft.remainingDays)} ngày</p></div><button type="button" class="btn btn-icon btn-tertiary" onclick="closeSellerReviewModal()" aria-label="Đóng biểu mẫu đánh giá" title="Đóng biểu mẫu đánh giá">${renderUiIcon("close")}</button></div>
            <div class="rv-card mt-4 p-4 text-center"><div class="flex justify-center gap-1 text-amber-500" aria-live="polite" aria-label="${draft.rating ? `${draft.rating} trên 5 sao` : "Chưa chọn số sao"}">${[1,2,3,4,5].map((value) => renderUiIcon("star", 24, draft.rating >= value)).join("")}</div><p class="mt-1 text-sm font-semibold">Bạn đánh giá trải nghiệm này thế nào?</p><div class="mt-2 flex justify-center gap-1" role="radiogroup" aria-label="Điểm đánh giá">${[1,2,3,4,5].map((value) => `<button type="button" role="radio" aria-checked="${draft.rating === value}" aria-label="${value} sao" title="${value} sao" data-value="${value}" onclick="selectReviewRating(${value})" onkeydown="reviewRadioKeydown(event,this)" class="rv-rating-button rounded-xl border border-slate-200 ${draft.rating >= value ? "text-amber-500" : "text-slate-300"}">${renderUiIcon("star", 20, draft.rating >= value)}</button>`).join("")}</div></div>
            <section class="rv-card mt-3 space-y-3 p-4"><h3 class="text-sm font-bold">Tiêu chí đánh giá <span class="text-xs font-normal text-ink-500">(không bắt buộc)</span></h3>${criteria}</section>
            <section class="rv-card mt-3 p-4"><h3 class="text-sm font-bold">Thẻ nhanh</h3><div class="mt-3 flex flex-wrap gap-2">${tags || `<p class="text-xs text-ink-500">Đang tải thẻ đánh giá…</p>`}</div></section>
            <label class="mt-3 block text-sm font-bold" for="rv-comment">Nhận xét<textarea id="rv-comment" maxlength="1000" oninput="updateReviewRewardPreview()" class="mt-2 min-h-28 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal" placeholder="Chia sẻ trải nghiệm thực tế của bạn (tối đa 1.000 ký tự)">${escapeHtml(draft.comment || "")}</textarea><span class="mt-1 block text-right text-xs font-normal text-ink-500"><span id="rv-comment-count">${commentLength}</span>/1000</span></label>
            <section class="rv-card mt-3 p-4"><div class="flex items-center justify-between gap-3"><div><h3 class="text-sm font-bold">Ảnh sản phẩm</h3><p class="mt-1 text-xs text-ink-500">Tối đa 4 ảnh, mỗi ảnh không quá 3 MB (JPEG, PNG, WebP).</p></div><label class="grid min-h-11 cursor-pointer place-items-center rounded-xl border border-slate-200 px-3 text-xs font-semibold">Thêm ảnh<input type="file" accept="image/jpeg,image/png,image/webp" multiple onchange="handleReviewPhotos(this)" class="sr-only" aria-label="Chọn ảnh đánh giá" ${draft.photos.length >= 4 ? "disabled" : ""}></label></div><div class="mt-3 flex flex-wrap gap-2">${previews}</div></section>
            <section class="rv-card mt-3 flex items-center justify-between gap-3 bg-eco-50 p-4"><div><h3 class="text-sm font-bold">Điểm Xanh bạn sẽ nhận</h3><p class="mt-1 text-xs text-ink-600">+10 đánh giá · +10 có ảnh · +10 nhận xét trên 20 ký tự</p></div><strong id="rv-reward" class="text-xl text-eco-800">+${points} ĐX</strong></section>
            <p data-rv-status class="mt-3 min-h-5 text-sm ${statusMessage ? "text-rose-700" : "text-ink-500"}" role="alert">${escapeHtml(statusMessage)}</p>
            <div class="mt-3 flex flex-wrap justify-end gap-2"><button type="button" class="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold" onclick="closeSellerReviewModal()">Để sau</button><button type="button" class="min-h-11 rounded-xl bg-eco-700 px-5 text-sm font-bold text-white disabled:opacity-50" onclick="submitSellerReview()" ${!draft.rating || state.reviewSubmitting ? "disabled" : ""}>${state.reviewSubmitting ? "Đang gửi…" : "Gửi đánh giá"}</button></div>`;
      }

      function selectReviewRating(value) {
        if (!state.reviewDraft || value < 1 || value > 5) return;
        state.reviewDraft.comment = document.getElementById("rv-comment")?.value || state.reviewDraft.comment || "";
        state.reviewDraft.rating = value;
        renderReviewComposer();
      }

      function selectReviewCriterion(key, value) {
        if (!state.reviewDraft || !Object.hasOwn(reviewCriterionLabels, key)) return;
        state.reviewDraft.comment = document.getElementById("rv-comment")?.value || state.reviewDraft.comment || "";
        state.reviewDraft.criteria[key] = value;
        renderReviewComposer();
      }

      function reviewRadioKeydown(event, button) {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        const direction = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1;
        const current = Number(button.dataset.value) || 1;
        const next = Math.max(1, Math.min(5, current + direction));
        if (button.dataset.criterion) {
            selectReviewCriterion(button.dataset.criterion, next);
            reviewModalContent()?.querySelector(`[data-criterion="${button.dataset.criterion}"][data-value="${next}"]`)?.focus();
        } else {
            selectReviewRating(next);
            reviewModalContent()?.querySelector(`[role="radiogroup"] [data-value="${next}"]`)?.focus();
        }
      }

      function toggleReviewTag(tag) {
        if (!state.reviewDraft || !state.reviewDraft.allowedTags.includes(tag)) return;
        state.reviewDraft.comment = document.getElementById("rv-comment")?.value || state.reviewDraft.comment || "";
        const selected = state.reviewDraft.tags;
        state.reviewDraft.tags = selected.includes(tag)
            ? selected.filter((item) => item !== tag)
            : selected.length < 5
              ? selected.concat(tag)
              : selected;
        renderReviewComposer();
      }

      function updateReviewRewardPreview() {
        const draft = state.reviewDraft;
        if (!draft) return;
        const comment = document.getElementById("rv-comment")?.value || "";
        draft.comment = comment;
        const count = document.getElementById("rv-comment-count");
        if (count) count.textContent = String(comment.length);
        const reward = document.getElementById("rv-reward");
        const points = Math.min(
            Number(draft.pointsRemaining) || 0,
            10 + (draft.photos.length ? 10 : 0) + (comment.trim().length > 20 ? 10 : 0),
        );
        if (reward) reward.textContent = `+${points} ĐX`;
      }

      function handleReviewPhotos(input) {
        const draft = state.reviewDraft;
        if (!draft) return;
        draft.comment = document.getElementById("rv-comment")?.value || draft.comment || "";
        const selected = Array.from(input.files || []);
        const next = [];
        for (const file of selected) {
            if (draft.photos.length + next.length >= 4) {
              reviewStatus("Mỗi đánh giá chỉ được tải tối đa 4 ảnh.", true);
              break;
            }
            if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
              reviewStatus("Chỉ chấp nhận ảnh JPEG, PNG hoặc WebP.", true);
              continue;
            }
            if (file.size > 3 * 1024 * 1024) {
              reviewStatus("Mỗi ảnh không được vượt quá 3 MB.", true);
              continue;
            }
            next.push({ file, previewUrl: URL.createObjectURL(file) });
        }
        draft.photos.push(...next);
        renderReviewComposer();
        updateReviewRewardPreview();
      }

      function removeReviewPhoto(index) {
        const photo = state.reviewDraft?.photos[index];
        if (!photo) return;
        state.reviewDraft.comment = document.getElementById("rv-comment")?.value || state.reviewDraft.comment || "";
        URL.revokeObjectURL(photo.previewUrl);
        state.reviewDraft.photos.splice(index, 1);
        renderReviewComposer();
      }

      async function submitSellerReview() {
        const draft = state.reviewDraft;
        if (!draft || !draft.rating || state.reviewSubmitting) return;
        const comment = document.getElementById("rv-comment")?.value || "";
        const formData = new FormData();
        formData.append("order_id", draft.orderId);
        formData.append("product_id", draft.productId);
        formData.append("rating", String(draft.rating));
        formData.append(
            "criteria",
            JSON.stringify(
              Object.fromEntries(
                Object.entries(draft.criteria).map(([key, value]) => [
                  key,
                  value || null,
                ]),
              ),
            ),
        );
        formData.append("tags", JSON.stringify(draft.tags));
        formData.append("comment", comment);
        draft.photos.forEach(({ file }) => formData.append("photos", file));
        state.reviewSubmitting = true;
        renderReviewComposer();
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 30000);
        const slowRequest = window.setTimeout(
            () => reviewStatus("Đang đánh thức máy chủ…"),
            8000,
        );
        try {
            const result = await apiFetch("/api/reviews", {
              method: "POST",
              body: formData,
              signal: controller.signal,
            });
            window.clearTimeout(timeout);
            window.clearTimeout(slowRequest);
            if (state.user && Number.isFinite(Number(result.green_points))) {
              state.user.points = Number(result.green_points);
              refreshPointsDisplay();
            }
            draft.photos.forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
            state.reviewDraft = null;
            state.reviewSubmitting = false;
            reviewModalContent().innerHTML = `<div class="relative overflow-hidden py-8 text-center"><div class="rv-success-check mx-auto grid h-20 w-20 place-items-center rounded-full bg-eco-100 text-eco-800" aria-label="Đánh giá đã gửi thành công">${renderUiIcon("check", 24)}</div><h2 id="rv-title" class="mt-4 text-2xl font-extrabold">Cảm ơn bạn đã chia sẻ!</h2><p class="mt-2 text-sm text-ink-600">Bạn nhận được <strong class="text-eco-800">+${escapeHtml(result.reward_points || 0)} Điểm Xanh</strong>.</p><div class="mt-6 flex justify-center gap-2" aria-hidden="true">${Array.from({ length: 8 }, (_, index) => `<span class="rv-firework" style="--rv-x:${Math.cos(index * Math.PI / 4) * 44}px;--rv-y:${Math.sin(index * Math.PI / 4) * 44}px"></span>`).join("")}</div><button type="button" class="btn btn-primary mt-8 min-h-11 px-5" onclick="closeSellerReviewModal()">Hoàn tất</button></div>`;
            await loadEligibleReviews();
            await loadMyOrders(true);
            showToast(`Đã gửi đánh giá và nhận +${result.reward_points || 0} ĐX.`, "success");
        } catch (error) {
            window.clearTimeout(timeout);
            window.clearTimeout(slowRequest);
            state.reviewSubmitting = false;
            renderReviewComposer(
              error.isNetworkError
                ? "Chưa xác nhận được kết nối. Bấm “Thử lại gửi đánh giá” để gửi lại; máy chủ sẽ ngăn đánh giá trùng."
                : error.message || "Không thể gửi đánh giá.",
            );
            if (error.isNetworkError) {
              const button = reviewModalContent()?.querySelector("button[onclick='submitSellerReview()']");
              if (button) button.textContent = "Thử lại gửi đánh giá";
            }
        }
      }

      function toggleReviewReport(button) {
        button.closest(".rv-card")?.querySelector(".rv-report-box")?.classList.toggle("hidden");
      }

      async function submitReviewReport(button) {
        const reviewId = button.dataset.reviewId;
        const box = button.closest(".rv-report-box");
        const reason = box?.querySelector("textarea")?.value.trim();
        if (!state.token) {
            showAuthModal("login");
            return;
        }
        if (!reason || reason.length < 3) {
            showToast("Vui lòng nhập lý do báo cáo (ít nhất 3 ký tự).", "warning");
            return;
        }
        button.disabled = true;
        try {
            await apiFetch(`/api/reviews/${encodeURIComponent(reviewId)}/report`, {
              method: "POST",
              body: JSON.stringify({ reason }),
            });
            showToast("Đã gửi báo cáo để RE:LOOP xem xét.", "success");
            box.classList.add("hidden");
        } catch (error) {
            showToast(`Không thể gửi báo cáo: ${error.message}`, "error");
        } finally {
            button.disabled = false;
        }
      }

      async function submitSellerReply(event, form) {
        event.preventDefault();
        const button = form.querySelector("[data-review-id]");
        const reviewId = button?.dataset.reviewId;
        const reply = form.elements.reply.value.trim();
        if (!reviewId || !reply || button.disabled) return;
        button.disabled = true;
        try {
            await apiFetch(`/api/reviews/${encodeURIComponent(reviewId)}/reply`, {
              method: "POST",
              body: JSON.stringify({ reply }),
            });
            await openSellerProfile(state.reviewProfileSellerId);
            showToast("Đã gửi phản hồi cho người mua.", "success");
        } catch (error) {
            showToast(`Không thể gửi phản hồi: ${error.message}`, "error");
            button.disabled = false;
        }
      }

      function getUnreadMessageCount() {
        if (Number.isFinite(state.unreadMessageCount)) {
          return Math.max(0, state.unreadMessageCount);
        }
        return state.conversations.reduce(
          (total, conversation) =>
            total + Math.max(0, Number(conversation.unread_count) || 0),
          0,
        ) || state.notifications.filter(
          (item) =>
            !item.is_read && item.notification_type === "message_received",
        ).length;
      }

      function updateNotificationBadge() {
        const badge = document.getElementById("notification-badge");
        if (!badge) return;
        const otherUnreadCount = state.notifications.filter(
          (item) =>
            !item.is_read && item.notification_type !== "message_received",
        ).length;
        const unreadCount = otherUnreadCount + getUnreadMessageCount();
        badge.textContent = unreadCount > 99 ? "99+" : unreadCount;
        badge.classList.toggle("hidden", unreadCount === 0);
      }

      function syncUnreadMessageCountFromConversations() {
        state.unreadMessageCount = state.conversations.reduce(
          (total, conversation) =>
            total + Math.max(0, Number(conversation.unread_count) || 0),
          0,
        );
        updateMessageUnreadBadge();
        updateNotificationBadge();
      }

      function renderNotifications() {
        const list = document.getElementById("notifications-list");
        if (!list) return;
        updateNotificationBadge();

        if (state.notifications.length === 0) {
          list.innerHTML = `<p class="px-3 py-6 text-center text-xs text-ink-500">Chưa có thông báo.</p>`;
          return;
        }

        list.innerHTML = state.notifications
          .map((notification) => {
            const isComplaintNotification =
              notification.notification_type === "complaint_created" ||
              notification.notification_type === "complaint_update";
            const isMessageNotification =
              notification.notification_type === "message_received";
            const isReviewNotification = [
              "new_review",
              "review_reply",
            ].includes(notification.notification_type);
            const buyerInfo = notification.buyer_name
              ? `<div class="mt-2 rounded-xl bg-slate-50 p-2.5 text-[11px] text-ink-600 space-y-0.5">
              <p><strong>Người mua:</strong> ${escapeHtml(notification.buyer_name)}</p>
              <p><strong>Email:</strong> ${escapeHtml(notification.buyer_email)}</p>
              <p><strong>SĐT:</strong> ${escapeHtml(notification.buyer_phone)}</p>
              <p><strong>Giao đến:</strong> ${escapeHtml(notification.buyer_address)}</p>
            </div>`
              : "";
            return `
          <button type="button" data-notification-id="${escapeHtml(notification.id)}" onclick="openNotification(this.dataset.notificationId)" class="min-h-11 w-full text-left p-3 rounded-xl hover:bg-slate-50 ${notification.is_read ? "" : "bg-eco-50/70"}">
            <div class="flex items-start gap-2">
              <span class="text-base">${isComplaintNotification ? renderUiIcon("fileText", 20) : isMessageNotification ? renderUiIcon("mail", 20) : isReviewNotification ? renderUiIcon("star", 20, true) : renderUiIcon("shoppingBag", 20)}</span>
              <div class="min-w-0 flex-1">
                <p class="text-xs font-bold text-ink-900">${escapeHtml(notification.title)}</p>
                <p class="mt-1 text-[11px] text-ink-600">${escapeHtml(notification.message)}</p>
                ${buyerInfo}
                <p class="mt-2 text-[10px] text-ink-400">${escapeHtml(formatNotificationDate(notification.created_at))}</p>
              </div>
            </div>
          </button>`;
          })
          .join("");
      }

      function updateMessageUnreadBadge() {
        const unreadCount = getUnreadMessageCount();
        document
          .querySelectorAll('[data-tab="messages"]')
          .forEach((button) => {
            const badge = button.querySelector(".message-unread-badge");
            if (!badge) return;
            badge.textContent = unreadCount > 99 ? "99+" : unreadCount;
            badge.classList.toggle("hidden", unreadCount === 0);
            button.setAttribute(
              "aria-label",
              unreadCount
                ? `Tin nhắn, ${unreadCount} chưa đọc`
                : "Tin nhắn",
            );
          });
      }

      function markConversationNotificationsRead(conversationId) {
        let changed = false;
        state.notifications.forEach((notification) => {
          if (
            notification.notification_type === "message_received" &&
            notification.conversation_id === conversationId &&
            !notification.is_read
          ) {
            notification.is_read = 1;
            changed = true;
          }
        });
        if (changed) renderNotifications();
      }

      function renderConversations() {
        updateMessageUnreadBadge();
        updateNotificationBadge();
        const list = document.getElementById("conversations-list");
        if (!list) return;
        const signature = JSON.stringify([
          state.activeConversationId,
          state.conversations.map((conversation) => [
            conversation.id,
            conversation.other_user_name,
            conversation.product_name,
            conversation.last_message,
            conversation.unread_count,
            Boolean(conversation.other_user_online),
          ]),
        ]);
        if (list.dataset.renderSignature === signature) return;

        if (state.conversations.length === 0) {
          list.innerHTML = `
            <p class="px-4 py-8 text-center text-xs text-ink-500">
              Chưa có hội thoại. Mở một sản phẩm và nhắn tin cho người bán để bắt đầu.
            </p>`;
          list.dataset.renderSignature = signature;
          return;
        }

        list.innerHTML = state.conversations
          .map((conversation) => {
            const presence = conversation.other_user_online
              ? `<span class="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-eco-700"><span class="h-2 w-2 rounded-full bg-eco-600" aria-hidden="true"></span>Đang hoạt động</span>`
              : "";
            return `
              <button
                data-conversation-id="${escapeHtml(conversation.id)}"
                onclick="selectConversation(this.dataset.conversationId)"
                class="w-full text-left px-4 py-3 border-b border-slate-100 hover:bg-slate-50 ${
                  conversation.id === state.activeConversationId
                    ? "bg-eco-50"
                    : ""
                }"
              >
                <div class="flex items-start justify-between gap-2">
                  <strong class="text-xs text-ink-900 truncate">
                    ${escapeHtml(conversation.other_user_name)}
                  </strong>
                  ${
                    conversation.unread_count
                      ? `<span class="min-w-5 px-1.5 py-0.5 rounded-full bg-eco-600 text-white text-[10px] text-center">${escapeHtml(conversation.unread_count)}</span>`
                      : ""
                  }
                </div>
                <p class="mt-1 flex items-center justify-between gap-2 text-[11px] text-ink-500">
                  <span class="min-w-0 truncate">${escapeHtml(conversation.product_name)}</span>
                  ${presence}
                </p>
                <p class="mt-1 text-xs text-ink-700 truncate">
                  ${escapeHtml(conversation.last_message || "Bắt đầu trao đổi")}
                </p>
              </button>`;
          })
          .join("");
        list.dataset.renderSignature = signature;
      }

      function updateConversationPresence(conversation) {
        const presence = document.getElementById("conversation-presence");
        if (!presence) return;
        const isOnline = Boolean(conversation?.other_user_online);
        presence.classList.toggle("hidden", !isOnline);
        presence.textContent = isOnline ? "● Đang hoạt động" : "";
      }

      async function loadConversations(silent = false) {
        if (!state.token) return;
        const requestToken = state.token;
        try {
          const result = await apiFetch("/api/conversations");
          if (state.token !== requestToken) return;
          state.conversations = Array.isArray(result.items) ? result.items : [];
          syncUnreadMessageCountFromConversations();
          if (
            state.activeConversationId &&
            !state.conversations.some(
              (item) => item.id === state.activeConversationId,
            )
          ) {
            state.activeConversationId = null;
          }
          renderConversations();
        } catch (err) {
          if (silent) {
            console.warn("Không thể cập nhật số tin nhắn chưa đọc:", err.message);
          } else {
            showToast(`Không thể tải hội thoại: ${err.message}`, "error");
          }
        }
      }

      async function refreshMessagesWhileOpen() {
        const messagesSection = document.getElementById("section-messages");
        if (
          !state.token ||
          isLocalAuthToken(state.token) ||
          document.hidden ||
          messagesSection.classList.contains("hidden") ||
          state.messagesRefreshInFlight
        ) {
          return;
        }
        state.messagesRefreshInFlight = true;
        try {
          const result = await apiFetch("/api/conversations");
          state.conversations = Array.isArray(result.items) ? result.items : [];
          syncUnreadMessageCountFromConversations();
          renderConversations();
          updateConversationPresence(
            state.conversations.find(
              (item) => item.id === state.activeConversationId,
            ),
          );

          const conversationId = state.activeConversationId;
          const detailIsVisible =
            conversationId &&
            (!window.matchMedia("(max-width: 767px)").matches ||
              messagesSection.classList.contains("messages-detail-open"));
          if (detailIsVisible) {
            const messagesResult = await apiFetch(
              `/api/conversations/${encodeURIComponent(conversationId)}/messages`,
            );
            if (state.activeConversationId === conversationId) {
              renderConversationMessages(
                Array.isArray(messagesResult.items) ? messagesResult.items : [],
              );
              const activeConversation = state.conversations.find(
                (item) => item.id === conversationId,
              );
              if (activeConversation) activeConversation.unread_count = 0;
              syncUnreadMessageCountFromConversations();
              markConversationNotificationsRead(conversationId);
              renderConversations();
            }
          }
          state.messagesRefreshErrorLogged = false;
        } catch (error) {
          if (!state.messagesRefreshErrorLogged) {
            console.warn("Không thể đồng bộ tin nhắn nền:", error.message);
            state.messagesRefreshErrorLogged = true;
          }
        } finally {
          state.messagesRefreshInFlight = false;
        }
      }

      function startMessagesRefresh() {
        if (state.messagesRefreshTimer) return;
        state.messagesRefreshTimer = setInterval(
          refreshMessagesWhileOpen,
          5000,
        );
      }

      function renderConversationMessages(messages, force = false) {
        const messageList = document.getElementById("conversation-messages");
        if (!messageList) return;
        const conversationId = state.activeConversationId;
        const messageIds = messages.map((message) => message.id).join(",");
        if (
          !force &&
          state.messagesRenderedConversationId === conversationId &&
          state.messagesRenderedIds === messageIds
        ) {
          return;
        }

        const wasAtBottom =
          messageList.scrollHeight -
            messageList.scrollTop -
            messageList.clientHeight <
          80;
        const oldScrollTop = messageList.scrollTop;
        const typingIndicator = document.getElementById(
          "conversation-typing-indicator",
        );
        const isTyping =
          typingIndicator && !typingIndicator.classList.contains("hidden");
        const renderedMessages = messages.map((message) => {
          const isMine = message.sender_id === state.user.id;
          return `
            <div class="flex ${isMine ? "justify-end" : "justify-start"}">
              <div class="max-w-[85%] rounded-2xl px-3 py-2 ${
                isMine
                  ? "bg-eco-600 text-white"
                  : "bg-slate-100 text-ink-900"
              }">
                <p class="text-[10px] font-semibold opacity-75">${escapeHtml(isMine ? "Bạn" : message.sender_name)}</p>
                <p class="text-sm whitespace-pre-wrap break-words">${escapeHtml(message.content)}</p>
                <p class="mt-1 text-[10px] opacity-70">${escapeHtml(formatNotificationDate(message.created_at))}</p>
              </div>
            </div>`;
        }).join("");
        const emptyState = messages.length
          ? ""
          : '<p class="py-12 text-center text-xs text-ink-500">Hãy gửi lời nhắn đầu tiên để bắt đầu trao đổi.</p>';
        const typingMarkup = `
          <div
            id="conversation-typing-indicator"
            aria-live="polite"
            class="${isTyping ? "flex" : "hidden"} items-center gap-2 text-xs text-ink-500"
          >
            <span>Đối phương đang nhập</span>
            <span class="typing-indicator-dots" aria-hidden="true">
              <span></span><span></span><span></span>
            </span>
          </div>`;
        messageList.innerHTML = `${renderedMessages}${emptyState}${typingMarkup}`;
        state.messagesRenderedConversationId = conversationId;
        state.messagesRenderedIds = messageIds;
        if (force || wasAtBottom) {
          messageList.scrollTop = messageList.scrollHeight;
        } else {
          messageList.scrollTop = oldScrollTop;
        }
      }

      function isLocalAuthToken(token) {
        return /^(local-token-|offline-|api-token-)/.test(token || "");
      }

      function scheduleMessagesReconnect() {
        if (!state.token || state.messagesReconnectTimer) return;
        const delay = Math.min(
          3000 * 2 ** state.messagesReconnectAttempts,
          30000,
        );
        state.messagesReconnectAttempts += 1;
        state.messagesReconnectTimer = setTimeout(() => {
          state.messagesReconnectTimer = null;
          connectMessagesSocket();
        }, delay + Math.floor(Math.random() * 1000));
      }

      async function connectMessagesSocket() {
        const token = state.token;
        if (
          !token ||
          isLocalAuthToken(token) ||
          state.messagesSocketAuthFailedToken === token ||
          state.messagesSocketConnecting
        ) {
          return;
        }
        if (
          state.messagesSocket &&
          (state.messagesSocket.readyState === WebSocket.OPEN ||
            state.messagesSocket.readyState === WebSocket.CONNECTING)
        ) {
          return;
        }
        if (state.messagesReconnectTimer) {
          clearTimeout(state.messagesReconnectTimer);
          state.messagesReconnectTimer = null;
        }

        state.messagesSocketConnecting = true;
        state.messagesSocketConnectingToken = token;
        try {
          const result = await apiFetch("/api/messages/ws-ticket", {
            method: "POST",
          });
          if (state.token !== token) {
            if (state.messagesSocketConnectingToken === token) {
              state.messagesSocketConnecting = false;
              state.messagesSocketConnectingToken = null;
            }
            return;
          }
          const socketUrl = `${API_BASE.replace(/^http/, "ws")}/api/messages/ws`;
          const socket = new WebSocket(socketUrl, ["reloop-auth", result.ticket]);
          let visibilityHandler = null;
          state.messagesSocket = socket;
          socket.onopen = () => {
            if (state.token !== token) {
              if (state.messagesSocket === socket) {
                state.messagesSocket = null;
              }
              if (state.messagesSocketConnectingToken === token) {
                state.messagesSocketConnecting = false;
                state.messagesSocketConnectingToken = null;
              }
              socket.close(1000, "Session changed");
              return;
            }
            state.messagesSocketConnecting = false;
            state.messagesSocketConnectingToken = null;
            state.messagesReconnectAttempts = 0;
            state.messagesSocketAuthFailedToken = null;
            if (state.messagesHeartbeatTimer) {
              clearInterval(state.messagesHeartbeatTimer);
            }
            const sendHeartbeat = () => {
              if (
                document.hidden ||
                socket.readyState !== WebSocket.OPEN ||
                state.messagesSocket !== socket
              ) {
                return;
              }
              try {
                socket.send(JSON.stringify({ type: "ping" }));
              } catch {
                socket.close();
                return;
              }
              if (state.messagesHeartbeatTimeoutTimer) {
                clearTimeout(state.messagesHeartbeatTimeoutTimer);
              }
              state.messagesHeartbeatTimeoutTimer = setTimeout(() => {
                socket.close(4000, "Heartbeat timeout");
              }, 10000);
            };
            visibilityHandler = () => {
              if (document.hidden) {
                if (state.messagesHeartbeatTimeoutTimer) {
                  clearTimeout(state.messagesHeartbeatTimeoutTimer);
                  state.messagesHeartbeatTimeoutTimer = null;
                }
              } else {
                sendHeartbeat();
                refreshNotifications();
              }
            };
            state.messagesVisibilityHandler = visibilityHandler;
            document.addEventListener("visibilitychange", visibilityHandler);
            state.messagesHeartbeatTimer = setInterval(sendHeartbeat, 25000);
            refreshNotifications();
          };
          socket.onmessage = (event) => {
            if (state.messagesSocket !== socket) return;
            let payload;
            try {
              payload = JSON.parse(event.data);
            } catch (error) {
              console.warn("Nhận được sự kiện tin nhắn không hợp lệ:", error);
              return;
            }
            if (payload.type === "pong") {
              if (state.messagesHeartbeatTimeoutTimer) {
                clearTimeout(state.messagesHeartbeatTimeoutTimer);
                state.messagesHeartbeatTimeoutTimer = null;
              }
              return;
            }
            handleMessagesSocketEvent(payload);
          };
          socket.onclose = () => {
            if (visibilityHandler) {
              document.removeEventListener(
                "visibilitychange",
                visibilityHandler,
              );
              if (state.messagesVisibilityHandler === visibilityHandler) {
                state.messagesVisibilityHandler = null;
              }
              visibilityHandler = null;
            }
            if (state.messagesSocket !== socket) return;
            state.messagesSocket = null;
            if (state.messagesSocketConnectingToken === token) {
              state.messagesSocketConnecting = false;
              state.messagesSocketConnectingToken = null;
            }
            if (state.messagesHeartbeatTimer) {
              clearInterval(state.messagesHeartbeatTimer);
              state.messagesHeartbeatTimer = null;
            }
            if (state.messagesHeartbeatTimeoutTimer) {
              clearTimeout(state.messagesHeartbeatTimeoutTimer);
              state.messagesHeartbeatTimeoutTimer = null;
            }
            setTypingIndicator(false);
            if (state.token === token) {
              scheduleMessagesReconnect();
            }
          };
          socket.onerror = () => {
            if (state.messagesSocket === socket) socket.close();
          };
        } catch (err) {
          if (state.messagesSocketConnectingToken === token) {
            state.messagesSocketConnecting = false;
            state.messagesSocketConnectingToken = null;
          }
          if (state.token !== token) return;
          if (err.status === 401 || err.status === 403) {
            state.messagesSocketAuthFailedToken = token;
            showToast(
              "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để dùng hộp thư.",
              "warning",
            );
            return;
          }
          console.warn("Không thể kết nối WebSocket tin nhắn:", err.message);
          scheduleMessagesReconnect();
        }
      }

      async function handleMessagesSocketEvent(payload) {
        if (payload.type === "product_created") {
          if (payload.seller_id === state.user?.id) return;
          const alreadyLoaded = state.products.some(
            (product) => product.id === payload.product_id,
          );
          await syncFromBackend(false);
          if (
            !alreadyLoaded &&
            state.products.some((product) => product.id === payload.product_id)
          ) {
            showToast(
              `Sản phẩm mới vừa được đăng: ${payload.title || "Sản phẩm mới"}.`,
              "info",
            );
          }
          return;
        }
        if (payload.type === "message") {
          const messagesSection =
            document.getElementById("section-messages");
          const isViewingConversation =
            payload.conversation_id === state.activeConversationId &&
            !messagesSection.classList.contains("hidden") &&
            (!window.matchMedia("(max-width: 767px)").matches ||
              messagesSection.classList.contains("messages-detail-open"));
          if (isViewingConversation) {
            await refreshMessagesWhileOpen();
          } else {
            await loadConversations();
          }
          if (payload.sender_id && payload.sender_id !== state.user?.id) {
            await refreshNotifications();
            if (!isViewingConversation) {
              showToast(
                `Tin nhắn mới từ ${payload.sender_name || "thành viên RE:LOOP"}.`,
                "info",
              );
            }
          }
          return;
        }
        if (
          payload.type === "typing" &&
          payload.conversation_id === state.activeConversationId
        ) {
          setTypingIndicator(payload.is_typing);
        }
      }

      function setTypingIndicator(isTyping) {
        const indicator = document.getElementById(
          "conversation-typing-indicator",
        );
        if (!indicator) return;
        if (state.typingIndicatorTimer) {
          clearTimeout(state.typingIndicatorTimer);
          state.typingIndicatorTimer = null;
        }
        indicator.classList.toggle("hidden", !isTyping);
        indicator.classList.toggle("flex", isTyping);
        if (isTyping) {
          state.typingIndicatorTimer = setTimeout(() => {
            setTypingIndicator(false);
          }, 2200);
          const messageList = document.getElementById("conversation-messages");
          if (messageList) messageList.scrollTop = messageList.scrollHeight;
        }
      }

      function sendTypingStatus(isTyping) {
        const socket = state.messagesSocket;
        if (!socket || socket.readyState !== WebSocket.OPEN) return;
        socket.send(
          JSON.stringify({
            type: "typing",
            conversation_id: state.activeConversationId,
            is_typing: isTyping,
          }),
        );
      }

      function notifyMessageTyping() {
        if (!state.activeConversationId) return;
        const input = document.getElementById("conversation-message-input");
        if (!input) return;
        if (!input.value.trim()) {
          state.lastTypingSentAt = 0;
          sendTypingStatus(false);
          return;
        }
        const now = Date.now();
        if (now - state.lastTypingSentAt < 700) return;
        state.lastTypingSentAt = now;
        sendTypingStatus(true);
      }

      function closeMessagesSocket() {
        if (state.messagesRefreshTimer) {
          clearInterval(state.messagesRefreshTimer);
          state.messagesRefreshTimer = null;
        }
        if (state.messagesReconnectTimer) {
          clearTimeout(state.messagesReconnectTimer);
          state.messagesReconnectTimer = null;
        }
        if (state.messagesHeartbeatTimer) {
          clearInterval(state.messagesHeartbeatTimer);
          state.messagesHeartbeatTimer = null;
        }
        if (state.messagesHeartbeatTimeoutTimer) {
          clearTimeout(state.messagesHeartbeatTimeoutTimer);
          state.messagesHeartbeatTimeoutTimer = null;
        }
        if (state.messagesVisibilityHandler) {
          document.removeEventListener(
            "visibilitychange",
            state.messagesVisibilityHandler,
          );
          state.messagesVisibilityHandler = null;
        }
        state.messagesReconnectAttempts = 0;
        state.messagesSocketAuthFailedToken = null;
        const socket = state.messagesSocket;
        state.messagesSocket = null;
        state.messagesSocketConnecting = false;
        state.messagesSocketConnectingToken = null;
        if (socket) socket.close(1000, "Signed out");
        setTypingIndicator(false);
      }

      async function openSellerConversation(productId) {
        if (!state.token || !state.user) {
          showToast("Vui lòng đăng nhập để nhắn tin với người bán.", "info");
          openAuthModal("login");
          return;
        }
        try {
          const result = await apiFetch("/api/conversations", {
            method: "POST",
            body: JSON.stringify({ product_id: productId }),
          });
          document.getElementById("product-modal").classList.add("hidden");
          state.activeConversationId = result.id;
          switchTab("messages");
          await loadConversations();
          await selectConversation(result.id);
        } catch (err) {
          showToast(`Không thể mở hội thoại: ${err.message}`, "error");
        }
      }

      function showConversationList() {
        document
          .getElementById("section-messages")
          .classList.remove("messages-detail-open");
        document
          .querySelector(".mobile-bottom-nav")
          ?.classList.remove("mobile-nav-conversation-open");
      }

      async function selectConversation(conversationId) {
        state.activeConversationId = conversationId;
        document
          .getElementById("section-messages")
          .classList.add("messages-detail-open");
        document
          .querySelector(".mobile-bottom-nav")
          ?.classList.add("mobile-nav-conversation-open");
        renderConversations();
        state.messagesRenderedConversationId = null;
        state.messagesRenderedIds = "";
        const thread = document.getElementById("conversation-thread");
        thread.innerHTML =
          '<p class="text-sm text-ink-500">Đang tải tin nhắn...</p>';
        try {
          const result = await apiFetch(
            `/api/conversations/${encodeURIComponent(conversationId)}/messages`,
          );
          if (state.activeConversationId !== conversationId) return;
          const conversation = state.conversations.find(
            (item) => item.id === conversationId,
          );
          if (!conversation) return;
          const messages = Array.isArray(result.items) ? result.items : [];
          const sellerProfileAction =
            conversation.seller_id &&
            conversation.seller_id !== state.user?.id
              ? `<button type="button" class="min-h-11 text-sm font-bold text-eco-700 underline-offset-2 hover:underline" data-seller-id="${escapeHtml(conversation.seller_id)}" onclick="openSellerProfile(this.dataset.sellerId)">Hồ sơ người bán · ${escapeHtml(conversation.seller_name || conversation.other_user_name)}</button>`
              : "";
          thread.className =
            "min-h-[360px] bg-white rounded-2xl border border-slate-200 flex flex-col overflow-hidden";
          thread.innerHTML = `
            <div class="conversation-thread-header px-4 py-3 border-b border-slate-100">
              <button type="button" onclick="showConversationList()" class="btn btn-secondary btn-sm min-w-11 shrink-0 md:hidden" aria-label="Quay lại danh sách hội thoại">${renderUiIcon("arrowLeft", 16)}<span>Quay lại</span></button>
              <div class="min-w-0">
                <p class="text-sm font-bold text-ink-900 truncate">${escapeHtml(conversation.other_user_name)}</p>
                ${sellerProfileAction}
                <p class="text-[11px] text-ink-500 truncate">${escapeHtml(conversation.product_name)}</p>
                <p id="conversation-presence" class="${conversation.other_user_online ? "text-eco-700" : "hidden"} text-[11px] font-medium">${conversation.other_user_online ? "● Đang hoạt động" : ""}</p>
              </div>
            </div>
            <div id="conversation-messages" class="flex-1 min-h-0 overflow-y-auto p-4 space-y-3"></div>
            <form onsubmit="sendConversationMessage(event)" class="flex items-end gap-2 p-3 border-t border-slate-100">
              <textarea
                id="conversation-message-input"
                rows="1"
                maxlength="2000"
                required
                oninput="notifyMessageTyping(); this.style.height='auto'; this.style.height=Math.min(this.scrollHeight,120)+'px'"
                placeholder="Nhập tin nhắn..."
                class="flex-1 resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-eco-500"
              ></textarea>
              <button type="submit" class="px-4 py-2.5 rounded-xl bg-eco-600 hover:bg-eco-700 text-white text-xs font-semibold">
                Gửi
              </button>
            </form>`;
          renderConversationMessages(messages, true);
          markConversationNotificationsRead(conversationId);
          await loadConversations();
        } catch (err) {
          thread.innerHTML = `<p class="p-6 text-center text-sm text-rose-600">Không thể tải tin nhắn: ${escapeHtml(err.message)}</p>`;
        }
      }

      async function sendConversationMessage(event) {
        event.preventDefault();
        if (!state.activeConversationId) return;
        const input = document.getElementById("conversation-message-input");
        const content = input.value.trim();
        if (!content) return;
        const submitButton = event.submitter;
        if (submitButton) submitButton.disabled = true;
        try {
          sendTypingStatus(false);
          await apiFetch(
            `/api/conversations/${encodeURIComponent(state.activeConversationId)}/messages`,
            {
              method: "POST",
              body: JSON.stringify({ content }),
            },
          );
          await selectConversation(state.activeConversationId);
        } catch (err) {
          showToast(`Không thể gửi tin nhắn: ${err.message}`, "error");
          if (submitButton) submitButton.disabled = false;
        }
      }

      async function openNotification(notificationId) {
        const notification = state.notifications.find(
          (item) => item.id === notificationId,
        );
        if (!notification) return;
        if (!notification.is_read) {
          try {
            await apiFetch(
              `/api/notifications/${encodeURIComponent(notificationId)}/read`,
              { method: "POST" },
            );
            notification.is_read = 1;
            renderNotifications();
          } catch (err) {
            showToast(`Không thể cập nhật thông báo: ${err.message}`, "error");
          }
        }
        if (
          (notification.notification_type === "complaint_created" ||
            notification.notification_type === "complaint_update") &&
          notification.complaint_id
        ) {
          toggleNotifications(false);
          await openComplaintDetailFromOrder(notification.complaint_id);
          return;
        }
        if (
          notification.notification_type === "message_received" &&
          notification.conversation_id
        ) {
          toggleNotifications(false);
          switchTab("messages");
          await loadConversations(true);
          await selectConversation(notification.conversation_id);
          return;
        }
        if (notification.notification_type === "new_review") {
          toggleNotifications(false);
          switchTab("seller");
          await loadSellerListings();
          if (state.user?.id) await openSellerProfile(state.user.id);
          return;
        }
        if (notification.notification_type === "review_reply") {
          toggleNotifications(false);
          switchTab("orders");
          await loadMyOrders();
          if (notification.order_id) openOrderDetails(notification.order_id);
        }
      }

      async function markAllNotificationsRead() {
        if (!state.token) return;
        try {
          await apiFetch("/api/notifications/read-all", { method: "POST" });
          state.notifications.forEach((notification) => {
            notification.is_read = 1;
          });
          renderNotifications();
        } catch (err) {
          showToast(`Không thể cập nhật thông báo: ${err.message}`, "error");
        }
      }

      async function refreshNotifications() {
        if (
          !state.token ||
          isLocalAuthToken(state.token) ||
          document.hidden ||
          state.notificationsRefreshInFlight
        ) {
          return;
        }
        if (state.notificationsRefreshTimer) {
          clearTimeout(state.notificationsRefreshTimer);
          state.notificationsRefreshTimer = null;
        }
        const refreshToken = state.token;
        const controller = new AbortController();
        state.notificationsRefreshController = controller;
        state.notificationsRefreshInFlight = true;
        let shouldReschedule = true;
        try {
          const result = await apiFetch("/api/notifications", {
            signal: controller.signal,
          });
          if (
            controller.signal.aborted ||
            state.token !== refreshToken ||
            document.hidden
          )
            return;
          state.notifications = Array.isArray(result.items) ? result.items : [];
          const unreadMessagesCount = Number(result.unread_messages_count);
          if (
            Number.isSafeInteger(unreadMessagesCount) &&
            unreadMessagesCount >= 0
          ) {
            state.unreadMessageCount = unreadMessagesCount;
          } else {
            await loadConversations(true);
            if (
              controller.signal.aborted ||
              state.token !== refreshToken ||
              document.hidden
            )
              return;
          }
          renderNotifications();
          updateMessageUnreadBadge();
          state.notificationsRetryDelay = 5000;
          state.notificationsRefreshErrorLogged = false;
        } catch (err) {
          if (!controller.signal.aborted && state.token === refreshToken) {
            if (err.status === 401) {
              shouldReschedule = false;
              stopNotificationsPolling();
              showToast(
                "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
                "warning",
              );
            } else {
              state.notificationsRetryDelay = Math.min(
                Math.max(5000, state.notificationsRetryDelay * 2),
                60000,
              );
              if (!state.notificationsRefreshErrorLogged) {
                console.warn("Không thể tự động cập nhật thông báo:", err);
                state.notificationsRefreshErrorLogged = true;
              }
            }
          }
        } finally {
          if (state.notificationsRefreshController === controller) {
            state.notificationsRefreshController = null;
            state.notificationsRefreshInFlight = false;
            if (
              shouldReschedule &&
              state.token === refreshToken &&
              state.notificationsPollingToken === refreshToken &&
              !document.hidden
            ) {
              state.notificationsRefreshTimer = setTimeout(
                () => {
                  state.notificationsRefreshTimer = null;
                  refreshNotifications();
                },
                state.notificationsRetryDelay,
              );
            }
          }
        }
      }

      function stopNotificationsPolling() {
        if (state.notificationsRefreshTimer) {
          clearTimeout(state.notificationsRefreshTimer);
          state.notificationsRefreshTimer = null;
        }
        state.notificationsRefreshController?.abort();
        state.notificationsRefreshController = null;
        state.notificationsRefreshInFlight = false;
        state.notificationsPollingToken = null;
      }

      function startNotificationsPolling() {
        if (
          !state.token ||
          isLocalAuthToken(state.token) ||
          document.hidden
        ) {
          stopNotificationsPolling();
          return;
        }
        if (state.notificationsPollingToken !== state.token) {
          stopNotificationsPolling();
          state.notificationsPollingToken = state.token;
        }
        if (state.notificationsRefreshTimer) return;
        state.notificationsRetryDelay = 5000;
        refreshNotifications();
      }

      // =========================================================
      // STORE & PRODUCT RENDERING
      // =========================================================
      function formatVND(num) {
        return Number(num || 0).toLocaleString("vi-VN") + "đ";
      }

      function toggleProductFilters(force) {
        const sheet = document.querySelector(".mobile-filter-sheet");
        const trigger = sheet.querySelector(".mobile-filter-trigger");
        const open =
          typeof force === "boolean"
            ? force
            : !sheet.classList.contains("is-open");
        sheet.classList.toggle("is-open", open);
        trigger.setAttribute("aria-expanded", String(open));
      }

      function filterCategory(cat) {
        state.selectedCategory = cat;
        state.visibleLimit = 16;
        document.querySelectorAll(".cat-pill").forEach((btn) => {
          if (btn.textContent.trim() === cat) {
            btn.className =
              "cat-pill px-4 py-2 rounded-xl text-xs font-semibold bg-ink-900 text-white shrink-0";
          } else {
            btn.className =
              "cat-pill px-4 py-2 rounded-xl text-xs font-medium bg-white text-ink-700 border border-slate-200 hover:bg-slate-100 shrink-0";
          }
        });
        renderProducts();
      }

      function getFilteredProducts() {
        const q = document
          .getElementById("search-input")
          .value.trim()
          .toLowerCase();
        const circularOnly = document.getElementById(
          "filter-circular-only",
        ).checked;
        const sortBy = document.getElementById("sort-select").value;
        const recommendationOrder = Array.isArray(state.aiRecommendationIds)
          ? new Map(
              state.aiRecommendationIds.map((id, index) => [String(id), index]),
            )
          : null;

        let list = state.products.filter((p) => {
          if (
            recommendationOrder &&
            !recommendationOrder.has(String(p.id))
          )
            return false;
          if (
            state.selectedCategory !== "Tất cả" &&
            p.category !== state.selectedCategory
          )
            return false;
          if (circularOnly && (p.cycle || 1) < 2) return false;
          if (
            q &&
            !`${p.name} ${p.material} ${p.color} ${p.category}`
              .toLowerCase()
              .includes(q)
          )
            return false;
          return true;
        });
        if (sortBy === "condition")
          list.sort((a, b) => b.condition_percent - a.condition_percent);
        if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
        if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
        if (sortBy === "cycle")
          list.sort((a, b) => (b.cycle || 1) - (a.cycle || 1));
        if (sortBy === "newest") {
          list.sort((a, b) => {
            const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
            const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
            if (aTime !== bTime) return bTime - aTime;
            return state.products.indexOf(a) - state.products.indexOf(b);
          });
        }

        if (recommendationOrder) {
          list.sort(
            (a, b) =>
              recommendationOrder.get(String(a.id)) -
              recommendationOrder.get(String(b.id)),
          );
        }

        return list;
      }

      function renderProducts() {
        const filtered = getFilteredProducts();
        const visible = filtered.slice(0, state.visibleLimit);
        document.getElementById("visible-count").textContent = visible.length;
        document.getElementById("total-count").textContent = filtered.length;
        document.getElementById("hero-stat-items").textContent =
          state.products.length;

        const grid = document.getElementById("products-grid");
        grid.innerHTML = visible
          .map(
            (p) => {
              const isOwnProduct = Boolean(
                state.user && p.seller_id && p.seller_id === state.user.id,
              );
              const productId = escapeHtml(p.id);
              const sellerReviewLine = sellerRatingMarkup(
                p.seller_id,
                p.review_summary,
              );
              const reviewRating = sellerRatingMarkup(
                p.seller_id,
                p.review_summary,
                true,
              );
              return `
        <article class="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-2xs card-hover flex flex-col justify-between">
          <div>
            <div data-product-id="${productId}" class="relative aspect-[4/5] bg-sand-50 overflow-hidden cursor-pointer" onclick="openProductModal(this.dataset.productId)">
              <img src="${escapeHtml(normalizeProductImage(p.image_url))}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async" onerror="handleImageFallback(this)" class="w-full h-full object-cover hover:scale-105 transition duration-500" />
              <div class="absolute top-3 left-3 flex flex-col gap-1.5">
                <span class="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur text-eco-700 text-[11px] font-bold shadow-xs">
                  Độ mới ${escapeHtml(p.condition_percent)}%
                </span>
                ${
                  (p.cycle || 1) >= 2
                    ? `
                  <span class="px-2.5 py-1 rounded-full bg-eco-600 text-white text-[10px] font-semibold shadow-xs">
                    ${renderUiIcon("recycle", 16)} Vòng đời #${escapeHtml(p.cycle)} • Đã kiểm định
                  </span>
                `
                    : ""
                }
              </div>
              <button
                type="button"
                class="quick-view-button"
                data-product-id="${productId}"
                onclick="event.stopPropagation(); openProductModal(this.dataset.productId)"
                aria-label="Xem nhanh sản phẩm"
              >
                Xem nhanh
              </button>
              <span class="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-ink-900/80 text-white text-[11px] font-semibold">
                Size ${escapeHtml(p.size)}
              </span>
            </div>

            <div class="p-4 space-y-2">
              <div class="flex items-center justify-between text-[11px] text-ink-500">
                <span>${escapeHtml(p.category)} • ${escapeHtml(p.material)}</span>
                <span>${escapeHtml(p.color)}</span>
              </div>
              <h3 data-product-id="${productId}" onclick="openProductModal(this.dataset.productId)" class="font-bold text-ink-900 text-sm line-clamp-2 cursor-pointer hover:text-eco-700 transition">
                ${escapeHtml(p.name)}
              </h3>
              ${reviewRating ? `<div class="mt-1">${reviewRating}</div>` : ""}
              ${
                (p.cycle || 1) >= 2
                  ? `
                <p class="text-[11px] text-eco-700 bg-eco-50 px-2.5 py-1 rounded-lg font-medium">
                  ${renderUiIcon("shieldCheck", 16)} Sản phẩm chính hãng thuộc hệ tuần hoàn, đã được kiểm định từ vòng trước
                </p>
              `
                  : ""
              }
            </div>
          </div>

          <div class="px-4 pb-4 pt-1 flex items-center justify-between gap-2">
            <div>
              <span class="block text-base font-bold text-ink-900">${formatVND(p.price)}</span>
              <span class="text-[11px] text-ink-400 line-through">${formatVND(p.original_price)}</span>
            </div>
            <div class="flex items-center gap-2">
              ${
                checkIsAdmin(state.user)
                  ? `
                <button data-product-id="${productId}" onclick="deleteProduct(this.dataset.productId)" class="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 text-xs font-semibold transition">
                  Xóa
                </button>
              `
                  : ""
              }
              ${
                isOwnProduct
                  ? `<button type="button" disabled class="px-3.5 py-2 rounded-xl bg-slate-100 text-ink-500 text-xs font-semibold cursor-not-allowed">Tin của bạn</button>`
                  : `<button data-product-id="${productId}" onclick="addToCart(this.dataset.productId)" class="px-3.5 py-2 rounded-xl bg-ink-900 hover:bg-eco-600 text-white text-xs font-semibold transition">+ Giỏ hàng</button>`
              }
            </div>
          </div>
        </article>
      `;
            },
          )
          .join("");

        const pagCtrl = document.getElementById("pagination-controls");
        pagCtrl.classList.toggle("hidden", visible.length >= filtered.length);
      }

      function loadMoreProducts(step) {
        state.visibleLimit += step;
        renderProducts();
      }

      function loadAllProducts() {
        state.visibleLimit = state.products.length;
        renderProducts();
      }

      function normalizeAiSearchText(value) {
        return String(value ?? "")
          .toLocaleLowerCase("vi")
          .replace(/đ/g, "d")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
      }

      function containsAiTerm(text, term) {
        const normalized = normalizeAiSearchText(text);
        if (term.includes(" ")) return normalized.includes(term);
        return normalized.split(/[^a-z0-9]+/).includes(term);
      }

      function extractAiSearchCriteria(query) {
        const normalized = normalizeAiSearchText(query);
        const criteria = {
          categories: [],
          size: null,
          priceMin: null,
          priceMax: null,
          colors: [],
          materials: [],
          conditionMin: null,
          cycleMin: null,
          styleTerms: [],
        };
        const categoryRules = [
          ["Áo khoác", /\bao khoac\b/],
          ["Set & Phụ kiện", /\bset\b|\bphu kien\b/],
          ["Váy", /\bvay\b|\bdam\b/],
          ["Quần", /\bquan\b/],
        ];
        categoryRules.forEach(([category, pattern]) => {
          if (pattern.test(normalized)) criteria.categories.push(category);
        });
        const withoutCoat = normalized.replace(/\bao khoac\b/g, "");
        if (/\bao\b/.test(withoutCoat)) criteria.categories.push("Áo");

        const sizeMatch = normalized.match(
          /\b(?:size|co)\s*(xxl|xl|xs|s|m|l)\b/,
        );
        if (sizeMatch) criteria.size = sizeMatch[1].toUpperCase();

        const amountPattern = "(\\d+(?:[.,]\\d+)?)\\s*(trieu|tr|m|k)?";
        const priceRange = normalized.match(
          new RegExp(
            "\\b(?:tu\\s*)?" +
              amountPattern +
            "\\s*(?:den|to|-)\\s*" +
              amountPattern,
          ),
        );
        const parseAmount = (value, unit) => {
          let amount = Number(
            unit ? value.replace(",", ".") : value.replace(/[.,]/g, ""),
          );
          if (unit === "k") amount *= 1000;
          if (["tr", "trieu", "m"].includes(unit)) amount *= 1000000;
          return Number.isFinite(amount) ? Math.round(amount) : null;
        };
        const isPriceAmount = (value, unit) =>
          Boolean(unit) || parseAmount(value, unit) >= 1000;
        if (priceRange) {
          if (
            isPriceAmount(priceRange[1], priceRange[2]) &&
            isPriceAmount(priceRange[3], priceRange[4])
          ) {
            criteria.priceMin = parseAmount(priceRange[1], priceRange[2]);
            criteria.priceMax = parseAmount(priceRange[3], priceRange[4]);
          }
        } else {
          const maxMatch = normalized.match(
            new RegExp(
              "(?:duoi|toi da|khong qua|<=)\\s*" + amountPattern,
            ),
          );
          const minMatch = normalized.match(
            new RegExp(
              "(?:tu|tren|toi thieu|it nhat|>=)\\s*" +
                amountPattern +
                "(?!\\s*%)",
            ),
          );
          if (
            maxMatch &&
            isPriceAmount(maxMatch[1], maxMatch[2])
          )
            criteria.priceMax = parseAmount(maxMatch[1], maxMatch[2]);
          if (
            minMatch &&
            isPriceAmount(minMatch[1], minMatch[2])
          )
            criteria.priceMin = parseAmount(minMatch[1], minMatch[2]);
        }

        const colorRules = [
          ["trắng", ["trang", "kem", "ivory"]],
          ["đen", ["den", "black"]],
          ["be", ["be", "beige"]],
          ["nâu", ["nau", "brown"]],
          ["xanh", ["xanh", "blue", "navy"]],
          ["đỏ", ["do", "red"]],
          ["hồng", ["hong", "pink"]],
          ["vàng", ["vang", "yellow"]],
          ["xám", ["xam", "gray", "grey"]],
        ];
        const rawQuery = String(query ?? "").toLocaleLowerCase("vi");
        colorRules.forEach(([color, aliases]) => {
          const matches = aliases.some((alias) => {
            if (alias === "do")
              return (
                /(?:^|[^a-z])(?:đỏ|red)(?:$|[^a-z])/.test(rawQuery) ||
                /\b(?:mau|color)\s+do\b/.test(normalized)
              );
            if (alias === "den")
              return (
                /(?:^|[^a-z])(?:đen|black)(?:$|[^a-z])/.test(rawQuery) ||
                /\b(?:mau|color)\s+den\b/.test(normalized)
              );
            if (alias === "trang")
              return (
                /(?:^|[^a-z])(?:trắng|white)(?:$|[^a-z])/.test(rawQuery) ||
                /\b(?:mau|color)\s+trang\b/.test(normalized)
              );
            return containsAiTerm(normalized, alias);
          });
          if (matches)
            criteria.colors.push({ color, aliases });
        });

        const materialRules = [
          ["linen", ["linen", "lanh"]],
          ["cotton", ["cotton", "bong"]],
          [
            "thoáng mát",
            ["thoang mat", "thoang khi", "linen", "lanh", "cotton", "tencel", "vai tre"],
          ],
          ["lụa", ["lua", "silk"]],
          ["denim", ["denim", "jean"]],
          ["len", ["len", "wool"]],
          ["kaki", ["kaki", "khaki"]],
          ["voan", ["voan", "chiffon"]],
          ["satin", ["satin"]],
          ["polyester", ["polyester"]],
          ["thun", ["thun", "jersey"]],
        ];
        materialRules.forEach(([material, aliases]) => {
          const matches = aliases.some((alias) => {
            if (alias === "len")
              return (
                /(?:^|[^a-z])(?:len|wool)(?:$|[^a-z])/.test(rawQuery) ||
                containsAiTerm(normalized, "wool")
              );
            if (alias === "bong")
              return (
                /(?:^|[^a-z])(?:bông|cotton)(?:$|[^a-z])/.test(rawQuery) ||
                /\b(?:vai|chat lieu)\s+bong\b/.test(normalized)
              );
            return containsAiTerm(normalized, alias);
          });
          if (matches)
            criteria.materials.push({ material, aliases });
        });

        const conditionMatch =
          normalized.match(/do moi(?: tu)?\s*(\d{2,3})\s*%?/) ||
          normalized.match(
            /(?:tu|it nhat|toi thieu|>=|tren)\s*(\d{2,3})\s*%/,
          );
        if (conditionMatch)
          criteria.conditionMin = Math.min(100, Number(conditionMatch[1]));

        const cycleMatch =
          normalized.match(
            /\bvong(?: doi)?\s*(?:>=|>|=|tu|toi thieu)?\s*(\d+)\b/,
          ) ||
          normalized.match(/(?:>=|>)\s*(\d+)\s*vong\b/);
        if (cycleMatch)
          criteria.cycleMin = Number(cycleMatch[1] || cycleMatch[2]);

        const phrases = [
          "di lam",
          "thanh lich",
          "cong so",
          "dao pho",
          "cuoi tuan",
          "toi gian",
          "thoang mat",
          "nhe nhang",
          "the thao",
          "du tiec",
        ];
        criteria.styleTerms = phrases.filter((term) =>
          normalized.includes(term),
        );
        const stopWords = new Set([
          "va", "hoac", "cho", "voi", "mot", "nhung", "cac", "do", "size",
          "duoi", "tren", "toi", "da", "khong", "qua", "ngan", "sach", "gia",
          "vong", "doi", "tu", "it", "nhat", "moi", "phan", "tram", "mau",
          "chat", "lieu", "ao", "quan", "vay", "dam", "set", "phu", "kien",
          "trieu", "tr", "k", "m", "l", "s", "xl", "xs", "xxl",
          "tim", "mon", "san", "pham", "den", "do", "trang", "be", "nau",
          "xanh", "hong", "vang", "xam", "cotton", "linen", "lua", "silk",
          "denim", "jean", "len", "kaki", "voan", "satin", "polyester",
          "thun", "bong",
        ]);
        const styleWords = normalized
          .split(/[^a-z0-9]+/)
          .filter(
            (word) =>
              word.length > 2 &&
              !stopWords.has(word) &&
              !/\d/.test(word) &&
              !criteria.styleTerms.some((phrase) => phrase.includes(word)),
          );
        criteria.styleTerms = [
          ...new Set([...criteria.styleTerms, ...styleWords]),
        ];
        return criteria;
      }

      function getLocalProductRecommendations(query, limit = 6) {
        const criteria = extractAiSearchCriteria(query);
        const hasCriteria =
          criteria.categories.length ||
          criteria.size ||
          criteria.priceMin !== null ||
          criteria.priceMax !== null ||
          criteria.colors.length ||
          criteria.materials.length ||
          criteria.conditionMin !== null ||
          criteria.cycleMin !== null ||
          criteria.styleTerms.length;
        if (!hasCriteria) return [];

        const ranked = state.products
          .filter((product) => {
            if (
              criteria.categories.length &&
              !criteria.categories.includes(product.category)
            )
              return false;
            if (
              criteria.size &&
              normalizeAiSearchText(product.size) !==
                normalizeAiSearchText(criteria.size)
            )
              return false;
            if (
              criteria.priceMin !== null &&
              Number(product.price) < criteria.priceMin
            )
              return false;
            if (
              criteria.priceMax !== null &&
              Number(product.price) > criteria.priceMax
            )
              return false;
            if (
              criteria.conditionMin !== null &&
              Number(product.condition_percent) < criteria.conditionMin
            )
              return false;
            if (
              criteria.cycleMin !== null &&
              Number(product.cycle || 1) < criteria.cycleMin
            )
              return false;
            return true;
          })
          .map((product) => {
            const productColor = normalizeAiSearchText(product.color);
            const productMaterial = normalizeAiSearchText(product.material);
            const searchable = normalizeAiSearchText(
              `${product.name} ${product.category} ${product.trend} ${product.condition_note}`,
            );
            let possible = 0;
            let points = 0;
            const reasons = [];
            const addMatch = (weight, matched, reason) => {
              possible += weight;
              if (matched) {
                points += weight;
                if (reason) reasons.push(reason);
              }
            };

            if (criteria.categories.length)
              addMatch(
                20,
                criteria.categories.includes(product.category),
                `Danh mục ${product.category}`,
              );
            if (criteria.size)
              addMatch(14, true, `đúng size ${product.size}`);
            if (
              criteria.priceMin !== null ||
              criteria.priceMax !== null
            ) {
              const rangeText =
                criteria.priceMin !== null && criteria.priceMax !== null
                  ? `trong khoảng ${formatVND(criteria.priceMin)}–${formatVND(criteria.priceMax)}`
                  : criteria.priceMax !== null
                    ? `trong ngân sách dưới ${formatVND(criteria.priceMax)}`
                    : `đạt mức giá từ ${formatVND(criteria.priceMin)}`;
              addMatch(18, true, rangeText);
            }
            if (criteria.colors.length) {
              const matchedColor = criteria.colors.find(({ aliases }) =>
                aliases.some((alias) => containsAiTerm(productColor, alias)),
              );
              addMatch(
                10,
                Boolean(matchedColor),
                matchedColor ? `màu ${product.color}` : "",
              );
            }
            if (criteria.materials.length) {
              const matchedMaterial = criteria.materials.find(
                ({ aliases }) =>
                  aliases.some((alias) =>
                    containsAiTerm(productMaterial, alias),
                  ),
              );
              addMatch(
                12,
                Boolean(matchedMaterial),
                matchedMaterial ? `chất liệu ${product.material}` : "",
              );
            }
            if (criteria.conditionMin !== null)
              addMatch(
                12,
                true,
                conditionReason(product.condition_percent, criteria.conditionMin),
              );
            if (criteria.cycleMin !== null)
              addMatch(
                10,
                true,
                `đã qua ${product.cycle || 1} vòng đời`,
              );
            if (criteria.styleTerms.length) {
              const matchedTerms = criteria.styleTerms.filter((term) =>
                matchesAiStyleTerm(term, searchable),
              );
              const styleScore =
                matchedTerms.length / criteria.styleTerms.length;
              possible += 14;
              points += 14 * styleScore;
              if (matchedTerms.length)
                reasons.push(`phù hợp phong cách ${matchedTerms.join(", ")}`);
            }

            return {
              product_id: String(product.id),
              score: possible ? Math.round((points / possible) * 100) : 0,
              reason: reasons.length
                ? `Khớp ${reasons.slice(0, 3).join("; ")}.`
                : "Sản phẩm đáp ứng các tiêu chí chính.",
            };
          })
          .filter(
            (item) =>
              item.score > 0 &&
              (!criteria.styleTerms.length ||
                item.reason !== "Sản phẩm đáp ứng các tiêu chí chính."),
          )
          .sort((a, b) => b.score - a.score);
        return ranked.slice(0, limit);
      }

      function conditionReason(conditionPercent, minimum) {
        return `độ mới ${conditionPercent}% (từ ${minimum}%)`;
      }

      function matchesAiStyleTerm(term, searchable) {
        const aliases = {
          "di lam": ["di lam", "cong so", "van phong"],
          "thanh lich": ["thanh lich", "cong so", "elegant"],
          "cong so": ["cong so", "di lam", "van phong"],
          "dao pho": ["dao pho", "casual", "streetwear"],
          "cuoi tuan": ["cuoi tuan", "dao pho", "casual"],
          "thoang mat": [
            "thoang mat",
            "thoang khi",
            "linen",
            "cotton",
            "tencel",
            "vai tre",
          ],
        };
        return (aliases[term] || [term]).some((alias) =>
          containsAiTerm(searchable, alias),
        );
      }

      function applyAiQuerySuggestion(button) {
        const input = document.getElementById("ai-product-query");
        input.value = button.dataset.aiQuery || "";
        input.focus();
      }

      function renderAiRecommendations(recommendations) {
        const container = document.getElementById("ai-recommendation-results");
        const productsById = new Map(
          state.products.map((product) => [String(product.id), product]),
        );
        state.aiRecommendations = recommendations
          .map((item) => {
            const product = productsById.get(String(item.product_id));
            if (!product) return null;
            return {
              product,
              score: Math.max(0, Math.min(100, Number(item.score) || 0)),
              reason: String(item.reason || "Phù hợp với mong muốn của bạn."),
            };
          })
          .filter(Boolean);

        if (!state.aiRecommendations.length) {
          container.innerHTML = "";
          container.classList.add("hidden");
          return;
        }

        container.innerHTML = `
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p class="text-sm font-semibold text-ink-900">Tìm thấy ${state.aiRecommendations.length} gợi ý phù hợp</p>
            <button type="button" onclick="applyAiRecommendationsToStore()" class="rounded-xl border border-eco-200 bg-eco-50 px-4 py-2.5 text-xs font-semibold text-eco-800 hover:bg-eco-100 transition">
              Áp dụng vào lưới gian hàng
            </button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            ${state.aiRecommendations
              .map(
                ({ product, score, reason }) => `
                  <article class="rounded-2xl border border-sand-200 bg-white p-3 shadow-sm">
                    <div class="flex gap-3">
                      <img src="${escapeHtml(normalizeProductImage(product.image_url))}" alt="${escapeHtml(product.name)}" loading="lazy" decoding="async" onerror="handleImageFallback(this)" class="h-24 w-20 shrink-0 rounded-xl bg-sand-50 object-cover" />
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center justify-between gap-2">
                          <span class="rounded-full bg-eco-50 px-2 py-1 text-[11px] font-bold text-eco-700">Khớp ${score}%</span>
                          <span class="text-sm font-bold text-ink-900">${escapeHtml(formatVND(product.price))}</span>
                        </div>
                        <h3 class="mt-2 line-clamp-2 text-sm font-bold text-ink-900">${escapeHtml(product.name)}</h3>
                        <p class="mt-1 text-[11px] text-ink-500">${escapeHtml(product.category)} · Size ${escapeHtml(product.size)} · ${escapeHtml(product.material)}</p>
                      </div>
                    </div>
                    <p class="mt-3 text-xs leading-relaxed text-ink-600">${escapeHtml(reason)}</p>
                    <div class="mt-3 flex flex-wrap gap-2">
                      <button type="button" data-recommend-action="detail" data-product-id="${escapeHtml(product.id)}" class="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-slate-50 transition">Xem chi tiết</button>
                      <button type="button" data-recommend-action="cart" data-product-id="${escapeHtml(product.id)}" class="rounded-lg bg-ink-900 px-3 py-2 text-xs font-semibold text-white hover:bg-eco-600 transition">+ Giỏ hàng</button>
                    </div>
                  </article>`,
              )
              .join("")}
          </div>`;
        container.classList.remove("hidden");
        container.onclick = (event) => {
          const button = event.target.closest("[data-recommend-action]");
          if (!button) return;
          const productId = button.dataset.productId;
          if (button.dataset.recommendAction === "detail")
            openProductModal(productId);
          if (button.dataset.recommendAction === "cart") addToCart(productId);
        };
      }

      async function searchProductsWithAI() {
        const query = document
          .getElementById("ai-product-query")
          .value.trim();
        const status = document.getElementById("ai-product-search-status");
        const searchButton = document.getElementById(
          "ai-product-search-button",
        );
        if (!query) {
          status.textContent = "Hãy nhập mong muốn để bắt đầu tìm kiếm.";
          status.className = "text-sm text-rose-600";
          return;
        }

        state.aiRecommendationIds = null;
        state.visibleLimit = 16;
        renderProducts();
        searchButton.disabled = true;
        status.className = "text-sm text-ink-600";
        status.textContent = "Đang đối chiếu sản phẩm với mong muốn của bạn…";
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 35000);
          let response;
          try {
            response = await apiFetch("/api/ai/recommend-products", {
              method: "POST",
              body: JSON.stringify({ query, limit: 6 }),
              signal: controller.signal,
            });
          } finally {
            clearTimeout(timeoutId);
          }
          if (!Array.isArray(response.items))
            throw new Error("AI trả về danh sách gợi ý không hợp lệ.");

          const recommendations = response.items
            .filter(
              (item) =>
                item &&
                state.products.some(
                  (product) =>
                    String(product.id) === String(item.product_id),
                ),
            )
            .map((item) => ({
              product_id: String(item.product_id),
              score: item.score,
              reason: item.reason,
            }));
          if (response.items.length && !recommendations.length)
            throw new Error("Không tìm thấy sản phẩm hợp lệ trong gợi ý AI.");
          renderAiRecommendations(recommendations);
          state.aiRecommendationIds = null;
          status.className = "text-sm text-eco-700";
          status.textContent = "Đã tìm bằng AI trên danh sách sản phẩm đang bán.";
          if (!recommendations.length)
            status.textContent =
              "AI chưa tìm thấy sản phẩm phù hợp. Hãy thử mô tả rộng hơn.";
        } catch (error) {
          const recommendations = getLocalProductRecommendations(query, 6);
          renderAiRecommendations(recommendations);
          state.aiRecommendationIds = null;
          status.className = "text-sm text-amber-700";
          status.textContent =
            "AI trực tuyến hiện chưa khả dụng; kết quả dưới đây dùng đối sánh cục bộ từ danh sách sản phẩm đã tải.";
          showToast(
            "AI backend chưa khả dụng; RE:LOOP đã dùng đối sánh cục bộ.",
            "warning",
          );
          if (!recommendations.length)
            status.textContent +=
              " Chưa có món khớp rõ ràng — hãy thử bổ sung danh mục, size hoặc ngân sách.";
          console.warn("AI product search used local matching:", error);
        } finally {
          searchButton.disabled = false;
        }
      }

      function clearAiRecommendations() {
        state.aiRecommendations = [];
        state.aiRecommendationIds = null;
        document.getElementById("ai-product-query").value = "";
        document.getElementById("ai-product-search-status").textContent = "";
        document.getElementById("ai-recommendation-results").innerHTML = "";
        document
          .getElementById("ai-recommendation-results")
          .classList.add("hidden");
        renderProducts();
      }

      function applyAiRecommendationsToStore() {
        state.aiRecommendationIds = state.aiRecommendations.map(({ product }) =>
          String(product.id),
        );
        state.selectedCategory = "Tất cả";
        state.visibleLimit = Math.max(16, state.aiRecommendationIds.length);
        document.getElementById("search-input").value = "";
        document.getElementById("filter-circular-only").checked = false;
        document.getElementById("sort-select").value = "newest";
        filterCategory("Tất cả");
        document
          .getElementById("products-grid")
          .scrollIntoView({ behavior: "smooth", block: "start" });
      }

      function openProductModal(id) {
        const p = state.products.find((x) => x.id === id);
        if (!p) return;
        state.activeContextProductId = p.id;
        const isOwnProduct = Boolean(
          state.user && p.seller_id && p.seller_id === state.user.id,
        );
        const canCancelOwnProduct = Boolean(
          state.token &&
            isOwnProduct &&
            (p.status || "available") === "available",
        );
        const productId = escapeHtml(p.id);
        const sellerReviewLine = sellerRatingMarkup(
          p.seller_id,
          p.review_summary,
        );

        const modal = document.getElementById("product-modal");
        const box = document.getElementById("product-modal-content");
        box.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div class="relative aspect-[4/5] rounded-2xl overflow-hidden bg-sand-50">
            <img src="${escapeHtml(normalizeProductImage(p.image_url))}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async" onerror="handleImageFallback(this)" class="w-full h-full object-cover" />
            <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-eco-700 text-xs font-bold">
              AI Chấm điểm: Độ mới ${escapeHtml(p.condition_percent)}%
            </span>
          </div>
          <div class="space-y-4">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="text-xs font-semibold text-eco-700">${escapeHtml(p.category)} • Vòng đời #${escapeHtml(p.cycle || 1)}</span>
                <h3 class="text-2xl lg:text-3xl leading-tight font-bold text-ink-900 mt-1">${escapeHtml(p.name)}</h3>
              </div>
              <button onclick="document.getElementById('product-modal').classList.add('hidden')" class="btn btn-icon btn-tertiary" aria-label="Đóng chi tiết sản phẩm" title="Đóng chi tiết sản phẩm">${renderUiIcon("close")}</button>
            </div>

            ${
              (p.cycle || 1) >= 2
                ? `
              <div class="p-3 rounded-2xl bg-eco-50 border border-eco-200 text-xs text-eco-800 font-semibold">
                ${renderUiIcon("shieldCheck", 16)} Sản phẩm chính hãng thuộc hệ tuần hoàn, đã được kiểm định từ vòng trước
              </div>
            `
                : ""
            }

            <div class="flex items-baseline gap-3">
              <span class="text-3xl font-bold text-eco-700">${formatVND(p.price)}</span>
              <span class="text-sm text-ink-400 line-through">${formatVND(p.original_price)}</span>
            </div>

            <div class="grid grid-cols-2 gap-3 text-sm">
              <div class="p-3.5 rounded-xl bg-slate-50"><span class="text-ink-500 block">Chất liệu</span><strong>${escapeHtml(p.material)}</strong></div>
              <div class="p-3.5 rounded-xl bg-slate-50"><span class="text-ink-500 block">Màu sắc</span><strong>${escapeHtml(p.color)}</strong></div>
              <div class="p-3.5 rounded-xl bg-slate-50"><span class="text-ink-500 block">Kích cỡ</span><strong>Size ${escapeHtml(p.size)}</strong></div>
              <div class="p-3.5 rounded-xl bg-slate-50"><span class="text-ink-500 block">Thưởng Điểm Xanh</span><strong class="text-eco-700">+50 ĐX</strong></div>
            </div>

            <div class="p-3.5 rounded-2xl bg-sand-50 border border-sand-200 text-sm leading-5 text-ink-700">
              <strong class="block text-ink-900 mb-1">Nhận xét kiểm định AI:</strong>
              ${escapeHtml(p.condition_note)}
            </div>
            ${
              p.description
                ? `<div class="p-3.5 rounded-2xl bg-white border border-sand-200 text-sm text-ink-700"><strong class="block text-ink-900 mb-1">Mô tả từ người bán:</strong><p class="whitespace-pre-wrap break-words">${escapeHtml(p.description)}</p></div>`
                : ""
            }

            ${
              p.seller_id && p.seller_name
                ? `
              <div class="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 text-xs">
                <span class="text-ink-500">Người bán</span>
                <div class="text-right"><button type="button" class="font-bold text-ink-900 underline-offset-2 hover:underline" data-seller-id="${escapeHtml(p.seller_id)}" onclick="openSellerProfile(this.dataset.sellerId)">${escapeHtml(p.seller_name)}</button>${sellerReviewLine ? `<div class="mt-1">${sellerReviewLine}</div>` : ""}</div>
              </div>
            `
                : ""
            }

            <div class="product-modal-actions grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              ${
                checkIsAdmin(state.user)
                  ? `
                <button data-product-id="${productId}" onclick="deleteProduct(this.dataset.productId)" class="w-full min-h-12 px-4 py-3 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 text-sm font-semibold">
                  Xóa sản phẩm
                </button>
              `
                  : ""
              }
              ${
                canCancelOwnProduct
                  ? `<button type="button" data-product-id="${productId}" data-listing-cancel onclick="cancelOwnProductListing(this.dataset.productId)" class="w-full min-h-12 py-3 rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 text-sm font-semibold hover:bg-rose-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700">Hủy tin bán</button>`
                  : ""
              }
              ${
                !isOwnProduct
                  ? `<button data-product-id="${productId}" onclick="addProductToCartFromModal(this.dataset.productId)" class="w-full min-h-12 py-3 rounded-2xl bg-eco-600 hover:bg-eco-700 text-white text-sm font-semibold">Thêm vào giỏ hàng</button>`
                  : ""
              }
              ${
                p.seller_id && p.seller_name && p.seller_id !== state.user?.id
                  ? `
                <button data-product-id="${productId}" onclick="openSellerConversation(this.dataset.productId)" class="btn btn-secondary w-full min-h-12 px-4 py-3 bg-white border border-eco-600 text-eco-700 hover:bg-eco-50 text-sm font-semibold">
                  ${renderUiIcon("message", 16)} Nhắn tin người bán
                </button>
              `
                  : ""
              }
              <button data-product-id="${productId}" onclick="askAboutProduct(this.dataset.productId)" class="btn btn-primary w-full min-h-12 px-4 py-3 text-sm">
                ${renderUiIcon("message", 16)} Hỏi AI về món này
              </button>
            </div>
          </div>
        </div>
      `;
        modal.classList.remove("hidden");
      }

      async function cancelOwnProductListing(productId) {
        const product = state.products.find((item) => item.id === productId);
        if (
          !state.token ||
          !product ||
          product.seller_id !== state.user?.id ||
          (product.status || "available") !== "available"
        ) {
          return;
        }
        if (!window.confirm(`Bạn có chắc muốn hủy tin "${product.name}"? Sản phẩm sẽ không còn hiển thị trên gian hàng.`)) {
          return;
        }

        const button = document.querySelector(
          "#product-modal-content [data-listing-cancel]",
        );
        if (button) {
          button.disabled = true;
          button.textContent = "Đang hủy...";
        }
        try {
          const result = await apiFetch(
            `/api/seller/listings/${encodeURIComponent(productId)}/cancel`,
            { method: "POST" },
          );
          state.products = state.products.filter(
            (item) => item.id !== productId,
          );
          const modal = document.getElementById("product-modal");
          modal.classList.add("hidden");
          renderProducts();
          if (state.sellerListings.some((item) => item.id === productId)) {
            state.sellerListings = state.sellerListings.map((item) =>
              item.id === productId ? { ...item, status: "cancelled" } : item,
            );
            if (typeof renderSellerListings === "function") {
              renderSellerListings();
            }
          }
          showToast(result.message || "Đã hủy tin bán.", "success");
        } catch (error) {
          if (button) {
            button.disabled = false;
            button.textContent = "Hủy tin bán";
          }
          showToast(`Không thể hủy tin bán: ${error.message}`, "error");
        }
      }

      function addProductToCartFromModal(productId) {
        addToCart(productId);
        document.getElementById("product-modal").classList.add("hidden");
      }

      function askAboutProduct(productId) {
        const product = state.products.find((item) => item.id === productId);
        if (!product) return;
        document.getElementById("product-modal").classList.add("hidden");
        toggleChat(true);
        askQuickQuestion(
          `Sản phẩm ${product.name} (Size ${product.size}) này có vừa với số đo của mình không?`,
        );
      }

      async function deleteProduct(productId) {
        if (!checkIsAdmin(state.user)) {
          showToast("Chỉ quản trị viên mới có quyền xóa sản phẩm.", "warning");
          return;
        }
        const product = state.products.find((item) => item.id === productId);
        if (!product) return;
        if (!window.confirm(`Bạn có chắc muốn xóa sản phẩm "${product.name}"?`))
          return;

        try {
          const result = await apiFetch(
            `/api/products/${encodeURIComponent(productId)}`,
            { method: "DELETE" },
          );
          state.products = state.products.filter(
            (item) => item.id !== productId,
          );
          document.getElementById("product-modal").classList.add("hidden");
          refreshAllUI();
          showToast(
            result.message || `Đã xóa sản phẩm "${product.name}" khỏi gian hàng.`,
            "success",
          );
        } catch (err) {
          showToast(err.message || "Không thể xóa sản phẩm.", "error");
        }
      }

      // =========================================================
      // FEATURE 1: AI VISUAL LISTING & AUTO-PRICING
      // =========================================================
      const SAMPLE_AI_IMAGES = [
        FASHION_IMAGES[0],
        FASHION_IMAGES[1],
        FASHION_IMAGES[2],
      ];

      function readImageFileAsDataUrl(file) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Không thể đọc tệp ảnh."));
          reader.readAsDataURL(file);
        });
      }

      async function handleSellFileUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          showToast("Vui lòng chọn ảnh JPG, PNG hoặc WEBP.", "warning");
          e.target.value = "";
          return;
        }
        if (file.size > 10 * 1024 * 1024) {
          showToast("Ảnh tải lên không được vượt quá 10 MB.", "warning");
          e.target.value = "";
          return;
        }
        state.pendingSellFile = file;
        const reader = new FileReader();
        reader.onload = async (ev) => {
          state.pendingSellImageUrl = ev.target.result;
          showSellPreview(ev.target.result);
          await runBackendAIAnalysis(file);
        };
        reader.readAsDataURL(file);
      }

      async function triggerSampleAIAnalysis(index) {
        const imageUrl = SAMPLE_AI_IMAGES[index];
        if (!imageUrl) return;
        state.pendingSellImageUrl = imageUrl;
        showSellPreview(imageUrl);
        try {
          const response = await fetch(imageUrl);
          if (!response.ok) throw new Error("Không tải được ảnh mẫu.");
          const blob = await response.blob();
          const file = new File([blob], `sample-garment-${index + 1}`, {
            type: blob.type,
          });
          state.pendingSellFile = file;
          state.pendingSellImageUrl = await readImageFileAsDataUrl(file);
          showSellPreview(state.pendingSellImageUrl);
          await runBackendAIAnalysis(file);
        } catch (err) {
          document
            .getElementById("sell-scanner-overlay")
            .classList.add("hidden");
          document.getElementById("ai-analysis-badge").textContent =
            "Không thể tải hoặc phân tích ảnh mẫu";
          showToast(err.message || "Không thể tải ảnh mẫu.", "warning");
        }
      }

      function showSellPreview(src) {
        const img = document.getElementById("sell-preview-img");
        img.src = src;
        img.classList.remove("hidden");
        document.getElementById("sell-placeholder").classList.add("hidden");
        document
          .getElementById("sell-scanner-overlay")
          .classList.remove("hidden");
      }

      async function runBackendAIAnalysis(file) {
        try {
          const fd = new FormData();
          fd.append("image", file);
          const aiRes = await apiFetch("/api/ai/analyze-garment", {
            method: "POST",
            body: fd,
          });
          const data = aiRes.extracted_info;
          applyAIResultToForm(
            {
              name: data.title,
              category: data.category,
              color: data.color,
              material: data.material,
              condition: data.condition_score,
              price: data.suggested_price,
              note: data.ai_note,
            },
            "AI đã phân tích ảnh — vui lòng kiểm tra lại thông tin",
          );
        } catch (err) {
          document
            .getElementById("sell-scanner-overlay")
            .classList.add("hidden");
          document.getElementById("ai-analysis-badge").textContent =
            "Phân tích ảnh thất bại";
          showToast(
            err.message || "AI không thể phân tích ảnh. Vui lòng thử lại.",
            "warning",
          );
        }
      }

      function applyAIResultToForm(data, statusText) {
        document.getElementById("sell-scanner-overlay").classList.add("hidden");
        document.getElementById("sell-name").value = data.name;
        document.getElementById("sell-category").value = data.category;
        document.getElementById("sell-color").value = data.color;
        document.getElementById("sell-material").value = data.material;
        document.getElementById("sell-condition").value = data.condition;
        document.getElementById("sell-price").value = data.price;
        document.getElementById("sell-note").value = data.note;
        document.getElementById("ai-condition-pill").textContent =
          `Độ mới: ${data.condition}%`;
        document.getElementById("ai-analysis-badge").textContent = statusText;
      }

      async function submitNewListing(e) {
        e.preventDefault();
        const submitButton = document.getElementById("sell-submit-button");
        if (submitButton.disabled) return;
        submitButton.disabled = true;
        submitButton.textContent = "Đang đăng lên gian hàng";

        try {
          await submitNewListingRequest();
        } finally {
          submitButton.disabled = false;
          submitButton.textContent = "Xác nhận đăng lên gian hàng";
        }
      }

      async function submitNewListingRequest() {
        if (!state.token) {
          showToast(
            "Vui lòng đăng nhập trước khi đăng bán sản phẩm.",
            "warning",
          );
          openAuthModal();
          return;
        }

        try {
          await apiFetch("/api/auth/me");
        } catch (err) {
          if (err.status === 401) {
            state.token = null;
            localStorage.removeItem("reloop_token");
            showToast(
              "Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.",
              "warning",
            );
            openAuthModal("login");
            return;
          }
        }

        const payload = {
          name: document.getElementById("sell-name").value.trim(),
          category: document.getElementById("sell-category").value,
          size: document.getElementById("sell-size").value,
          color: document.getElementById("sell-color").value.trim(),
          material: document.getElementById("sell-material").value.trim(),
          condition_percent:
            Number(document.getElementById("sell-condition").value) || 95,
          price: Number(document.getElementById("sell-price").value) || 240000,
          condition_note: document.getElementById("sell-note").value.trim(),
          image_url: state.pendingSellImageUrl,
        };

        if (payload.name.length < 3) {
          showToast("Tên trang phục phải có ít nhất 3 ký tự.", "warning");
          document.getElementById("sell-name").focus();
          return;
        }
        if (!payload.color || !payload.material) {
          showToast("Vui lòng nhập đầy đủ màu sắc và chất liệu.", "warning");
          return;
        }
        if (payload.condition_percent < 60 || payload.condition_percent > 100) {
          showToast("Độ mới phải từ 60 đến 100%.", "warning");
          return;
        }
        if (payload.price < 30000) {
          showToast("Giá bán phải từ 30.000đ trở lên.", "warning");
          document.getElementById("sell-price").focus();
          return;
        }

        let backendProductId = null;
        try {
          const result = await apiFetch("/api/products", {
            method: "POST",
            body: JSON.stringify({
              title: payload.name,
              category: payload.category,
              size: payload.size,
              color: payload.color,
              material: payload.material,
              condition_score: payload.condition_percent,
              condition_label:
                payload.condition_percent >= 95 ? "Như mới" : "Còn rất tốt",
              ai_note: payload.condition_note,
              price: payload.price,
              original_price: Math.round(payload.price * 2.2),
              image_url: payload.image_url,
            }),
          });
          backendProductId = result.product_id || null;
        } catch (err) {
          if (err.status === 401) {
            state.token = null;
            localStorage.removeItem("reloop_token");
            showToast(
              "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
              "warning",
            );
            openAuthModal();
          } else if (err.status === 422) {
            showToast(
              "Thông tin đăng bán không hợp lệ. Kiểm tra lại giá và các trường bắt buộc.",
              "error",
            );
          } else {
            showToast(
              err.message || "Không thể kết nối Backend. Vui lòng thử lại.",
              "error",
            );
          }
          return;
        }

        const newProduct = {
          id: backendProductId || `p-new-${Date.now()}`,
          ...payload,
          original_price: Math.round(payload.price * 2.2),
          cycle: 1,
        };
        state.products.unshift(newProduct);
        addGreenPoints(120);
        await syncFromBackend(false);
        refreshAllUI();
        switchTab("store");
        filterCategory("Tất cả");
        state.visibleLimit = 16;
        renderProducts();
        showToast(
          `Đăng bán thành công: "${payload.name}" (+120 Điểm Xanh)`,
          "success",
        );
      }

      // =========================================================
      // FEATURE 3: 1-CLICK RE-CONSIGNMENT
      // =========================================================
      function openReconsignModal(itemId) {
        const orderItem = state.orders
          .flatMap((order) => order.items)
          .find((item) => item.wardrobe_item_id === itemId);
        const item = orderItem
          ? {
              ...orderItem,
              id: orderItem.wardrobe_item_id,
              name: orderItem.title,
              condition_percent: orderItem.condition_score,
            }
          : state.wardrobe.find((wardrobeItem) => wardrobeItem.id === itemId);
        if (!item) return;
        state.reconsignTargetItem = item;
        const nextCycle = (item.cycle || 1) + 1;
        const newCond = Math.max(82, (item.condition_percent || 95) - 3);
        const newPrice =
          Math.round(((item.price || 240000) * 0.82) / 5000) * 5000;

        document.getElementById("rc-cycle-badge").textContent =
          `Vòng đời #${nextCycle}`;
        document.getElementById("rc-name").textContent = item.name;
        document.getElementById("rc-cat-size").textContent =
          `${item.category} • Size ${item.size || "M"}`;
        document.getElementById("rc-color").textContent = item.color;
        document.getElementById("rc-material").textContent = item.material;
        document.getElementById("rc-new-condition").textContent = `${newCond}%`;
        document.getElementById("rc-new-price").textContent =
          formatVND(newPrice);

        document.getElementById("rc-preview-1").classList.add("hidden");
        document.getElementById("rc-preview-2").classList.add("hidden");
        state.pendingReconsignPhotos = [];
        document.getElementById("rc-file-1").value = "";
        document.getElementById("rc-file-2").value = "";

        document.getElementById("reconsign-modal").classList.remove("hidden");
      }

      function closeReconsignModal() {
        document.getElementById("reconsign-modal").classList.add("hidden");
      }

      function handleReconsignPhoto(slot, e) {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 10 * 1024 * 1024) {
          e.target.value = "";
          showToast("Mỗi ảnh ký gửi lại không được vượt quá 10 MB.", "warning");
          return;
        }
        state.pendingReconsignPhotos[slot - 1] = file;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = document.getElementById(`rc-preview-${slot}`);
          img.src = ev.target.result;
          img.classList.remove("hidden");
        };
        reader.readAsDataURL(file);
      }

      function readReconsignPhoto(photo) {
        if (typeof photo === "string") return Promise.resolve(photo);
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result !== "string") {
              reject(new Error("Không thể đọc ảnh ký gửi lại."));
              return;
            }
            resolve(reader.result);
          };
          reader.onerror = () =>
            reject(reader.error || new Error("Không thể đọc ảnh ký gửi lại."));
          reader.readAsDataURL(photo);
        });
      }

      function simulateReconsignPhoto() {
        if (!state.reconsignTargetItem) return;
        state.pendingReconsignPhotos[0] =
          state.reconsignTargetItem.image_url || null;
        const img1 = document.getElementById("rc-preview-1");
        img1.src = state.reconsignTargetItem.image_url;
        img1.classList.remove("hidden");
        showToast(
          "AI đã quét ảnh hiện trạng và đồng bộ thông tin vòng trước!",
          "info",
        );
      }

      async function confirmReconsign() {
        const item = state.reconsignTargetItem;
        if (!item) return;

        const photos = state.pendingReconsignPhotos.filter(Boolean);
        if (photos.length === 0) {
          showToast(
            "Vui lòng tải ảnh hiện trạng hoặc chọn ảnh kiểm định nhanh.",
            "warning",
          );
          return;
        }

        let result;
        let currentPhotos;
        try {
          currentPhotos = await Promise.all(photos.map(readReconsignPhoto));
          result = await apiFetch(
            `/api/wardrobe/${encodeURIComponent(item.id)}/reconsign`,
            {
              method: "POST",
              body: JSON.stringify({
                current_photos: currentPhotos,
              }),
            },
          );
          if (!result.new_product_id) {
            throw new Error("Backend không trả về mã sản phẩm mới.");
          }
          await syncFromBackend(false);
        } catch (error) {
          showToast(`Ký gửi lại thất bại: ${error.message}`, "error");
          return;
        }

        if (
          !state.products.some(
            (product) => product.id === result.new_product_id,
          )
        ) {
          state.products.unshift({
            id: result.new_product_id,
            name: item.name,
            category: item.category,
            trend: "Minimalist Thanh Lịch",
            color: item.color,
            material: item.material,
            size: item.size || "M",
            original_price: item.original_price,
            price: result.ai_reassessed_price,
            condition_percent: result.ai_reassessed_condition,
            cycle: result.cycle,
            created_at: new Date().toISOString(),
            image_url: currentPhotos[0],
            condition_note: result.verification_badge,
          });
        }

        closeReconsignModal();
        refreshAllUI();
        switchTab("store");
        document.getElementById("search-input").value = "";
        document.getElementById("filter-circular-only").checked = false;
        document.getElementById("sort-select").value = "newest";
        filterCategory("Tất cả");
        showToast(
          `Ký gửi lại thành công (Vòng đời #${result.cycle})! +${result.points_earned} Điểm Xanh`,
          "success",
        );
      }

      // =========================================================
      // FEATURE 4 & 5: DIGITAL WARDROBE & AI STYLIST
      // =========================================================
      function renderWardrobeAndOrders() {
        document.getElementById("wardrobe-count").textContent =
          state.wardrobe.length;

        const wGrid = document.getElementById("wardrobe-grid");
        if (state.wardrobe.length === 0) {
          wGrid.innerHTML = `<div class="col-span-full text-center py-12 bg-slate-50 rounded-3xl text-sm text-ink-500">Tủ đồ của bạn đang trống. Hãy mua một món đồ trên gian hàng để AI tự động lưu vào đây!</div>`;
        } else {
          wGrid.innerHTML = state.wardrobe
            .map(
              (w) => `
          <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden flex flex-col justify-between">
            <div>
              <div class="relative aspect-[4/5] bg-sand-50">
                <img src="${escapeHtml(normalizeProductImage(w.image_url))}" alt="${escapeHtml(w.name)}" loading="lazy" decoding="async" class="w-full h-full object-cover" />
                <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-ink-900/80 text-white text-[11px] font-semibold">
                  Vòng đời #${escapeHtml(w.cycle || 1)}
                </span>
              </div>
              <div class="p-4 space-y-1">
                <span class="text-[11px] text-eco-700 font-semibold">${escapeHtml(w.category)} • ${escapeHtml(w.material)}</span>
                <h4 class="font-bold text-sm text-ink-900 line-clamp-1">${escapeHtml(w.name)}</h4>
                <p class="text-xs text-ink-500">Màu: ${escapeHtml(w.color)} • Size ${escapeHtml(w.size || "M")}</p>
              </div>
            </div>
            <div class="px-4 pb-4 grid grid-cols-2 gap-2">
              <button data-wardrobe-id="${escapeHtml(w.id)}" onclick="generateAIOutfits(true, this.dataset.wardrobeId)" class="py-2 px-2 rounded-xl bg-sand-100 hover:bg-sand-200 text-ink-900 text-[11px] font-semibold transition">
                ${renderUiIcon("sparkle", 16)} Phối đồ món này
              </button>
              <button data-wardrobe-id="${escapeHtml(w.id)}" onclick="openReconsignModal(this.dataset.wardrobeId)" class="py-2 px-2 rounded-xl bg-eco-600 hover:bg-eco-700 text-white text-[11px] font-semibold transition">
                ${renderUiIcon("recycle", 16)} Ký gửi lại
              </button>
            </div>
          </div>
        `,
            )
            .join("");
        }

        renderPurchasedOrders();
      }

      function renderPurchasedOrders() {
        const oList = document.getElementById("orders-list");
        const listView = document.getElementById("orders-list-view");
        const detailView = document.getElementById("order-detail-view");
        if (!oList || !listView || !detailView) return;
        const orders = state.orders.filter(
          (order) => order && Array.isArray(order.items) && order.items.length > 0,
        );
        const refreshError = document.getElementById("orders-refresh-error");
        const reviewError = document.getElementById("review-eligible-error");
        if (reviewError) {
          reviewError.textContent = state.reviewEligibleError || "";
          reviewError.classList.toggle("hidden", !state.reviewEligibleError);
        }
        const clearOrderList = () => {
          oList.innerHTML = "";
          state.ordersLastRenderMode = null;
        };
        document.querySelectorAll("[data-orders-view]").forEach((button) => {
          button.setAttribute(
            "aria-pressed",
            String(button.dataset.ordersView === state.ordersViewMode),
          );
        });
        if (!state.token) {
          clearOrderList();
          document.getElementById("orders-filter-tabs").replaceChildren();
          oList.innerHTML = `<div class="col-span-full rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-ink-600">Vui lòng đăng nhập để xem đơn hàng đã mua.</div>`;
          if (refreshError) refreshError.classList.add("hidden");
          listView.classList.remove("hidden");
          detailView.classList.add("hidden");
          return;
        }
        if (state.ordersLoading && !orders.length) {
          clearOrderList();
          oList.innerHTML = `<div class="col-span-full grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Đang tải đơn hàng">${[1, 2, 3].map(() => `<div class="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white"><div class="aspect-[4/5] bg-slate-100"></div><div class="space-y-3 p-4"><div class="h-4 w-2/3 rounded bg-slate-100"></div><div class="h-4 rounded bg-slate-100"></div><div class="h-4 w-1/2 rounded bg-slate-100"></div></div></div>`).join("")}</div>`;
          listView.classList.remove("hidden");
          detailView.classList.add("hidden");
          return;
        }
        if (state.ordersError && !orders.length) {
          clearOrderList();
          oList.innerHTML = `<div class="col-span-full rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">Không tải được đơn hàng: ${escapeHtml(state.ordersError)} <button type="button" onclick="loadMyOrders()" class="ml-2 underline">Thử lại</button></div>`;
          listView.classList.remove("hidden");
          detailView.classList.add("hidden");
          return;
        }
        if (refreshError) {
          refreshError.textContent = state.ordersError
            ? `Chưa thể cập nhật trạng thái. ${state.ordersError}`
            : "";
          refreshError.classList.toggle("hidden", !state.ordersError);
        }
        renderOrderFilterTabs(orders);
        if (state.selectedOrderId) {
          const selectedOrder = orders.find(
            (order) => order.order_id === state.selectedOrderId,
          );
          if (selectedOrder) {
            listView.classList.add("hidden");
            detailView.classList.remove("hidden");
            renderOrderDetail(selectedOrder);
            updateOrdersPolling();
            return;
          }
          state.selectedOrderId = null;
          updateOrderLocation(null, "replace");
        }
        listView.classList.remove("hidden");
        detailView.classList.add("hidden");
        const filteredOrders = orders.filter((order) =>
          orderMatchesFilter(order, state.ordersFilter),
        );
        const sameView = state.ordersLastRenderMode === state.ordersViewMode;
        const existing = sameView
          ? new Map(
              Array.from(oList.querySelectorAll("[data-order-card]")).map((card) => [
                card.dataset.orderId,
                card,
              ]),
            )
          : new Map();
        oList.className =
          state.ordersViewMode === "grid"
            ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
            : "flex flex-col gap-3";
        if (!filteredOrders.length) {
          oList.innerHTML = `<div class="col-span-full rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-ink-600">${orders.length ? "Không có đơn hàng phù hợp với bộ lọc này." : "Bạn chưa có đơn hàng nào."}</div>`;
        } else {
          if (!sameView) oList.replaceChildren();
          Array.from(oList.children).forEach((child) => {
            if (!child.matches("[data-order-card]")) child.remove();
          });
          const visibleOrderIds = new Set(
            filteredOrders.map((order) => order.order_id),
          );
          oList.querySelectorAll("[data-order-card]").forEach((card) => {
            if (!visibleOrderIds.has(card.dataset.orderId)) card.remove();
          });
          filteredOrders.forEach((order, index) => {
            let card = existing.get(order.order_id);
            if (!card) {
              card = document.createElement("article");
              card.className = "order-card";
              card.dataset.orderId = order.order_id;
              card.dataset.orderCard = "true";
              card.innerHTML = createOrderCardMarkup(order, state.ordersViewMode);
            }
            updateOrderListCard(card, order);
            const currentAtIndex = oList.children[index];
            if (currentAtIndex !== card) {
              oList.insertBefore(card, currentAtIndex || null);
            }
          });
        }
        state.ordersLastRenderMode = state.ordersViewMode;
        if (refreshError?.parentElement !== listView) {
          refreshError && listView.insertBefore(refreshError, oList);
        }
        if (state.selectedOrderId) {
          detailView.classList.remove("hidden");
          listView.classList.add("hidden");
        }
        updateOrderClocks();
        updateOrdersPolling();
      }

      const orderStageLabels = ["Đang chuẩn bị", "Đã lấy hàng", "Đang trung chuyển", "Đang giao", "Đã giao", "Đã nhận"];
      const orderStateLabels = {
        pending_payment: "Chờ thanh toán",
        pending_confirmation: "Chờ xác nhận",
        preparing: "Đang chuẩn bị",
        shipping: "Đang giao",
        out_for_delivery: "Sắp tới nơi",
        delivered: "Đã giao",
        completed: "Đã nhận hàng",
        cancelled: "Đã hủy",
        expired: "Hết hạn thanh toán",
      };
      const paymentStateLabels = {
        pending: "Chờ thanh toán",
        failed: "Thanh toán thất bại",
        unpaid: "Thanh toán khi nhận hàng",
        paid: "Đã thanh toán",
        expired: "Hết hạn",
        cancelled: "Đã hủy",
      };

      const orderFilterOptions = [
        { id: "all", label: "Tất cả" },
        { id: "preparing", label: "Đang chuẩn bị" },
        { id: "shipping", label: "Đang giao" },
        { id: "received", label: "Đã nhận hàng" },
        { id: "complaint", label: "Khiếu nại" },
      ];

      function orderMatchesFilter(order, filter) {
        if (filter === "preparing") {
          return ["pending_confirmation", "preparing"].includes(order.order_status);
        }
        if (filter === "shipping") {
          return ["shipping", "out_for_delivery", "delivered"].includes(order.order_status);
        }
        if (filter === "received") return order.order_status === "completed";
        if (filter === "complaint") {
          return order.items.some(
            (item) => item.complaint_id || item.complaint_status,
          );
        }
        return true;
      }

      function renderOrderFilterTabs(orders) {
        const container = document.getElementById("orders-filter-tabs");
        if (!container) return;
        container.innerHTML = orderFilterOptions.map((option) => {
          const count = orders.filter((order) =>
            orderMatchesFilter(order, option.id),
          ).length;
          return `<button type="button" class="orders-filter-button inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-xs font-semibold" role="tab" aria-pressed="${state.ordersFilter === option.id}" onclick="setOrdersFilter('${option.id}')">${escapeHtml(option.label)}<span class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-ink-600">${count}</span></button>`;
        }).join("");
      }

      function setOrdersFilter(filter) {
        if (!orderFilterOptions.some((option) => option.id === filter)) return;
        state.ordersFilter = filter;
        renderPurchasedOrders();
      }

      function setOrdersViewMode(mode) {
        if (!["grid", "list"].includes(mode) || mode === state.ordersViewMode) return;
        state.ordersViewMode = mode;
        state.ordersLastRenderMode = null;
        localStorage.setItem("reloop_orders_view", mode);
        renderPurchasedOrders();
      }

      function orderStatusBadgeClass(status) {
        if (["completed", "delivered"].includes(status)) {
          return "bg-eco-50 text-eco-800";
        }
        if (["cancelled", "expired"].includes(status)) {
          return "bg-slate-100 text-ink-600";
        }
        if (status === "pending_payment") return "bg-amber-50 text-amber-800";
        return "bg-sky-50 text-sky-800";
      }

      function formatOrderDate(value) {
        const timestamp = parseOrderUtc(value);
        return Number.isFinite(timestamp)
          ? new Date(timestamp).toLocaleDateString("vi-VN")
          : "Chưa rõ ngày";
      }

      function formatOrderTime(value) {
        const timestamp = parseOrderUtc(value);
        return Number.isFinite(timestamp)
          ? new Date(timestamp).toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "";
      }

      function orderSellerName(item) {
        if (item.seller_name) return item.seller_name;
        return state.products.find((product) => product.id === item.product_id)
          ?.seller_name || "Người bán";
      }

      function orderImageUrl(item) {
        return normalizeProductImage(
          item?.image_url,
          FASHION_IMAGES[0],
        );
      }

      function orderFirstItem(order) {
        return order.items[0] || {};
      }

      function updateOrderListCard(card, order) {
        const status = card.querySelector("[data-order-list-status]");
        if (status) {
          status.textContent = orderStateLabels[order.order_status] || "Đang xử lý";
          status.className = `inline-flex max-w-full items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${orderStatusBadgeClass(order.order_status)}`;
        }
        const total = card.querySelector("[data-order-list-total]");
        if (total) total.textContent = formatVND(order.total_vnd || 0);
        const points = card.querySelector("[data-order-list-points]");
        if (points) points.textContent = `+${Math.max(0, Number(order.points_earned) || 0)} ĐX`;
        const reviewActions = card.querySelector("[data-order-review-actions]");
        if (reviewActions) {
          const markup = reviewActionsMarkup(order);
          if (reviewActions.innerHTML !== markup) reviewActions.innerHTML = markup;
        }
      }

      function reviewActionsMarkup(order) {
        if (
          !order ||
          order.order_status !== "completed" ||
          state.reviewFeatureAvailable !== true
        ) return "";
        return order.items
          .map((item) => {
            const entry = eligibleReviewFor(order, item);
            if (!entry) return "";
            return `<button type="button" class="btn btn-secondary min-h-11 w-full border border-eco-300 bg-eco-50 px-3 py-2 text-left text-xs font-bold text-eco-800" data-order-id="${escapeHtml(order.order_id)}" data-product-id="${escapeHtml(item.product_id)}" onclick="openEligibleReviewFromButton(this)"><span class="flex items-center gap-1">${renderUiIcon("star", 16, true)}Đánh giá ${escapeHtml(item.title || "sản phẩm")}</span><span class="ml-1 font-normal">· còn ${escapeHtml(entry.remaining_days)} ngày</span></button>`;
          })
          .join("");
      }

      function openEligibleReviewFromButton(button) {
        const entry = eligibleReviewFor(
          { order_id: button.dataset.orderId },
          { product_id: button.dataset.productId },
        );
        if (entry) openReviewComposer(entry);
      }

      function createOrderCardMarkup(order, viewMode) {
        const item = orderFirstItem(order);
        const orderId = escapeHtml(order.order_id);
        const title = escapeHtml(item.title || "Sản phẩm đã mua");
        const seller = escapeHtml(orderSellerName(item));
        const image = escapeHtml(orderImageUrl(item));
        const status = escapeHtml(orderStateLabels[order.order_status] || "Đang xử lý");
        const statusClass = orderStatusBadgeClass(order.order_status);
        const itemCount = order.items.length;
        const moreItems = itemCount > 1
          ? `<span class="absolute bottom-3 right-3 rounded-full bg-slate-950/75 px-3 py-1.5 text-xs font-bold text-white">+${itemCount - 1} sản phẩm</span>`
          : "";
        const condition = item.condition_score == null
          ? `Vòng #${escapeHtml(item.cycle || 1)}`
          : `${escapeHtml(item.condition_score)}% · Vòng #${escapeHtml(item.cycle || 1)}`;
        const reviewActions = `<div data-order-review-actions class="grid gap-2">${reviewActionsMarkup(order)}</div>`;
        const sellerProfileAction = item.seller_id
          ? `<button type="button" data-seller-id="${escapeHtml(item.seller_id)}" onclick="openSellerProfile(this.dataset.sellerId)" class="min-h-11 w-full rounded-xl border border-slate-200 px-3 text-left text-xs font-semibold text-eco-700">Hồ sơ người bán · ${escapeHtml(orderSellerName(item))}</button>`
          : "";

        if (viewMode === "list") {
          return `<div class="grid gap-2"><button type="button" data-order-open="${orderId}" onclick="openOrderDetails(this.dataset.orderOpen)" class="orders-order-card flex w-full flex-row items-center gap-4 rounded-2xl p-3 text-left sm:p-4"><img src="${image}" alt="${title}" loading="lazy" decoding="async" onerror="handleImageFallback(this)" class="h-24 w-24 shrink-0 rounded-xl bg-sand-50 object-cover"><span class="min-w-0 flex-1"><span class="block text-xs text-ink-500">#${orderId} · ${escapeHtml(formatOrderDate(order.created_at))}</span><span class="mt-1 block line-clamp-2 font-bold text-ink-900">${title}</span><span class="mt-1 block truncate text-xs text-ink-500">${seller}</span></span><span class="flex shrink-0 flex-col items-end gap-2"><span data-order-list-status class="inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${statusClass}">${status}</span><span data-order-list-total class="text-sm font-extrabold text-ink-900">${formatVND(order.total_vnd || 0)}</span>${renderUiIcon("arrowRight", 20)}</span></button>${reviewActions}${sellerProfileAction}</div>`;
        }

        return `<div class="grid gap-2"><button type="button" data-order-open="${orderId}" onclick="openOrderDetails(this.dataset.orderOpen)" class="orders-order-card group w-full overflow-hidden rounded-2xl text-left"><span class="relative block aspect-[4/5] overflow-hidden rounded-t-2xl bg-sand-50"><img src="${image}" alt="${title}" loading="lazy" decoding="async" class="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"><span data-order-list-status class="absolute left-3 top-3 inline-flex max-w-[65%] rounded-full px-2.5 py-1.5 text-[11px] font-bold ${statusClass}">${status}</span><span class="absolute right-3 top-3 rounded-full bg-slate-950/70 px-2.5 py-1.5 text-[11px] font-semibold text-white">${condition}</span>${moreItems}</span><span class="block p-4"><span class="flex items-center justify-between gap-3 text-xs text-ink-500"><span class="truncate font-semibold text-ink-700">#${orderId}</span><span class="shrink-0">${escapeHtml(formatOrderDate(order.created_at))}</span></span><span class="mt-2 block line-clamp-2 min-h-10 font-bold text-ink-900">${title}</span><span class="mt-1 block truncate text-xs text-ink-500">${seller}</span><span class="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3"><span data-order-list-total class="text-sm font-extrabold text-ink-900">${formatVND(order.total_vnd || 0)}</span><span data-order-list-points class="rounded-full bg-eco-50 px-2.5 py-1 text-[11px] font-bold text-eco-800">+${Math.max(0, Number(order.points_earned) || 0)} ĐX</span><span class="shrink-0 flex items-center gap-1 text-xs font-bold text-eco-700">Chi tiết ${renderUiIcon("arrowRight", 16)}</span></span></span></button>${reviewActions}${sellerProfileAction}</div>`;
      }

      function parseOrderUtc(value) {
        if (!value) return NaN;
        const text = String(value);
        return Date.parse(/[zZ]|[+-]\d{2}:\d{2}$/.test(text) ? text : `${text}Z`);
      }

      function orderScene(order) {
        const status = order.order_status;
        const labels = {
          pending_payment: "Ví thanh toán mô phỏng, đơn đang chờ thanh toán",
          pending_confirmation: "Cửa hàng đang xác nhận đơn",
          preparing: "Người bán đang đóng gói đơn hàng",
          shipping: "Xe giao hàng đang trên đường",
          out_for_delivery: "Shipper sắp tới địa chỉ nhận hàng",
          delivered: "Đơn hàng đã giao trước cửa",
          completed: "Đã nhận hàng, đơn hoàn tất",
          cancelled: "Đơn hàng đã hủy",
          expired: "Đơn hàng hết hạn thanh toán",
        };
        let art = "";
        if (status === "pending_payment") art = `<svg viewBox="0 0 360 140" role="img" aria-label="${escapeHtml(labels[status])}"><circle cx="180" cy="68" r="52" fill="#ecfdf5"/><rect x="139" y="40" width="82" height="55" rx="10" fill="white" stroke="#059669" stroke-width="3"/><path d="M140 54h80" stroke="#059669" stroke-width="7"/><rect x="151" y="69" width="28" height="6" rx="3" fill="#a7f3d0"/><circle data-countdown-ring cx="180" cy="68" r="60" fill="none" stroke="#10b981" stroke-dasharray="377" stroke-width="3"/></svg>`;
        else if (status === "pending_confirmation") art = `<svg viewBox="0 0 360 140" role="img" aria-label="${escapeHtml(labels[status])}"><circle class="order-animate-pulse" cx="180" cy="69" r="58" fill="#d1fae5" opacity=".55"/><path d="M125 95V55l55-28 55 28v40z" fill="#fff" stroke="#047857" stroke-width="3"/><path d="M115 57h130M145 95V70h25v25m27-36h17v18h-17z" fill="none" stroke="#059669" stroke-width="3"/><circle class="order-animate-spin" cx="237" cy="39" r="15" fill="white" stroke="#059669" stroke-width="3"/><path d="M237 30v10l7 4" fill="none" stroke="#047857" stroke-width="2"/></svg>`;
        else if (status === "preparing") art = `<svg viewBox="0 0 360 140" role="img" aria-label="${escapeHtml(labels[status])}"><path d="M120 59l60-30 60 30v51h-120z" fill="#fef3c7" stroke="#b45309" stroke-width="3"/><path d="M120 59l60 31 60-31M180 90v20" fill="none" stroke="#b45309" stroke-width="3"/><path class="order-animate-fall" d="M151 45l10-12 10 12zM184 37h15v12h-15z" fill="#10b981"/><path d="M172 61l16-9 16 9-16 9z" fill="#34d399"/><path d="M175 88l34-17" stroke="#f59e0b" stroke-width="6" stroke-dasharray="8 5"/></svg>`;
        else if (status === "shipping") art = `<svg viewBox="0 0 360 140" role="img" aria-label="${escapeHtml(labels[status])}"><path d="M0 110h360" stroke="#a8a29e" stroke-width="4"/><g class="order-animate-road" stroke="#d6d3d1" stroke-width="4"><path d="M15 124h22m28 0h22m28 0h22m28 0h22m28 0h22m28 0h22m28 0h22"/></g><path d="M42 96V57h20v39m8 0V39h29v57m180 0V65h22v31m8 0V48h21v48" fill="#d1fae5"/><g class="order-animate-drive"><circle cx="151" cy="99" r="12" fill="white" stroke="#334155" stroke-width="4"/><circle cx="211" cy="99" r="12" fill="white" stroke="#334155" stroke-width="4"/><path d="M151 98l18-25h20l22 26h-33l-9-18m9-8h18" fill="none" stroke="#059669" stroke-width="5"/><rect x="183" y="55" width="22" height="19" rx="3" fill="#f59e0b"/></g><path d="M121 64h-20m14 11H96m20 11h-25" stroke="#10b981" stroke-width="3"/></svg>`;
        else if (status === "out_for_delivery") art = `<svg viewBox="0 0 360 140" role="img" aria-label="${escapeHtml(labels[status])}"><path d="M54 100c26-70 74 28 111-30s78 27 131-39" fill="none" stroke="#059669" stroke-width="4" class="order-animate-dash"/><circle cx="53" cy="100" r="10" fill="#10b981"/><path class="order-animate-pulse" d="M297 35c0-15 12-25 25-25s25 10 25 25c0 19-25 46-25 46s-25-27-25-46z" fill="#f87171"/><circle cx="322" cy="35" r="8" fill="white"/><circle class="order-animate-drive" cx="157" cy="68" r="10" fill="#f59e0b" stroke="#92400e" stroke-width="3"/></svg>`;
        else if (status === "delivered") art = `<svg viewBox="0 0 360 140" role="img" aria-label="${escapeHtml(labels[status])}"><path d="M238 22h68v98h-68z" fill="#ecfdf5" stroke="#047857" stroke-width="3"/><path d="M251 36h41v84h-41z" fill="#d1fae5"/><circle cx="282" cy="78" r="3" fill="#047857"/><g class="order-animate-fall"><path d="M158 88l27-14 28 14v29h-55z" fill="#fde68a" stroke="#b45309" stroke-width="3"/><path d="M158 88l27 14 28-14m-28 14v15" fill="none" stroke="#b45309" stroke-width="2"/></g><path class="order-animate-check" d="M95 69l17 17 34-40" fill="none" stroke="#059669" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
        else if (status === "completed") art = `<svg viewBox="0 0 360 140" role="img" aria-label="${escapeHtml(labels[status])}"><circle cx="180" cy="70" r="52" fill="#d1fae5"/><path d="M180 105V60m0 22c-24 0-35-14-35-31 22 0 35 10 35 31zm0-12c0-22 12-35 33-36 0 22-10 36-33 36z" fill="#10b981"/><path d="M93 42l5 8 9 2-7 6 1 9-8-4-8 4 2-9-7-6 9-2zm175 32l4 7 8 2-6 5 1 8-7-4-7 4 1-8-6-5 8-2z" fill="#34d399"/></svg>`;
        else art = `<svg viewBox="0 0 360 140" role="img" aria-label="${escapeHtml(labels[status] || "Trạng thái đơn hàng")}"><circle cx="180" cy="70" r="44" fill="#f5f5f4"/><path d="M160 53l40 40m0-40l-40 40" stroke="#78716c" stroke-width="7" stroke-linecap="round"/></svg>`;
        const terminal = ["cancelled", "expired"].includes(status);
        return `<div class="order-scene-layer${terminal ? " order-terminal-scene" : ""}" data-scene-layer>${art}${status === "completed" ? `<p class="absolute top-2 text-sm font-bold text-eco-800" data-point-count data-point-target="${Math.max(0, Number(order.points_earned) || 0)}">+0 Điểm Xanh</p>` : ""}<p class="absolute bottom-3 text-xs font-semibold text-ink-700">${escapeHtml(status === "pending_confirmation" ? "Người bán đang xác nhận" : labels[status] || "Đơn hàng")}${status === "pending_confirmation" ? `<span class="order-animate-dots" aria-hidden="true"> <span>.</span><span>.</span><span>.</span></span>` : ""}</p></div>`;
      }

      function orderTimelineMarkup(order) {
        const entries = Array.isArray(order.timeline) ? order.timeline : [];
        return `<div class="order-timeline" data-order-timeline><div class="order-timeline-track"><div class="order-timeline-line"><div class="order-timeline-progress" data-timeline-progress></div></div>${orderStageLabels.map((label, index) => {
          const historyStatus = ["preparing", "shipping", "shipping", "out_for_delivery", "delivered", "completed"][index];
          const entry = [...entries].reverse().find((item) => item.status === historyStatus);
          return `<div class="order-timeline-step" data-stage="${index}"><span class="order-timeline-dot" data-stage-dot></span><span data-stage-label>${escapeHtml(label)}</span><span class="mt-1 block min-h-4 text-[10px] text-ink-400" data-stage-time>${entry ? escapeHtml(formatOrderTime(entry.created_at)) : ""}</span><span class="mx-auto mt-1 block max-w-[88px] line-clamp-2 text-[9px] text-ink-400" data-stage-note>${entry ? escapeHtml(entry.note || "") : ""}</span></div>`;
        }).join("")}</div></div>`;
      }

      function orderItemsMarkup(order) {
        return order.items.map((item) => {
          const complaintAction = item.complaint_id
            ? `<button type="button" data-complaint-id="${escapeHtml(item.complaint_id)}" onclick="openComplaintDetailFromOrder(this.dataset.complaintId)" class="min-h-11 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800">Xem khiếu nại</button>`
            : item.can_complain
              ? `<button type="button" data-order-id="${escapeHtml(order.order_id)}" data-product-id="${escapeHtml(item.product_id)}" onclick="openComplaintModal(this.dataset.orderId,this.dataset.productId)" class="btn btn-secondary btn-sm">${renderUiIcon("alertTriangle", 16)}<span>Khiếu nại</span></button>`
              : `<button type="button" disabled title="${escapeHtml(item.complaint_blocked_reason || "Không thể khiếu nại sản phẩm này.")}" class="btn btn-secondary btn-sm">${renderUiIcon("alertTriangle", 16)}<span>Khiếu nại</span></button>`;
          const consign = item.wardrobe_item_id && !item.reconsigned
            ? `<button type="button" data-wardrobe-id="${escapeHtml(item.wardrobe_item_id)}" onclick="openReconsignModal(this.dataset.wardrobeId)" class="btn btn-primary min-h-11 px-3 py-2 text-xs font-bold"> ${renderUiIcon("recycle", 16)} Ký gửi lại</button>`
            : "";
          const condition = item.condition_score == null
            ? "Chưa có thông tin"
            : `${escapeHtml(item.condition_label || "Độ mới")} ${escapeHtml(item.condition_score)}%`;
          const reviewEntry = eligibleReviewFor(order, item);
          const reviewAction = reviewEntry
            ? `<button type="button" data-order-id="${escapeHtml(order.order_id)}" data-product-id="${escapeHtml(item.product_id)}" onclick="openEligibleReviewFromButton(this)" class="btn btn-secondary min-h-11 border border-eco-300 bg-eco-50 px-3 py-2 text-xs font-bold text-eco-800">${renderUiIcon("star", 16, true)}Đánh giá · còn ${escapeHtml(reviewEntry.remaining_days)} ngày</button>`
            : "";
          const message = item.seller_id
            ? `<button type="button" data-product-id="${escapeHtml(item.product_id)}" onclick="openSellerConversation(this.dataset.productId)" class="min-h-11 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-ink-700">Nhắn tin người bán</button>`
            : "";
          const sellerName = item.seller_id
            ? `<button type="button" class="font-semibold text-eco-700 underline-offset-2 hover:underline" data-seller-id="${escapeHtml(item.seller_id)}" onclick="openSellerProfile(this.dataset.sellerId)">${escapeHtml(orderSellerName(item))}</button>`
            : escapeHtml(orderSellerName(item));
          return `<article class="flex flex-col gap-4 border-t border-slate-100 py-5 sm:flex-row"><img src="${escapeHtml(orderImageUrl(item))}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" onerror="handleImageFallback(this)" class="h-28 w-28 shrink-0 rounded-2xl bg-sand-50 object-cover"><div class="min-w-0 flex-1"><div class="flex flex-wrap items-start justify-between gap-2"><h4 class="max-w-2xl break-words font-bold text-base text-ink-900">${escapeHtml(item.title)}</h4><span class="text-sm font-extrabold text-ink-900">${formatVND(item.price)}</span></div><p class="mt-2 text-sm text-ink-600">Người bán: ${sellerName}</p><p class="mt-1 text-xs text-ink-600">Kích cỡ ${escapeHtml(item.size || "—")} · ${escapeHtml(condition)} · ${escapeHtml(item.material || "Chưa rõ chất liệu")} · Vòng #${escapeHtml(item.cycle || 1)}</p><p class="mt-1 text-xs text-ink-500">Màu: ${escapeHtml(item.color || "—")}</p><div class="mt-3 flex flex-wrap gap-2">${message}${consign}${complaintAction}${reviewAction}</div></div></article>`;
        }).join("");
      }

      function orderActionsMarkup(order) {
        const cancelable = ["pending_payment", "pending_confirmation", "preparing"].includes(order.order_status);
        return `<div class="flex flex-wrap gap-2" data-order-actions>${order.order_status === "pending_payment" ? `<button type="button" class="order-payment-button min-h-11 rounded-xl bg-eco-600 px-4 py-2 text-sm font-bold text-white" data-payment-order="${escapeHtml(order.order_id)}" onclick="openSimulatedPayment(this.dataset.paymentOrder)">Thanh toán</button>` : ""}${order.order_status === "delivered" ? `<button type="button" class="order-confirm-button min-h-11 rounded-xl bg-eco-700 px-5 py-2 text-sm font-bold text-white" data-confirm-order="${escapeHtml(order.order_id)}" onclick="confirmReceived(this)">Đã nhận hàng</button>` : ""}${cancelable ? `<button type="button" class="min-h-11 rounded-xl border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-700" data-cancel-order="${escapeHtml(order.order_id)}" onclick="cancelBuyerOrder(this)">Hủy đơn</button>` : ""}</div>`;
      }

      function orderShippingMarkup(order) {
        const missing = "Chưa có trong dữ liệu đơn hàng";
        const carrier = order.carrier_name || "Đang cập nhật";
        const trackingCode = order.tracking_code || "Đang cập nhật";
        const shippingStarted = ["shipping", "out_for_delivery", "delivered", "completed"].includes(order.order_status);
        const shippingDetails = shippingStarted
          ? `<div class="space-y-3"><div><p class="text-xs text-ink-500">Đơn vị vận chuyển</p><p class="mt-1 text-sm font-semibold text-ink-900">${escapeHtml(carrier)}</p></div><div><p class="text-xs text-ink-500">Mã vận đơn</p><div class="mt-1 flex items-center gap-2"><p class="text-sm font-semibold text-ink-900">${escapeHtml(trackingCode)}</p>${order.tracking_code ? `<button type="button" class="orders-copy-button min-h-9 rounded-lg px-2 text-xs font-semibold" data-copy-value="${escapeHtml(order.tracking_code)}" data-copy-label="Mã vận đơn" onclick="copyOrderValue(this)">Sao chép</button>` : ""}</div></div><div><p class="text-xs text-ink-500">Shipper</p><p class="mt-1 text-sm font-semibold text-ink-900">${escapeHtml(order.courier_name || "Đang cập nhật")}${order.courier_phone ? ` · ${escapeHtml(order.courier_phone)}` : ""}</p></div></div>`
          : `<div class="order-courier-skeleton grid content-center gap-2 p-3" role="status" aria-label="Thông tin vận chuyển sẽ xuất hiện khi đơn được bàn giao"><span class="h-3 w-2/3 rounded bg-slate-200"></span><span class="h-3 w-1/2 rounded bg-slate-200"></span><span class="text-xs text-ink-500">Thông tin vận chuyển sẽ xuất hiện khi đơn được bàn giao.</span></div>`;
        return `<div class="grid gap-4 sm:grid-cols-2"><div>${shippingDetails}</div><div class="space-y-3 border-t border-slate-100 pt-4 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0"><div><p class="text-xs text-ink-500">Người nhận</p><p class="mt-1 text-sm font-semibold text-ink-900">${escapeHtml(order.recipient_name || missing)}</p></div><div><p class="text-xs text-ink-500">Số điện thoại</p><p class="mt-1 text-sm font-semibold text-ink-900">${escapeHtml(order.phone || missing)}</p></div><div><p class="text-xs text-ink-500">Địa chỉ giao hàng</p><p class="mt-1 break-words text-sm font-semibold text-ink-900">${escapeHtml(order.shipping_address || missing)}</p></div></div></div>`;
      }

      function orderPaymentBreakdown(order) {
        const subtotal = Number(order.subtotal_vnd) || order.items.reduce(
          (sum, item) => sum + (Number(item.price) || 0),
          0,
        );
        const total = Number(order.total_vnd) || 0;
        const discount = Number(order.discount_vnd) || Math.max(0, subtotal - total);
        const shipping = Number(order.shipping_vnd) || Math.max(
          0,
          total - Math.max(0, subtotal - discount),
        );
        return { subtotal, discount, shipping, total };
      }

      function orderDetailActionsMarkup(order) {
        const consignItem = order.items.find(
          (item) => item.wardrobe_item_id && !item.reconsigned,
        );
        const complaintItem = order.items.find((item) => item.can_complain);
        const blockedComplaint = order.items.find(
          (item) => item.complaint_blocked_reason,
        );
        return `<div class="space-y-2">${consignItem ? `<button type="button" data-wardrobe-id="${escapeHtml(consignItem.wardrobe_item_id)}" onclick="openReconsignModal(this.dataset.wardrobeId)" class="btn btn-primary btn-md w-full">${renderUiIcon("recycle", 20)}<span>Ký gửi lại món đồ này</span></button>` : `<p class="rounded-xl bg-slate-50 p-3 text-xs text-ink-500">Không có sản phẩm đủ điều kiện ký gửi lại.</p>`}${complaintItem ? `<button type="button" data-order-id="${escapeHtml(order.order_id)}" data-product-id="${escapeHtml(complaintItem.product_id)}" onclick="openComplaintModal(this.dataset.orderId,this.dataset.productId)" class="btn btn-secondary btn-md w-full">${renderUiIcon("alertTriangle", 16)}<span>Gửi khiếu nại</span></button>` : blockedComplaint?.complaint_id ? `<button type="button" data-complaint-id="${escapeHtml(blockedComplaint.complaint_id)}" onclick="openComplaintDetailFromOrder(this.dataset.complaintId)" class="btn btn-secondary btn-sm w-full">Xem khiếu nại</button>` : `<button type="button" disabled title="${escapeHtml(blockedComplaint?.complaint_blocked_reason || "Đơn hàng chưa đủ điều kiện khiếu nại.")}" class="btn btn-secondary btn-md w-full">${renderUiIcon("alertTriangle", 16)}<span>Gửi khiếu nại</span></button>`}<div class="pt-2" data-order-actions-wrap>${orderActionsMarkup(order)}</div></div>`;
      }

      function createOrderDetailMarkup(order) {
        const orderId = escapeHtml(order.order_id);
        const breakdown = orderPaymentBreakdown(order);
        return `<article class="space-y-5" data-order-detail-card data-order-id="${orderId}"><div class="flex flex-wrap items-center justify-between gap-3"><button type="button" onclick="returnToOrderList()" class="btn btn-primary btn-md">${renderUiIcon("arrowLeft", 16)}<span>Quay lại Đơn hàng đã mua</span></button><div class="flex flex-wrap items-center gap-2"><span class="text-sm font-bold text-ink-900">#${orderId}</span><button type="button" class="orders-copy-button btn btn-tertiary btn-sm" data-copy-value="${orderId}" data-copy-label="Mã đơn hàng" onclick="copyOrderValue(this)">Sao chép</button><span data-order-detail-status class="inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${orderStatusBadgeClass(order.order_status)}">${escapeHtml(orderStateLabels[order.order_status] || "Đang xử lý")}</span></div></div><div class="orders-detail-layout"><div class="space-y-5"><section class="orders-detail-panel rounded-2xl p-4 sm:p-5"><div class="flex flex-wrap items-start justify-between gap-3"><div><p class="text-xs font-semibold uppercase tracking-wide text-eco-700">Tiến độ vận chuyển</p><h3 class="mt-1 text-lg font-bold text-ink-900" data-order-detail-heading>${escapeHtml(orderStateLabels[order.order_status] || "Đang xử lý")}</h3></div><div class="text-right"><p class="text-xs text-ink-500">Ngày đặt</p><p class="mt-1 text-sm font-semibold text-ink-900">${escapeHtml(formatOrderDate(order.created_at))}</p></div></div><div class="order-scene mt-4 rounded-2xl bg-gradient-to-br from-eco-50 to-sand-50" data-order-scene>${orderScene(order)}</div><p class="mt-2 text-xs font-semibold text-eco-800" data-order-countdown aria-live="polite"></p><div class="order-detail-timeline mt-3" data-order-timeline-wrap>${orderTimelineMarkup(order)}</div></section><section class="orders-detail-panel rounded-2xl p-4 sm:p-5"><div class="mb-2"><p class="text-xs font-semibold uppercase tracking-wide text-eco-700">Sản phẩm trong đơn</p><h3 class="mt-1 text-lg font-bold text-ink-900">${order.items.length} sản phẩm</h3></div><div data-order-items>${orderItemsMarkup(order)}</div></section><section class="orders-detail-panel rounded-2xl p-4 sm:p-5"><p class="text-xs font-semibold uppercase tracking-wide text-eco-700">Thông tin giao nhận</p><h3 class="mt-1 text-lg font-bold text-ink-900">Vận chuyển & người nhận</h3><div class="mt-4" data-order-shipping>${orderShippingMarkup(order)}</div></section></div><aside class="space-y-5"><section class="orders-detail-panel rounded-2xl bg-gradient-to-br from-eco-50 to-sand-50 p-5"><p class="text-xs font-bold uppercase tracking-wide text-eco-700">Điểm Xanh từ đơn hàng</p><p class="mt-2 text-3xl font-extrabold text-eco-800">+<span data-order-detail-points>${Math.max(0, Number(order.points_earned) || 0)}</span> <span class="text-base">ĐX</span></p><p class="mt-1 text-xs text-ink-600">Điểm tích lũy khi đơn hàng hoàn tất.</p></section><section class="orders-detail-panel rounded-2xl p-4 sm:p-5"><p class="text-xs font-semibold uppercase tracking-wide text-eco-700">Chi tiết thanh toán</p><dl class="mt-4 space-y-3 text-sm"><div class="flex justify-between gap-3"><dt class="text-ink-500">Tạm tính</dt><dd class="font-semibold text-ink-900" data-payment-subtotal>${formatVND(breakdown.subtotal)}</dd></div><div class="flex justify-between gap-3"><dt class="text-ink-500">Phí vận chuyển</dt><dd class="font-semibold text-ink-900" data-payment-shipping>${order.shipping_vnd == null ? "Chưa có dữ liệu" : formatVND(breakdown.shipping)}</dd></div><div class="flex justify-between gap-3"><dt class="text-ink-500">Giảm giá / Điểm Xanh</dt><dd class="font-semibold text-eco-700" data-payment-discount>−${formatVND(breakdown.discount)}</dd></div><div class="flex justify-between gap-3 border-t border-slate-100 pt-3"><dt class="font-bold text-ink-900">Tổng thanh toán</dt><dd class="font-extrabold text-ink-900" data-payment-total>${formatVND(breakdown.total)}</dd></div></dl><p class="mt-4 border-t border-slate-100 pt-3 text-xs text-ink-600"><span data-payment-method></span> · <span data-payment-status></span></p><p class="mt-2 text-[10px] text-ink-400" data-payment-data-note></p></section><section class="orders-detail-panel rounded-2xl p-4 sm:p-5"><p class="text-xs font-semibold uppercase tracking-wide text-eco-700">Hỗ trợ sau mua</p><h3 class="mt-1 text-lg font-bold text-ink-900">Bạn cần hỗ trợ?</h3><div class="mt-4" data-order-detail-actions>${orderDetailActionsMarkup(order)}</div></section></aside></div></article>`;
      }

      function copyOrderValue(button) {
        const value = button?.dataset.copyValue;
        if (!value) return;
        const label = button.dataset.copyLabel || "Thông tin";
        const fallbackCopy = () => {
          const input = document.createElement("textarea");
          input.value = value;
          input.setAttribute("readonly", "");
          input.style.position = "fixed";
          input.style.opacity = "0";
          document.body.appendChild(input);
          input.select();
          const copied = document.execCommand("copy");
          input.remove();
          if (!copied) throw new Error("Trình duyệt không hỗ trợ sao chép.");
        };
        const copied = navigator.clipboard?.writeText
          ? navigator.clipboard.writeText(value).catch(fallbackCopy)
          : Promise.resolve().then(fallbackCopy);
        copied
          .then(() => showToast(`${label} đã được sao chép.`, "success"))
          .catch(() => showToast(`Không thể sao chép ${label.toLowerCase()}.`, "error"));
      }

      function renderOrderDetail(order) {
        const view = document.getElementById("order-detail-view");
        let card = view.querySelector("[data-order-detail-card]");
        if (!card || card.dataset.orderId !== order.order_id) {
          if (card && state.ordersSceneObserver) {
            state.ordersSceneObserver.unobserve(card);
          }
          view.innerHTML = createOrderDetailMarkup(order);
          card = view.querySelector("[data-order-detail-card]");
        }
        if (!card) return;
        ensureOrdersSceneObserver();
        if (state.ordersSceneObserver && !card.dataset.sceneObserved) {
          state.ordersSceneObserver.observe(card);
          card.dataset.sceneObserved = "true";
        } else if (!("IntersectionObserver" in window)) {
          card.classList.add("order-in-view");
        }
        const previousStatus = card.dataset.status;
        const scene = card.querySelector("[data-order-scene]");
        if (previousStatus && previousStatus !== order.order_status) {
          const previous = scene.querySelector("[data-scene-layer]");
          if (previous) previous.classList.add("scene-leaving");
          const layer = document.createElement("div");
          layer.innerHTML = orderScene(order);
          const next = layer.firstElementChild;
          next.classList.add("scene-entering");
          scene.appendChild(next);
          if (order.order_status === "completed") {
            animateOrderPoints(next.querySelector("[data-point-count]"));
          }
          window.setTimeout(() => previous?.remove(), 420);
        } else if (!previousStatus && order.order_status === "completed") {
          animateOrderPoints(scene.querySelector("[data-point-count]"));
        }
        const status = card.querySelector("[data-order-detail-status]");
        status.textContent = orderStateLabels[order.order_status] || "Đang xử lý";
        status.className = `inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${orderStatusBadgeClass(order.order_status)}`;
        card.querySelector("[data-order-detail-heading]").textContent =
          orderStateLabels[order.order_status] || "Đang xử lý";
        card.querySelector("[data-order-detail-points]").textContent =
          String(Math.max(0, Number(order.points_earned) || 0));
        card.querySelector("[data-payment-method]").textContent =
          ({ COD: "Thanh toán khi nhận", BANK_TRANSFER: "Chuyển khoản mô phỏng", E_WALLET: "Ví điện tử mô phỏng" })[order.payment_method] || "Thanh toán";
        card.querySelector("[data-payment-status]").textContent =
          paymentStateLabels[order.payment_status] || "Chưa có trạng thái thanh toán";
        const breakdown = orderPaymentBreakdown(order);
        card.querySelector("[data-payment-subtotal]").textContent = formatVND(breakdown.subtotal);
        card.querySelector("[data-payment-shipping]").textContent =
          order.shipping_vnd == null ? "Chưa có dữ liệu" : formatVND(breakdown.shipping);
        card.querySelector("[data-payment-discount]").textContent = `−${formatVND(breakdown.discount)}`;
        card.querySelector("[data-payment-total]").textContent = formatVND(breakdown.total);
        card.querySelector("[data-payment-data-note]").textContent =
          order.discount_vnd == null || order.subtotal_vnd == null
            ? "Chi tiết ưu đãi được ước tính từ các dòng sản phẩm và tổng đơn."
            : "";
        const itemsMarkup = orderItemsMarkup(order);
        if (card.dataset.itemsMarkup !== itemsMarkup) {
          card.querySelector("[data-order-items]").innerHTML = itemsMarkup;
          card.dataset.itemsMarkup = itemsMarkup;
        }

        function animateOrderPoints(counter) {
          if (!counter || counter.dataset.counted === "true") return;
          counter.dataset.counted = "true";
          const target = Math.max(0, Number(counter.dataset.pointTarget) || 0);
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            counter.textContent = `+${target} Điểm Xanh`;
            return;
          }
          const start = performance.now();
          const duration = 1000;
          const tick = (now) => {
            const progress = Math.min(1, (now - start) / duration);
            counter.textContent = `+${Math.round(target * progress)} Điểm Xanh`;
            if (progress < 1) window.requestAnimationFrame(tick);
          };
          window.requestAnimationFrame(tick);
        }
        const shippingMarkup = orderShippingMarkup(order);
        if (card.dataset.shippingMarkup !== shippingMarkup) {
          card.querySelector("[data-order-shipping]").innerHTML = shippingMarkup;
          card.dataset.shippingMarkup = shippingMarkup;
        }
        const actionsMarkup = orderDetailActionsMarkup(order);
        if (card.dataset.actionsMarkup !== actionsMarkup) {
          card.querySelector("[data-order-detail-actions]").innerHTML = actionsMarkup;
          card.dataset.actionsMarkup = actionsMarkup;
        }
        updateOrderTimeline(card, order);
        card.dataset.status = order.order_status;
        card.dataset.nextStatusAt = order.next_status_at || "";
        card.dataset.reservationExpiresAt = order.reservation_expires_at || "";
        card.__order = order;
        updateOrderClocks();
      }

      function openOrderDetails(orderId) {
        const order = state.orders.find(
          (item) => item.order_id === orderId && item.items?.length,
        );
        if (!order) {
          showToast("Không tìm thấy đơn hàng này.", "warning");
          return;
        }
        state.orderListScrollY = window.scrollY;
        state.selectedOrderId = orderId;
        window.history.pushState(
          { tab: "orders", orderId },
          "",
          `#/orders/${encodeURIComponent(orderId)}`,
        );
        renderPurchasedOrders();
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
      }

      function returnToOrderList({ restoreScroll = true, updateHistory = true } = {}) {
        state.selectedOrderId = null;
        if (updateHistory) updateOrderLocation(null, "replace");
        renderPurchasedOrders();
        if (restoreScroll) {
          window.requestAnimationFrame(() => {
            window.scrollTo({
              top: state.orderListScrollY,
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "auto"
                : "smooth",
            });
          });
        }
      }

      function getOrderIdFromHash() {
        const match = window.location.hash.match(/^#\/orders\/([^/]+)$/);
        if (!match) return null;
        try {
          return decodeURIComponent(match[1]);
        } catch {
          return null;
        }
      }

      function handleOrderHistoryNavigation() {
        const orderId = getOrderIdFromHash();
        if (orderId) {
          state.orderListScrollY = state.orderListScrollY || window.scrollY;
          state.selectedOrderId = orderId;
          switchTab("orders", {
            historyMode: "none",
            orderId,
            preserveScroll: true,
          });
          renderPurchasedOrders();
          window.scrollTo({ top: 0, behavior: "auto" });
          return;
        }
        if (state.selectedOrderId) {
          returnToOrderList({ restoreScroll: true, updateHistory: false });
        }
      }

      function updateOrderTimeline(card, order) {
        const wrap = card.querySelector("[data-order-timeline-wrap]");
        const timeline = wrap.querySelector("[data-order-timeline]");
        const terminal = ["cancelled", "expired"].includes(order.order_status);
        wrap.classList.toggle("hidden", terminal);
        if (terminal) {
          wrap.innerHTML = `<span class="inline-flex rounded-full bg-slate-100 px-3 py-2 text-sm font-bold text-ink-700">${escapeHtml(orderStateLabels[order.order_status])}</span>`;
          return;
        }
        if (!timeline) wrap.innerHTML = orderTimelineMarkup(order);
        const currentIndex = {
          pending_payment: -1,
          pending_confirmation: -1,
          preparing: 0,
          shipping: 2,
          out_for_delivery: 3,
          delivered: 4,
          completed: 5,
        }[order.order_status] ?? -1;
        const entries = Array.isArray(order.timeline) ? order.timeline : [];
        wrap.querySelectorAll("[data-stage]").forEach((step) => {
          const index = Number(step.dataset.stage);
          step.classList.toggle("is-done", index < currentIndex);
          step.classList.toggle("is-current", index === currentIndex);
          const statuses = ["preparing", "shipping", "shipping", "out_for_delivery", "delivered", "completed"];
          const entry = [...entries].reverse().find((item) => item.status === statuses[index]);
          const time = step.querySelector("[data-stage-time]");
          if (time) time.textContent = entry ? formatOrderTime(entry.created_at) : "";
          const note = step.querySelector("[data-stage-note]");
          if (note) note.textContent = entry?.note || "";
          const dot = step.querySelector("[data-stage-dot]");
          if (dot) dot.innerHTML = index < currentIndex ? renderUiIcon("check", 16) : "";
        });
        const progress = wrap.querySelector("[data-timeline-progress]");
        if (progress) progress.style.transform = `scaleX(${Math.max(0, currentIndex) / 5})`;
      }

      function updateOrderClocks() {
        const now = Date.now() + (state.orderServerOffset || 0);
        document.querySelectorAll("#order-detail-view [data-order-detail-card]").forEach((card) => {
          const order = card.__order || {};
          const countdown = card.querySelector("[data-order-countdown]");
          if (!countdown) return;
          if (order.order_status === "pending_payment" && card.dataset.reservationExpiresAt) {
            const expiresAt = parseOrderUtc(card.dataset.reservationExpiresAt);
            const seconds = Math.max(0, Math.ceil((expiresAt - now) / 1000));
            const ring = card.querySelector("[data-countdown-ring]");
            if (ring) ring.style.strokeDashoffset = String(377 * (1 - Math.min(1, seconds / (15 * 60))));
            countdown.textContent = seconds ? `Thời gian giữ chỗ còn ${seconds} giây` : "Đã hết thời gian giữ chỗ; đang cập nhật đơn";
          } else if (card.dataset.nextStatusAt && order.order_status !== "delivered") {
            const seconds = Math.max(0, Math.ceil((parseOrderUtc(card.dataset.nextStatusAt) - now) / 1000));
            countdown.textContent = order.order_status === "out_for_delivery"
              ? `Dự kiến giao trong ${seconds} giây`
              : `Cập nhật tiếp theo sau ${seconds} giây`;
          } else countdown.textContent = "";
        });
      }

      async function confirmReceived(button) {
        const orderId = button?.dataset.confirmOrder;
        if (!orderId || button.disabled) return;
        button.disabled = true;
        button.textContent = "Đang xác nhận...";
        try {
          const result = await apiFetch(`/api/orders/${encodeURIComponent(orderId)}/confirm-received`, { method: "POST" });
          showToast(result.message || "Đã xác nhận nhận hàng.", "success");
          await loadMyOrders();
          await syncFromBackend(false);
          invalidateImpactState();
          if (!document.getElementById("section-green").classList.contains("hidden")) {
            loadImpactData(true);
          }
        } catch (error) {
          showToast(`Không thể xác nhận nhận hàng: ${error.message}`, "error");
          button.disabled = false;
          button.textContent = "Đã nhận hàng";
        }
      }

      async function cancelBuyerOrder(button) {
        const orderId = button?.dataset.cancelOrder;
        if (!orderId || button.disabled) return;
        button.disabled = true;
        try {
          const result = await apiFetch(`/api/orders/${encodeURIComponent(orderId)}/cancel`, { method: "POST" });
          showToast(result.message || "Đã hủy đơn hàng.", "success");
          await loadMyOrders();
        } catch (error) {
          showToast(`Không thể hủy đơn: ${error.message}`, "error");
          button.disabled = false;
        }
      }

        let simulatedPaymentTimer = null;
        let simulatedPaymentOrderId = null;
        let simulatedPaymentPreviouslyFocused = null;
        let simulatedPaymentKeydownHandler = null;

        function simulatedQrMarkup(orderId) {
          let seed = 0;
          for (const char of String(orderId)) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
          const cells = [];
          for (let y = 0; y < 21; y++) {
            for (let x = 0; x < 21; x++) {
              seed = (seed * 1664525 + 1013904223) >>> 0;
              const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
              if (finder) {
                const fx = x < 7 ? x : x - 14;
                const fy = y < 7 ? y : y - 14;
                if (fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4)) {
                  cells.push(`<rect x="${x * 6}" y="${y * 6}" width="5" height="5" rx=".5"/>`);
                }
              } else if (seed % 3 === 0) cells.push(`<rect x="${x * 6}" y="${y * 6}" width="5" height="5" rx=".5"/>`);
            }
          }
          return `<svg viewBox="0 0 126 126" role="img" aria-label="Mã QR minh họa, không dùng để thanh toán thật" class="h-36 w-36 rounded-lg bg-white p-2 text-ink-900">${cells.join("")}</svg>`;
        }

        function openSimulatedPayment(orderId) {
          const order = state.orders.find((item) => item.order_id === orderId);
          if (!order || order.order_status !== "pending_payment") {
            showToast("Đơn hàng không còn chờ thanh toán.", "warning");
            return;
          }
          simulatedPaymentOrderId = orderId;
          const transfer = order.payment_method === "BANK_TRANSFER";
          const modal = document.createElement("div");
          modal.id = "simulated-payment-modal";
          modal.className = "fixed inset-0 z-[80] grid place-items-center bg-ink-900/60 p-3";
          modal.setAttribute("role", "presentation");
          simulatedPaymentPreviouslyFocused =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : null;
          modal.innerHTML = `<section class="max-h-[94vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7" role="dialog" aria-modal="true" aria-labelledby="simulated-payment-title"><div class="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-center text-sm font-bold text-amber-900">Môi trường mô phỏng — không thu tiền thật</div><div class="flex items-start justify-between gap-3"><div><h2 id="simulated-payment-title" class="text-xl font-bold text-ink-900">Cổng thanh toán mô phỏng</h2><p class="mt-1 text-xs text-ink-600">Đơn #${escapeHtml(order.order_id)}</p></div><button type="button" class="btn btn-icon btn-tertiary" onclick="closeSimulatedPayment()" aria-label="Đóng" title="Đóng">${renderUiIcon("close")}</button></div><div class="mt-4 rounded-2xl bg-eco-50 p-4 text-center"><p class="text-xs text-ink-600">Số tiền mô phỏng</p><p class="text-2xl font-bold text-eco-800">${formatVND(order.total_vnd || 0)}</p><p id="simulated-payment-countdown" class="mt-1 text-xs font-semibold text-rose-700"></p></div>${transfer ? `<div class="mt-5 grid justify-items-center gap-3">${simulatedQrMarkup(orderId)}<p class="text-xs text-ink-600">QR minh họa · không quét bằng ứng dụng ngân hàng</p><div class="w-full rounded-xl bg-slate-50 p-4 text-sm"><p>Ngân hàng: <b>Ngân hàng Mô phỏng</b></p><p>Số tài khoản: <b>0000 1234 5678</b></p><p>Chủ tài khoản: <b>RELOOP DEMO</b></p><p>Nội dung: <b>RELOOP ${escapeHtml(order.order_id)}</b></p></div></div>` : `<div class="mt-5 space-y-3"><label class="block text-sm font-semibold">Chọn ví mô phỏng<select id="simulated-wallet-select" class="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3"><option>MoMo (mô phỏng)</option><option>ZaloPay (mô phỏng)</option><option>ShopeePay (mô phỏng)</option></select></label><label class="block text-sm font-semibold">Mã OTP demo<input id="simulated-otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" class="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3" placeholder="Nhập 123456"/></label><p class="text-xs text-ink-500">OTP minh họa: 123456. Không nhập OTP thật.</p></div>`}<p id="simulated-payment-error" class="mt-3 min-h-5 text-sm text-rose-700" role="alert"></p><div class="mt-3 grid gap-2 sm:grid-cols-2"><button type="button" id="simulated-payment-submit" class="btn btn-primary min-h-11 px-4 py-3 text-sm font-bold" onclick="submitSimulatedPayment()">Tôi đã chuyển khoản</button><button type="button" id="simulated-payment-fail" class="btn btn-danger min-h-11 px-4 py-3 text-sm font-semibold" onclick="simulatePaymentFailure()">Mô phỏng thất bại</button></div><button type="button" class="btn btn-tertiary mt-3 min-h-11 w-full text-sm underline" onclick="closeSimulatedPayment()">Đóng, thanh toán sau</button></section>`;
          document.body.appendChild(modal);
          document.body.classList.add("modal-open");
          modal.addEventListener("click", (event) => {
            if (event.target === modal) closeSimulatedPayment();
          });
          simulatedPaymentKeydownHandler = (event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              closeSimulatedPayment();
              return;
            }
            if (event.key !== "Tab") return;
            const focusable = [...modal.querySelectorAll(
              'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [href], [tabindex]:not([tabindex="-1"])',
            )];
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          };
          document.addEventListener("keydown", simulatedPaymentKeydownHandler);
          window.requestAnimationFrame(() => {
            modal.querySelector("#simulated-payment-submit")?.focus();
          });
          const submit = modal.querySelector("#simulated-payment-submit");
          if (!transfer) submit.textContent = "Xác nhận OTP mô phỏng";
          updateSimulatedPaymentCountdown(order.reservation_expires_at);
          simulatedPaymentTimer = window.setInterval(() => updateSimulatedPaymentCountdown(order.reservation_expires_at), 1000);
        }

        function updateSimulatedPaymentCountdown(expiresAt) {
          const output = document.getElementById("simulated-payment-countdown");
          if (!output) return;
          const seconds = Math.max(0, Math.ceil((parseOrderUtc(expiresAt) - (Date.now() + (state.orderServerOffset || 0))) / 1000));
          output.textContent = seconds ? `Giữ chỗ còn ${seconds} giây` : "Đã hết thời gian giữ chỗ.";
          if (!seconds) {
            closeSimulatedPayment();
            loadMyOrders(true);
            showToast("Đơn hàng đã hết thời gian giữ chỗ thanh toán.", "warning");
          }
        }

        function closeSimulatedPayment() {
          if (simulatedPaymentTimer) window.clearInterval(simulatedPaymentTimer);
          simulatedPaymentTimer = null;
          simulatedPaymentOrderId = null;
          if (simulatedPaymentKeydownHandler) {
            document.removeEventListener("keydown", simulatedPaymentKeydownHandler);
            simulatedPaymentKeydownHandler = null;
          }
          document.getElementById("simulated-payment-modal")?.remove();
          document.body.classList.remove("modal-open");
          if (simulatedPaymentPreviouslyFocused instanceof HTMLElement) {
            simulatedPaymentPreviouslyFocused.focus();
          }
          simulatedPaymentPreviouslyFocused = null;
        }

        async function sendSimulatedPayment(outcome) {
          const orderId = simulatedPaymentOrderId;
          if (!orderId) return;
          const submit = document.getElementById("simulated-payment-submit");
          const fail = document.getElementById("simulated-payment-fail");
          const errorBox = document.getElementById("simulated-payment-error");
          if (outcome === "success" && state.orders.find((item) => item.order_id === orderId)?.payment_method === "E_WALLET") {
            if (document.getElementById("simulated-otp")?.value !== "123456") {
              errorBox.textContent = "OTP chưa đúng. Hãy nhập mã demo 123456.";
              return;
            }
          }
          submit.disabled = true;
          fail.disabled = true;
          submit.textContent = outcome === "success" ? "Đang xác nhận giao dịch..." : "Đang ghi nhận...";
          if (outcome === "success") await new Promise((resolve) => window.setTimeout(resolve, 3200));
          try {
            const result = await apiFetch(`/api/orders/${encodeURIComponent(orderId)}/pay-simulated`, {
              method: "POST",
              body: JSON.stringify({ outcome }),
            });
            if (outcome === "failed") {
              errorBox.textContent = result.message || "Giao dịch thất bại. Bạn có thể thử lại.";
              submit.disabled = false;
              fail.disabled = false;
              submit.textContent = state.orders.find((item) => item.order_id === orderId)?.payment_method === "E_WALLET" ? "Xác nhận OTP mô phỏng" : "Tôi đã chuyển khoản";
              return;
            }
            closeSimulatedPayment();
            showToast(result.message || "Thanh toán mô phỏng thành công.", "success");
            await loadMyOrders();
          } catch (error) {
            errorBox.textContent = `Không thể hoàn tất thanh toán: ${error.message}`;
            submit.disabled = false;
            fail.disabled = false;
            submit.textContent = "Thử thanh toán lại";
          }
        }

        function submitSimulatedPayment() {
          return sendSimulatedPayment("success");
        }

        function simulatePaymentFailure() {
          return sendSimulatedPayment("failed");
        }

      function updateOrdersPolling() {
          const sectionVisible = !document.hidden &&
            !document.getElementById("section-orders")?.classList.contains("hidden");
          const active = Boolean(state.token) && sectionVisible &&
            state.orders.some((order) => !["completed", "cancelled", "expired"].includes(order.order_status));
          if (active && !state.ordersPollTimer) {
            state.ordersPollTimer = window.setInterval(() => {
              if (!document.hidden && !document.getElementById("section-orders")?.classList.contains("hidden")) loadMyOrders(true);
              else updateOrdersPolling();
            }, 5000);
          } else if (!active && state.ordersPollTimer) {
            window.clearInterval(state.ordersPollTimer);
            state.ordersPollTimer = null;
          }
          const selectedOrder = state.orders.find(
            (order) => order.order_id === state.selectedOrderId,
          );
          const shouldUpdateClock =
            sectionVisible &&
            ["pending_payment", "pending_confirmation", "preparing", "shipping", "out_for_delivery"].includes(
              selectedOrder?.order_status,
            );
          if (shouldUpdateClock && !state.orderClockTimer) {
            state.orderClockTimer = window.setInterval(updateOrderClocks, 1000);
          } else if (!shouldUpdateClock && state.orderClockTimer) {
            window.clearInterval(state.orderClockTimer);
            state.orderClockTimer = null;
          }
      }

      function ensureOrdersSceneObserver() {
        if (state.ordersSceneObserver || !("IntersectionObserver" in window)) return;
        state.ordersSceneObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => entry.target.classList.toggle("order-in-view", entry.isIntersecting));
        }, { threshold: 0.05 });
      }

      async function loadMyOrders(silent = false) {
        if (!state.token) {
          state.orders = [];
          state.ordersError = "Vui lòng đăng nhập để xem đơn hàng.";
          renderPurchasedOrders();
          updateOrdersPolling();
          return;
        }
        if (isLocalAuthToken(state.token)) {
          state.orders = [];
          state.ordersError = "Đơn hàng và khiếu nại cần kết nối máy chủ. Hãy đăng nhập khi dịch vụ trực tuyến.";
          renderPurchasedOrders();
          showToast(state.ordersError, "warning");
          updateOrdersPolling();
          return;
        }
        if (!silent) state.ordersLoading = true;
        state.ordersError = null;
        if (!silent) renderPurchasedOrders();
        try {
          const response = await apiFetch("/api/orders/me");
          if (!Array.isArray(response.items)) {
            throw new Error("Máy chủ trả về danh sách đơn hàng không hợp lệ.");
          }
          const oldStatuses = new Map();
          state.orders.forEach((item) => oldStatuses.set(item.order_id, item.order_status));
          state.orderServerOffset = parseOrderUtc(response.server_time) - Date.now();
          state.orders = response.items
            .filter(
              (order) =>
                order &&
                Array.isArray(order.items) &&
                order.items.length > 0,
            )
            .map((order) => ({
              ...order,
              items: order.items.map((item) => ({
                ...item,
                id: item.wardrobe_item_id,
                name: item.title,
                condition_percent: item.condition_score,
              })),
            }));
          void loadEligibleReviews();
          response.items.forEach((order) => {
            const before = oldStatuses.get(order.order_id);
            if (silent && before && before !== order.order_status) {
              showToast(`Đơn #${order.order_id}: ${orderStateLabels[order.order_status] || "Đã cập nhật"}`, "info");
            }
          });
        } catch (error) {
          state.ordersError = error.message || "Không kết nối được máy chủ.";
          if (!silent && !state.orders.length) showToast(`Không tải được đơn hàng: ${state.ordersError}`, "error");
        } finally {
          if (!silent) state.ordersLoading = false;
          renderPurchasedOrders();
        }
      }

      const complaintStatusLabels = {
        open: "Chờ người bán phản hồi",
        seller_responded: "Người bán đã phản hồi",
        escalated: "Đang chờ RE:LOOP",
        resolved: "Đã xử lý",
        rejected: "Không được chấp nhận",
        cancelled: "Đã hủy",
      };
      const complaintReasonLabels = {
        wrong_color: "Màu sắc không đúng mô tả",
        wrong_size: "Kích cỡ không đúng mô tả",
        wrong_material: "Chất liệu không đúng mô tả",
        condition_worse: "Tình trạng kém hơn công bố",
        missing_details: "Thiếu chi tiết đã nêu",
        undisclosed_damage: "Hư hỏng không được thông báo",
        other: "Lý do khác",
      };
      const complaintResolutionLabels = {
        refund: "Hoàn tiền",
        partial_refund: "Hoàn tiền một phần",
        exchange: "Đổi sản phẩm",
        rejected: "Không chấp nhận khiếu nại",
      };

      function complaintStatusBadge(status) {
        const colors = {
          open: "bg-amber-50 text-amber-800",
          seller_responded: "bg-sky-50 text-sky-800",
          escalated: "bg-violet-50 text-violet-800",
          resolved: "bg-eco-50 text-eco-800",
          rejected: "bg-rose-50 text-rose-800",
          cancelled: "bg-slate-100 text-ink-600",
        };
        return `<span class="inline-flex rounded-full px-3 py-1 text-xs font-bold ${colors[status] || "bg-slate-100 text-ink-700"}">${escapeHtml(complaintStatusLabels[status] || "Không xác định")}</span>`;
      }

      async function loadComplaints() {
        const offlineMessage = document.getElementById("complaints-offline-message");
        if (!state.token || !state.user) {
          state.complaints = [];
          state.complaintsError = "Vui lòng đăng nhập để xem khiếu nại.";
          offlineMessage.textContent = state.complaintsError;
          offlineMessage.classList.remove("hidden");
          renderComplaintList();
          return;
        }
        if (isLocalAuthToken(state.token)) {
          state.complaints = [];
          state.complaintsError = "Khiếu nại cần kết nối máy chủ. Hãy đăng nhập bằng tài khoản trực tuyến để tiếp tục.";
          offlineMessage.textContent = state.complaintsError;
          offlineMessage.classList.remove("hidden");
          renderComplaintList();
          showToast(state.complaintsError, "warning");
          return;
        }

        offlineMessage.classList.add("hidden");
        state.complaintsLoading = true;
        state.complaintsError = null;
        renderComplaintList();
        try {
          const endpoint = checkIsAdmin(state.user)
            ? "/api/admin/complaints"
            : "/api/complaints/mine";
          const response = await apiFetch(endpoint);
          if (!Array.isArray(response.items)) {
            throw new Error("Máy chủ trả về danh sách khiếu nại không hợp lệ.");
          }
          state.complaints = response.items;
          updateComplaintBadge(state.complaints);
        } catch (error) {
          state.complaints = [];
          state.complaintsError = error.message || "Không kết nối được máy chủ.";
          offlineMessage.textContent = `Không tải được khiếu nại: ${state.complaintsError}`;
          offlineMessage.classList.remove("hidden");
          showToast(`Không tải được khiếu nại: ${state.complaintsError}`, "error");
        } finally {
          state.complaintsLoading = false;
          renderComplaintList();
        }
      }

      function setComplaintFilter(status) {
        const allowed = ["all", ...Object.keys(complaintStatusLabels)];
        if (!allowed.includes(status)) return;
        state.complaintFilter = status;
        renderComplaintList();
      }

      function renderComplaintList() {
        const list = document.getElementById("complaints-list");
        const summary = document.getElementById("complaints-list-summary");
        if (!list || !summary) return;
        if (state.complaintsLoading) {
          list.innerHTML = `<div class="rounded-2xl bg-slate-50 p-8 text-center text-sm text-ink-600" role="status">Đang tải khiếu nại...</div>`;
          return;
        }
        if (state.complaintsError) {
          list.innerHTML = `<div class="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">${escapeHtml(state.complaintsError)} <button type="button" onclick="loadComplaints()" class="ml-2 underline">Thử lại</button></div>`;
          return;
        }
        const filtered = state.complaintFilter === "all"
          ? state.complaints
          : state.complaints.filter((item) => item.status === state.complaintFilter);
        summary.textContent = checkIsAdmin(state.user)
          ? `Tất cả khiếu nại (${state.complaints.length})`
          : `Khiếu nại của tôi (${state.complaints.length})`;
        if (filtered.length === 0) {
          list.innerHTML = `<div class="rounded-2xl bg-slate-50 p-8 text-center text-sm text-ink-600">Không có khiếu nại phù hợp. Mở mục “Đã mua” để gửi khiếu nại cho sản phẩm đủ điều kiện.</div>`;
          return;
        }
        list.innerHTML = filtered.map((item) => {
          const snapshot = item.product_snapshot || {};
          return `
            <article class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">${complaintStatusBadge(item.status)}<span class="text-xs text-ink-500">#${escapeHtml(item.id)}</span></div>
                <h3 class="mt-2 break-words font-bold text-ink-900">${escapeHtml(snapshot.title || "Sản phẩm đã mua")}</h3>
                <p class="mt-1 text-sm text-ink-600">${escapeHtml(complaintReasonLabels[item.reason_code] || item.reason_code)}</p>
                <p class="mt-1 text-xs text-ink-500">Cập nhật: ${escapeHtml(formatNotificationDate(item.updated_at))}</p>
              </div>
              <button type="button" data-complaint-id="${escapeHtml(item.id)}" onclick="openComplaintDetail(this.dataset.complaintId)" class="min-h-11 shrink-0 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-slate-50">Xem tiến trình</button>
            </article>`;
        }).join("");
      }

      function closeComplaintDetail() {
        state.activeComplaint = null;
        document.getElementById("complaint-detail").classList.add("hidden");
        document.getElementById("complaints-list-view").classList.remove("hidden");
      }

      async function openComplaintDetailFromOrder(complaintId) {
        switchTab("complaints");
        await openComplaintDetail(complaintId);
      }

      async function openComplaintDetailFromSeller(complaintId) {
        switchTab("complaints");
        await openComplaintDetail(complaintId);
      }

      async function openComplaintDetail(complaintId) {
        if (!state.token || isLocalAuthToken(state.token)) {
          showToast("Chi tiết khiếu nại cần kết nối máy chủ.", "warning");
          return;
        }
        const panel = document.getElementById("complaint-detail");
        document.getElementById("complaints-list-view").classList.add("hidden");
        panel.classList.remove("hidden");
        panel.innerHTML = `<div class="rounded-2xl bg-slate-50 p-8 text-center text-sm text-ink-600" role="status">Đang tải chi tiết khiếu nại...</div>`;
        try {
          state.activeComplaint = await apiFetch(
            `/api/complaints/${encodeURIComponent(complaintId)}`,
          );
          renderComplaintDetail();
        } catch (error) {
          state.activeComplaint = null;
          panel.innerHTML = `<div class="space-y-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">${escapeHtml(error.message)}<button type="button" data-complaint-id="${escapeHtml(complaintId)}" onclick="openComplaintDetail(this.dataset.complaintId)" class="ml-2 underline">Thử lại</button><button type="button" onclick="closeComplaintDetail()" class="ml-2 underline">Quay lại danh sách</button></div>`;
          showToast(`Không tải được chi tiết khiếu nại: ${error.message}`, "error");
        }
      }

      function renderComplaintDetail() {
        const complaint = state.activeComplaint;
        const panel = document.getElementById("complaint-detail");
        if (!complaint || !panel) return;
        const snapshot = complaint.product_snapshot || {};
        const canAct = ["open", "seller_responded", "escalated"].includes(complaint.status);
        const evidence = (complaint.evidence_images || []).map((image, index) => {
          const safeImage = escapeHtml(normalizeProductImage(image, ""));
          return `
          <a href="${safeImage}" target="_blank" rel="noopener noreferrer" class="block overflow-hidden rounded-xl border border-slate-200">
            <img src="${safeImage}" alt="Ảnh bằng chứng ${index + 1}" loading="lazy" decoding="async" class="aspect-square w-full object-cover" />
          </a>`;
        }).join("");
        const events = (complaint.events || []).map((event) => `
          <li class="relative border-l-2 border-eco-200 pb-5 pl-4 last:pb-0">
            <span class="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-eco-600"></span>
            <p class="text-sm font-semibold text-ink-900">${escapeHtml(String(event.event_type || "").replace(/_/g, " "))}</p>
            <p class="mt-1 whitespace-pre-wrap break-words text-sm text-ink-600">${escapeHtml(event.note)}</p>
            <p class="mt-1 text-xs text-ink-500">${escapeHtml(event.actor_role)} • ${escapeHtml(formatNotificationDate(event.created_at))}</p>
          </li>`).join("");
        let actions = "";
        if (complaint.viewer_role === "buyer" && complaint.status === "open") {
          actions = `<button type="button" onclick="cancelActiveComplaint()" class="min-h-11 rounded-xl border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50">Hủy khiếu nại</button>`;
        } else if (complaint.viewer_role === "buyer" && complaint.status === "seller_responded") {
          actions = `<button type="button" onclick="escalateActiveComplaint()" class="min-h-11 rounded-xl bg-eco-700 px-4 py-2 text-sm font-semibold text-white hover:bg-eco-800">Nhờ RE:LOOP can thiệp</button>`;
        } else if (complaint.viewer_role === "seller" && complaint.status === "open") {
          actions = `
            <div class="w-full space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <label class="block text-sm font-semibold text-ink-800">Phản hồi (10–1.000 ký tự)
                <textarea id="seller-complaint-response" minlength="10" maxlength="1000" rows="3" class="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm" placeholder="Nêu rõ quan điểm và phương án của bạn..."></textarea>
              </label>
              <div class="flex flex-wrap gap-2">
                <button type="button" onclick="respondToActiveComplaint(true)" class="min-h-11 rounded-xl bg-eco-700 px-4 py-2 text-sm font-semibold text-white">Chấp nhận</button>
                <button type="button" onclick="respondToActiveComplaint(false)" class="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-ink-700">Phản biện</button>
              </div>
            </div>`;
        } else if (complaint.viewer_role === "admin" && canAct) {
          actions = `
            <div class="w-full space-y-3 rounded-2xl border border-violet-200 bg-violet-50 p-4">
              <h3 class="font-bold text-ink-900">Phân xử khiếu nại</h3>
              <label class="block text-sm font-semibold text-ink-800">Kết quả
                <select id="admin-complaint-resolution" onchange="toggleAdminComplaintRefundAmount()" class="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2">
                  <option value="refund">Hoàn tiền</option>
                  <option value="partial_refund">Hoàn tiền một phần</option>
                  <option value="exchange">Đổi sản phẩm</option>
                  <option value="rejected">Không chấp nhận khiếu nại</option>
                </select>
              </label>
              <label id="admin-complaint-refund-amount-field" class="hidden block text-sm font-semibold text-ink-800">Số tiền hoàn một phần
                <input id="admin-complaint-refund-amount" type="number" min="1" max="${escapeHtml(snapshot.price || 0)}" step="1" class="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2" placeholder="Nhập số tiền bằng đồng" />
              </label>
              <label class="block text-sm font-semibold text-ink-800">Ghi chú kết luận (10–1.000 ký tự)
                <textarea id="admin-complaint-note" minlength="10" maxlength="1000" rows="3" class="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm" placeholder="Giải thích căn cứ và kết quả xử lý..."></textarea>
              </label>
              <button type="button" onclick="resolveActiveComplaint()" class="min-h-11 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800">Lưu quyết định</button>
            </div>`;
        }
        panel.innerHTML = `
          <div class="space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <button type="button" onclick="closeComplaintDetail()" class="btn btn-secondary btn-sm">${renderUiIcon("arrowLeft", 16)}<span>Danh sách khiếu nại</span></button>
              <div class="flex items-center gap-2">${complaintStatusBadge(complaint.status)}<span class="text-xs text-ink-500">#${escapeHtml(complaint.id)}</span></div>
            </div>
            <div class="grid gap-4 lg:grid-cols-2">
              <section class="rounded-2xl border border-slate-200 bg-white p-4">
                <h3 class="font-bold text-ink-900">Mô tả trên tin đăng</h3>
                <dl class="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div><dt class="text-xs text-ink-500">Sản phẩm</dt><dd class="break-words font-semibold text-ink-900">${escapeHtml(snapshot.title)}</dd></div>
                  <div><dt class="text-xs text-ink-500">Giá</dt><dd class="font-semibold text-ink-900">${formatVND(snapshot.price)}</dd></div>
                  <div><dt class="text-xs text-ink-500">Màu / Size</dt><dd class="text-ink-800">${escapeHtml(snapshot.color)} / ${escapeHtml(snapshot.size)}</dd></div>
                  <div><dt class="text-xs text-ink-500">Chất liệu</dt><dd class="text-ink-800">${escapeHtml(snapshot.material)}</dd></div>
                  <div><dt class="text-xs text-ink-500">Độ mới</dt><dd class="text-ink-800">${escapeHtml(snapshot.condition_label || "—")} ${snapshot.condition_score == null ? "" : `(${escapeHtml(snapshot.condition_score)}%)`}</dd></div>
                  <div><dt class="text-xs text-ink-500">Danh mục</dt><dd class="text-ink-800">${escapeHtml(snapshot.category)}</dd></div>
                </dl>
                <p class="mt-3 whitespace-pre-wrap break-words rounded-xl bg-sand-50 p-3 text-sm text-ink-700">${escapeHtml(snapshot.ai_note || "Không có ghi chú trên tin đăng.")}</p>
              </section>
              <section class="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
                <h3 class="font-bold text-ink-900">Nội dung khiếu nại</h3>
                <p class="mt-2 text-sm text-ink-600">${escapeHtml(complaintReasonLabels[complaint.reason_code] || complaint.reason_code)} • ${escapeHtml(complaintResolutionLabels[complaint.desired_resolution] || complaint.desired_resolution)}</p>
                <p class="mt-3 whitespace-pre-wrap break-words text-sm text-ink-800">${escapeHtml(complaint.description)}</p>
                <div class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">${evidence || `<p class="col-span-full text-sm text-ink-500">Không có ảnh bằng chứng.</p>`}</div>
              </section>
            </div>
            ${complaint.seller_response ? `<section class="rounded-2xl border border-sky-200 bg-sky-50 p-4"><h3 class="font-bold text-ink-900">Phản hồi người bán</h3><p class="mt-2 whitespace-pre-wrap break-words text-sm text-ink-700">${escapeHtml(complaint.seller_response)}</p><p class="mt-1 text-xs text-ink-500">${escapeHtml(formatNotificationDate(complaint.seller_responded_at))}</p></section>` : ""}
            ${complaint.resolution_note ? `<section class="rounded-2xl border border-eco-200 bg-eco-50 p-4"><h3 class="font-bold text-ink-900">Kết quả RE:LOOP • ${escapeHtml(complaintResolutionLabels[complaint.resolution_type] || complaint.resolution_type)}</h3><p class="mt-2 whitespace-pre-wrap break-words text-sm text-ink-700">${escapeHtml(complaint.resolution_note)}</p>${complaint.refund_amount_vnd == null ? "" : `<p class="mt-2 text-sm font-bold text-ink-900">Số tiền ghi nhận hoàn: ${formatVND(complaint.refund_amount_vnd)}</p>`}</section>` : ""}
            ${actions}
            <section class="rounded-2xl border border-slate-200 bg-white p-4">
              <h3 class="font-bold text-ink-900">Tiến trình xử lý</h3>
              <ol class="mt-4">${events || `<li class="text-sm text-ink-500">Chưa có cập nhật.</li>`}</ol>
            </section>
          </div>`;
      }

      async function runActiveComplaintAction(request, successMessage) {
        if (!state.activeComplaint || state.complaintSubmitting) return;
        if (isLocalAuthToken(state.token)) {
          showToast("Thao tác khiếu nại cần kết nối máy chủ.", "warning");
          return;
        }
        const complaintId = state.activeComplaint.id;
        const buttons = [
          ...document.querySelectorAll("#complaint-detail button"),
        ];
        state.complaintSubmitting = true;
        buttons.forEach((button) => (button.disabled = true));
        try {
          await request(complaintId);
          showToast(successMessage, "success");
          await loadComplaints();
          await openComplaintDetail(complaintId);
          await refreshComplaintBadge();
        } catch (error) {
          showToast(`Không thể cập nhật khiếu nại: ${error.message}`, "error");
        } finally {
          state.complaintSubmitting = false;
          buttons.forEach((button) => (button.disabled = false));
        }
      }

      function cancelActiveComplaint() {
        return runActiveComplaintAction(
          (id) => apiFetch(`/api/complaints/${encodeURIComponent(id)}/cancel`, { method: "POST" }),
          "Đã hủy khiếu nại.",
        );
      }

      function escalateActiveComplaint() {
        return runActiveComplaintAction(
          (id) => apiFetch(`/api/complaints/${encodeURIComponent(id)}/escalate`, { method: "POST" }),
          "Đã chuyển khiếu nại cho RE:LOOP.",
        );
      }

      function respondToActiveComplaint(accepted) {
        const note = document.getElementById("seller-complaint-response")?.value.trim();
        if (!note || note.length < 10 || note.length > 1000) {
          showToast("Phản hồi cần có từ 10 đến 1.000 ký tự.", "warning");
          return;
        }
        return runActiveComplaintAction(
          (id) => apiFetch(`/api/complaints/${encodeURIComponent(id)}/seller-response`, {
            method: "POST",
            body: JSON.stringify({ accepted, note }),
          }),
          "Đã gửi phản hồi cho khách hàng.",
        );
      }

      function resolveActiveComplaint() {
        const resolution = document.getElementById("admin-complaint-resolution")?.value;
        const note = document.getElementById("admin-complaint-note")?.value.trim();
        const refundAmount = Number(document.getElementById("admin-complaint-refund-amount")?.value);
        if (!note || note.length < 10 || note.length > 1000) {
          showToast("Ghi chú kết luận cần có từ 10 đến 1.000 ký tự.", "warning");
          return;
        }
        if (resolution === "partial_refund" && (!Number.isSafeInteger(refundAmount) || refundAmount <= 0)) {
          showToast("Nhập số tiền hoàn một phần lớn hơn 0.", "warning");
          return;
        }
        return runActiveComplaintAction(
          (id) => apiFetch(`/api/admin/complaints/${encodeURIComponent(id)}/resolve`, {
            method: "POST",
            body: JSON.stringify({
              resolution_type: resolution,
              resolution_note: note,
              ...(resolution === "partial_refund" ? { refund_amount_vnd: refundAmount } : {}),
            }),
          }),
          "Đã lưu quyết định xử lý khiếu nại.",
        );
      }

      function toggleAdminComplaintRefundAmount() {
        const field = document.getElementById("admin-complaint-refund-amount-field");
        const input = document.getElementById("admin-complaint-refund-amount");
        const isPartialRefund = document.getElementById("admin-complaint-resolution")?.value === "partial_refund";
        field?.classList.toggle("hidden", !isPartialRefund);
        if (input) input.required = isPartialRefund;
      }

      function openComplaintModal(orderId, productId) {
        if (!state.user || !state.token || isLocalAuthToken(state.token)) {
          showToast("Gửi khiếu nại cần đăng nhập trực tuyến.", "warning");
          return;
        }
        const item = state.orders
          .find((order) => order.order_id === orderId)
          ?.items.find((orderItem) => orderItem.product_id === productId);
        if (!item || !item.can_complain) {
          showToast(item?.complaint_blocked_reason || "Sản phẩm không đủ điều kiện khiếu nại.", "warning");
          return;
        }
        state.pendingComplaintItem = item;
        state.pendingComplaintFiles = [];
        document.getElementById("complaint-form").reset();
        document.getElementById("complaint-char-count").textContent = "0 / 1000";
        document.getElementById("complaint-form-error").classList.add("hidden");
        document.getElementById("complaint-evidence-preview").replaceChildren();
        const score = item.condition_score == null
          ? "Chưa có thông tin"
          : `${escapeHtml(item.condition_label || "")} ${escapeHtml(item.condition_score)}%`;
        document.getElementById("complaint-product-summary").innerHTML = `
          <div class="rounded-2xl border border-slate-200 bg-sand-50 p-4">
            <div class="flex items-start gap-3">
              <img src="${escapeHtml(normalizeProductImage(item.image_url))}" alt="${escapeHtml(item.title)}" class="h-24 w-20 shrink-0 rounded-xl bg-white object-cover" />
              <div class="min-w-0">
                <h3 class="break-words font-bold text-ink-900">${escapeHtml(item.title)}</h3>
                <p class="mt-1 text-xs text-ink-600">Đơn #${escapeHtml(orderId)} • ${escapeHtml(item.category)}</p>
                <p class="mt-1 text-sm text-ink-700">Màu: ${escapeHtml(item.color)} • Size: ${escapeHtml(item.size)}</p>
                <p class="text-sm text-ink-700">Chất liệu: ${escapeHtml(item.material)}</p>
                <p class="text-sm text-ink-700">Độ mới công bố: ${score}</p>
                <p class="mt-2 whitespace-pre-wrap break-words text-xs text-ink-600">${escapeHtml(item.ai_note || "Không có ghi chú trên tin đăng.")}</p>
              </div>
            </div>
          </div>`;
        document.getElementById("complaint-modal").classList.remove("hidden");
      }

      function closeComplaintModal() {
        if (state.complaintSubmitting) return;
        document.getElementById("complaint-modal").classList.add("hidden");
        document.getElementById("complaint-form").reset();
        document.getElementById("complaint-product-summary").replaceChildren();
        document.getElementById("complaint-evidence-preview").replaceChildren();
        document.getElementById("complaint-form-error").classList.add("hidden");
        state.pendingComplaintItem = null;
        state.pendingComplaintFiles = [];
      }

      function updateComplaintCharCount() {
        const input = document.getElementById("complaint-description");
        document.getElementById("complaint-char-count").textContent =
          `${input.value.length} / 1000`;
      }

      function handleComplaintEvidenceFiles(event) {
        const files = Array.from(event.target.files || []);
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (files.length < 1 || files.length > 4) {
          state.pendingComplaintFiles = [];
          event.target.value = "";
          showToast("Vui lòng chọn từ 1 đến 4 ảnh bằng chứng.", "warning");
          renderComplaintEvidencePreview();
          return;
        }
        const invalid = files.find(
          (file) => !allowedTypes.includes(file.type) || file.size > 3 * 1024 * 1024,
        );
        if (invalid) {
          state.pendingComplaintFiles = [];
          event.target.value = "";
          const reason = !allowedTypes.includes(invalid.type)
            ? "Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP."
            : "Mỗi ảnh bằng chứng không được vượt quá 3 MB.";
          showToast(reason, "warning");
          renderComplaintEvidencePreview();
          return;
        }
        state.pendingComplaintFiles = files;
        renderComplaintEvidencePreview();
      }

      function renderComplaintEvidencePreview() {
        const preview = document.getElementById("complaint-evidence-preview");
        preview.replaceChildren();
        state.pendingComplaintFiles.forEach((file) => {
          const card = document.createElement("div");
          card.className = "overflow-hidden rounded-xl border border-slate-200 bg-white";
          const image = document.createElement("img");
          image.alt = `Ảnh bằng chứng: ${file.name}`;
          image.className = "aspect-square w-full object-cover";
          image.loading = "lazy";
          const caption = document.createElement("p");
          caption.className = "truncate p-2 text-xs text-ink-600";
          caption.textContent = file.name;
          card.append(image, caption);
          preview.append(card);
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === "string") image.src = reader.result;
          };
          reader.onerror = () => {
            showToast(`Không đọc được ảnh ${file.name}.`, "error");
          };
          reader.readAsDataURL(file);
        });
      }

      function readComplaintEvidence(file) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result !== "string") {
              reject(new Error("Không thể đọc ảnh bằng chứng."));
              return;
            }
            resolve(reader.result);
          };
          reader.onerror = () =>
            reject(reader.error || new Error("Không thể đọc ảnh bằng chứng."));
          reader.readAsDataURL(file);
        });
      }

      async function submitComplaint(event) {
        event.preventDefault();
        if (state.complaintSubmitting) return;
        const item = state.pendingComplaintItem;
        const description = document.getElementById("complaint-description").value.trim();
        const errorBox = document.getElementById("complaint-form-error");
        if (!item || !item.can_complain) {
          showToast("Không tìm thấy đơn hàng đủ điều kiện khiếu nại.", "warning");
          return;
        }
        if (isLocalAuthToken(state.token)) {
          showToast("Gửi khiếu nại cần kết nối máy chủ.", "warning");
          return;
        }
        if (description.length < 20 || description.length > 1000) {
          showToast("Mô tả cần có từ 20 đến 1.000 ký tự.", "warning");
          return;
        }
        if (state.pendingComplaintFiles.length < 1 || state.pendingComplaintFiles.length > 4) {
          showToast("Vui lòng đính kèm từ 1 đến 4 ảnh bằng chứng.", "warning");
          return;
        }
        if (!document.getElementById("complaint-confirm").checked) {
          showToast("Vui lòng xác nhận thông tin là đúng sự thật.", "warning");
          return;
        }

        const button = document.getElementById("complaint-submit");
        state.complaintSubmitting = true;
        button.disabled = true;
        button.textContent = "Đang gửi khiếu nại...";
        errorBox.classList.add("hidden");
        try {
          const evidenceImages = await Promise.all(
            state.pendingComplaintFiles.map(readComplaintEvidence),
          );
          const response = await apiFetch("/api/complaints", {
            method: "POST",
            body: JSON.stringify({
              order_id: item.order_id,
              product_id: item.product_id,
              reason_code: document.getElementById("complaint-reason").value,
              description,
              desired_resolution: document.getElementById("complaint-resolution").value,
              evidence_images: evidenceImages,
            }),
          });
          state.complaintSubmitting = false;
          closeComplaintModal();
          showToast(response.message || "Đã gửi khiếu nại.", "success");
          await loadMyOrders();
          state.complaintBadgeLoadedAt = 0;
          await refreshComplaintBadge();
        } catch (error) {
          errorBox.textContent = error.message || "Không gửi được khiếu nại.";
          errorBox.classList.remove("hidden");
          showToast(`Không gửi được khiếu nại: ${errorBox.textContent}`, "error");
        } finally {
          state.complaintSubmitting = false;
          if (button.isConnected) {
            button.disabled = false;
            button.textContent = "Gửi khiếu nại";
          }
        }
      }

      function renderAIOutfits(outfits, source) {
        const grid = document.getElementById("ai-outfits-grid");
        const sourceLabel =
          source === "ai"
            ? "Phối riêng bởi AI"
            : source === "rules_fallback"
              ? "Gợi ý cơ bản"
              : "Đề xuất theo phong cách";
        grid.innerHTML = outfits
          .map(
            (set) => `
        <div class="bg-white rounded-3xl border border-sand-200 p-5 space-y-4 shadow-2xs">
          <div class="flex items-center justify-between gap-2">
            <h4 class="font-bold text-base text-ink-900">${escapeHtml(set.title)}</h4>
            <span class="shrink-0 text-[11px] font-semibold text-eco-700 bg-eco-50 px-2.5 py-1 rounded-full">${sourceLabel}</span>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-2xl bg-sand-50 p-3 border border-sand-200 space-y-2">
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-ink-900 text-white text-[10px] font-bold">${renderUiIcon("check", 16)}Có sẵn trong Tủ đồ</span>
              <img src="${escapeHtml(normalizeProductImage(set.owned.image_url))}" alt="${escapeHtml(set.owned.name)}" loading="lazy" decoding="async" class="w-full h-32 object-cover rounded-xl" />
              <p class="text-xs font-bold text-ink-900 line-clamp-1">${escapeHtml(set.owned.name)}</p>
            </div>
            <div class="rounded-2xl bg-eco-50/40 p-3 border border-eco-200 space-y-2">
              <span class="inline-block px-2 py-0.5 rounded-md bg-eco-600 text-white text-[10px] font-bold">+ Đang bán trên sàn</span>
              <img src="${escapeHtml(normalizeProductImage(set.storeItem.image_url))}" alt="${escapeHtml(set.storeItem.name)}" loading="lazy" decoding="async" class="w-full h-32 object-cover rounded-xl" />
              <p class="text-xs font-bold text-ink-900 line-clamp-1">${escapeHtml(set.storeItem.name)}</p>
              <p class="text-xs font-bold text-eco-700">${formatVND(set.storeItem.price)}</p>
            </div>
          </div>
          <p class="text-xs text-ink-600 leading-relaxed">💡 <strong>Gợi ý phối:</strong> ${escapeHtml(set.tip)}</p>
          <button data-product-id="${escapeHtml(set.storeItem.id)}" onclick="addToCart(this.dataset.productId)" class="w-full py-2.5 rounded-xl bg-ink-900 hover:bg-eco-600 text-white text-xs font-semibold transition">
            + Thêm món còn thiếu vào giỏ (${formatVND(set.storeItem.price)})
          </button>
        </div>
      `,
          )
          .join("");
      }

      let stylistRequestSequence = 0;

      async function generateAIOutfits(notify = false, focusWardrobeId = null) {
        const requestId = ++stylistRequestSequence;
        const vibe = document.getElementById("stylist-vibe").value;
        const occasion = document.getElementById("stylist-occasion").value;
        const budgetInput = document.getElementById("stylist-budget");
        const budgetValue = budgetInput.value.trim();
        const maxPrice = budgetValue ? Number(budgetValue) : null;
        const grid = document.getElementById("ai-outfits-grid");
        const status = document.getElementById("ai-stylist-status");

        if (
          budgetValue &&
          (!Number.isInteger(maxPrice) || maxPrice < 30000 || maxPrice > 100000000)
        ) {
          status.textContent = "Ngân sách cần từ 30.000₫ đến 100.000.000₫.";
          showToast(status.textContent, "warning");
          return;
        }
        if (state.wardrobe.length === 0) {
          state.activeStylistWardrobeId = null;
          grid.replaceChildren();
          status.textContent = "Thêm món đầu tiên vào tủ đồ để bắt đầu phối.";
          return;
        }

        if (focusWardrobeId) {
          state.activeStylistWardrobeId = focusWardrobeId;
        }
        const anchorItem =
          state.wardrobe.find(
            (item) => item.id === state.activeStylistWardrobeId,
          ) || state.wardrobe[0];
        state.activeStylistWardrobeId = anchorItem.id;
        const ownedSourceIds = new Set(
          state.wardrobe.map((item) => item.source_product_id).filter(Boolean),
        );
        const eligibleProducts = state.products.filter(
          (product) =>
            product.seller_id !== state.user?.id &&
            !ownedSourceIds.has(product.id) &&
            (maxPrice === null || product.price <= maxPrice),
        );
        const cacheKey = [
          anchorItem.id,
          vibe,
          occasion,
          maxPrice === null ? "any-budget" : maxPrice,
        ].join("|");
        const cached = state.aiStylistCache.get(cacheKey);
        if (
          !notify &&
          cached &&
          Date.now() - cached.createdAt < 120000
        ) {
          renderAIOutfits(cached.outfits, cached.source);
          status.textContent = cached.message;
          return;
        }

        const styleProfiles = {
          "Minimalist Thanh Lịch": {
            trends: ["Minimalist Thanh Lịch", "Minimalist Cuối Tuần"],
            keywords: ["minimalist", "tối giản", "linen", "trắng ngà", "be cát"],
            categories: ["Váy", "Quần", "Áo khoác", "Áo", "Set & Phụ kiện"],
            note: "bảng màu gọn và phom dáng tối giản",
          },
          "Công Sở Hiện Đại": {
            trends: ["Công Sở Hiện Đại", "Classic Thanh Lịch"],
            keywords: ["công sở", "blazer", "quần tây", "quần âu", "trench"],
            categories: ["Quần", "Áo khoác", "Áo", "Váy", "Set & Phụ kiện"],
            note: "phom gọn gàng, phù hợp phong cách công sở",
          },
          "Dạo Phố Cuối Tuần": {
            trends: [
              "Dạo Phố Cuối Tuần",
              "Casual Cuối Tuần",
              "Streetwear Hiện Đại",
            ],
            keywords: [
              "dạo phố",
              "cuối tuần",
              "casual",
              "streetwear",
              "jeans",
              "denim",
              "áo thun",
              "đồ lười",
            ],
            categories: ["Set & Phụ kiện", "Quần", "Áo", "Áo khoác", "Váy"],
            note: "cách phối thoải mái cho dịp dạo phố",
          },
        };
        const style =
          styleProfiles[vibe] || styleProfiles["Minimalist Thanh Lịch"];
        const getStyleScore = (product) => {
          const trend = (product.trend || "").toLocaleLowerCase("vi");
          const details =
            `${product.name || ""} ${product.color || ""} ${product.material || ""}`.toLocaleLowerCase(
              "vi",
            );
          const matchesTrend = style.trends.some(
            (preferredTrend) =>
              trend === preferredTrend.toLocaleLowerCase("vi"),
          );
          const matchesKeywords = style.keywords.some(
            (keyword) => trend.includes(keyword) || details.includes(keyword),
          );
          const categoryRank = style.categories.indexOf(product.category);
          const categoryScore =
            categoryRank === -1 ? 0 : style.categories.length - categoryRank;
          if (matchesTrend) return 20 + categoryScore;
          if (matchesKeywords) return 10 + categoryScore;
          return categoryScore;
        };
        const usedProductIds = new Set();
        const chooseProduct = () => {
          const available = eligibleProducts.filter(
            (product) => !usedProductIds.has(product.id),
          );
          const complementary = available.filter(
            (product) => product.category !== anchorItem.category,
          );
          const candidates = complementary.length ? complementary : available;
          const selected =
            [...candidates].sort(
              (a, b) => getStyleScore(b) - getStyleScore(a),
            )[0] || null;
          if (selected) usedProductIds.add(selected.id);
          return selected;
        };
        const fallbackOutfits = [chooseProduct(), chooseProduct()]
          .filter(Boolean)
          .map((storeItem, index) => ({
            title: `${vibe} • Set #${index + 1}`,
            owned: anchorItem,
            storeItem,
            tip: `${anchorItem.name} (${anchorItem.color}) phối cùng ${storeItem.name} (${storeItem.color}) tạo ${style.note}${occasion !== "Tự do" ? `, phù hợp dịp ${occasion.toLowerCase()}` : ""}.`,
          }));

        const canRequestAI = state.token && !isLocalAuthToken(state.token);
        if (!eligibleProducts.length && !canRequestAI) {
          renderAIOutfits([], "rules_fallback");
          status.textContent = maxPrice
            ? `Chưa có món đang bán phù hợp trong ngân sách ${formatVND(maxPrice)}.`
            : "Hiện chưa có sản phẩm phù hợp để phối với món đồ này.";
          return;
        }

        renderAIOutfits(fallbackOutfits, "rules_fallback");
        status.textContent = eligibleProducts.length
          ? "Đang nhờ AI phối đồ theo tủ đồ và lựa chọn của bạn…"
          : "Đang kiểm tra sản phẩm phù hợp trong catalog…";

        if (!canRequestAI) {
          status.textContent = eligibleProducts.length
            ? "Đang hiển thị gợi ý cơ bản. Đăng nhập để dùng AI Stylist."
            : "Hiện chưa có sản phẩm phù hợp để phối với món đồ này.";
          return;
        }

        try {
          const query = new URLSearchParams({
            anchor_item_id: anchorItem.id,
            trend: vibe,
            occasion,
          });
          if (maxPrice !== null) query.set("max_price", String(maxPrice));
          const response = await apiFetch(`/api/ai/stylist?${query}`, {
            method: "GET",
          });
          if (requestId !== stylistRequestSequence) return;

          if (response.source === "none" && !response.outfits?.length) {
            renderAIOutfits([], "rules_fallback");
            status.textContent =
              response.message || "Hiện chưa có sản phẩm phù hợp.";
            return;
          }
          if (!Array.isArray(response.outfits)) {
            throw new Error("AI Stylist trả về định dạng gợi ý không hợp lệ.");
          }

          const aiOutfits = response.outfits.map((recommendation, index) => {
            const marketItem = recommendation.recommended_market_item;
            if (!marketItem || !marketItem.id || !recommendation.stylist_tip) {
              return null;
            }
            let storeItem = state.products.find(
              (product) => product.id === marketItem.id,
            );
            if (!storeItem) {
              storeItem = {
                ...marketItem,
                name: marketItem.name || marketItem.title,
                condition_percent:
                  marketItem.condition_percent || marketItem.condition_score,
              };
              state.products.push(storeItem);
            }
            return {
              title: `${vibe} • Set #${index + 1}`,
              owned: anchorItem,
              storeItem,
              tip: recommendation.stylist_tip,
            };
          }).filter(Boolean);

          if (!aiOutfits.length) {
            throw new Error("AI Stylist chưa chọn được sản phẩm hợp lệ.");
          }
          const source =
            response.source === "ai" ? "ai" : "rules_fallback";
          const message =
            response.message ||
            (source === "ai"
              ? "Gợi ý được cá nhân hóa từ tủ đồ và sản phẩm đang bán."
              : "AI tạm thời không khả dụng; đang hiển thị gợi ý cơ bản.");
          renderAIOutfits(aiOutfits, source);
          status.textContent = message;
          state.aiStylistCache.set(cacheKey, {
            createdAt: Date.now(),
            outfits: aiOutfits,
            source,
            message,
          });
          if (notify) {
            showToast(
              source === "ai"
                ? "AI Stylist đã phối set đồ phù hợp với bạn."
                : "AI đang bận; đây là gợi ý cơ bản thay thế.",
              source === "ai" ? "success" : "warning",
            );
          }
        } catch (error) {
          if (requestId !== stylistRequestSequence) return;
          console.warn(
            "AI Stylist request failed; showing rule-based fallback.",
            error.message,
          );
          status.textContent =
            "AI chưa kết nối được; đang dùng gợi ý cơ bản theo phong cách và ngân sách.";
          if (notify) {
            showToast(status.textContent, "warning");
          }
        }
      }

      // =========================================================
      // CART & CHECKOUT (AUTO-SAVES TO DIGITAL WARDROBE)
      // =========================================================
      function addToCart(productId) {
        const prod = state.products.find((p) => p.id === productId);
        if (!prod) return;
        if (state.user && prod.seller_id === state.user.id) {
          showToast("Bạn không thể mua sản phẩm do chính mình đăng bán.", "warning");
          return;
        }
        if (state.cart.some((c) => c.id === productId)) {
          showToast("Sản phẩm này đã có trong giỏ hàng của bạn.", "info");
          toggleCart(true);
          return;
        }
        state.cart.push(prod);
        renderCart();
        showToast(`Đã thêm "${prod.name}" vào giỏ hàng!`, "success");
      }

      function removeFromCart(productId) {
        state.cart = state.cart.filter((c) => c.id !== productId);
        renderCart();
      }

      function toggleCart(open) {
        document
          .getElementById("cart-drawer")
          .classList.toggle("hidden", !open);
        if (open) renderCart();
      }

      function renderCart() {
        document.getElementById("cart-badge").textContent = state.cart.length;
        const container = document.getElementById("cart-items-container");

        if (state.cart.length === 0) {
          container.innerHTML = `<div class="text-center py-12 text-xs text-ink-500">Giỏ hàng của bạn đang trống. Hãy chọn trang phục yêu thích trên gian hàng nhé!</div>`;
        } else {
          container.innerHTML = state.cart
            .map(
              (item) => `
          <div class="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <img src="${escapeHtml(normalizeProductImage(item.image_url))}" alt="${escapeHtml(item.name)}" loading="lazy" decoding="async" class="w-16 h-20 rounded-xl object-cover shrink-0" />
            <div class="flex-1 min-w-0">
              <h4 class="text-xs font-bold text-ink-900 truncate">${escapeHtml(item.name)}</h4>
              <p class="text-[11px] text-ink-500">Size ${escapeHtml(item.size)} • Độ mới ${escapeHtml(item.condition_percent)}%</p>
              <p class="text-sm font-bold text-eco-700 mt-1">${formatVND(item.price)}</p>
            </div>
            <button data-product-id="${escapeHtml(item.id)}" onclick="removeFromCart(this.dataset.productId)" class="text-xs text-rose-500 hover:underline px-2">Xóa</button>
          </div>
        `,
            )
            .join("");
        }

        const subtotal = state.cart.reduce((s, x) => s + x.price, 0);
        const voucherSelect = document.getElementById("cart-voucher-select");
        const selectedVoucher = state.vouchers.find(
          (voucher) => voucher.id === voucherSelect.value,
        );
        const voucherEligible =
          selectedVoucher && subtotal >= Number(selectedVoucher.min_order || 0);
        const discount = voucherEligible
          ? Math.min(subtotal, Number(selectedVoucher.discount_amount || 0))
          : 0;
        const total = Math.max(0, subtotal - discount);
        const voucherStatus = document.getElementById("cart-voucher-status");
        if (voucherStatus) {
          voucherStatus.textContent =
            selectedVoucher && !voucherEligible
              ? `Đơn hàng cần tối thiểu ${formatVND(selectedVoucher.min_order)} để dùng voucher này.`
              : "";
        }

        document.getElementById("cart-subtotal").textContent =
          formatVND(subtotal);
        document.getElementById("cart-discount").textContent =
          `-${formatVND(discount)}`;
        document.getElementById("cart-total").textContent = formatVND(total);
      }

      async function checkoutCart() {
        if (state.cart.length === 0) {
          showToast("Giỏ hàng đang trống!", "warning");
          return;
        }

        const localOnlyItems = state.cart.filter(
          (item) =>
            !String(item.id).startsWith("p-") &&
            !String(item.id).startsWith("api-p-"),
        );
        if (localOnlyItems.length > 0) {
          showToast(
            `Sản phẩm "${localOnlyItems[0].name}" chưa được lưu trên sàn, vui lòng đăng nhập và đăng lại sản phẩm này hoặc chọn sản phẩm có sẵn.`,
            "warning",
          );
          return;
        }

        const recipientName = document
          .getElementById("checkout-recipient")
          .value.trim();
        const phone = document.getElementById("checkout-phone").value.trim();
        const shippingAddress = document
          .getElementById("checkout-address")
          .value.trim();
        const paymentMethod = document.getElementById(
          "checkout-payment-method",
        ).value;

        if (recipientName.length < 2) {
          showToast("Vui lòng nhập họ tên người nhận.", "warning");
          return;
        }
        if (phone.length < 8) {
          showToast("Vui lòng nhập số điện thoại Việt Nam hợp lệ.", "warning");
          return;
        }
        const normalizedPhone = phone
          .replace(/[\s().-]/g, "")
          .replace(/^\+84/, "0");
        if (!/^0\d{9}$/.test(normalizedPhone)) {
          showToast("Số điện thoại cần đúng 10 chữ số Việt Nam.", "warning");
          return;
        }
        if (shippingAddress.length < 10) {
          showToast("Vui lòng nhập địa chỉ nhận hàng đầy đủ.", "warning");
          return;
        }

        const voucherSelect = document.getElementById("cart-voucher-select");
        const voucherId = voucherSelect.value || null;
        const selectedVoucher = state.vouchers.find(
          (voucher) => voucher.id === voucherId,
        );
        const subtotal = state.cart.reduce((sum, item) => sum + item.price, 0);
        if (
          selectedVoucher &&
          subtotal < Number(selectedVoucher.min_order || 0)
        ) {
          showToast("Đơn hàng chưa đạt giá trị tối thiểu để dùng voucher.", "warning");
          return;
        }
        const checkoutButton = document.getElementById("checkout-submit-btn");
        if (checkoutButton.disabled) return;
        const originalButtonText = checkoutButton.textContent;
        checkoutButton.disabled = true;
        checkoutButton.textContent = "Đang tạo đơn...";
        let checkoutResult;
        try {
          checkoutResult = await apiFetch("/api/orders/checkout", {
            method: "POST",
            body: JSON.stringify({
              product_ids: state.cart.map((c) => c.id),
              voucher_id: voucherId,
              recipient_name: recipientName,
              phone: normalizedPhone,
              shipping_address: shippingAddress,
              payment_method: paymentMethod,
            }),
          });
          await syncFromBackend(false);
        } catch (err) {
          showToast(`Không thể tạo đơn hàng: ${err.message}`, "error");
          return;
        } finally {
          checkoutButton.disabled = false;
          checkoutButton.textContent = originalButtonText;
        }

        state.cart = [];
        toggleCart(false);
        refreshAllUI();
        switchTab("orders");
        await loadMyOrders();
        showToast(checkoutResult.message || "Đơn hàng đã được tạo.", "success");
        if (checkoutResult.order_status === "pending_payment") {
          openSimulatedPayment(checkoutResult.order_id);
        }
      }

      // =========================================================
      // FEATURE 6: GREEN POINTS, VOUCHERS & CHARITY DONATIONS
      // =========================================================
      function getPoints() {
        return state.user
          ? state.user.points
          : Number(localStorage.getItem("reloop_guest_points")) || 350;
      }

      function addGreenPoints(delta) {
        if (state.user) {
          state.user.points = Math.max(0, (state.user.points || 0) + delta);
        } else {
          const cur = getPoints();
          localStorage.setItem(
            "reloop_guest_points",
            String(Math.max(0, cur + delta)),
          );
        }
        refreshPointsDisplay();
      }

      function refreshPointsDisplay() {
        const pts = getPoints();
        document.getElementById("header-points").textContent = pts;
        document.getElementById("mobile-points").textContent = pts;
        document.getElementById("green-page-points").textContent = pts;
      }

      function formatImpactNumber(value, unit) {
        const numeric = Number(value);
        if (!Number.isFinite(numeric) || numeric < 0) return "—";
        const rounded =
          unit === "co2"
            ? Math.round(numeric * 10) / 10
            : unit === "mass"
              ? Math.round(numeric * 100) / 100
              : unit === "water"
                ? Math.round(numeric / 10) * 10
                : Math.round(numeric);
        return new Intl.NumberFormat("vi-VN", {
          minimumFractionDigits: unit === "co2" ? 1 : unit === "mass" ? 2 : 0,
          maximumFractionDigits: unit === "co2" ? 1 : unit === "mass" ? 2 : 0,
        }).format(rounded);
      }

      function isValidImpactSummary(impact) {
        if (
          !impact ||
          !Number.isSafeInteger(impact.items_reused) ||
          impact.items_reused < 0 ||
          impact.is_estimate !== true ||
          typeof impact.methodology_version !== "string" ||
          typeof impact.calculated_at !== "string" ||
          !Number.isFinite(Date.parse(impact.calculated_at)) ||
          !Array.isArray(impact.by_category)
        ) {
          return false;
        }
        return ["co2e_avoided_kg", "water_avoided_l"].every((metric) => {
          const value = impact[metric];
          return typeof value === "number" && Number.isFinite(value) && value >= 0;
        });
      }

      function formatImpactValue(value, unit) {
        if (!Number.isFinite(Number(value))) return "—";
        return formatImpactNumber(value, unit);
      }

      function renderPlatformImpactSummary() {
        const element = document.getElementById("hero-impact-summary");
        const introCo2 = document.getElementById("intro-impact-co2");
        const introWater = document.getElementById("intro-impact-water");
        if (!element) return;
        if (state.platformImpactError) {
          element.textContent =
            "Chưa tải được số liệu toàn sàn. Hãy xem lại sau.";
          if (introCo2) introCo2.textContent = "Chưa tải được";
          if (introWater) introWater.textContent = "Chưa tải được";
          return;
        }
        if (!state.platformImpact) {
          element.textContent = "Đang tải số liệu ước tính…";
          if (introCo2) introCo2.textContent = "Đang tải…";
          if (introWater) introWater.textContent = "Đang tải…";
          return;
        }
        const impact = state.platformImpact;
        if (introCo2) {
          introCo2.textContent = `${formatImpactValue(impact.co2e_avoided_kg, "co2")} kg`;
        }
        if (introWater) {
          introWater.textContent = `${formatImpactValue(impact.water_avoided_l, "water")} L`;
        }
        element.innerHTML = `
          <span class="impact-estimate-label">Ước tính CO₂e</span>
          <strong>${formatImpactValue(impact.co2e_avoided_kg, "co2")}</strong> kg
          <span class="impact-estimate-label ml-1">Ước tính dấu chân nước</span>
          <strong>${formatImpactValue(impact.water_avoided_l, "water")}</strong> L
          <span class="block mt-1">${formatImpactNumber(impact.items_reused, "count")} món trong đơn hoàn tất được tính là đã tái sử dụng.</span>
        `;
      }

      async function loadPlatformImpact(force = false) {
        if (state.platformImpactPromise) return state.platformImpactPromise;
        if (
          !force &&
          state.platformImpact &&
          Date.now() - state.platformImpactLoadedAt < 60000
        ) {
          renderPlatformImpactSummary();
          return state.platformImpact;
        }
        state.platformImpact = null;
        state.platformImpactError = null;
        renderPlatformImpactSummary();
        state.platformImpactPromise = (async () => {
          try {
            const result = await apiFetch("/api/impact/platform");
            if (!isValidImpactSummary(result)) {
              throw new Error("Dữ liệu tác động toàn sàn không hợp lệ.");
            }
            state.platformImpact = result;
            state.platformImpactLoadedAt = Date.now();
            state.platformImpactError = null;
            return result;
          } catch (error) {
            state.platformImpact = null;
            state.platformImpactError =
              error.message || "Không tải được số liệu tác động toàn sàn.";
            throw error;
          } finally {
            state.platformImpactPromise = null;
            renderPlatformImpactSummary();
          }
        })();
        return state.platformImpactPromise;
      }

      function invalidateImpactState() {
        state.impactRequestId += 1;
        state.impactData = null;
        state.impactSource = null;
        state.impactError = null;
        state.impactLoadedAt = 0;
        state.impactLoading = false;
        renderImpactDashboard();
      }

      function renderImpactDashboard() {
        const content = document.getElementById("impact-dashboard-content");
        if (!content) return;
        const title = document.getElementById("impact-dashboard-title");
        const retryButton = document.getElementById("impact-retry-button");
        const isOnlineUser =
          Boolean(state.user && state.token) &&
          !isLocalAuthToken(state.token);
        const isPersonal = isOnlineUser && state.impactSource === "personal";
        title.textContent = isPersonal
          ? "Tác động môi trường của bạn"
          : "Ước tính tác động toàn sàn";
        if (state.impactLoading) {
          retryButton.classList.add("hidden");
          content.setAttribute("aria-busy", "true");
          content.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3" aria-label="Đang tải số liệu tác động">
              <div class="impact-skeleton"></div>
              <div class="impact-skeleton"></div>
              <div class="impact-skeleton"></div>
            </div>
          `;
          return;
        }
        if (state.impactError) {
          retryButton.classList.remove("hidden");
          content.setAttribute("aria-busy", "false");
          content.innerHTML = `
            <div class="rounded-2xl border border-sand-200 bg-sand-50 p-5 text-sm text-ink-700" role="alert">
              ${escapeHtml(state.impactError)}
            </div>
          `;
          return;
        }
        const impact = state.impactData;
        if (!impact || !isValidImpactSummary(impact)) {
          retryButton.classList.add("hidden");
          content.setAttribute("aria-busy", "false");
          content.innerHTML =
            '<p class="text-sm text-ink-600">Chưa có số liệu để hiển thị.</p>';
          return;
        }
        retryButton.classList.add("hidden");
        content.setAttribute("aria-busy", "false");
        const count = formatImpactNumber(impact.items_reused, "count");
        const categoryRows = impact.by_category.length
          ? impact.by_category
              .map((item) => {
                if (
                  !item ||
                  typeof item.category !== "string" ||
                  !Number.isSafeInteger(item.items_reused) ||
                  item.items_reused < 0 ||
                  !isValidImpactSummary({
                    ...impact,
                    items_reused: item.items_reused,
                    by_category: [],
                    co2e_avoided_kg: item.co2e_avoided_kg,
                    water_avoided_l: item.water_avoided_l,
                  })
                ) {
                  return "";
                }
                return `
                  <div class="grid grid-cols-1 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2 sm:items-center border-t border-sand-200 py-3 text-sm">
                    <span class="font-semibold text-ink-900">${escapeHtml(item.category)} · ${formatImpactNumber(item.items_reused, "count")} món</span>
                    <span class="text-ink-700"><span class="impact-estimate-label">Ước tính CO₂e</span> ${formatImpactValue(item.co2e_avoided_kg, "co2")} kg</span>
                    <span class="text-ink-700"><span class="impact-estimate-label">Ước tính nước</span> ${formatImpactValue(item.water_avoided_l, "water")} L</span>
                  </div>
                `;
              })
              .filter(Boolean)
              .join("")
          : '<p class="border-t border-sand-200 pt-3 text-sm text-ink-500">Chưa có món nào trong đơn hoàn tất.</p>';
        const accountNotice = isPersonal && state.user.emailVerified === false
          ? '<p class="rounded-xl bg-sand-50 p-3 text-sm text-ink-700">Email tài khoản chưa được xác minh. Số liệu vẫn được tính từ các đơn hoàn tất đã lưu.</p>'
          : "";
        const guestNotice = !isPersonal
          ? `
            <div class="rounded-2xl border border-eco-200 bg-eco-50 p-4 text-sm text-ink-700">
              Đây là số liệu ước tính toàn sàn. <button type="button" onclick="openAuthModal('login')" class="font-bold text-eco-700 underline underline-offset-2">Đăng nhập để xem bảng cá nhân.</button>
            </div>
          `
          : "";
        const emptyNotice =
          isPersonal && impact.items_reused === 0
            ? `
              <div class="rounded-2xl border border-sand-200 bg-sand-50 p-4 text-sm leading-relaxed text-ink-700">
                Chưa có đơn hàng hoàn tất được tính cho tài khoản này. Khi đơn được giao và chuyển sang trạng thái hoàn tất, món hàng sẽ xuất hiện tại đây.
              </div>
            `
            : "";
        content.innerHTML = `
          <div class="space-y-4">
            ${accountNotice}
            ${guestNotice}
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <article class="impact-card p-4 sm:p-5">
                <p class="text-xs font-semibold text-ink-500">Món trong đơn hoàn tất</p>
                <p class="mt-2 text-2xl sm:text-3xl font-bold text-ink-900">${count}</p>
                <p class="mt-1 text-xs text-ink-600">Được tính là đã tái sử dụng</p>
              </article>
              <article class="impact-card fx-card p-4 sm:p-5">
                <div class="fx fx-smoke" aria-hidden="true">
                  <i class="puff p1"></i>
                  <i class="puff p2"></i>
                  <i class="puff p3"></i>
                </div>
                <div class="impact-fx-content">
                  <p class="text-xs font-semibold text-ink-500">CO₂ tương ứng tránh được</p>
                  <p class="mt-2 flex flex-wrap items-center gap-2 text-xl sm:text-2xl font-bold text-ink-900">
                    <span class="impact-estimate-label">Ước tính</span>
                    <span>${formatImpactValue(impact.co2e_avoided_kg, "co2")} kg CO₂e</span>
                  </p>
                  <p class="mt-1 text-xs text-ink-600">Một ước tính tham chiếu theo mô hình; không phải số đo riêng cho từng món.</p>
                </div>
              </article>
              <article class="impact-card fx-card p-4 sm:p-5">
                <div class="fx fx-water" aria-hidden="true">
                  <i class="wave w1"></i>
                  <i class="wave w2"></i>
                  <div class="shade"></div>
                </div>
                <div class="impact-fx-content">
                  <p class="text-xs font-semibold text-ink-500">Dấu chân nước tương ứng tránh được</p>
                  <p class="mt-2 flex flex-wrap items-center gap-2 text-xl sm:text-2xl font-bold text-ink-900">
                    <span class="impact-estimate-label">Ước tính</span>
                    <span>${formatImpactValue(impact.water_avoided_l, "water")} L</span>
                  </p>
                  <p class="mt-1 text-xs text-ink-600">Một ước tính tham chiếu theo mô hình; không phải số đo riêng cho từng món.</p>
                </div>
              </article>
            </div>
            ${emptyNotice}
            <div class="rounded-2xl border border-sand-200 p-4 sm:p-5">
              <h4 class="font-bold text-ink-900">Ước tính theo danh mục</h4>
              <p class="mb-2 mt-1 text-xs text-ink-500">Số liệu là một ước tính tham chiếu; khối lượng từng món không được cân riêng.</p>
              <div class="mt-3">${categoryRows}</div>
            </div>
            <p class="text-sm leading-relaxed text-ink-600">
              Mỗi món được dùng thêm một vòng đời có thể giảm nhu cầu sản xuất đồ mới, nhưng giao dịch hoàn tất không chứng minh chắc chắn việc mua mới đã được thay thế.
              <button type="button" onclick="openImpactMethodologyModal()" class="font-bold text-eco-700 underline underline-offset-2">Xem giả định và giới hạn của cách tính.</button>
            </p>
            <p class="text-[11px] text-ink-500">Phương pháp ${escapeHtml(impact.methodology_version)} · cập nhật ${escapeHtml(new Date(impact.calculated_at).toLocaleString("vi-VN"))}</p>
          </div>
        `;
      }

      async function loadImpactData(force = false) {
        const now = Date.now();
        if (
          !force &&
          state.impactData &&
          Date.now() - state.impactLoadedAt < 60000
        ) {
          renderImpactDashboard();
          return state.impactData;
        }
        const requestId = ++state.impactRequestId;
        state.impactData = null;
        state.impactSource = null;
        state.impactError = null;
        state.impactLoading = true;
        renderImpactDashboard();
        const isOnlineUser =
          Boolean(state.user && state.token) &&
          !isLocalAuthToken(state.token);
        try {
          let result;
          let source;
          if (isOnlineUser) {
            result = await apiFetch("/api/impact/me");
            source = "personal";
          } else {
            result = await loadPlatformImpact(force);
            source = "platform";
          }
          if (requestId !== state.impactRequestId) return null;
          if (!isValidImpactSummary(result)) {
            throw new Error("Máy chủ trả về số liệu tác động không hợp lệ.");
          }
          state.impactData = result;
          state.impactSource = source;
          state.impactLoadedAt = Date.now();
          state.impactError = null;
          return result;
        } catch (error) {
          if (requestId !== state.impactRequestId) return null;
          state.impactData = null;
          state.impactSource = null;
          state.impactError =
            error.message || "Không tải được số liệu tác động.";
          return null;
        } finally {
          if (requestId === state.impactRequestId) {
            state.impactLoading = false;
            renderImpactDashboard();
          }
        }
      }

      function renderImpactMethodology(methodology) {
        const content = document.getElementById("impact-methodology-content");
        const categoryMass = methodology.category_mass_kg || {};
        const reference = methodology.reference_assumptions || {};
        const production = methodology.production_impact_per_kg || {};
        const categories = Object.entries(categoryMass)
          .map(
            ([category, mass]) => `
              <tr class="border-t border-sand-200">
                <th scope="row" class="py-2 pr-3 text-left font-semibold text-ink-800">${escapeHtml(category)}</th>
                <td class="py-2 text-right text-ink-700"><span class="impact-estimate-label">Giả định</span> ${formatImpactNumber(mass, "mass")} kg/món</td>
              </tr>
            `,
          )
          .join("");
        const sources = Array.isArray(methodology.sources)
          ? methodology.sources
              .map((source) => {
                const title = escapeHtml(source.name || "Nguồn tham khảo");
                const url =
                  typeof source.url === "string" &&
                  source.url.startsWith("https://")
                    ? `<a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer" class="font-semibold text-eco-700 underline underline-offset-2">${title}</a>`
                    : title;
                return `<li class="leading-relaxed">${url} (${escapeHtml(source.year)}): ${escapeHtml(source.used_for || "")}</li>`;
              })
              .join("")
          : "";
        const assumptions = Array.isArray(methodology.assumptions)
          ? methodology.assumptions
              .map((item) => `<li>${escapeHtml(item)}</li>`)
              .join("")
          : "";
        const limits = Array.isArray(methodology.limits)
          ? methodology.limits
              .map((item) => `<li>${escapeHtml(item)}</li>`)
              .join("")
          : "";
        content.innerHTML = `
          <div class="space-y-5 text-sm leading-relaxed text-ink-700">
            <p class="rounded-2xl bg-sand-50 p-4">
              <strong>Phương pháp ${escapeHtml(methodology.methodology_version || "không xác định")}.</strong>
              Đây là mô hình ước tính; kết quả không phải số đo trực tiếp.
            </p>
            <div>
              <h3 class="font-bold text-ink-900">Công thức</h3>
              <p class="mt-1">Tác động ước tính tránh được = tác động sản xuất mới × tỷ lệ thay thế − tác động phát sinh thêm cho vận chuyển, làm sạch và kiểm định. Giá trị âm được hiển thị là 0, không báo cáo như lợi ích tránh được.</p>
              <p class="mt-2"><span class="impact-estimate-label">Ước tính theo nguồn nền</span> Mỗi kg quần áo: ${formatImpactNumber(production.co2e_kg, "co2")} kg CO₂e và ${formatImpactNumber(production.water_l, "water")} L dấu chân nước.</p>
            </div>
            <div>
              <h3 class="font-bold text-ink-900">Khối lượng đại diện theo danh mục</h3>
              <p class="mb-2 text-xs text-ink-500">Các khối lượng này là giả định của dự án, không phải số liệu nguồn hay cân từng sản phẩm.</p>
              <div class="overflow-x-auto">
                <table class="w-full min-w-[300px]"><tbody>${categories}</tbody></table>
              </div>
            </div>
            <div>
              <h3 class="font-bold text-ink-900">Giả định tham chiếu duy nhất</h3>
              <p class="mb-2 text-xs text-ink-500">Để tránh khoảng thấp–trung bình–cao, hệ thống dùng một điểm tham chiếu. Đây là giả định của dự án, không phải tỷ lệ đo được trên RE:LOOP hoặc kết quả chính xác cho từng đơn.</p>
              <div class="overflow-x-auto">
                <table class="w-full min-w-[300px] text-xs sm:text-sm">
                  <tbody>
                    <tr class="border-t border-sand-200"><th scope="row" class="py-2 pr-3 text-left font-semibold text-ink-800">Tỷ lệ thay thế đồ mới</th><td class="py-2 text-right text-ink-700"><span class="impact-estimate-label">Giả định dự án</span> ${formatImpactNumber(Number(reference.replacement_rate) * 100, "count")}%</td></tr>
                    <tr class="border-t border-sand-200"><th scope="row" class="py-2 pr-3 text-left font-semibold text-ink-800">Tác động phát sinh CO₂e</th><td class="py-2 text-right text-ink-700"><span class="impact-estimate-label">Giả định dự án</span> ${formatImpactNumber(reference.additional_co2e_kg, "co2")} kg/món</td></tr>
                    <tr class="border-t border-sand-200"><th scope="row" class="py-2 pr-3 text-left font-semibold text-ink-800">Tác động phát sinh nước</th><td class="py-2 text-right text-ink-700"><span class="impact-estimate-label">Giả định dự án</span> ${formatImpactNumber(reference.additional_water_l, "water")} L/món</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <h3 class="font-bold text-ink-900">Nguồn tham khảo</h3>
              <ul class="mt-2 list-disc space-y-2 pl-5">${sources}</ul>
            </div>
            <div>
              <h3 class="font-bold text-ink-900">Giả định và giới hạn</h3>
              <ul class="mt-2 list-disc space-y-2 pl-5">${assumptions}${limits}</ul>
            </div>
          </div>
        `;
      }

      async function openImpactMethodologyModal() {
        const modal = document.getElementById("impact-methodology-modal");
        const content = document.getElementById("impact-methodology-content");
        modal.classList.remove("hidden");
        content.innerHTML =
          '<p class="text-sm text-ink-600">Đang tải phương pháp và nguồn tham khảo…</p>';
        try {
          const response = await apiFetch("/api/impact/methodology");
          if (
            !response ||
            typeof response.methodology_version !== "string" ||
            !response.reference_assumptions ||
            !Array.isArray(response.sources)
          ) {
            throw new Error("Máy chủ trả về phương pháp không hợp lệ.");
          }
          renderImpactMethodology(response);
        } catch (error) {
          content.innerHTML = `
            <div class="rounded-xl bg-sand-50 p-4 text-sm text-ink-700" role="alert">
              Không tải được cách tính: ${escapeHtml(error.message)}
              <button type="button" onclick="openImpactMethodologyModal()" class="ml-1 font-bold text-eco-700 underline">Thử lại</button>
            </div>
          `;
        }
      }

      function closeImpactMethodologyModal() {
        document
          .getElementById("impact-methodology-modal")
          .classList.add("hidden");
      }

      async function redeemVoucher(costPoints, amountVND) {
        if (!state.token || isLocalAuthToken(state.token)) {
          showToast("Vui lòng đăng nhập tài khoản trực tuyến để đổi voucher.", "warning");
          return;
        }
        const buttons = [...document.querySelectorAll(".redeem-voucher-button")];
        buttons.forEach((button) => (button.disabled = true));
        try {
          const result = await apiFetch("/api/points/redeem-voucher", {
            method: "POST",
            body: JSON.stringify({
              points_cost: costPoints,
              discount_amount: amountVND,
              code_prefix: "RELOOP",
            }),
          });
          if (!result.voucher || !result.voucher.id) {
            throw new Error("Máy chủ chưa trả về voucher hợp lệ.");
          }
          state.user.points = result.green_points;
          state.vouchers.push(result.voucher);
          updateVoucherDropdown();
          renderGreenSection();
          refreshPointsDisplay();
          showToast(result.message, "success");
        } catch (error) {
          showToast(`Không thể đổi voucher: ${error.message}`, "error");
        } finally {
          buttons.forEach((button) => (button.disabled = false));
        }
      }

      function updateVoucherDropdown() {
        const sel = document.getElementById("cart-voucher-select");
        if (!sel) return;
        const selectedId = sel.value;
        sel.innerHTML =
          `<option value="">-- Không dùng mã giảm giá --</option>` +
          state.vouchers
            .map(
              (v) =>
                `<option value="${escapeHtml(v.id)}">${escapeHtml(v.code)} (-${formatVND(v.discount_amount)}) · Đơn từ ${formatVND(v.min_order)}</option>`,
            )
            .join("");
        if (state.vouchers.some((voucher) => voucher.id === selectedId)) {
          sel.value = selectedId;
        }
      }

      async function donateToCharity(projectId) {
        const cost = 100;
        if (!state.token || isLocalAuthToken(state.token)) {
          showToast("Vui lòng đăng nhập tài khoản trực tuyến để quyên góp.", "warning");
          return;
        }
        const buttons = [...document.querySelectorAll(".charity-donate-button")];
        buttons.forEach((button) => (button.disabled = true));
        try {
          const result = await apiFetch("/api/charity/donate", {
            method: "POST",
            body: JSON.stringify({
              project_id: projectId,
              points_to_donate: cost,
            }),
          });
          const project = state.charityProjects.find((item) => item.id === result.project_id);
          if (!project || !Number.isFinite(result.raised_vnd)) {
            throw new Error("Máy chủ chưa trả về số liệu quỹ hợp lệ.");
          }
          state.user.points = result.green_points;
          project.raised = result.raised_vnd;
          renderGreenSection();
          showToast(result.message, "success");
        } catch (error) {
          showToast(`Không thể quyên góp: ${error.message}`, "error");
        } finally {
          buttons.forEach((button) => (button.disabled = false));
        }
      }

      function renderGreenSection() {
        renderImpactDashboard();
        refreshPointsDisplay();
        updateVoucherDropdown();
        document.getElementById("my-vouchers-count").textContent =
          state.vouchers.length;
        const vList = document.getElementById("my-vouchers-list");
        vList.innerHTML =
          state.vouchers.length === 0
            ? `<p class="text-ink-400">Chưa có mã giảm giá nào. Hãy đổi điểm bên trên nhé!</p>`
            : state.vouchers
                .map(
                  (v) =>
                    `<div class="px-3 py-2 rounded-xl bg-eco-50 border border-eco-200 text-eco-800 font-semibold flex justify-between"><span class="inline-flex items-center gap-2">${renderUiIcon("ticket", 16)}${escapeHtml(v.code)}</span><span>-${formatVND(v.discount_amount)}</span></div>`,
                )
                .join("");

        const cList = document.getElementById("charity-projects-list");
        if (state.charityProjectsError) {
          cList.innerHTML = `<p class="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">${escapeHtml(state.charityProjectsError)}</p>`;
          return;
        }
        if (!state.charityProjects.length) {
          cList.innerHTML = `<p class="text-sm text-ink-500">Hiện chưa có dự án quỹ nào.</p>`;
          return;
        }
        cList.innerHTML = state.charityProjects
          .map((p) => {
            const pct = Math.min(100, Math.round((p.raised / p.goal) * 100));
            return `
          <div class="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 class="font-bold text-base text-ink-900">${escapeHtml(p.title)}</h4>
                <p class="text-xs text-ink-600 mt-0.5">${escapeHtml(p.desc)}</p>
              </div>
              <button onclick="donateToCharity(this.dataset.projectId)" data-project-id="${escapeHtml(p.id)}" class="btn btn-primary charity-donate-button px-4 py-2 text-xs shrink-0 transition">
                ${renderUiIcon("leaf", 16)} Góp 100 ĐX (25.000đ)
              </button>
            </div>
            <div class="space-y-1">
              <div class="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div class="charity-progress-fill h-full bg-eco-500 rounded-full" style="width: ${pct}%"></div>
              </div>
              <div class="flex justify-between text-[11px] text-ink-500">
                <span>Đã quyên góp: <strong class="text-eco-700">${formatVND(p.raised)}</strong></span>
                <span>Mục tiêu: ${formatVND(p.goal)} (${pct}%)</span>
              </div>
            </div>
          </div>
        `;
          })
          .join("");
      }

      async function openCertificateModal() {
        document.getElementById("cert-user-name").textContent = state.user
          ? state.user.name
          : "Thành viên RE:LOOP";
        const modal = document.getElementById("certificate-modal");
        const co2 = document.getElementById("cert-co2");
        const water = document.getElementById("cert-water");
        const copy = document.getElementById("cert-impact-copy");
        const printButton = document.getElementById("cert-print-button");
        modal.classList.remove("hidden");
        co2.textContent = "đang tải số liệu";
        water.textContent = "đang tải số liệu";
        const isOnlineUser =
          Boolean(state.user && state.token) &&
          !isLocalAuthToken(state.token);
        printButton.disabled = !isOnlineUser;
        if (!isOnlineUser) {
          copy.firstChild.textContent =
            "Chứng nhận cá nhân chỉ có thể hiển thị sau khi bạn đăng nhập. ";
          co2.textContent = "—";
          water.textContent = "—";
          return;
        }
        copy.firstChild.textContent =
          "Theo các đơn hàng hoàn tất trên RE:LOOP, đóng góp của bạn tương ứng với ";
        const impact = await loadImpactData(true);
        if (
          !impact ||
          state.impactSource !== "personal" ||
          !isValidImpactSummary(impact)
        ) {
          co2.textContent = "chưa tải được số liệu";
          water.textContent = "chưa tải được số liệu";
          return;
        }
        co2.textContent = `khoảng ${formatImpactNumber(impact.co2e_avoided_kg, "co2")} kg CO₂e`;
        water.textContent = `khoảng ${formatImpactNumber(impact.water_avoided_l, "water")} L dấu chân nước`;
        printButton.disabled = false;
      }

      // =========================================================
      // FEATURE 2: AI CUSTOMER SUPPORT CHATBOT
      // =========================================================
      function toggleChat(force) {
        const win = document.getElementById("ai-chat-window");
        if (typeof force === "boolean") {
          win.classList.toggle("hidden", !force);
        } else {
          win.classList.toggle("hidden");
        }
      }

      function appendChatBubble(text, sender = "ai") {
        const box = document.getElementById("chat-messages");
        const div = document.createElement("div");
        if (sender === "user") {
          div.className =
            "ml-auto max-w-[85%] bg-eco-600 text-white p-3 rounded-2xl rounded-tr-none shadow-2xs";
          div.textContent = text;
        } else {
          div.className =
            "max-w-[90%] bg-white border border-slate-200 text-ink-800 p-3 rounded-2xl rounded-tl-none shadow-2xs leading-relaxed whitespace-pre-wrap";
          div.textContent = text;
        }
        box.appendChild(div);
        box.scrollTop = box.scrollHeight;
      }

      function appendChatTypingIndicator() {
        const box = document.getElementById("chat-messages");
        const indicator = document.createElement("div");
        indicator.className =
          "chat-typing-indicator max-w-[90%] bg-white border border-slate-200 text-ink-800 p-3 rounded-2xl rounded-tl-none shadow-2xs";
        indicator.setAttribute("role", "status");
        indicator.setAttribute("aria-label", "AI đang soạn câu trả lời");

        const dots = document.createElement("span");
        dots.className = "typing-indicator-dots";
        dots.setAttribute("aria-hidden", "true");
        for (let index = 0; index < 3; index += 1) {
          dots.appendChild(document.createElement("span"));
        }

        indicator.appendChild(dots);
        box.appendChild(indicator);
        box.scrollTop = box.scrollHeight;
        return indicator;
      }

      async function askQuickQuestion(question) {
        toggleChat(true);
        appendChatBubble(question, "user");
        await sendChatToAI(question);
      }

      async function handleChatSubmit(e) {
        e.preventDefault();
        const input = document.getElementById("chat-input");
        const q = input.value.trim();
        if (!q) return;
        input.value = "";
        appendChatBubble(q, "user");
        await sendChatToAI(q);
      }

      async function sendChatToAI(message) {
        const typingIndicator = appendChatTypingIndicator();
        try {
          const res = await apiFetch("/api/ai/chat", {
            method: "POST",
            body: JSON.stringify({
              question: message,
              product_id: state.activeContextProductId,
              history: state.chatHistory.slice(-8),
            }),
          });
          if (typeof res.reply !== "string" || !res.reply.trim()) {
            throw new Error("AI không trả về câu trả lời hợp lệ.");
          }
          appendChatBubble(res.reply, "ai");
          state.chatHistory.push(
            { role: "user", content: message },
            { role: "assistant", content: res.reply },
          );
          state.chatHistory = state.chatHistory.slice(-8);
        } catch (error) {
          appendChatBubble(
            `Không thể nhận câu trả lời từ AI: ${error.message}`,
            "ai",
          );
        } finally {
          typingIndicator.remove();
        }
      }

      // =========================================================
      // NAVIGATION & UI HELPERS
      // =========================================================
      const appTabPaths = Object.freeze({
        intro: "/",
        store: "/kham-pha",
        sell: "/dang-ban",
        wardrobe: "/tu-do",
        orders: "/damua",
        complaints: "/khieu-nai",
        seller: "/don-ban",
        messages: "/tin-nhan",
        green: "/diem-xanh",
        "admin-users": "/quan-tri/nguoi-dung",
      });

      function appPathFor(tabName, orderId = null) {
        if (tabName === "orders" && orderId) {
          return `${appTabPaths.orders}/${encodeURIComponent(orderId)}`;
        }
        return appTabPaths[tabName] || appTabPaths.intro;
      }

      function updateAppPath(tabName, orderId = null, historyMode = "push") {
        if (historyMode === "none") return;
        const path = appPathFor(tabName, orderId);
        if (window.location.pathname === path && !window.location.search && !window.location.hash) return;
        const method = historyMode === "replace" ? "replaceState" : "pushState";
        window.history[method]({ tab: tabName, orderId }, "", path);
      }

      function updateOrderLocation(orderId, historyMode = "push") {
        if (historyMode === "none") return;
        if (
          !orderId &&
          window.location.pathname === appTabPaths.orders &&
          !window.location.search &&
          !window.location.hash
        ) return;
        const url = orderId
          ? `#/orders/${encodeURIComponent(orderId)}`
          : appTabPaths.orders;
        if (window.location.hash === url) return;
        const method = historyMode === "replace" ? "replaceState" : "pushState";
        window.history[method](
          { tab: "orders", orderId: orderId || null },
          "",
          url,
        );
      }

      function routeFromPath(pathname) {
        const normalizedPath = pathname.replace(/\/+$/, "") || "/";
        if (normalizedPath === appTabPaths.orders) {
          return { tab: "orders", orderId: null };
        }
        const orderMatch = normalizedPath.match(/^\/damua\/([^/]+)$/);
        if (orderMatch) {
          try {
            return { tab: "orders", orderId: decodeURIComponent(orderMatch[1]) };
          } catch {
            return null;
          }
        }
        const route = Object.entries(appTabPaths).find(([, path]) => path === normalizedPath);
        return route ? { tab: route[0], orderId: null } : null;
      }

      function switchTab(tabName, options = {}) {
        if (tabName === "admin-users" && !checkIsAdmin(state.user)) {
          showToast(
            "Chức năng này chỉ dành cho tài khoản Quản trị viên.",
            "warning",
          );
          return;
        }
        if (tabName === "messages" && (!state.user || !state.token)) {
          showToast("Vui lòng đăng nhập để sử dụng hộp thư.", "info");
          openAuthModal("login");
          return;
        }
        if (tabName === "messages" && isLocalAuthToken(state.token)) {
          showToast(
            "Hộp thư cần kết nối máy chủ. Vui lòng đăng nhập lại khi dịch vụ trực tuyến.",
            "warning",
          );
          return;
        }
        if (tabName === "complaints" && (!state.user || !state.token)) {
          showToast("Vui lòng đăng nhập để xem và gửi khiếu nại.", "info");
          openAuthModal("login");
          return;
        }
        if (tabName === "complaints") closeComplaintDetail();
        document.body.classList.toggle(
          "orders-page-hidden",
          tabName !== "orders" || document.hidden,
        );
        state.selectedOrderId =
          tabName === "orders" ? options.orderId || null : null;
        if (tabName === "orders") {
          updateOrderLocation(
            state.selectedOrderId,
            options.historyMode || "push",
          );
          document
            .getElementById("orders-list-view")
            .classList.toggle("hidden", Boolean(state.selectedOrderId));
          document
            .getElementById("order-detail-view")
            .classList.toggle("hidden", !state.selectedOrderId);
        } else {
          updateAppPath(tabName, null, options.historyMode || "push");
        }
        [
          "intro",
          "store",
          "sell",
          "wardrobe",
          "orders",
          "complaints",
          "seller",
          "messages",
          "green",
          "admin-users",
        ].forEach((t) => {
          document
            .getElementById(`section-${t}`)
            .classList.toggle("hidden", t !== tabName);
        });
        document.querySelectorAll(".nav-tab").forEach((btn) => {
          const active = btn.dataset.tab === tabName;
          if (btn.closest("nav")) {
            btn.className = active
              ? "nav-tab whitespace-nowrap px-0.5 md:px-1 lg:px-2 py-2 rounded-xl text-[10px] lg:text-xs font-semibold transition bg-white text-ink-900 shadow-sm"
              : "nav-tab whitespace-nowrap px-0.5 md:px-1 lg:px-2 py-2 rounded-xl text-[10px] lg:text-xs font-medium text-ink-700 hover:text-ink-900 transition";
          } else {
            btn.className = active
              ? "nav-tab whitespace-nowrap shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold bg-eco-600 text-white"
              : "nav-tab whitespace-nowrap shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 text-ink-700";
          }
        });
        const messagesSection = document.getElementById("section-messages");
        const mobileNav = document.querySelector(".mobile-bottom-nav");
        if (tabName !== "messages") {
          messagesSection.classList.remove("messages-detail-open");
          if (state.messagesRefreshTimer) {
            clearInterval(state.messagesRefreshTimer);
            state.messagesRefreshTimer = null;
          }
        }
        if (mobileNav) {
          mobileNav.classList.toggle(
            "mobile-nav-conversation-open",
            tabName === "messages" &&
              messagesSection.classList.contains("messages-detail-open"),
          );
        }
        if (!options.preserveScroll) {
          window.scrollTo({
            top: 0,
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
              .matches
              ? "auto"
              : "smooth",
          });
        }
        if (tabName === "intro") {
          window.initIntro?.();
        } else {
          window.destroyIntro?.();
        }
        if (tabName === "wardrobe") generateAIOutfits(false);
        if (tabName === "orders") loadMyOrders();
        updateOrdersPolling();
        if (tabName === "green") loadImpactData();
        if (tabName === "seller") loadSellerCenter();
        if (tabName === "complaints") loadComplaints();
        if (tabName === "messages") {
          loadConversations();
          connectMessagesSocket();
          startMessagesRefresh();
        }
      }

      function showToast(msg, type = "info") {
        const container = document.getElementById("toast-container");
        const toast = document.createElement("div");
        const colors = {
          success: "bg-eco-700 text-white",
          warning: "bg-amber-600 text-white",
          error: "bg-rose-600 text-white",
          info: "bg-ink-900 text-white",
        };
        toast.className = `toast-notification ${colors[type] || colors.info} px-4 py-3 rounded-2xl shadow-lg text-xs font-semibold max-w-xs transition-all duration-300`;
        toast.textContent = msg;
        container.appendChild(toast);
        setTimeout(() => {
          toast.style.opacity = "0";
          toast.style.transform = "translateX(12px)";
          setTimeout(() => toast.remove(), 300);
        }, 3200);
      }

      function refreshAllUI() {
        const guestArea = document.getElementById("auth-guest-area");
        const userArea = document.getElementById("auth-user-area");
        const adminBadge = document.getElementById("user-admin-badge");
        const adminDropdown = document.getElementById("admin-dropdown-section");

        if (state.user) {
          const isAdmin = checkIsAdmin(state.user);
          state.user.isAdmin = isAdmin;

          guestArea.classList.add("hidden");
          userArea.classList.remove("hidden");
          userArea.classList.add("flex");
          document.getElementById("user-display-name").textContent =
            state.user.name;
          document.getElementById("dropdown-user-email").textContent =
            state.user.email;
          document.getElementById("dropdown-user-body").textContent = isAdmin
            ? "Quyền hạn: Quản trị viên hệ thống"
            : `Số đo: ${state.user.height || 165}cm • ${state.user.weight || 55}kg`;
          const initials =
            state.user.name
              .split(" ")
              .map((s) => s[0])
              .slice(-2)
              .join("")
              .toUpperCase() || "RL";
          document.getElementById("user-avatar-initials").textContent =
            initials;
          renderNotifications();

          adminBadge.classList.toggle("hidden", !isAdmin);
          adminDropdown.classList.toggle("hidden", !isAdmin);
          if (state.token && !isLocalAuthToken(state.token)) {
            connectMessagesSocket();
            startNotificationsPolling();
          } else {
            stopNotificationsPolling();
          }
        } else {
          stopNotificationsPolling();
          guestArea.classList.remove("hidden");
          userArea.classList.add("hidden");
          userArea.classList.remove("flex");
          adminBadge.classList.add("hidden");
          adminDropdown.classList.add("hidden");
          toggleNotifications(false);
          renderNotifications();
        }

        refreshPointsDisplay();
        renderProducts();
        renderWardrobeAndOrders();
        renderGreenSection();
        renderCart();
      }

      // Boot Application
      window.addEventListener("DOMContentLoaded", () => {
        const syncVisualViewport = () => {
          if (!window.matchMedia("(max-width: 640px)").matches) return;
          const viewport = window.visualViewport;
          const visibleHeight = viewport?.height || window.innerHeight;
          const visibleBottom =
            window.innerHeight - ((viewport?.offsetTop || 0) + visibleHeight);
          document.documentElement.style.setProperty(
            "--visual-viewport-height",
            `${visibleHeight}px`,
          );
          document.documentElement.style.setProperty(
            "--visual-viewport-bottom",
            `${Math.max(0, visibleBottom)}px`,
          );
        };
        syncVisualViewport();
        window.visualViewport?.addEventListener("resize", syncVisualViewport);
        window.visualViewport?.addEventListener("scroll", syncVisualViewport);
        window.addEventListener("resize", syncVisualViewport, { passive: true });

        const validTabs = [
          "intro",
          "store",
          "sell",
          "wardrobe",
          "orders",
          "complaints",
          "seller",
          "messages",
          "green",
        ];
        const orderHashId = getOrderIdFromHash();
        const route = routeFromPath(window.location.pathname);
        const legacyTab = window.location.pathname === "/"
          ? window.location.hash.match(/^#([a-z]+)$/)?.[1]
          : null;
        const requestedTab = orderHashId
          ? "orders"
          : validTabs.includes(legacyTab)
            ? legacyTab
            : route?.tab;
        const historyMode = orderHashId
          ? "none"
          : validTabs.includes(legacyTab)
          ? "replace"
          : window.location.pathname === "/" && window.location.hash
            ? "none"
            : "replace";
        switchTab(requestedTab || "intro", {
          historyMode,
          orderId: orderHashId || route?.orderId || null,
        });
        window.addEventListener("popstate", () => {
          if (getOrderIdFromHash()) {
            handleOrderHistoryNavigation();
            return;
          }
          const currentRoute = routeFromPath(window.location.pathname);
          if (currentRoute?.tab === "orders" && state.selectedOrderId) {
            handleOrderHistoryNavigation();
            return;
          }
          switchTab(currentRoute?.tab || "intro", {
            historyMode: currentRoute ? "none" : "replace",
            orderId: currentRoute?.orderId || null,
          });
        });
        syncFromBackend(false);
        loadPlatformImpact();
        document.addEventListener("visibilitychange", () => {
          document.body.classList.toggle(
            "orders-page-hidden",
            document.hidden ||
              document
                .getElementById("section-orders")
                ?.classList.contains("hidden"),
          );
          if (!document.hidden && !document.getElementById("section-orders")?.classList.contains("hidden")) loadMyOrders(true);
          updateOrdersPolling();
          if (document.hidden) {
            stopNotificationsPolling();
          } else {
            startNotificationsPolling();
          }
        });
      });