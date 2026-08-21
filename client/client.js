window.__ModuleLoader__.load({
	id: "dsh-approval-center",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		var react = require("react");
		var reactJsxRuntime = require("react/jsx-runtime");
		var primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		var jsx = reactJsxRuntime.jsx;
		var jsxs = reactJsxRuntime.jsxs;
		var useState = react.useState;
		var useEffect = react.useEffect;
		var useLayoutEffect = react.useLayoutEffect;
		var useRef = react.useRef;
		var useCallback = react.useCallback;
		var Button = primitives.Button;

		/* ===== self-check: visible in console, handle on window ===== */
		try { console.log("[dshac] module loaded, Button:", typeof Button); } catch (e) {}
		if (typeof window !== "undefined") window.__dshac = { version: 3, props: null };

		/* ===== styles (amber, QueueDock-compatible theme variables) ===== */
		var CSS = [
			".dshac-wrap{position:relative;display:inline-flex;flex:none}",
			".dshac-pill{display:inline-flex;align-items:center;gap:6px;box-sizing:border-box;height:24px;padding:0 10px;border-radius:999px;border:1px solid rgba(245,158,11,.5);background:rgba(245,158,11,.12);color:#b45309;font-family:Inter,var(--dsw-font-family);font-size:12px;font-weight:600;line-height:1;cursor:pointer;white-space:nowrap}",
			".dshac-pill-idle{border-color:var(--dsw-alias-border-l2,rgba(0,0,0,.12));background:transparent;color:var(--dsw-alias-label-tertiary)}",
			".dshac-pill:hover{background:rgba(245,158,11,.2)}",
			".dshac-pill:focus-visible{outline:2px solid var(--dsw-alias-label-tertiary);outline-offset:1px}",
			".dshac-dot{width:7px;height:7px;border-radius:50%;background:#f59e0b;animation:dshac-pulse 1.1s ease-in-out infinite alternate}",
			"@keyframes dshac-pulse{0%{opacity:.45}to{opacity:1}}",
			".dshac-pop{position:fixed;z-index:90;width:min(400px,calc(100vw - 16px));box-sizing:border-box;background:var(--dsw-specific-tip,#fff);border:1px solid rgba(245,158,11,.45);border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.24);overflow:hidden;text-align:left}",
			".dshac-pop-head{display:flex;align-items:center;gap:8px;padding:10px 12px 6px;color:#b45309;font-family:Inter,var(--dsw-font-family);font-size:13px;font-weight:600}",
			".dshac-pop-hint{flex:1;min-width:0;font-size:11px;font-weight:400;color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
			".dshac-list{margin:0;padding:0 6px 6px;list-style:none;max-height:min(340px,50vh);overflow:auto}",
			".dshac-row{box-sizing:border-box;border-radius:8px;align-items:stretch;gap:10px;width:100%;padding:8px 8px 8px 12px;display:flex;box-shadow:inset 0 1px 0 var(--dsw-alias-border-l1);background:rgba(245,158,11,.07)}",
			".dshac-row:first-child{box-shadow:none}",
			".dshac-body{min-width:0;flex:auto;display:flex;flex-direction:column;gap:3px;justify-content:center}",
			".dshac-tool{font-family:Inter,var(--dsw-font-family);font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary);line-height:20px;word-break:break-word}",
			".dshac-reason{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:18px;word-break:break-word;white-space:pre-wrap}",
			".dshac-error{font-size:12px;color:#dc2626;line-height:18px}",
			".dshac-actions{flex:none;align-items:center;gap:8px;display:flex;flex-direction:column}",
			".dshac-actions .dshac-btn{width:100%}",
			".dshac-qtag{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#b45309;font-weight:600}"
		].join("\n");
		if (typeof document !== "undefined" && document.querySelector('style[data-plugin-css="dsh-approval-center"]') === null) {
			var tag = document.createElement("style");
			tag.dataset.plugin = "dsh-approval-center";
			tag.dataset.pluginCss = "dsh-approval-center";
			tag.textContent = CSS;
			document.head.appendChild(tag);
		}

		/* ===== helpers ===== */
		function approvalTitle(wait) {
			var p = wait.payload || {};
			return p.toolName || "unknown-tool";
		}
		function approvalReason(wait) {
			var p = wait.payload || {};
			if (p.reason) return String(p.reason);
			return "工具请求越权执行，需要你的授权";
		}
		function questionCount(wait) {
			var p = wait.payload || {};
			return Array.isArray(p.questions) ? p.questions.length : 1;
		}
		function questionTitle(wait) {
			var p = wait.payload || {};
			var first = Array.isArray(p.questions) && p.questions[0];
			var text = first && (first.prompt || first.question || first.text);
			return text ? String(text).slice(0, 120) : "";
		}

		/* ===== main header action component =====
		 * Registered in `conversation.session.header.actions` — the session
		 * header row, which stays rendered even while the official
		 * ApprovalPanel / QuestionComposer take over the composer chain
		 * (they hide the composer fallback, and everything inside it
		 * including `conversation.input.dock`, via display:none). */
		function ApprovalCenterHeaderAction(props) {
			try { console.log("[dshac] header action mounted, props:", Object.keys(props).join(","), "useSession:", typeof props.useSession, "useSessions:", typeof props.useSessions); window.__dshac.props = Object.keys(props); } catch (e) {}
			var useSession = props.useSession;
			var pending = (typeof useSession === "function" ? useSession(function (s) { return s && s.pending; }) : undefined) || [];
			var openState = useState(false);
			var open = openState[0], setOpen = openState[1];
			var busyState = useState({});
			var busy = busyState[0], setBusy = busyState[1];
			var errorState = useState({});
			var errors = errorState[0], setErrors = errorState[1];
			var btnRef = useRef(null);
			var popRef = useRef(null);
			var posState = useState(null);
			var pos = posState[0], setPos = posState[1];

			var approvals = [];
			var questions = [];
			for (var i = 0; i < pending.length; i++) {
				var w = pending[i];
				if (w && w.kind === "approval") approvals.push(w);
				else if (w && w.kind === "question") questions.push(w);
			}
			var total = approvals.length + questions.length;

			/* auto-open when work arrives (0 → N) — the return-from-background case */
			var prevTotalRef = useRef(0);
			useEffect(function () {
				if (total > 0 && prevTotalRef.current === 0) setOpen(true);
				prevTotalRef.current = total;
			}, [total]);

			/* fixed-position anchor: recompute against the pill button */
			var measure = useCallback(function () {
				var el = btnRef.current;
				if (!el) return;
				var r = el.getBoundingClientRect();
				setPos({ top: r.bottom + 6, left: Math.max(8, Math.min(r.left, window.innerWidth - 416)) });
			}, []);
			useLayoutEffect(function () {
				if (!open) { setPos(null); return; }
				measure();
				window.addEventListener("resize", measure);
				document.addEventListener("scroll", measure, true);
				return function () {
					window.removeEventListener("resize", measure);
					document.removeEventListener("scroll", measure, true);
				};
			}, [open, measure, total]);

			/* close on Escape / outside click */
			useEffect(function () {
				if (!open) return;
				var onKey = function (e) { if (e.key === "Escape") setOpen(false); };
				var onDown = function (e) {
					var t = e.target;
					if (popRef.current && popRef.current.contains(t)) return;
					if (btnRef.current && btnRef.current.contains(t)) return;
					setOpen(false);
				};
				document.addEventListener("keydown", onKey);
				document.addEventListener("mousedown", onDown);
				return function () {
					document.removeEventListener("keydown", onKey);
					document.removeEventListener("mousedown", onDown);
				};
			}, [open]);

			if (total === 0) {
				/* idle: quiet gray badge so the plugin's aliveness is visible */
				return jsxs("div", {
				className: "dshac-wrap",
				children: [
					jsxs("button", {
						type: "button",
						className: "dshac-pill dshac-pill-idle",
						onClick: function () { setOpen(!open); },
						"aria-expanded": open,
						children: ["🔔 0"]
					}),
					open && pos ? jsxs("div", {
						ref: popRef,
						className: "dshac-pop",
						style: { top: pos.top + "px", left: pos.left + "px" },
						children: [
							jsxs("div", { className: "dshac-pop-head", children: ["✅ 暂无待审批", jsx("span", { className: "dshac-pop-hint", children: "审批中心待命中" })] })
						]
					}) : null
				]
			});
			}

			var answer = function (wait, outcome) {
				var key = wait.key;
				setBusy(function (b) { var n = Object.assign({}, b); n[key] = true; return n; });
				setErrors(function (e) { var n = Object.assign({}, e); delete n[key]; return n; });
				var payload = {
					sessionId: wait.sessionId,
					approvalId: wait.payload && wait.payload.approvalId,
					outcome: outcome
				};
				Promise.resolve()
					.then(function () { return wait.respond({ ok: true, value: payload }); })
					.then(function (receipt) {
						if (receipt && receipt.accepted === false) {
							setErrors(function (e) { var n = Object.assign({}, e); n[key] = receipt.reason || "响应被拒绝"; return n; });
						}
						setBusy(function (b) { var n = Object.assign({}, b); delete n[key]; return n; });
					})
					.catch(function (err) {
						setErrors(function (e) { var n = Object.assign({}, e); n[key] = String((err && err.message) || err); return n; });
						setBusy(function (b) { var n = Object.assign({}, b); delete n[key]; return n; });
					});
			};

			var rows = [];
			approvals.forEach(function (wait) {
				var isBusy = Boolean(busy[wait.key]);
				var err = errors[wait.key];
				rows.push(jsxs("li", {
					className: "dshac-row",
					"data-approval-key": wait.key,
					children: [
						jsxs("div", {
							className: "dshac-body",
							children: [
								jsx("div", { className: "dshac-tool", children: "🔐 " + approvalTitle(wait) }),
								jsx("div", { className: "dshac-reason", children: approvalReason(wait) }),
								err ? jsx("div", { className: "dshac-error", children: "⚠ " + err }) : null
							]
						}),
						jsxs("div", {
							className: "dshac-actions",
							children: [
								jsx(Button, {
									variant: "primary",
									size: "sm",
									className: "dshac-btn",
									disabled: isBusy,
									onClick: function () { answer(wait, "allowed-once"); },
									children: "✓ 允许一次"
								}),
								jsx(Button, {
									variant: "outline",
									size: "sm",
									className: "dshac-btn",
									disabled: isBusy,
									onClick: function () { answer(wait, "rejected"); },
									children: "✕ 拒绝"
								})
							]
						})
					]
				}, wait.key));
			});
			questions.forEach(function (wait) {
				var title = questionTitle(wait);
				rows.push(jsxs("li", {
					className: "dshac-row",
					"data-question-key": wait.key,
					children: [
						jsxs("div", {
							className: "dshac-body",
							children: [
								jsx("div", { className: "dshac-tool", children: "❓ 智能体提问（" + questionCount(wait) + " 个）" }),
								title ? jsx("div", { className: "dshac-reason", children: title }) : null,
								jsx("div", { className: "dshac-reason", children: "请回到对话中回答问题后继续" })
							]
						})
					]
				}, wait.key));
			});

			var headText = approvals.length > 0
				? "待审批 " + approvals.length + (questions.length > 0 ? " · 待回答 " + questions.length : "")
				: "待回答 " + questions.length;

			return jsxs("div", {
				className: "dshac-wrap",
				children: [
					jsxs("button", {
						type: "button",
						ref: btnRef,
						className: "dshac-pill",
						onClick: function () { setOpen(!open); },
						"aria-expanded": open,
						children: [
							jsx("span", { className: "dshac-dot" }),
							jsx("span", { children: headText }),
							jsx("span", { children: open ? "▾" : "▴" })
						]
					}),
					open && pos ? jsxs("div", {
						ref: popRef,
						className: "dshac-pop",
						style: { top: pos.top + "px", left: pos.left + "px" },
						children: [
							jsxs("div", {
								className: "dshac-pop-head",
								children: [
									jsx("span", { children: approvals.length > 0 ? "⚠️" : "❓" }),
									jsx("span", { children: headText }),
									jsx("span", { className: "dshac-pop-hint", children: "审批中心 · 切后台也不会丢" })
								]
							}),
							jsx("ul", { className: "dshac-list", children: rows })
						]
					}) : null
				]
			});
		}

		/* ===== plugin entry ===== */
		module.exports = {
			name: "dsh-approval-center",
			inject: ["slots"],
			apply: function (ctx) {
				ctx.slots.inject("conversation.session.header.actions", function () {
					return ctx.slots.register({
						name: "conversation.session.header.actions",
						id: "approval-center",
						order: 10
					}, ApprovalCenterHeaderAction);
				});
			}
		};
		return module.exports;
	}
});
