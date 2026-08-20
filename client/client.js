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
		var useCallback = react.useCallback;
		var Button = primitives.Button;

		/* ===== styles (theme variables, QueueDock-compatible anchoring) ===== */
		var CSS = [
			".dshac-dock{box-sizing:border-box;width:calc(100% - var(--dsh-composer-side-clearance) - var(--dsh-composer-side-clearance) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));max-width:calc(var(--dsh-composer-card-max-width) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));margin:0 auto calc(0px - var(--dsh-composer-stack-gap) - 3px);padding:0 var(--dsh-composer-dock-inset);flex:none}",
			".dshac-panel{background:var(--dsw-specific-tip);border-radius:12px 12px 0 0;width:100%;padding:2px 0;position:relative;overflow:hidden;border:1px solid rgba(245,158,11,.45);border-bottom:none}",
			".dshac-header{box-sizing:border-box;width:100%;min-height:36px;color:var(--dsw-alias-label-primary);text-align:left;cursor:pointer;background:0 0;border:none;border-radius:8px;align-items:center;gap:10px;padding:4px 12px;display:flex}",
			".dshac-header:focus-visible{outline:2px solid var(--dsw-alias-label-tertiary);outline-offset:-2px}",
			".dshac-lead{flex:none;place-items:center;display:grid;font-size:15px;line-height:1}",
			".dshac-count{min-width:0;font-family:Inter,var(--dsw-font-family);flex:auto;font-size:13px;font-weight:600;line-height:24px;color:#b45309}",
			".dshac-hint{min-width:0;font-size:12px;color:var(--dsw-alias-label-tertiary);line-height:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:none;max-width:50%}",
			".dshac-chevron{width:14px;height:14px;color:var(--dsw-alias-label-tertiary);flex:none;place-items:center;display:grid;transition:transform .15s ease}",
			".dshac-chevron.dshac-open{transform:rotate(180deg)}",
			".dshac-list{margin:0;padding:0 6px 6px;list-style:none}",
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

		/* ===== main dock component ===== */
		function ApprovalCenterDock(props) {
			var useSession = props.useSession;
			var pending = (typeof useSession === "function" ? useSession(function (s) { return s && s.pending; }) : undefined) || [];
			var openState = useState(true);
			var open = openState[0], setOpen = openState[1];
			var busyState = useState({});
			var busy = busyState[0], setBusy = busyState[1];
			var errorState = useState({});
			var errors = errorState[0], setErrors = errorState[1];

			var approvals = [];
			var questions = [];
			for (var i = 0; i < pending.length; i++) {
				var w = pending[i];
				if (w && w.kind === "approval") approvals.push(w);
				else if (w && w.kind === "question") questions.push(w);
			}
			if (approvals.length === 0 && questions.length === 0) return null;

			var answer = useCallback(function (wait, outcome) {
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
			}, []);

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

			var total = approvals.length;
			var headText = total > 0
				? "待审批 " + total + (questions.length > 0 ? " · 待回答 " + questions.length : "")
				: "待回答 " + questions.length;

			return jsx("div", {
				className: "dshac-dock",
				children: jsxs("div", {
					className: "dshac-panel",
					children: [
						jsxs("button", {
							type: "button",
							className: "dshac-header",
							onClick: function () { setOpen(!open); },
							"aria-expanded": open,
							children: [
								jsx("span", { className: "dshac-lead", children: total > 0 ? "⚠️" : "❓" }),
								jsx("span", { className: "dshac-count", children: headText }),
								jsx("span", { className: "dshac-hint", children: "审批中心 · 切后台也不会丢" }),
								jsx("span", {
									className: "dshac-chevron" + (open ? " dshac-open" : ""),
									children: jsx("svg", {
										viewBox: "0 0 16 16",
										width: "14",
										height: "14",
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "1.5",
										children: jsx("path", { d: "M3 6l5 5 5-5", strokeLinecap: "round", strokeLinejoin: "round" })
									})
								})
							]
						}),
						open ? jsx("ul", { className: "dshac-list", children: rows }) : null
					]
				})
			});
		}

		/* ===== plugin entry ===== */
		module.exports = {
			name: "dsh-approval-center",
			inject: ["slots"],
			apply: function (ctx) {
				ctx.slots.inject("conversation.input.dock", function () {
					return ctx.slots.register({
						name: "conversation.input.dock",
						id: "approval-center",
						order: 5
					}, ApprovalCenterDock);
				});
			}
		};
		return module.exports;
	}
});
