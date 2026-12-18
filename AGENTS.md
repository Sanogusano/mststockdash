# Project architecture rules

- Ventas en Vivo (/ventas-vivo, formerly Black Friday Live; /bf-live redirects) uses the ventas_vivo RPC; modo/evento_config drive event-only UI (countdown, celebrations every hito_celebracion, per-event localStorage key, sound) and 20s/60s polling, so events are configured in data, not code. Permission rules and budget/pace helpers stay pure in src/lib/bf-live.ts for testing.

- Executive budget selection lives in a pure frontend helper, matching physical goals by location_id and preserving inclusive daily proration; this isolates tab correctness without changing database functions.
- Executive compliance uses the active panel's net-sales KPI as its numerator; the unfiltered total retains the existing compliance RPC's budget.
- KPI amounts use the shared compact Colombian-peso formatter; exports and transaction-table money retain their full-value formats.
- Shared layout/cards have shrinkable widths, and wide tables and mobile tab bars own their scrolling; this prevents page-level horizontal overflow across modules.
- Wholesale composition dimensions each own their query and error state within the shared panel, so a failed dimension cannot block the other cards.
- Executive and wholesale views reuse extracted executive presentation and supplied-data variants of compliance/ranking rows; wholesale never fetches retail budgets or SKU metrics through these variants.
- Wholesale reuses supplied-data collection donuts and the store leaderboard podium/list; optional supplied content and medal controls leave retail rendering unchanged and avoid retail queries.
- Wholesale receivables isolate current balances and rolling monthly collections from period filters; each existing RPC has its own query/error state, with pure frontend totals, sorting and export mapping.
- Wholesale RFM shares a seller-keyed query and pure aggregation/filter helpers across the executive panel and customer tab; segment classifications come from the existing RPC, not duplicated frontend thresholds.
- NetSuite customer creation uses a preview/confirmation flow invoking the existing edge function; its response owns customer data and order-state updates, avoiding frontend writes for this action.
- Document conflicts in NetSuite creation require a fresh preview with the chosen document, and confirmation reuses that choice; table document sources come from the supplied billing fields.
- Billing-report state maps (tab lists, card predicates, filter options, badge labels, unfiltered totals) live in a pure frontend helper so counter and label rules stay testable without touching database functions.
- Product behavior enriches complete RPC rows by product_id from the independently cached, paginated identifier view; search runs after enrichment so parent/reference matches are not discarded by RPC filtering.
- Rebajas and product behavior use fetchAllRpc with stable ordering and optional accumulated progress; this keeps full RPC pagination and error propagation in one implementation.- Store discount reporting lives in one reusable DescuentosTiendasReport component used by /descuentos-tiendas and the /pedidos "vista" tab; it owns its filters, RPC queries and Excel export so both entry points stay identical.
- Catalog JPG cards are built off-screen as fixed 1080x1350 HTML (src/lib/catalogo-ficha.ts) and rasterized with html-to-image; images load via fetch→blob first to avoid CORS-tainted exports.
- Catalogo Showroom owns separate page, RPC-parameter and export modules under the existing comercial.catalogo view permission; it never calls the online catalog RPCs or adds commercial, sharing, WhatsApp or store-transfer features.
- Public catalog filtering, phone/email validation and order message live in src/lib/catalogo-publico.ts; internal catalog-order list/state helpers in src/lib/catalogo-pedidos.ts, so rules stay testable and /catalogo stays untouched.

- Internal catalog orders and abandoned carts use a shared protected Outlet layout with sidebar/header; keep their pages and queries separate so public and showroom catalogs are unaffected.
- Reserva Showroom uses existing permission guards and the edge function for employee assignments and availability; its shared employee selector and pure two-sheet workbook helper keep reservation and transfer flows consistent.
- Package reception (/ecommerce/recibir-paquetes) and the Casos tab share one content-review sheet opened by the `revisar` URL param and the same credit-note flow; review rules stay pure in src/lib/recibir-paquetes.ts so both entry points behave identically.
- CRM Tiendas (/crm-tiendas) is its own section gated by app_metadata.role; the crm_tienda lockdown (redirect from any other route, single-item sidebar, landing after login) derives from rutaForzada/rutaInicial in src/lib/crm-tiendas.ts and is enforced in ProtectedRoute, so hiding menu items is never the only barrier. Send limits, segments and messages come from the existing crm_* RPCs and the crm-mensaje function; the frontend only formats and filters.
