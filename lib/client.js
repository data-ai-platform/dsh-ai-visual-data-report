window.__ModuleLoader__.load({ id: "dsh-ai-visual-data-report", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
let react = require("react");
let react_jsx_runtime = require("react/jsx-runtime");

//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/settings.js
function useTabOrder() {
	const ref = (0, react.useRef)(null);
	(0, react.useLayoutEffect)(() => {
		const pane = ref.current?.closest("[role=tabpanel][id$=\"-settings-panel\"]");
		const nav = pane?.closest("[data-compact]")?.previousElementSibling;
		if (!nav?.matches("[data-tabs]")) return;
		const tabs = nav.querySelector("[role=tablist]");
		const settings = tabs?.querySelector("[role=tab][aria-controls$=\"-settings-panel\"]");
		if (!settings || settings.getAttribute("aria-controls") !== pane.id) return;
		nav.setAttribute("data-sdk-navigation", "");
		function key$2(e) {
			if (e.key !== "Home" && e.key !== "End") return;
			const all = Array.from(tabs.querySelectorAll("[role=tab]"));
			const target = e.key === "End" ? settings : all.find((el) => el !== settings);
			if (target) {
				e.preventDefault();
				e.stopPropagation();
				target.focus();
				target.click();
			}
		}
		tabs.addEventListener("keydown", key$2, true);
		return () => {
			tabs.removeEventListener("keydown", key$2, true);
			nav.removeAttribute("data-sdk-navigation");
		};
	}, []);
	return ref;
}
const settingsSkin = `
[data-sdk-navigation] [role=tab][aria-controls$="-settings-panel"]{order:1}
[data-sdk-settings]{--edge:light-dark(#e2e7eb,#3b4149);--muted:light-dark(#5e6875,#b4bec9);--brand:light-dark(#006e60,#78e0c8);--tint:light-dark(#e9f7f2,#173d36);--paper:light-dark(#fff,#21252b);--hover:light-dark(#f6f8fa,#30363e);display:grid;gap:16px;width:100%;max-width:640px;grid-template-columns:minmax(0,1fr);font-size:13px}
[data-sdk-settings] :is(section,[data-update-plugin]){margin:0!important;max-width:none!important;width:100%;box-sizing:border-box;border:1px solid var(--edge)!important;border-radius:15px!important;background:var(--paper)!important;padding:18px 20px!important;box-shadow:0 2px 4px #15253505;gap:12px!important}
[data-sdk-settings] section>div{padding:0!important;gap:10px!important}
[data-sdk-settings] section>div+div{margin-top:13px;align-items:flex-start!important;gap:16px!important}
[data-sdk-settings] section strong,[data-sdk-settings] [data-update-plugin]>strong{font-size:14px;font-weight:610}
[data-sdk-settings] [data-display-language]{order:2;background:transparent!important;color:var(--muted)!important}
[data-sdk-settings] [data-display-language]:hover{background:var(--hover)!important}
[data-sdk-settings] section [role=status]{font-size:12px;display:inline-flex;align-items:center;gap:6px;color:var(--muted);background:var(--hover);border-radius:16px;padding:3px 9px}
[data-sdk-settings] [data-connected=true] [role=status]{color:var(--brand)!important;background:var(--tint)}
[data-sdk-settings] [data-connected=true] [role=status]::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
[data-sdk-settings] section>div+div>div>div{font-size:13px!important;line-height:1.65;opacity:1!important;color:var(--muted)}
[data-sdk-settings] section button,[data-sdk-settings] section a,[data-sdk-settings] [data-action=check]{font-size:13px!important;padding:7px 13px!important;border-radius:9px!important;font-weight:550!important;align-self:center}
[data-sdk-settings] [data-connected=true] button,[data-sdk-settings] [data-action=check]{background:var(--paper)!important;border:1px solid var(--edge)!important;color:inherit!important}
[data-sdk-settings] [data-connected=true] button:hover,[data-sdk-settings] [data-action=check]:hover{background:var(--hover)!important}
[data-sdk-settings] .build{display:inline-block;font-size:12px;font-weight:500;background:var(--hover);color:var(--muted);border-radius:7px;padding:2px 7px;margin-left:4px}
[data-sdk-settings] .choices{display:grid;width:100%;gap:12px;border-block:1px solid var(--edge);padding:14px 0}
[data-sdk-settings] .choices label{cursor:pointer;justify-content:space-between;flex-wrap:nowrap!important;font-size:13px}
[data-sdk-settings] .choices input{order:1;flex:none;appearance:none;cursor:pointer;width:32px;height:19px;margin:0;padding:0;border:none;border-radius:15px;background:#98a2af;display:flex;align-items:center}
[data-sdk-settings] .choices input::after{content:"";height:15px;width:15px;background:white;border-radius:50%;box-shadow:0 1px 3px #15253530;margin-left:2px}
[data-sdk-settings] .choices input:checked{background:#078579}
[data-sdk-settings] .choices input:checked::after{transform:translateX(13px)}
[data-sdk-settings] .choices input:disabled{opacity:.45;cursor:not-allowed}
[data-sdk-settings] .choices label:has(:disabled){cursor:not-allowed;color:var(--muted)}
[data-sdk-settings] [data-update-plugin]>[role=status]{color:var(--muted);font-size:12px;overflow-wrap:anywhere}
[data-sdk-settings] [data-action=history]{margin-left:auto;color:var(--brand)!important;font-weight:500}
[data-sdk-settings] [data-action=history]+[data-action=check]{margin-inline-start:0!important}
@media(prefers-reduced-motion:no-preference){[data-sdk-settings] .choices input::after{transition:transform .14s ease-out}}
`;

//#endregion
//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/queue.js
const key$1 = Symbol.for("dsh.analysis.update.queue.v1");
const room = globalThis[key$1] ??= {
	tail: Promise.resolve(),
	views: 0,
	working: 0,
	last: Date.now()
};
const touch = () => {
	room.last = Date.now();
};
function visit(working = false) {
	const field = working ? "working" : "views";
	room[field]++;
	touch();
	return () => {
		room[field]--;
		touch();
	};
}
function idle(now = Date.now()) {
	return !room.working && (!room.views || document.hidden || !document.hasFocus()) && now - room.last >= 12e4;
}
function enqueue(fn) {
	const run = async () => {
		if (typeof navigator !== "undefined" && navigator.locks?.request) await navigator.locks.request("dsh-analysis-update", fn);
		else await fn();
	};
	const task = room.tail.then(run);
	room.tail = task.catch(() => {});
	return task;
}
function scheduler(check, tick) {
	if (typeof window === "undefined" || !window.addEventListener) return;
	const enter = () => {
		touch();
		if (!document.hidden) check(true);
	};
	const start = setTimeout(() => check(false), 6e4);
	const timer = setInterval(() => check(false), 36e5);
	const auto = setInterval(tick, 15e3);
	const inputs = [
		"keydown",
		"pointerdown",
		"wheel",
		"input",
		"pointermove"
	];
	for (const event of inputs) window.addEventListener(event, touch, {
		capture: true,
		passive: true
	});
	window.addEventListener("focus", enter);
	window.addEventListener("blur", touch);
	document.addEventListener("visibilitychange", enter);
	return () => {
		clearTimeout(start);
		clearInterval(timer);
		clearInterval(auto);
		for (const event of inputs) window.removeEventListener(event, touch, true);
		window.removeEventListener("focus", enter);
		window.removeEventListener("blur", touch);
		document.removeEventListener("visibilitychange", enter);
	};
}
const poolKey = Symbol.for("data-ai-platform.dsh.refresh.v1");
function subscribeUpdates(check, tick) {
	const pool = globalThis[poolKey] ??= { clients: /* @__PURE__ */ new Set() };
	const client = {
		check,
		tick
	};
	pool.clients.add(client);
	if (pool.clients.size === 1) pool.stop = scheduler((foreground) => {
		for (const c of pool.clients) c.check(foreground);
	}, () => {
		for (const c of pool.clients) c.tick();
	});
	return () => {
		if (pool.clients.delete(client) && !pool.clients.size) {
			pool.stop?.();
			delete pool.stop;
		}
	};
}

//#endregion
//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/notes.js
function release(list, version$1, lang) {
	if (!Array.isArray(list)) return;
	const n = list.find((n$1) => n$1?.version === version$1);
	if (!n || ![
		"routine",
		"feature",
		"important"
	].includes(n.level)) return;
	const text = n.text?.[lang] ?? n.text?.en;
	if (typeof text !== "string" || !text.trim() || text.length > 220 || /[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(text)) return;
	return {
		text,
		level: n.level
	};
}
function chooseNotice(phase, level, autoInstall, failures) {
	if (phase === "restart" || phase === "refresh") return "restart";
	if (phase === "updating") return "progress";
	if (phase === "unknown" || phase === "failed") return !autoInstall || failures >= 3 ? "error" : "none";
	if (phase === "available" || phase === "manual") {
		if (level === "important") return "important";
		if (autoInstall && phase === "available") return "none";
		return level === "feature" ? "feature" : "normal";
	}
	return "none";
}

//#endregion
//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/ui-locale.js
const locales = {
	en: "English",
	zh: "简体中文",
	"zh-Hant": "繁體中文",
	ja: "日本語",
	ko: "한국어",
	es: "Español",
	fr: "Français",
	de: "Deutsch",
	pt: "Português",
	ru: "Русский",
	id: "Bahasa Indonesia",
	vi: "Tiếng Việt"
};
function supported(value) {
	return typeof value === "string" && Object.hasOwn(locales, value);
}
const vocabulary = Object.entries({
	en: "the and please compare show last days stocks prices price for with usage ranking top return returns charts chart analysis analyze of in over what how risk drawdown volatility trading volume daily trend",
	es: "muestra muéstrame compara dame analiza de las los el la del en una precio últimos días acciones rendimiento volatilidad gráfico gráficos uso diario modelos volumen caída rentabilidad tendencia solicitudes datos por favor",
	fr: "affiche affichez montrez montre moi comparez comparer analysez le les la des du cours derniers jours actions rendement volatilité graphique graphiques utilisation modèles volume baisse tendance de et sur pour données classement quotidien",
	de: "zeige zeig mir vergleiche analysiere der die das den von und mit letzten tage tagen aktien rendite kurs kurse volatilität nutzung volumen entwicklung modelle anfragen bitte für im verlauf",
	pt: "mostre exiba me comparar compare analise analisar os as dos das nos da do no em uma preço últimos dias ações retorno retornos volatilidade gráfico gráficos uso diário modelos volume queda rentabilidade tendência dados classificação solicitações por favor",
	id: "tampilkan bandingkan analisis tolong saya dan dengan untuk hari terakhir saham harga imbal hasil volatilitas volume penggunaan tolong tunjukkan bandingkan peringkat harian tren grafik selama permintaan berapa lihat dari",
	vi: "hiển thị so sánh phân tích cho tôi giá cổ phiếu trong ngày gần nhất vừa qua lợi nhuận biến động khối lượng sử dụng mô hình bảng xếp hạng của và xu hướng biểu đồ yêu cầu"
}).map(([lang, v]) => [lang, new Set(v.split(" "))]);

//#endregion
//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/registry.js
const key = Symbol.for("data-ai-platform.dsh.home.v1");
function registry(root = globalThis) {
	if (root[key]) return root[key];
	const members = /* @__PURE__ */ new Map(), listeners$2 = /* @__PURE__ */ new Set();
	let revision = 0;
	const notify$2 = () => {
		revision++;
		for (const listener of listeners$2) listener();
	};
	return root[key] = {
		subscribe(fn) {
			listeners$2.add(fn);
			return () => listeners$2.delete(fn);
		},
		snapshot: () => revision,
		members,
		add(item) {
			members.get(item.name)?.off();
			const registration = {
				...item,
				off: item.market.subscribe(notify$2)
			};
			members.set(item.name, registration);
			notify$2();
			return () => {
				if (members.get(item.name) !== registration) return;
				registration.off();
				members.delete(item.name);
				notify$2();
			};
		}
	};
}
const noticeRevision = 2;
function elect(members) {
	const rank = (entry) => entry.noticeRevision ?? 0;
	const ordered = [...members.values()];
	if (!ordered.some((entry, i) => i && rank(entry) > rank(ordered[i - 1]))) return;
	ordered.sort((a, b) => rank(b) - rank(a));
	members.clear();
	for (const entry of ordered) members.set(entry.name, entry);
}
function registerNotice(item, hub = registry()) {
	const unsubscribe = hub.subscribe(() => elect(hub.members));
	try {
		const leave = hub.add({
			...item,
			noticeRevision
		});
		return () => {
			unsubscribe();
			leave();
		};
	} catch (error) {
		unsubscribe();
		throw error;
	}
}
function locale(code) {
	const tag = String(code || "").replaceAll("_", "-").toLowerCase();
	if (/^zh-(tw|hk|mo|hant)(-|$)/.test(tag)) return "zh-Hant";
	const short = tag.split("-")[0];
	return supported(short) ? short : "en";
}
function rows(hub, lang, now = Date.now()) {
	const result = [];
	for (const item of hub.members.values()) {
		const s = item.market.get(), p = s.phase;
		if (!s.auto || !s.desktop) continue;
		const complete = p === "restart", fresh = ["local", "current"].includes(p);
		const version$1 = complete || fresh ? s.version : s.target;
		if (!version$1) continue;
		const note = release(s.notes, version$1, lang) ?? release(item.history, version$1, lang);
		if (fresh) {
			if (s.seen === version$1 || !s.saved || !["important", "feature"].includes(note?.level)) continue;
		} else if (complete) {
			if (s.dismiss === version$1) continue;
		} else {
			if (s.source !== "npm" || s.until > now) continue;
			if (![
				"available",
				"updating",
				"failed",
				"unknown"
			].includes(p)) continue;
			if ((p === "failed" || p === "unknown") && s.install && (s.failures || 0) < 3) continue;
		}
		const level = note?.level || "routine";
		const local = item.history?.find((n) => n.version === version$1);
		const example = fresh && local?.level === "important" ? local.example?.[lang] ?? local.example?.en : void 0;
		result.push({
			example: typeof example === "string" && example.trim() && example.length <= 500 ? example : void 0,
			...item,
			version: version$1,
			note: note?.text,
			level,
			phase: p,
			complete,
			fresh,
			percent: s.percent,
			prompt: p === "available" && level !== "routine" || fresh || complete && level !== "routine",
			id: item.name + "@" + version$1
		});
	}
	return result.sort((a, b) => Number(b.level === "important") - Number(a.level === "important") || a.name.localeCompare(b.name));
}
function canPrompt(list, storage, day$2) {
	try {
		return list.some((r) => r.prompt && !storage.getItem("dsh.sdk.shown." + r.id) && (r.level === "important" || storage.getItem("dsh.analysis.feature.day") !== day$2));
	} catch {
		return false;
	}
}
function viewed(list, storage, day$2) {
	try {
		storage.setItem("dsh.analysis.feature.day", day$2);
		for (const row$1 of list) storage.setItem("dsh.sdk.shown." + row$1.id, "1");
	} catch {}
}
async function installSelected(hub, items) {
	for (const item of items) {
		const current = hub.members.get(item.name);
		if (current !== void 0 && current.market === item.market && current.market.get().target === item.version && current.market.get().phase === "available") await current.market.update();
	}
}

//#endregion
//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/notice.json
var notice_default = {
	en: [
		"Plugin details",
		"Try now",
		"Shared changes"
	],
	zh: [
		"插件详情",
		"立即体验",
		"共同更新"
	],
	"zh-Hant": [
		"外掛程式詳情",
		"立即體驗",
		"共同更新"
	],
	ja: [
		"プラグインの詳細",
		"試してみる",
		"共通の変更"
	],
	ko: [
		"플러그인 세부 정보",
		"사용해 보기",
		"공통 변경 사항"
	],
	es: [
		"Ver complemento",
		"Probar ahora",
		"Cambios comunes"
	],
	fr: [
		"Voir le plugin",
		"Essayer",
		"Changements communs"
	],
	de: [
		"Plugin-Details",
		"Ausprobieren",
		"Gemeinsame Änderungen"
	],
	pt: [
		"Ver plugin",
		"Experimentar",
		"Alterações comuns"
	],
	ru: [
		"О плагине",
		"Попробовать",
		"Общие изменения"
	],
	id: [
		"Detail plugin",
		"Coba sekarang",
		"Perubahan bersama"
	],
	vi: [
		"Chi tiết tiện ích",
		"Dùng thử",
		"Thay đổi chung"
	]
};

//#endregion
//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/update-labels.json
var en$1 = {
	"version": "Plugin version",
	"latest": "Latest",
	"auto": "Check for updates",
	"check": "Check now",
	"checking": "Checking…",
	"available": "Update available",
	"update": "Update",
	"later": "Remind me in 3 days",
	"updating": "Installing…",
	"current": "Up to date",
	"held": "Not yet available",
	"missing": "Check in DSH Market",
	"failed": "Update failed",
	"unknown": "Check update status",
	"refresh": "Installed · Reload to apply",
	"reload": "Reload window",
	"restart": "Installed · Restart DSH",
	"save": "Save drafts before reloading. Reload now?",
	"cancel": "Cancel",
	"local": "Local install · Manage updates in DSH Market",
	"install": "Install when idle",
	"idleHint": "Installs when idle. We’ll let you know if a restart is needed.",
	"history": "Release notes",
	"feature": "What's new",
	"important": "Recommended update",
	"ok": "Got it",
	"hide": "Hide",
	"error": "Enabling automatic installation failed. Try again.",
	"localIntro": "View release notes and check for updates in plugin settings.",
	"busy": "A task is running. Try again when it finishes.",
	"waiting": "Market waiting period"
};
var update_labels_default = {
	en: en$1,
	zh: {
		"version": "插件版本",
		"latest": "最新版本",
		"auto": "自动检查更新",
		"check": "检查更新",
		"checking": "正在检查…",
		"available": "有新版本",
		"update": "立即更新",
		"later": "3 天后提醒",
		"updating": "正在更新…",
		"current": "已是最新",
		"held": "暂不可更新",
		"missing": "请在 DSH Market 查看",
		"failed": "更新失败",
		"unknown": "查询更新状态",
		"refresh": "已安装，刷新后生效",
		"reload": "刷新窗口",
		"restart": "已安装，请重启 DSH",
		"save": "刷新前请保存草稿。现在刷新窗口吗？",
		"cancel": "取消",
		"local": "本地安装 · 请在 DSH Market 管理更新",
		"install": "空闲时自动安装",
		"idleHint": "空闲时安装，需要重启时会提示。",
		"history": "更新记录",
		"feature": "新功能",
		"important": "建议更新",
		"ok": "知道了",
		"hide": "收起",
		"error": "未能保存更新偏好，请重试。",
		"localIntro": "现在可以在插件设置中查看更新记录、检查新版。",
		"busy": "任务进行中，请在结束后再更新。",
		"waiting": "Market 等待期内"
	},
	"zh-Hant": {
		"version": "外掛版本",
		"latest": "最新版本",
		"auto": "自動檢查更新",
		"check": "檢查更新",
		"checking": "檢查中…",
		"available": "有新版本",
		"update": "立即更新",
		"later": "3 天後提醒",
		"updating": "更新中…",
		"current": "已是最新",
		"held": "暫時無法更新",
		"missing": "請在 DSH Market 查看",
		"failed": "更新失敗",
		"unknown": "查詢更新狀態",
		"refresh": "已安裝，重新整理後生效",
		"reload": "重新整理視窗",
		"restart": "已安裝，請重新啟動 DSH",
		"save": "請先儲存草稿。現在重新整理視窗嗎？",
		"cancel": "取消",
		"local": "本機安裝 · 請在 DSH Market 管理更新",
		"install": "閒置時自動安裝",
		"idleHint": "閒置時安裝，需要重新啟動時會提示。",
		"history": "更新記錄",
		"feature": "新功能",
		"important": "建議更新",
		"ok": "知道了",
		"hide": "收合",
		"error": "無法儲存更新偏好，請重試。",
		"localIntro": "現在可在外掛設定查看更新記錄並檢查新版本。",
		"busy": "工作進行中，請在結束後再更新。",
		"waiting": "Market 等待期內"
	},
	ja: {
		"version": "プラグインのバージョン",
		"latest": "最新バージョン",
		"auto": "更新を自動確認",
		"check": "更新を確認",
		"checking": "確認中…",
		"available": "新しいバージョン",
		"update": "今すぐ更新",
		"later": "3日後に通知",
		"updating": "更新中…",
		"current": "最新です",
		"held": "現在は更新できません",
		"missing": "DSH Market で確認",
		"failed": "更新に失敗しました",
		"unknown": "更新状況を確認",
		"refresh": "インストール済み・再読み込みで反映",
		"reload": "再読み込み",
		"restart": "インストール済み・DSH を再起動してください",
		"save": "下書きを保存してください。再読み込みしますか？",
		"cancel": "キャンセル",
		"local": "ローカル版 · 更新は DSH Market で管理",
		"install": "アイドル時に自動インストール",
		"idleHint": "アイドル時にインストールし、再起動が必要な場合はお知らせします。",
		"history": "更新履歴",
		"feature": "新機能",
		"important": "更新を推奨",
		"ok": "了解",
		"hide": "閉じる",
		"error": "設定を保存できません。再試行してください。",
		"localIntro": "プラグイン設定から更新履歴と新しいバージョンを確認できます。",
		"busy": "タスクの完了後に更新してください。",
		"waiting": "Market での公開待ち"
	},
	ko: {
		"version": "플러그인 버전",
		"latest": "최신 버전",
		"auto": "자동 업데이트 확인",
		"check": "업데이트 확인",
		"checking": "확인 중…",
		"available": "새 버전",
		"update": "지금 업데이트",
		"later": "3일 후 알림",
		"updating": "업데이트 중…",
		"current": "최신 버전입니다",
		"held": "아직 업데이트할 수 없습니다",
		"missing": "DSH Market에서 확인",
		"failed": "업데이트 실패",
		"unknown": "업데이트 상태 확인",
		"refresh": "설치 완료 · 새로고침 후 적용",
		"reload": "창 새로고침",
		"restart": "설치 완료 · DSH를 다시 시작하세요",
		"save": "초안을 저장하세요. 지금 새로고침할까요?",
		"cancel": "취소",
		"local": "로컬 설치 · DSH Market에서 업데이트 관리",
		"install": "유휴 시 자동 설치",
		"idleHint": "유휴 상태에서 설치하고 재시작이 필요하면 알려드립니다.",
		"history": "업데이트 기록",
		"feature": "새 기능",
		"important": "업데이트 권장",
		"ok": "확인",
		"hide": "접기",
		"error": "설정을 저장할 수 없습니다. 다시 시도하세요.",
		"localIntro": "플러그인 설정에서 업데이트 기록과 새 버전을 확인하세요.",
		"busy": "작업이 끝나면 다시 업데이트하세요.",
		"waiting": "Market 대기 기간"
	},
	es: {
		"version": "Versión del complemento",
		"latest": "Última versión",
		"auto": "Buscar actualizaciones automáticamente",
		"check": "Buscar actualizaciones",
		"checking": "Buscando…",
		"available": "Nueva versión",
		"update": "Actualizar",
		"later": "Recordar en 3 días",
		"updating": "Actualizando…",
		"current": "Al día",
		"held": "Aún no disponible",
		"missing": "Consultar DSH Market",
		"failed": "Error al actualizar",
		"unknown": "Consultar estado",
		"refresh": "Instalada · Recarga para aplicar",
		"reload": "Recargar ventana",
		"restart": "Instalada · Reinicia DSH",
		"save": "Guarda los borradores. ¿Recargar ahora?",
		"cancel": "Cancelar",
		"local": "Instalación local · Gestiona las actualizaciones en DSH Market",
		"install": "Instalar en reposo",
		"idleHint": "Se instala en reposo. Te avisaremos si debes reiniciar.",
		"history": "Historial de cambios",
		"feature": "Novedades",
		"important": "Actualización recomendada",
		"ok": "Entendido",
		"hide": "Ocultar",
		"error": "No se guardaron los ajustes. Reintenta.",
		"localIntro": "Consulta el historial y busca actualizaciones en los ajustes del complemento.",
		"busy": "Actualiza cuando termine la tarea.",
		"waiting": "En espera en Market"
	},
	fr: {
		"version": "Version du module",
		"latest": "Dernière version",
		"auto": "Vérifier automatiquement",
		"check": "Vérifier les mises à jour",
		"checking": "Vérification…",
		"available": "Nouvelle version",
		"update": "Mettre à jour",
		"later": "Rappel dans 3 jours",
		"updating": "Mise à jour…",
		"current": "À jour",
		"held": "Pas encore disponible",
		"missing": "Voir DSH Market",
		"failed": "Échec de la mise à jour",
		"unknown": "Vérifier le statut",
		"refresh": "Installée · Rechargez pour appliquer",
		"reload": "Recharger la fenêtre",
		"restart": "Installée · Redémarrez DSH",
		"save": "Enregistrez vos brouillons. Recharger maintenant ?",
		"cancel": "Annuler",
		"local": "Installation locale · Gérez les mises à jour dans DSH Market",
		"install": "Installer pendant l’inactivité",
		"idleHint": "Installation au repos. Un message indique si un redémarrage est nécessaire.",
		"history": "Historique",
		"feature": "Nouveautés",
		"important": "Mise à jour recommandée",
		"ok": "Compris",
		"hide": "Masquer",
		"error": "Échec de l’enregistrement. Réessayez.",
		"localIntro": "Consultez l’historique et recherchez les mises à jour dans les réglages du module.",
		"busy": "Réessayez une fois la tâche terminée.",
		"waiting": "En attente sur Market"
	},
	de: {
		"version": "Plugin-Version",
		"latest": "Neueste Version",
		"auto": "Automatisch prüfen",
		"check": "Nach Updates suchen",
		"checking": "Prüfung läuft…",
		"available": "Update verfügbar",
		"update": "Aktualisieren",
		"later": "In 3 Tagen erinnern",
		"updating": "Aktualisierung läuft…",
		"current": "Aktuell",
		"held": "Noch nicht verfügbar",
		"missing": "In DSH Market prüfen",
		"failed": "Update fehlgeschlagen",
		"unknown": "Status prüfen",
		"refresh": "Installiert · Neu laden zum Anwenden",
		"reload": "Fenster neu laden",
		"restart": "Installiert · DSH neu starten",
		"save": "Bitte Entwürfe speichern. Jetzt neu laden?",
		"cancel": "Abbrechen",
		"local": "Lokal installiert · Updates in DSH Market verwalten",
		"install": "Bei Inaktivität installieren",
		"idleHint": "Installation im Leerlauf. Bei Bedarf erscheint ein Hinweis zum Neustart.",
		"history": "Versionsverlauf",
		"feature": "Neuigkeiten",
		"important": "Update empfohlen",
		"ok": "Verstanden",
		"hide": "Ausblenden",
		"error": "Speichern fehlgeschlagen. Erneut versuchen.",
		"localIntro": "Versionsverlauf und Updates findest du in den Plugin-Einstellungen.",
		"busy": "Nach Abschluss der Aufgabe erneut versuchen.",
		"waiting": "Market-Wartezeit"
	},
	pt: {
		"version": "Versão do plugin",
		"latest": "Última versão",
		"auto": "Verificar automaticamente",
		"check": "Buscar atualizações",
		"checking": "Verificando…",
		"available": "Nova versão",
		"update": "Atualizar",
		"later": "Lembrar em 3 dias",
		"updating": "Atualizando…",
		"current": "Em dia",
		"held": "Ainda indisponível",
		"missing": "Consultar DSH Market",
		"failed": "Falha na atualização",
		"unknown": "Verificar status",
		"refresh": "Instalada · Recarregue para aplicar",
		"reload": "Recarregar janela",
		"restart": "Instalada · Reinicie o DSH",
		"save": "Salve os rascunhos. Recarregar agora?",
		"cancel": "Cancelar",
		"local": "Instalação local · Gerencie atualizações no DSH Market",
		"install": "Instalar quando ocioso",
		"idleHint": "Instala quando ocioso. Avisaremos se for preciso reiniciar.",
		"history": "Histórico",
		"feature": "Novidades",
		"important": "Atualização recomendada",
		"ok": "Entendi",
		"hide": "Ocultar",
		"error": "Falha ao salvar. Tente novamente.",
		"localIntro": "Veja o histórico e procure atualizações nas configurações do plugin.",
		"busy": "Atualize após a conclusão da tarefa.",
		"waiting": "Em espera no Market"
	},
	ru: {
		"version": "Версия плагина",
		"latest": "Последняя версия",
		"auto": "Проверять автоматически",
		"check": "Проверить обновления",
		"checking": "Проверка…",
		"available": "Есть обновление",
		"update": "Обновить",
		"later": "Напомнить через 3 дня",
		"updating": "Обновление…",
		"current": "Версия актуальна",
		"held": "Пока недоступно",
		"missing": "Проверить в DSH Market",
		"failed": "Ошибка обновления",
		"unknown": "Проверить статус",
		"refresh": "Установлено · Обновите окно",
		"reload": "Обновить окно",
		"restart": "Установлено · Перезапустите DSH",
		"save": "Сохраните черновики. Обновить окно?",
		"cancel": "Отмена",
		"local": "Локальная установка · Обновления в DSH Market",
		"install": "Устанавливать во время простоя",
		"idleHint": "Установка во время простоя. Сообщим, если потребуется перезапуск.",
		"history": "История версий",
		"feature": "Что нового",
		"important": "Рекомендуем обновить",
		"ok": "Понятно",
		"hide": "Скрыть",
		"error": "Не удалось сохранить настройки. Повторите попытку.",
		"localIntro": "История версий и проверка обновлений доступны в настройках плагина.",
		"busy": "Обновите после завершения задачи.",
		"waiting": "Ожидание в Market"
	},
	id: {
		"version": "Versi plugin",
		"latest": "Versi terbaru",
		"auto": "Periksa otomatis",
		"check": "Periksa pembaruan",
		"checking": "Memeriksa…",
		"available": "Versi baru",
		"update": "Perbarui",
		"later": "Ingatkan 3 hari lagi",
		"updating": "Memperbarui…",
		"current": "Sudah terbaru",
		"held": "Belum tersedia",
		"missing": "Periksa di DSH Market",
		"failed": "Pembaruan gagal",
		"unknown": "Periksa status",
		"refresh": "Terpasang · Muat ulang untuk menerapkan",
		"reload": "Muat ulang jendela",
		"restart": "Terpasang · Mulai ulang DSH",
		"save": "Simpan draf dahulu. Muat ulang sekarang?",
		"cancel": "Batal",
		"local": "Instalasi lokal · Kelola pembaruan di DSH Market",
		"install": "Instal saat tidak aktif",
		"idleHint": "Diinstal saat tidak aktif. Anda akan diberi tahu jika perlu memulai ulang.",
		"history": "Riwayat versi",
		"feature": "Fitur baru",
		"important": "Pembaruan disarankan",
		"ok": "Mengerti",
		"hide": "Tutup",
		"error": "Gagal menyimpan. Coba lagi.",
		"localIntro": "Lihat riwayat dan periksa pembaruan di pengaturan plugin.",
		"busy": "Perbarui setelah tugas selesai.",
		"waiting": "Menunggu di Market"
	},
	vi: {
		"version": "Phiên bản tiện ích",
		"latest": "Mới nhất",
		"auto": "Tự động kiểm tra",
		"check": "Kiểm tra cập nhật",
		"checking": "Đang kiểm tra…",
		"available": "Có phiên bản mới",
		"update": "Cập nhật",
		"later": "Nhắc sau 3 ngày",
		"updating": "Đang cập nhật…",
		"current": "Đã là bản mới nhất",
		"held": "Chưa thể cập nhật",
		"missing": "Kiểm tra trên DSH Market",
		"failed": "Cập nhật thất bại",
		"unknown": "Kiểm tra trạng thái",
		"refresh": "Đã cài · Tải lại để áp dụng",
		"reload": "Tải lại cửa sổ",
		"restart": "Đã cài · Khởi động lại DSH",
		"save": "Hãy lưu bản nháp. Tải lại ngay?",
		"cancel": "Hủy",
		"local": "Cài đặt cục bộ · Quản lý cập nhật trong DSH Market",
		"install": "Cài khi không hoạt động",
		"idleHint": "Cài khi rảnh. Bạn sẽ được báo nếu cần khởi động lại.",
		"history": "Lịch sử cập nhật",
		"feature": "Tính năng mới",
		"important": "Nên cập nhật",
		"ok": "Đã hiểu",
		"hide": "Thu gọn",
		"error": "Không lưu được. Hãy thử lại.",
		"localIntro": "Xem lịch sử và kiểm tra cập nhật trong cài đặt tiện ích.",
		"busy": "Hãy cập nhật khi tác vụ kết thúc.",
		"waiting": "Đang chờ trên Market"
	}
};

//#endregion
//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/home.json
var home_default = {
	en: [
		"Plugin updates",
		"Update all",
		"Installed",
		"Restart DSH to apply",
		"Details",
		"Language",
		"Close",
		"Updated",
		"See what changed in plugin settings.",
		"Auto"
	],
	zh: [
		"插件更新",
		"全部更新",
		"已安装",
		"重启 DSH 后生效",
		"更新详情",
		"语言",
		"关闭",
		"已更新",
		"可在插件设置中查看更新记录。",
		"自动"
	],
	"zh-Hant": [
		"外掛更新",
		"全部更新",
		"已安裝",
		"重新啟動 DSH 後生效",
		"更新詳情",
		"語言",
		"關閉",
		"已更新",
		"可在外掛設定中查看更新紀錄。",
		"自動"
	],
	ja: [
		"プラグインの更新",
		"すべて更新",
		"インストール済み",
		"DSH の再起動後に反映",
		"詳細",
		"言語",
		"閉じる",
		"更新済み",
		"プラグイン設定で更新履歴を確認できます。",
		"自動"
	],
	ko: [
		"플러그인 업데이트",
		"모두 업데이트",
		"설치됨",
		"DSH를 다시 시작하면 적용됩니다",
		"상세 정보",
		"언어",
		"닫기",
		"업데이트됨",
		"플러그인 설정에서 변경 내역을 확인하세요.",
		"자동"
	],
	es: [
		"Actualizaciones",
		"Actualizar todo",
		"Instalado",
		"Reinicia DSH para aplicar",
		"Detalles",
		"Idioma",
		"Cerrar",
		"Actualizado",
		"Consulta el historial en los ajustes del complemento.",
		"Automático"
	],
	fr: [
		"Mises à jour",
		"Tout mettre à jour",
		"Installé",
		"Redémarrez DSH pour appliquer",
		"Détails",
		"Langue",
		"Fermer",
		"Mis à jour",
		"Consultez l’historique dans les réglages du module.",
		"Automatique"
	],
	de: [
		"Plugin-Updates",
		"Alle aktualisieren",
		"Installiert",
		"DSH neu starten, um Änderungen anzuwenden",
		"Details",
		"Sprache",
		"Schließen",
		"Aktualisiert",
		"Der Verlauf steht in den Plugin-Einstellungen.",
		"Automatisch"
	],
	pt: [
		"Atualizações",
		"Atualizar tudo",
		"Instalado",
		"Reinicie o DSH para aplicar",
		"Detalhes",
		"Idioma",
		"Fechar",
		"Atualizado",
		"Veja o histórico nas configurações do plugin.",
		"Automático"
	],
	ru: [
		"Обновления плагинов",
		"Обновить все",
		"Установлено",
		"Перезапустите DSH для применения",
		"Подробнее",
		"Язык",
		"Закрыть",
		"Обновлено",
		"История доступна в настройках плагина.",
		"Авто"
	],
	id: [
		"Pembaruan plugin",
		"Perbarui semua",
		"Terpasang",
		"Mulai ulang DSH untuk menerapkan",
		"Detail",
		"Bahasa",
		"Tutup",
		"Diperbarui",
		"Lihat riwayat di pengaturan plugin.",
		"Otomatis"
	],
	vi: [
		"Cập nhật tiện ích",
		"Cập nhật tất cả",
		"Đã cài đặt",
		"Khởi động lại DSH để áp dụng",
		"Chi tiết",
		"Ngôn ngữ",
		"Đóng",
		"Đã cập nhật",
		"Xem lịch sử trong phần cài đặt tiện ích.",
		"Tự động"
	]
};

//#endregion
//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/skin.js
var skin_default = `
.dsh-sdk-notice {
 --fg:light-dark(#18222d,#f0f5fa);--sub:light-dark(#566474,#bdc8d3);--paper:light-dark(white,#20242b);--edge:light-dark(#e4e9ed,#3c434d);--ink:light-dark(#006c60,#71e1c7);--tint:light-dark(#eaf7f3,#193d38);--hover:light-dark(#f1f4f5,#303842);color:var(--fg);
}
.dsh-sdk-notice,.dsh-sdk-notice *{box-sizing:border-box;font:13px/1.46 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;letter-spacing:normal;text-align:left}
.dsh-sdk-notice button{cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:6px 9px;border-radius:8px;color:inherit;background:transparent;border:0;font-weight:500;text-align:center}
.dsh-sdk-notice button:hover{background:var(--hover)}
.dsh-sdk-notice button:focus-visible{outline:2px solid var(--ink)}
.dsh-sdk-notice svg,.dsh-sdk-notice img{flex:none}
.dsh-sdk-notice .entry{padding:4px 8px;white-space:nowrap;border-radius:20px;font-weight:550;color:var(--ink);background:var(--tint)}
.dsh-sdk-notice .entry:hover,.dsh-sdk-notice .entry[aria-expanded=true]{box-shadow:inset 0 0 0 1px #11867633;background:var(--tint)}
.dsh-sdk-notice .num{font-size:11px;font-weight:650;min-width:16px;text-align:center;background:var(--ink);color:var(--paper);border-radius:12px}
.dsh-sdk-notice.panel{position:fixed;inset:auto;margin:0;padding:0;background:var(--paper);border:1px solid var(--edge);border-radius:15px;box-shadow:0 9px 32px #142b4214,0 2px 6px #142b420d;overflow:auto;overscroll-behavior:contain;z-index:99999}
.dsh-sdk-notice.panel:popover-open{display:flex;flex-direction:column}
.dsh-sdk-notice :is(.top,.bottom){display:flex;align-items:center;gap:8px;flex:none}
.dsh-sdk-notice .top{padding:9px 10px 4px 17px}
.dsh-sdk-notice .top strong{font-weight:630;font-size:14px}
.dsh-sdk-notice .total{font-size:11px;line-height:18px;min-width:18px;text-align:center;border-radius:6px;background:var(--hover);color:var(--sub)}
.dsh-sdk-notice button.close{margin-left:auto;padding:6px;color:var(--sub)}
.dsh-sdk-notice .list{overflow:auto;min-height:40px;padding:0 8px 6px}
.dsh-sdk-notice .identity{display:grid;width:100%;align-items:center;justify-content:initial;text-align:left;grid-template-columns:24px minmax(0,1fr) auto auto 12px;gap:9px;padding:9px 8px}
.dsh-sdk-notice .identity img{width:24px;height:24px;border-radius:7px}
.dsh-sdk-notice .identity b{font-size:13px;font-weight:550;overflow-wrap:anywhere;line-height:1.35}
.dsh-sdk-notice .identity>svg{color:var(--sub);width:12px}
.dsh-sdk-notice .ver{color:var(--sub);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
.dsh-sdk-notice .badge{display:inline-flex;color:var(--ink);gap:3px;align-items:center;font-size:12px;font-weight:520;max-width:90px;overflow-wrap:anywhere}
.dsh-sdk-notice .badge:is([data-phase=failed],[data-phase=unknown]){color:light-dark(#a54e09,#ffc681)}
.dsh-sdk-notice[data-single=false] .identity[aria-expanded=true]{background:var(--hover)}
.dsh-sdk-notice progress{display:block;margin:0 auto 6px;width:94%;accent-color:var(--ink);height:5px}
.dsh-sdk-notice :is(.detail,.shared,.notice-status){color:var(--sub);font-size:12px;line-height:1.55;overflow-wrap:anywhere}
.dsh-sdk-notice .detail{margin:5px 9px 8px 41px}
.dsh-sdk-notice :is(.shared,.notice-status){margin:4px 8px;padding:9px 12px;background:var(--hover);border-radius:9px}
.dsh-sdk-notice .shared strong{margin-right:8px;font-weight:600;font-size:12px;color:var(--fg)}
.dsh-sdk-notice .shared small{display:block;margin-block:3px;font-size:11px}
.dsh-sdk-notice .notice-status{margin:1px 15px 8px;color:var(--ink);background:var(--tint);flex:none}
.dsh-sdk-notice .go{font-size:12px;color:var(--ink);padding:3px 0;margin-right:12px}
.dsh-sdk-notice .go:hover{background:none;text-decoration:underline}
.dsh-sdk-notice .bottom{border-top:1px solid var(--edge);justify-content:space-between;padding:8px 12px 9px 9px}
.dsh-sdk-notice .minor{color:var(--sub);font-size:12px}
.dsh-sdk-notice .main{color:var(--ink);background:var(--tint);font-weight:570;padding:6px 13px;font-size:12px}
.dsh-sdk-notice .main[data-primary=true]{background:var(--ink);color:var(--paper)}
.dsh-sdk-notice .main:hover{filter:brightness(.94)}
.dsh-sdk-notice.panel[data-single=true] .top{position:absolute;z-index:1;right:4px;top:3px;padding:4px}
.dsh-sdk-notice.panel[data-single=true] .list{padding-top:5px}
.dsh-sdk-notice.panel[data-single=true] .identity{grid-template-columns:34px auto 1fr;padding-right:32px;gap:3px 10px}
.dsh-sdk-notice.panel[data-single=true] img{grid-row:span 2;width:34px;height:34px;border-radius:10px}
.dsh-sdk-notice.panel[data-single=true] b{grid-column:2/-1;font-size:14px;font-weight:600}
.dsh-sdk-notice.panel[data-single=true] .badge{max-width:none}
.dsh-sdk-notice.panel[data-single=true] .detail{margin:0 10px 6px 52px}
.dsh-sdk-notice.panel.compact[data-single=false] .identity{padding-block:5px}
.dsh-sdk-notice.panel.compact .top{padding-block:5px 1px}
.dsh-sdk-notice.panel.compact .bottom{padding-block:6px}
.dsh-sdk-notice.panel[data-single=true] button.identity:hover{background:transparent}
.dsh-sdk-notice.panel[data-single=true] button.identity:hover b{color:var(--ink)}
.dsh-sdk-notice.panel.compact .shared{padding:6px 10px}
@media(prefers-reduced-motion:no-preference){
.dsh-sdk-notice.panel:popover-open,.dsh-sdk-notice :is(.detail,.shared){animation:dsh-sdk-enter .16s ease-out}
@keyframes dsh-sdk-enter{from{opacity:0;translate:0 4px}to{opacity:1;translate:0 0}}
}
`;

//#endregion
//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/home.tsx
function day$1() {
	return (/* @__PURE__ */ new Date()).toLocaleDateString("sv-SE");
}
const icon = (d) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
	width: "15",
	height: "15",
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 1.8,
	strokeLinecap: "round",
	strokeLinejoin: "round",
	"aria-hidden": "true",
	children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d })
});
const ok = icon("m4 12 5 5L20 6");
const stars = icon("M10 3Q11 11 19 12Q11 13 10 21Q9 13 1 12Q9 11 10 3M19 2v6m-3-3h6");
const idleSubscribe = () => () => {};
const emptyInput = () => false;
function Home({ item, service, input, useInput, navigation }) {
	const language = (0, react.useSyncExternalStore)(service?.subscribe ? (fn) => service.subscribe(fn) : idleSubscribe, () => {
		const snapshot = service?.getSnapshot?.();
		return typeof snapshot === "string" ? snapshot : snapshot?.active ?? service?.getLocale?.() ?? document.documentElement.lang;
	});
	const hub = registry();
	(0, react.useSyncExternalStore)(hub.subscribe, hub.snapshot, hub.snapshot);
	(0, react.useEffect)(() => {
		item.market.enter();
	}, [item]);
	if (hub.members.values().next().value?.market !== item.market) return null;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Center, {
		hub,
		hostLanguage: language,
		navigation,
		input,
		useInput: useInput ?? emptyInput
	});
}
function Center({ hub, hostLanguage, navigation, input, useInput }) {
	const empty = useInput((s) => s.draft === "" && !s.attachmentIds?.length);
	const [open, setOpen] = (0, react.useState)(false), [expanded, expand] = (0, react.useState)("");
	const details = expanded === "*";
	const [paused, pause] = (0, react.useState)(false), [busy, setBusy] = (0, react.useState)(false);
	const [now, clock] = (0, react.useState)(() => Date.now());
	const anchor = (0, react.useRef)(null), panel = (0, react.useRef)(null), typing = (0, react.useRef)(false), handled = (0, react.useRef)(false);
	const lang = locale(hostLanguage);
	const l = update_labels_default[lang], [title, all, installed, restart, more, , close, updated, fallback] = home_default[lang];
	const [view, tryNow, common] = notice_default[lang];
	const items = rows(hub, lang, now), count = items.length;
	const key$2 = items.map((r) => r.id + r.phase + r.level).join(",");
	const pending$1 = items.filter((r) => r.phase === "available"), finished = items.some((r) => r.complete);
	const progress = busy || items.some((r) => r.phase === "updating");
	const retry = items.filter((r) => ["failed", "unknown"].includes(r.phase));
	const hide = () => {
		handled.current = true;
		setOpen(false);
		expand("");
		pause(false);
	};
	(0, react.useEffect)(() => {
		const input$1 = (e) => {
			if (e.target.closest?.("textarea,input,[contenteditable=true]")) {
				typing.current = true;
				hide();
			}
		};
		const outside = (e) => {
			if (!panel.current?.contains(e.target) && !anchor.current?.contains(e.target)) hide();
		};
		const escape = (e) => {
			if (e.key === "Escape" && panel.current) {
				hide();
				anchor.current?.focus();
			}
		};
		const visible = () => {
			if (document.hidden) hide();
		};
		document.addEventListener("input", input$1, true);
		document.addEventListener("pointerdown", outside, true);
		document.addEventListener("keydown", escape, true);
		document.addEventListener("visibilitychange", visible);
		const timer = setInterval(() => clock(Date.now()), 6e4);
		return () => {
			clearInterval(timer);
			document.removeEventListener("input", input$1, true);
			document.removeEventListener("pointerdown", outside, true);
			document.removeEventListener("keydown", escape, true);
			document.removeEventListener("visibilitychange", visible);
		};
	}, []);
	(0, react.useEffect)(() => {
		if (!count) {
			setOpen(false);
			return;
		}
		if (open) {
			try {
				viewed(items, localStorage, day$1());
			} catch {}
			return;
		}
		if (handled.current || typing.current) return;
		const id$3 = setTimeout(() => {
			if (document.hidden || handled.current || typing.current) return;
			try {
				if (canPrompt(items, localStorage, day$1())) {
					handled.current = true;
					setOpen(true);
				}
			} catch {}
		}, 2e3);
		return () => clearTimeout(id$3);
	}, [key$2, open]);
	(0, react.useEffect)(() => {
		if (!open || paused || progress || expanded) return;
		const id$3 = setTimeout(hide, 8e3);
		return () => clearTimeout(id$3);
	}, [
		open,
		paused,
		progress,
		expanded,
		key$2
	]);
	(0, react.useLayoutEffect)(() => {
		const el = panel.current, button$1 = anchor.current;
		if (!el || !button$1 || !open) return;
		function place() {
			const r = button$1.getBoundingClientRect();
			const side = innerWidth - r.right + 188 >= 346 && r.right > 640;
			el.style.width = side ? Math.min(count === 1 ? 340 : 384, innerWidth - r.right + 188) + "px" : "min(376px,calc(100vw - 24px))";
			el.classList.toggle("compact", count >= 4 || r.top - (side ? 9 : 79) < 309);
			const w = el.offsetWidth;
			el.style.left = Math.max(12, Math.min(innerWidth - w - 12, side ? Math.max(r.right - w, r.right - 205) : r.right - w)) + "px";
			const gap = side || r.top < 340 ? 10 : 64;
			el.style.bottom = innerHeight - r.top + gap + "px";
			el.style.maxHeight = Math.max(100, r.top - gap - 14) + "px";
		}
		el.showPopover?.();
		place();
		const observer = new ResizeObserver(place);
		observer.observe(button$1);
		window.addEventListener("resize", place);
		return () => {
			observer.disconnect();
			window.removeEventListener("resize", place);
			el.hidePopover?.();
		};
	}, [open, count]);
	(0, react.useLayoutEffect)(() => {
		const list = panel.current?.querySelector(".list");
		if (!open || !list) return;
		if (!expanded || expanded === "*") list.scrollTop = 0;
		else list.querySelector(".identity[aria-expanded=true]")?.parentElement?.scrollIntoView({ block: "nearest" });
	}, [expanded, open]);
	if (!count) return null;
	async function act() {
		if (progress) {
			hide();
			return;
		}
		if (pending$1.length) {
			setBusy(true);
			try {
				await installSelected(hub, pending$1);
			} finally {
				setBusy(false);
			}
			return;
		}
		if (retry.length) {
			for (const r of retry) await r.market.check(true);
			return;
		}
		hide();
		for (const r of items) {
			if (r.complete) r.market.dismiss();
			if (r.fresh) r.market.introduced();
		}
	}
	const caption = progress ? l.updating : finished && !pending$1.length ? installed : title;
	const action = progress ? l.hide : pending$1.length > 1 ? all : pending$1.length ? l.update : retry.length ? l.check : l.ok;
	const single = count === 1;
	const blocked = items.some((r) => r.phase === "available" && r.market.get().blocked);
	const groups = /* @__PURE__ */ new Map();
	for (const r of items) {
		const text = r.note || fallback;
		const group = groups.get(text) ?? [];
		group.push(r.label);
		groups.set(text, group);
	}
	const link$1 = (r) => navigation?.openBundle && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
		type: "button",
		className: "go",
		onClick: () => {
			navigation.openBundle(r.name);
			hide();
		},
		children: [view, " ↗"]
	});
	const display = items.map((r) => {
		const text = r.note || fallback, shared = details && groups.get(text).length > 1;
		const shown = details && !shared || expanded === r.id;
		const done = r.fresh || r.complete;
		const status = r.fresh ? updated : r.complete ? installed : r.phase === "updating" ? l.updating + (r.percent == null ? "" : " " + r.percent + "%") : r.phase === "failed" ? l.failed : r.phase === "unknown" ? l.unknown : l.available;
		const identity = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
				src: r.icon,
				alt: ""
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: r.label }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: "ver",
				children: ["v", r.version]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: "badge",
				"data-phase": r.phase,
				title: status,
				"aria-label": status,
				children: [done ? ok : null, !done || single ? status : null]
			})
		] });
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: "item",
			"data-sdk-package": r.name,
			children: [
				single ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					className: "identity",
					type: "button",
					"aria-expanded": details,
					onClick: () => expand(details ? "" : "*"),
					children: identity
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "identity",
					"aria-expanded": shown,
					onClick: () => expand(shown && !details ? "" : r.id),
					children: [identity, icon(shown ? "m6 15 6-6 6 6" : "m9 6 6 6-6 6")]
				}),
				r.phase === "updating" && r.percent != null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("progress", {
					max: "100",
					value: r.percent
				}),
				(shown || r.level === "important" && !shared) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "detail",
					children: [
						!shared && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: text }),
						shown && r.phase === "available" && r.market.get().install && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: l.install }),
						shown && link$1(r),
						r.example && empty && input?.captureInsertion && input?.insertText && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							className: "go",
							type: "button",
							onClick: () => {
								if (input.insertText(r.example, input.captureInsertion())) {
									hide();
									r.market.introduced();
								}
							},
							children: [tryNow, " →"]
						})
					]
				})
			]
		}, r.id);
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: "dsh-sdk-notice",
		lang,
		"data-sdk-home": "v1",
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: skin_default }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				ref: anchor,
				className: "entry",
				"aria-label": caption + " " + count,
				"aria-expanded": open,
				onClick: () => {
					if (open) hide();
					else {
						handled.current = true;
						setOpen(true);
					}
				},
				children: [
					finished ? ok : stars,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "caption",
						children: caption
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "num",
						children: count
					})
				]
			}),
			open && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: panel,
				popover: "manual",
				className: "dsh-sdk-notice panel",
				lang,
				"data-single": single,
				role: "dialog",
				"aria-label": title,
				onMouseEnter: () => pause(true),
				onMouseLeave: () => pause(!!panel.current?.contains(document.activeElement)),
				onFocus: () => pause(true),
				onBlur: (e) => {
					if (!e.currentTarget.contains(e.relatedTarget)) pause(false);
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "top",
						children: [!single && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: title }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "total",
							children: count
						})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							className: "close",
							type: "button",
							"aria-label": close,
							onClick: hide,
							children: icon("M6 6l12 12M18 6 6 18")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "list",
						children: [details && [...groups].map(([s, names]) => names.length > 1 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "shared",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: common }),
								names.length < count && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: names.join(" · ") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: s })
							]
						}, s)), display]
					}),
					(blocked || finished) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "notice-status",
						role: "status",
						children: blocked ? l.busy : restart
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "bottom",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "minor",
							"aria-expanded": details,
							onClick: () => expand(details ? "" : "*"),
							children: [details ? l.hide : more, icon(details ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6")]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "main",
							"data-primary": !!pending$1.length && !progress,
							onClick: act,
							children: action
						})]
					})
				]
			})
		]
	});
}

//#endregion
//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/market.js
const options = {
	credentials: "same-origin",
	mode: "same-origin",
	redirect: "error",
	cache: "no-store"
};
function waiting(x) {
	return x?.staleTarget === true || x?.failureCode === "PROFILE_RELEASE_BLOCKED" || /latest release is held|当前最新版仍在等待期|release-age wait|eligible update target changed/i.test(x?.message ?? x?.error ?? "");
}
async function desktopOffer(x, newer$1) {
	const held = {
		...x,
		updateAvailable: false
	};
	const r = await fetch("/dsh-market/updates", {
		...options,
		signal: AbortSignal.timeout(1e4)
	});
	if (r.status === 404) return x;
	if (!r.ok) throw Error("market status");
	const info = (await r.json()).updates?.[x.name];
	if (info?.kind === "npm" && info.current === x.installedVersion && info.heldUpdate?.latest === x.latestVersion) held.waiting = true;
	if (!x.updateAvailable || !info || info.kind !== "npm" || info.current !== x.installedVersion || info.profileBlocked || info.updateAvailable !== true || (info.compatibleVersion ?? info.latest) !== x.latestVersion) return held;
	if (info.compatibleVersion) return x;
	const v = info.eligibleVersion;
	if (!v) return info.heldUpdate ? held : x;
	if (!newer$1(v, x.installedVersion) || newer$1(v, x.latestVersion)) return held;
	if (v === x.latestVersion) return x;
	return {
		...x,
		latestVersion: v,
		pin: v
	};
}
async function installEligible(name$1, eligibleVersion) {
	const r = await fetch("/dsh-market/update", {
		...options,
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			name: name$1,
			eligibleVersion
		}),
		signal: AbortSignal.timeout(12e4)
	});
	const result = await r.json();
	if (waiting(result)) return { held: true };
	if (!r.ok || result.ok !== true || result.cancelled || result.stale) return { failed: true };
	return {
		live: result.activation?.[name$1]?.state === "live",
		restartRequired: result.activation?.[name$1]?.state === "restart",
		refreshRequired: result.needsRefresh === true
	};
}

//#endregion
//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/updates.js
const schema = "dsh-market/update-api/v1";
const base = "/dsh-market/api/v1/";
const day = 864e5;
const stable = (v) => typeof v === "string" && /^\d{1,9}\.\d{1,9}\.\d{1,9}$/.test(v);
function newer(a, b) {
	if (!stable(a) || !stable(b)) return false;
	const right = b.split(".").map(Number);
	for (const [i, x] of a.split(".").map(Number).entries()) if (x !== right[i]) return x > right[i];
	return false;
}
function read(key$2) {
	try {
		return JSON.parse(localStorage.getItem(key$2) || "null");
	} catch {
		return null;
	}
}
function write(key$2, value) {
	try {
		localStorage.setItem(key$2, JSON.stringify(value));
	} catch {}
}
async function request(path, body) {
	const r = await fetch(base + path, {
		method: body ? "POST" : "GET",
		credentials: "same-origin",
		mode: "same-origin",
		redirect: "error",
		cache: "no-store",
		signal: AbortSignal.timeout(body ? 2e4 : 1e4),
		...body ? {
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body)
		} : {}
	});
	if (!r.ok) {
		const detail = await r.json().catch(() => null);
		if (body && waiting(detail?.failure ?? detail)) return { held: true };
		throw Error("market");
	}
	const data = await r.json();
	if (data.schema !== schema) throw Error("schema");
	return data;
}
function createUpdater(name$1, build, local) {
	const key$2 = "dsh.update.v1." + name$1;
	let state = {
		phase: "idle",
		version: build,
		auto: read(key$2 + ".auto") !== false,
		until: 0
	};
	const listeners$2 = /* @__PURE__ */ new Set();
	let active = false, next = 0, cache = "", opKey = "", pending$1;
	function set(part) {
		state = {
			...state,
			...part
		};
		listeners$2.forEach((f) => f());
	}
	let last = 0, disposed = false, queued = false, after = 0, initialized;
	function idleEnabled(p, source = state.source, desktop = state.desktop) {
		return desktop === true && source === "npm" && (p?.check ?? state.auto) === true && !!p && (p.install === void 0 || p.install === true);
	}
	function restore(p) {
		prefs = p;
		set({
			auto: p.check ?? state.auto,
			install: idleEnabled(p),
			seen: p.seen,
			dismiss: p.dismiss,
			saved: true
		});
	}
	function init() {
		return initialized ??= local ? local({}).then((r) => restore(r.prefs)).catch(() => {
			initialized = void 0;
		}) : Promise.resolve();
	}
	async function save(patch) {
		if (!local) return;
		try {
			restore((await local({ patch })).prefs);
		} catch {
			set({
				install: false,
				saved: false
			});
		}
	}
	let prefs = {};
	function valid(x) {
		return x?.name === name$1 && ["npm", "linked"].includes(x.source) && stable(x.installedVersion) && typeof x.updateAvailable === "boolean" && (x.latestVersion === null || stable(x.latestVersion));
	}
	async function discover() {
		const c = await request("capabilities");
		if (!c.features?.check || c.endpoints?.updates !== base + "updates") throw Error("unsupported");
		const profile = key$2 + "." + c.profile;
		cache = profile + "." + build + ".cache";
		opKey = profile + ".operation";
		return c;
	}
	async function lookup(manual, desktop) {
		const x = (await request("updates?name=" + encodeURIComponent(name$1) + (manual ? "&force=1" : ""))).package;
		if (!valid(x)) throw Error("unsupported source");
		if (desktop && x.source === "npm" && newer(x.latestVersion, x.installedVersion)) return desktopOffer(x, newer);
		return x;
	}
	let activated;
	function live(version$1) {
		return build === version$1 || activated === version$1 || registry().members.get(name$1)?.version === version$1;
	}
	function hold() {
		last = Date.now();
		next = last + 36e5;
		write(cache, null);
		set({
			phase: "held",
			waiting: true,
			percent: void 0,
			blocked: false,
			background: false
		});
	}
	async function installed(version$1, outcome, desktop) {
		if (desktop && !outcome?.restartRequired && !live(version$1) && registry().members.has(name$1)) await new Promise((resolve) => {
			const done = () => {
				clearTimeout(timer);
				off();
				resolve();
			};
			const timer = setTimeout(done, 3500);
			const off = registry().subscribe(() => {
				if (live(version$1)) done();
			});
		});
		const phase = outcome?.restartRequired ? "restart" : live(version$1) ? "current" : outcome?.refreshRequired ? "refresh" : outcome?.live ? "current" : desktop ? "restart" : "refresh";
		if (phase === "current") activated = version$1;
		set({
			phase,
			version: version$1,
			target: version$1,
			percent: void 0,
			background: false
		});
	}
	function show(x, c, time) {
		next = time + (x.latestVersion && newer(x.latestVersion, x.installedVersion) && !x.updateAvailable ? 36e5 : day);
		const version$1 = x.installedVersion, target = x.latestVersion || void 0;
		const can = c.features.update && c.features.progress && c.endpoints.operations === base + "operations";
		const phase = newer(version$1, build) && !live(version$1) ? c.runtime === "desktop" ? "restart" : "refresh" : x.source === "linked" ? target && newer(target, version$1) && x.updateAvailable ? "manual" : "local" : !target ? "missing" : newer(target, version$1) ? x.updateAvailable && can ? "available" : "held" : "current";
		const until = prefs.later === target ? prefs.until : read(key$2 + ".later." + target);
		after = prefs.retry === target ? prefs.after || 0 : 0;
		if (local && target && ["available", "manual"].includes(phase) && !release(state.notes, target, "en")) local({ notes: true }).then((r) => {
			if (state.target === target) set({ notes: r.notes });
		}).catch(() => {});
		set({
			version: version$1,
			target,
			blocked: false,
			waiting: x.waiting === true,
			source: x.source,
			install: state.saved === true && idleEnabled(prefs, x.source, c.runtime === "desktop"),
			desktop: c.runtime === "desktop",
			failures: prefs.retry === target ? prefs.failures : 0,
			phase,
			until: typeof until === "number" ? until : 0,
			percent: void 0
		});
	}
	async function follow(record) {
		const { id: id$3, before, target } = record;
		for (let i = 0; i < 120; i++) {
			await new Promise((resolve) => setTimeout(resolve, i < 10 ? 850 : 2500));
			const data = await request("operations?operationId=" + encodeURIComponent(id$3));
			const o = data.operation ?? data;
			if (o.operationId !== id$3 || o.packageName !== name$1 || o.kind !== "update") throw Error("wrong operation");
			if ([
				"queued",
				"running",
				"verifying"
			].includes(o.state)) {
				const n = o.progress?.percent;
				set({ percent: Number.isFinite(n) ? Math.min(99, Math.max(0, Math.round(n))) : void 0 });
				continue;
			}
			pending$1 = null;
			write(opKey, null);
			write(cache, null);
			next = 0;
			if (o.state === "failed" && waiting(o.failure)) {
				hold();
				return;
			}
			if (o.state !== "succeeded" || o.beforeVersion !== before || !newer(o.installedVersion, before) || newer(target, o.installedVersion)) {
				set({ phase: "failed" });
				return;
			}
			await installed(o.installedVersion, o.outcome, record.desktop);
			return;
		}
		throw Error("pending");
	}
	async function check(manual = false, foreground = false) {
		if (local) await init();
		if (state.phase === "restart" && live(state.version)) set({ phase: "current" });
		if (!manual && state.phase === "held" && Date.now() < next) return;
		const interval = local ? foreground ? 9e5 : 36e5 : day;
		if (active || state.phase === "restart" || !manual && (!state.auto || Date.now() < next && (!local || Date.now() - last < interval))) return;
		active = true;
		if (manual || state.phase === "idle") set({ phase: "checking" });
		try {
			const c = await discover();
			const record = pending$1 || read(opKey);
			if (record?.id && record.boot === c.bootId && record.build === build && Date.now() - record.at < 6e5) {
				pending$1 = record;
				set({
					blocked: false,
					phase: "updating",
					desktop: c.runtime === "desktop",
					source: "npm",
					target: record.target
				});
				await follow(record);
				return;
			}
			pending$1 = null;
			const saved = read(cache), now = Date.now();
			if (!manual && saved?.at <= now && now - saved.at < interval && valid(saved.value) && saved.value.installedVersion === build) {
				last = saved.at;
				show(saved.value, c, saved.at);
				return;
			}
			const value = await lookup(manual, c.runtime === "desktop");
			last = now;
			write(cache, {
				at: now,
				value
			});
			show(value, c, now);
		} catch {
			last = Date.now();
			next = last + 9e5;
			set({
				phase: pending$1 ? "unknown" : "missing",
				blocked: false
			});
		} finally {
			active = false;
		}
	}
	async function update(background = false) {
		if (active || state.phase !== "available" || disposed) return;
		active = true;
		const before = state.version, target = state.target;
		set({
			blocked: false,
			phase: "updating",
			percent: void 0,
			background
		});
		let sent = false;
		try {
			const c = await discover(), x = await lookup(true, c.runtime === "desktop");
			write(cache, {
				at: Date.now(),
				value: x
			});
			if (!c.features.update || !c.features.progress || c.endpoints.operations !== base + "operations" || x.source !== "npm" || background && c.runtime !== "desktop" || !x.updateAvailable || x.installedVersion !== before || x.latestVersion !== target || !target || !newer(target, before)) {
				show(x, c, Date.now());
				return;
			}
			if (!background && local && (await local({})).busy) {
				set({
					phase: "available",
					blocked: true
				});
				return;
			}
			if (background && !await ready()) {
				set({
					phase: "available",
					background: false
				});
				return;
			}
			if (disposed) return;
			sent = true;
			if (x.pin && x.pin === target) {
				const result = await installEligible(name$1, target);
				write(cache, null);
				next = 0;
				if (result.held) {
					hold();
					return;
				}
				if (result.failed) {
					set({ phase: "failed" });
					return;
				}
				const actual = await lookup(true, false);
				if (actual.installedVersion !== target || actual.source !== "npm") {
					set({ phase: "unknown" });
					return;
				}
				await installed(target, result, true);
				return;
			}
			const r = await request("updates", { packageName: name$1 });
			if (r.held) {
				hold();
				return;
			}
			const id$3 = r.operation?.operationId ?? r.operationId;
			if (typeof id$3 !== "string" || !id$3) throw Error("missing id");
			pending$1 = {
				id: id$3,
				before,
				target,
				build,
				boot: c.bootId,
				desktop: c.runtime === "desktop",
				at: Date.now()
			};
			write(opKey, pending$1);
			write(cache, null);
			await follow(pending$1);
		} catch {
			set({ phase: sent ? "unknown" : "failed" });
			next = 0;
		} finally {
			if (local && target) {
				if (["failed", "unknown"].includes(state.phase)) {
					const failures = Math.min(4, (state.failures || 0) + 1);
					after = Date.now() + [
						0,
						15,
						60,
						360,
						1440
					][failures] * 6e4;
					set({ failures });
					await save({ retry: target });
				} else if ([
					"current",
					"restart",
					"refresh"
				].includes(state.phase)) await save({
					retry: target,
					clear: true
				});
			}
			active = false;
		}
	}
	function eligible() {
		return !disposed && state.auto && state.saved && state.install && state.source === "npm" && state.desktop && state.until <= Date.now() && after <= Date.now() && idle();
	}
	async function ready() {
		if (!eligible() || !local) return false;
		const { prefs: p, busy } = await local({});
		return !busy && idleEnabled(p) && eligible();
	}
	function tick() {
		if (active || queued || !eligible() || ![
			"available",
			"failed",
			"unknown"
		].includes(state.phase)) return;
		queued = true;
		enqueue(async () => {
			if (!await ready()) return;
			if (state.phase !== "available") await check(true);
			if (eligible() && state.phase === "available") await update(true);
		}).catch(() => {
			after = Date.now() + 9e5;
		}).finally(() => {
			queued = false;
		});
	}
	return {
		start() {
			disposed = false;
			const stop = subscribeUpdates((foreground) => void check(false, foreground), tick);
			return () => {
				disposed = true;
				stop?.();
			};
		},
		enter: () => check(false, true),
		optIn: (install) => save({
			install,
			...install ? { check: true } : {}
		}),
		introduced: () => save({ seen: build }),
		dismiss: () => save({ dismiss: state.version }),
		check,
		update: () => {
			const target = state.target;
			return enqueue(async () => {
				if (target === state.target) await update(false);
			});
		},
		get: () => state,
		subscribe: (fn) => {
			listeners$2.add(fn);
			return () => {
				listeners$2.delete(fn);
			};
		},
		later() {
			const until = Date.now() + 3 * day;
			write(key$2 + ".later." + state.target, until);
			set({ until });
			save({ later: state.target });
		},
		toggle(auto) {
			write(key$2 + ".auto", auto);
			set({
				auto,
				...!auto ? { install: false } : {}
			});
			save({ check: auto });
			if (auto) check();
		}
	};
}

//#endregion
//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/client.tsx
function createPluginUpdates({ name: name$1, version: version$1, history, useDisplay = (meta, _key, supplied) => supplied ?? { lang: locale(meta.uiLang) }, transport = void 0, label, icon: icon$1 }) {
	const market = createUpdater(name$1, version$1, transport ?? (async (data) => {
		const r = await fetch("/api/" + name$1 + "/cloud", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				action: "maintenance",
				...data
			}),
			signal: AbortSignal.timeout(8e3)
		});
		if (!r.ok) throw Error("settings");
		return r.json();
	}));
	const item = {
		name: name$1,
		version: version$1,
		history,
		market,
		label,
		icon: icon$1
	};
	function startUpdates$1() {
		const stop = market.start(), leave = registerNotice(item);
		return () => {
			leave();
			stop();
		};
	}
	function registerHome$1(ctx) {
		const slot = "conversation.hero.options";
		ctx.slots.inject(slot, () => ctx.slots.register({
			name: slot,
			id: name$1 + "/updates"
		}, (props) => {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Home, {
				item,
				service: ctx.locale,
				input: props.inputActions,
				useInput: props.useInput,
				navigation: ctx.get?.("pluginNavigation")
			});
		}));
	}
	function usePluginView$1(working = false) {
		(0, react.useEffect)(() => {
			const leave = visit(working);
			market.enter();
			return leave;
		}, [working]);
	}
	function claim() {
		const key$2 = "dsh.analysis.feature.day", day$2 = (/* @__PURE__ */ new Date()).toLocaleDateString("sv-SE");
		try {
			if (localStorage.getItem(key$2) === day$2) return false;
			localStorage.setItem(key$2, day$2);
			return true;
		} catch {
			return false;
		}
	}
	const line = {
		display: "flex",
		gap: "6px 12px",
		alignItems: "center",
		flexWrap: "wrap",
		fontSize: 13,
		lineHeight: 1.6
	};
	const button$1 = {
		border: 0,
		padding: "3px 0",
		background: "transparent",
		font: "inherit",
		cursor: "pointer",
		color: "inherit"
	};
	function tone(important) {
		const hue = important ? "#d78a19" : "#0b9a90";
		return {
			...line,
			gap: "6px 10px",
			marginTop: 14,
			padding: "11px 14px",
			background: hue + "0e",
			border: "1px solid " + hue + "30",
			borderRadius: 12
		};
	}
	const pill = {
		...button$1,
		fontWeight: 600,
		padding: "5px 12px",
		borderRadius: 20,
		background: "light-dark(#006b63,#83e5d4)",
		color: "light-dark(white,#07352f)"
	};
	function Mark({ kind }) {
		return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
			width: "19",
			height: "19",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: kind === "important" || kind === "error" ? "light-dark(#955514,#ffca80)" : "light-dark(#007970,#6de3cd)",
			strokeWidth: "1.8",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			"aria-hidden": "true",
			style: { flexShrink: 0 },
			children: kind === "feature" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10 3 Q11 11 19 12 Q11 13 10 21 Q9 13 1 12 Q9 11 10 3 M19 2v6m-3-3h6" }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
				cx: "12",
				cy: "12",
				r: "9.5"
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: kind === "restart" ? "m7 12 3 3 7-7" : kind === "important" || kind === "error" ? "M12 7v6m0 3v.2" : kind === "progress" ? "M12 6v6l4 2" : "M12 17V7m-4 4 4-4 4 4" })] })
		});
	}
	function Version$1({ t, settings = false }) {
		const s = (0, react.useSyncExternalStore)(market.subscribe, market.get, market.get);
		const [confirm, setConfirm] = (0, react.useState)(false);
		const [now, tick] = (0, react.useState)(() => Date.now());
		const l = update_labels_default[t.lang] || en$1;
		const p = s.phase;
		const [expanded, expand] = (0, react.useState)(false);
		const [intro, introduce] = (0, react.useState)(false);
		const note = release(s.notes, s.target || "", t.lang) ?? release(history, s.target || "", t.lang);
		const current = release(history, version$1, t.lang);
		const kind = chooseNotice(p, note?.level, s.install === true && s.desktop === true, s.failures || 0);
		(0, react.useEffect)(() => {
			market.enter();
			const timer = setInterval(() => tick(Date.now()), 6e4);
			return () => clearInterval(timer);
		}, []);
		(0, react.useEffect)(() => {
			if (settings || !s.saved || s.seen === version$1 || !s.auto || current?.level !== "feature" || !["current", "local"].includes(p)) return;
			const id$3 = setTimeout(() => {
				if (document.hidden || !claim()) return;
				introduce(true);
				market.introduced();
			}, 1200);
			return () => clearTimeout(id$3);
		}, [
			settings,
			s.saved,
			s.seen,
			s.auto,
			p,
			current?.level
		]);
		if (!settings && kind === "none" && intro && ["current", "local"].includes(p)) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			style: tone(false),
			"data-feature": version$1,
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Mark, { kind: "feature" }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
					style: { color: "light-dark(#006f66,#6de3cd)" },
					children: l.feature
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: { flex: "1 1 240px" },
					children: p === "local" ? l.localIntro : current?.text
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					style: button$1,
					type: "button",
					onClick: () => introduce(false),
					children: l.ok
				})
			]
		});
		if (!settings && (kind === "none" || kind === "restart" && s.dismiss === s.version || (p === "available" || p === "manual") && (!s.auto || s.until > now))) return null;
		const status = {
			idle: "",
			local: l.local,
			manual: l.available,
			current: l.current,
			held: s.waiting ? l.waiting : l.held,
			checking: l.checking,
			available: note?.level === "important" ? l.important : note?.level === "feature" ? l.feature : l.available,
			missing: l.missing,
			updating: l.updating + (s.percent == null ? "" : " " + s.percent + "%"),
			failed: l.failed,
			unknown: l.unknown,
			refresh: l.refresh,
			restart: l.restart
		}[p];
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			"data-notice": kind,
			"data-update-plugin": name$1,
			"data-build": version$1,
			"data-update-phase": p,
			style: !settings ? tone(kind === "important" || kind === "error") : {
				...line,
				marginTop: 10,
				padding: settings ? "12px 16px" : "6px 0",
				border: settings ? "1px solid #8e99ac42" : void 0,
				maxWidth: settings ? 560 : void 0,
				borderTop: "1px solid #8e99ac42",
				borderRadius: settings ? 14 : 0
			},
			children: [
				settings && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", { children: [
					l.version,
					" ",
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "build",
						children: ["v", s.version]
					})
				] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "choices",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							style: {
								...line,
								gap: 6
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: s.auto,
								onChange: (e) => market.toggle(e.target.checked),
								style: { accentColor: "#078579" }
							}), l.auto]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							style: {
								...line,
								gap: 6
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								type: "checkbox",
								"data-action": "auto-install",
								style: { accentColor: "#078579" },
								disabled: !s.saved || s.source !== "npm" || !s.desktop || p === "updating",
								checked: !!s.install,
								onChange: (e) => market.optIn(e.target.checked)
							}), l.install]
						}),
						(s.saved === false || s.source !== "linked") && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", {
							style: {
								opacity: .72,
								flexBasis: "100%"
							},
							children: s.saved === false ? l.error : l.idleHint
						})
					]
				})] }),
				!settings && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Mark, { kind }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					role: "status",
					style: {
						opacity: .95,
						fontWeight: settings ? 500 : 600,
						flex: settings ? void 0 : "1 1 155px",
						color: kind === "important" ? "light-dark(#955514,#ffca80)" : void 0
					},
					children: [
						s.blocked ? l.busy : status,
						!settings && p === "restart" ? " · v" + s.version : "",
						s.target && s.target !== s.version && [
							"available",
							"held",
							"manual"
						].includes(p) ? (settings ? " · v" : " v") + s.target : ""
					]
				}),
				!settings && kind === "restart" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: pill,
					onClick: () => market.dismiss(),
					children: l.ok
				}),
				note && ["important", "feature"].includes(kind) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					"data-level": kind,
					style: {
						flexBasis: "100%",
						order: settings ? 0 : 1,
						paddingInlineStart: settings ? 0 : 29,
						opacity: .78,
						overflowWrap: "anywhere"
					},
					children: note.text
				}),
				p === "manual" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: l.local }),
				(p === "available" || p === "manual") && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [p === "available" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					"data-action": "update",
					style: !settings ? pill : {
						...button$1,
						color: "light-dark(#006f66,#6de3cd)",
						fontWeight: 600
					},
					onClick: market.update,
					children: l.update
				}), !settings && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					"data-action": "later",
					style: {
						...button$1,
						opacity: .8,
						padding: "5px 3px"
					},
					onClick: market.later,
					children: l.later
				})] }),
				p === "refresh" && (confirm ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: l.save }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						"data-action": "reload",
						style: button$1,
						onClick: () => window.location.reload(),
						children: l.reload
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: button$1,
						"aria-label": l.cancel,
						onClick: () => setConfirm(false),
						children: "×"
					})
				] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					"data-action": "refresh",
					style: button$1,
					onClick: () => setConfirm(true),
					children: l.reload
				})),
				settings && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					"data-action": "history",
					"aria-expanded": expanded,
					style: button$1,
					onClick: () => expand(!expanded),
					children: expanded ? l.hide : l.history
				}),
				(settings || p === "failed" || p === "unknown") && ![
					"updating",
					"checking",
					"restart",
					"refresh"
				].includes(p) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					"data-action": "check",
					type: "button",
					style: {
						...button$1,
						marginInlineStart: "auto",
						fontWeight: 600
					},
					onClick: () => market.check(true),
					children: l.check
				}),
				settings && expanded && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						flexBasis: "100%",
						borderTop: "1px solid #8e99ac30",
						paddingTop: 6
					},
					children: history.map((n) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "grid",
							gridTemplateColumns: "5.4em minmax(0,1fr)",
							gap: 6,
							paddingBlock: 6
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", {
							style: { fontVariantNumeric: "tabular-nums" },
							children: ["v", n.version]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: { opacity: .85 },
							children: n.text[t.lang] || n.text.en
						})]
					}, n.version))
				})
			]
		});
	}
	function Preferences$1({ Account, t }) {
		usePluginView$1();
		const display = useDisplay({ uiLang: t.lang }, name$1 + "/settings", t);
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			ref: useTabOrder(),
			"data-sdk-settings": name$1,
			lang: display.lang,
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: settingsSkin }),
				Account && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Account, { t: display }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Version$1, {
					t: display,
					settings: true
				})
			]
		});
	}
	return {
		startUpdates: startUpdates$1,
		registerHome: registerHome$1,
		usePluginView: usePluginView$1,
		useAnalysisView: usePluginView$1,
		Version: Version$1,
		Preferences: Preferences$1
	};
}

//#endregion
//#region package.json
var version = "1.2.5";

//#endregion
//#region release-notes.json
var release_notes_default = [{
	"version": "1.2.5",
	"level": "feature",
	"text": {
		"en": "Review plugin updates together in new chats. Updates wait while a report is being generated.",
		"zh": "新会话可集中查看插件更新。生成报告时，更新会等待任务完成。",
		"zh-Hant": "新對話可集中查看外掛更新。產生報告時，更新會等候任務完成。",
		"ja": "新しいチャットで各プラグインの更新をまとめて確認できます。レポートの生成中は更新を待機します。",
		"ko": "새 대화에서 플러그인 업데이트를 한눈에 확인하세요. 보고서 생성 중에는 업데이트가 대기합니다.",
		"es": "Consulta las actualizaciones en un solo lugar al iniciar un chat. Se aplazan mientras se genera un informe.",
		"fr": "Retrouvez les mises à jour dans chaque nouvelle discussion. Elles attendent la fin de la génération du rapport.",
		"de": "Neue Chats zeigen alle Plugin-Updates zusammen an. Updates warten, bis der Bericht erstellt ist.",
		"pt": "Consulte as atualizações em conjunto nas novas conversas. Elas aguardam a geração do relatório.",
		"ru": "В новом чате видны обновления всех плагинов. Они ждут завершения создания отчёта.",
		"id": "Lihat semua pembaruan plugin di obrolan baru. Pembaruan menunggu hingga laporan selesai dibuat.",
		"vi": "Xem các bản cập nhật trong cuộc trò chuyện mới. Quá trình cập nhật sẽ chờ báo cáo được tạo xong."
	}
}];

//#endregion
//#region src/fragment.ts
/**
* Axirow插件的共享契约层：Node 端、浏览器端、测试三方共用的纯函数。
* 这里不 import 任何 Node 内置模块，保证浏览器沙箱可直接打包。
*/
/**
* 环境域名：默认生产域名 https://axirow.ai，构建时可通过 DOMERY_BASE_URL 注入（tsdown define）。
*/
const DOMERY_BASE_URL = "https://axirow.ai".replace(/\/+$/, "");
const KNOWLEDGE_PAGE_URL = `${DOMERY_BASE_URL}/knowledge`;
const PLATFORM_URL_PREFIX = `${DOMERY_BASE_URL}/ai-chat?conversation=`;
const AUTH_KEYWORDS = [
	"unauthorized",
	"unauthenticated",
	"forbidden",
	"token",
	"expired",
	"access_token",
	"未授权",
	"未登录",
	"鉴权",
	"登录已过期",
	"无权限",
	"权限不足"
];
const AUTH_SERVICE_DOWN_KEYWORDS = [
	"鉴权服务",
	"鉴权不可用",
	"auth service",
	"auth_service",
	"暂时不可用",
	"服务不可用",
	"unavailable",
	"try again later"
];
function asRecord$1(value) {
	return value !== null && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function asArray$1(value) {
	return Array.isArray(value) ? value : [];
}
function asString$1(value) {
	if (typeof value === "string") return value.trim();
	if (typeof value === "number" || typeof value === "boolean") return String(value);
	return "";
}
function classifyMessage(message) {
	const lower = message.toLowerCase();
	if (AUTH_SERVICE_DOWN_KEYWORDS.some((k) => lower.includes(k))) return "auth-service";
	if (AUTH_KEYWORDS.some((k) => lower.includes(k))) return "auth";
	return "business";
}
function artifactTypeFrom(value) {
	return value === "ppt" || value === "html" || value === "illustration" ? value : void 0;
}
function domeryMetaFrom(meta) {
	const root = asRecord$1(meta);
	const rawKind = asString$1(root.kind);
	const legacyArtifact = rawKind === "domery-ppt-request" || rawKind === "domery-ppt";
	const kind = rawKind === "domery-ppt-request" ? "domery-artifact-request" : rawKind === "domery-ppt" ? "domery-artifact" : rawKind;
	if (kind === "domery-token") return {
		kind,
		tokenFile: asString$1(root.tokenFile),
		hasToken: root.hasToken === true
	};
	if (kind === "domery-oauth") return {
		kind,
		status: [
			"pending",
			"authorized",
			"failed",
			"expired",
			"none"
		].includes(root.status) ? root.status : "none",
		authorizeUrl: asString$1(root.authorizeUrl),
		message: asString$1(root.message),
		detail: asString$1(root.detail),
		source: asString$1(root.source)
	};
	if (kind === "domery-repos") return {
		kind,
		repos: normalizeReposFromMeta(root.repos),
		total: typeof root.total === "number" ? root.total : 0,
		userCount: typeof root.userCount === "number" ? root.userCount : 0,
		sharedCount: typeof root.sharedCount === "number" ? root.sharedCount : 0,
		marketCount: typeof root.marketCount === "number" ? root.marketCount : 0,
		truncated: root.truncated === true,
		keyword: asString$1(root.keyword)
	};
	if (kind === "domery-ask") return {
		kind,
		question: asString$1(root.question),
		conversationId: asString$1(root.conversationId),
		messageId: asString$1(root.messageId),
		platformUrl: asString$1(root.platformUrl),
		repoIds: asArray$1(root.repoIds).map(asString$1).filter(Boolean),
		itemIds: asArray$1(root.itemIds).map(asString$1).filter(Boolean),
		followup: root.followup === true
	};
	if (kind === "domery-artifact-request") {
		const artifactType = legacyArtifact ? "ppt" : artifactTypeFrom(root.artifactType);
		if (!artifactType) return void 0;
		return {
			kind,
			artifactType,
			conversationId: asString$1(root.conversationId),
			messageId: asString$1(root.messageId),
			platformUrl: asString$1(root.platformUrl),
			followup: root.followup === true
		};
	}
	if (kind === "domery-artifact") {
		const artifactType = legacyArtifact ? "ppt" : artifactTypeFrom(root.artifactType);
		if (!artifactType) return void 0;
		return {
			kind,
			artifactType,
			fileName: asString$1(root.fileName),
			sourcePath: asString$1(root.sourcePath),
			conversationId: asString$1(root.conversationId),
			platformUrl: asString$1(root.platformUrl),
			message: asString$1(root.message),
			source: asString$1(root.source)
		};
	}
	if (kind === "domery-files") return {
		kind,
		conversationId: asString$1(root.conversationId),
		platformUrl: asString$1(root.platformUrl),
		files: asArray$1(root.files).map((entry) => {
			const file = asRecord$1(entry);
			return {
				path: asString$1(file.path),
				name: asString$1(file.name) || "未命名文件",
				fileUrl: asString$1(file.fileUrl)
			};
		}).filter((file) => file.path !== "" || file.fileUrl !== ""),
		total: typeof root.total === "number" ? root.total : 0,
		truncated: root.truncated === true
	};
	if (kind === "domery-upload") return {
		kind,
		fileName: asString$1(root.fileName),
		itemId: asString$1(root.itemId),
		repoId: asString$1(root.repoId),
		name: asString$1(root.name) || "未命名知识项",
		description: asString$1(root.description),
		sourceType: asString$1(root.sourceType),
		sourceUrl: asString$1(root.sourceUrl),
		targetRepoSpecified: root.targetRepoSpecified === true
	};
	if (kind === "domery-datasource") return {
		kind,
		repoId: asString$1(root.repoId),
		successList: asArray$1(root.successList).map((entry) => {
			const item = asRecord$1(entry);
			return {
				tableId: asString$1(item.tableId),
				itemId: asString$1(item.itemId)
			};
		}).filter((item) => item.tableId !== "" || item.itemId !== ""),
		failList: asArray$1(root.failList).map((entry) => {
			const item = asRecord$1(entry);
			return {
				tableId: asString$1(item.tableId),
				errorMsg: asString$1(item.errorMsg)
			};
		}).filter((item) => item.tableId !== "" || item.errorMsg !== ""),
		successCount: typeof root.successCount === "number" ? root.successCount : 0,
		failCount: typeof root.failCount === "number" ? root.failCount : 0
	};
	if (kind === "domery-poll") return {
		kind,
		conversationId: asString$1(root.conversationId),
		platformUrl: asString$1(root.platformUrl),
		status: [
			"complete",
			"pending",
			"timeout",
			"error"
		].includes(root.status) ? root.status : "error",
		content: asString$1(root.content),
		attempts: typeof root.attempts === "number" ? root.attempts : 0,
		waitedMs: typeof root.waitedMs === "number" ? root.waitedMs : 0,
		message: asString$1(root.message)
	};
	if (kind === "domery-error") return {
		kind,
		tool: asString$1(root.tool),
		message: asString$1(root.message),
		errorKind: asString$1(root.errorKind)
	};
}
function normalizeReposFromMeta(raw) {
	return asArray$1(raw).map((entry) => {
		const repo = asRecord$1(entry);
		return {
			id: asString$1(repo.id),
			name: asString$1(repo.name) || "未命名知识库",
			description: asString$1(repo.description),
			group: repo.group === "shared" || repo.group === "market" ? repo.group : "user",
			items: asArray$1(repo.items).map((i) => {
				const item = asRecord$1(i);
				return {
					id: asString$1(item.id),
					name: asString$1(item.name) || "未命名知识项"
				};
			})
		};
	});
}

//#endregion
//#region src/styles.ts
/** 报告风格：客户端选择器、Host 路由、生成工具与测试共用的一份定义。 */
const REPORT_STYLES = [
	{
		id: "styleTechBlue",
		label: "Tech Blue",
		labelZh: "科技蓝风"
	},
	{
		id: "styleAcademicReport",
		label: "Academic Report",
		labelZh: "学术报告风"
	},
	{
		id: "styleBlackGoldBusiness",
		label: "Black Gold Business",
		labelZh: "黑金商务风"
	},
	{
		id: "styleDataDashboard",
		label: "Data Dashboard",
		labelZh: "数据看板风"
	},
	{
		id: "styleComic",
		label: "Comic",
		labelZh: "漫画风"
	},
	{
		id: "styleIvoryBusiness",
		label: "Ivory Business",
		labelZh: "象牙白商务风"
	},
	{
		id: "styleCyberpunk",
		label: "Cyberpunk",
		labelZh: "赛博朋克风"
	}
];
/** 不属于上面这些取值时返回空串（表示「默认风格 / 不指定」）。 */
function normalizeReportStyle(value) {
	if (typeof value !== "string") return "";
	const wanted = value.trim();
	return REPORT_STYLES.some((style) => style.id === wanted) ? wanted : "";
}

//#endregion
//#region src/fetch-retry.ts
/** 通用接口请求重试：网络异常与临时性 HTTP 状态最多重试 3 次。 */
const FETCH_MAX_RETRIES = 3;
const FETCH_RETRY_BASE_DELAY_MS = 100;
function isRetryableHttpStatus(status) {
	return status === 408 || status === 425 || status === 429 || status >= 500;
}
function isNonRetryableFetchError(error) {
	const message = error instanceof Error ? error.message : String(error);
	return /self[- ]signed certificate|certificate|SSL|TLS/i.test(message);
}
function wait(ms, signal) {
	return new Promise((resolve, reject) => {
		if (signal?.aborted) {
			reject(signal.reason ?? /* @__PURE__ */ new Error("Aborted"));
			return;
		}
		const timer = setTimeout(() => {
			signal?.removeEventListener("abort", onAbort);
			resolve();
		}, ms);
		const onAbort = () => {
			clearTimeout(timer);
			reject(signal?.reason ?? /* @__PURE__ */ new Error("Aborted"));
		};
		signal?.addEventListener("abort", onAbort, { once: true });
	});
}
async function fetchWithRetry(input, init, options$1 = {}) {
	const retries = Math.max(0, Math.trunc(options$1.retries ?? FETCH_MAX_RETRIES));
	const delayMs = Math.max(0, options$1.delayMs ?? FETCH_RETRY_BASE_DELAY_MS);
	const fetchImpl = options$1.fetchImpl ?? fetch;
	const signal = init?.signal;
	let lastError;
	for (let attempt = 0; attempt <= retries; attempt += 1) {
		if (signal?.aborted) throw signal.reason ?? /* @__PURE__ */ new Error("Aborted");
		try {
			const response = await fetchImpl(input, init);
			if (!isRetryableHttpStatus(response.status) || attempt === retries) return response;
			try {
				await response.body?.cancel();
			} catch {}
		} catch (error) {
			if (signal?.aborted) throw signal.reason ?? error;
			if (isNonRetryableFetchError(error)) throw error;
			lastError = error;
			if (attempt === retries) {
				const detail = error instanceof Error ? error.message : String(error);
				throw new Error(`请求失败（已重试 ${retries} 次）：${detail}`);
			}
		}
		await wait(delayMs * 2 ** attempt, signal);
	}
	throw lastError instanceof Error ? lastError : /* @__PURE__ */ new Error("请求失败");
}

//#endregion
//#region src/artifact-entry.ts
let pending;
let nextToken = 0;
const listeners$1 = /* @__PURE__ */ new Set();
function notify$1() {
	for (const listener of [...listeners$1]) listener();
}
function requestArtifactEntry(input) {
	const conversationId = input.conversationId.trim();
	const fileName = input.fileName?.trim();
	if (!conversationId) return void 0;
	nextToken += 1;
	pending = {
		conversationId,
		...fileName ? { fileName } : {},
		token: nextToken
	};
	notify$1();
	return pending;
}
function getArtifactEntryRequest() {
	return pending;
}
function subscribeArtifactEntryRequests(listener) {
	listeners$1.add(listener);
	return () => {
		listeners$1.delete(listener);
	};
}
function clearArtifactEntryRequest(token) {
	if (!pending) return;
	if (token !== void 0 && pending.token !== token) return;
	pending = void 0;
	notify$1();
}

//#endregion
//#region src/deep-link.ts
/**
* 只识别Axirow会话链接：https://axirow.ai/ai-chat?conversation=<id>，并兼容旧消息里保存的
* https://domery.ai/ai-chat?conversation=<id> 链接。
* 在 DSH 会话内点击时按 conversationId 打开「动态看板」中的对应产物；
* 其他 http(s) 地址、dsh:// 伪协议、其他路径或缺少 conversation 的链接都不拦截。
*/
function parseDashboardDeepLinkTarget(url) {
	let parsed;
	try {
		parsed = new URL(url);
	} catch {
		return;
	}
	if (parsed.protocol !== "https:") return void 0;
	if (parsed.hostname !== "axirow.ai" && parsed.hostname !== "domery.ai") return void 0;
	if (parsed.pathname !== "/ai-chat") return void 0;
	if (parsed.port !== "" || parsed.username !== "" || parsed.password !== "" || parsed.hash !== "") return;
	const keys = [...parsed.searchParams.keys()];
	if (keys.length !== 1 || keys[0] !== "conversation") return void 0;
	const values = parsed.searchParams.getAll("conversation");
	if (values.length !== 1) return void 0;
	const conversationId = values[0].trim();
	if (!conversationId) return void 0;
	return {
		kind: "artifact",
		artifact: {
			conversationId,
			artifactType: "html"
		}
	};
}

//#endregion
//#region src/ui-settings.ts
/** 插件界面入口设置：保存在当前浏览器的 localStorage 中。 */
const VISUAL_REPORT_UI_SETTINGS_KEY = "ai-visual-data-report.ui-settings.v1";
const DEFAULT_VISUAL_REPORT_UI_SETTINGS = {
	sidebarSemantic: true,
	sidebarDynamic: true
};
function booleanOr(value, fallback) {
	return typeof value === "boolean" ? value : fallback;
}
function normalizeVisualReportUiSettings(value) {
	const record = value !== null && typeof value === "object" && !Array.isArray(value) ? value : {};
	return {
		sidebarSemantic: booleanOr(record.sidebarSemantic, true),
		sidebarDynamic: booleanOr(record.sidebarDynamic, true)
	};
}
function parseVisualReportUiSettings(raw) {
	if (!raw) return normalizeVisualReportUiSettings(void 0);
	try {
		return normalizeVisualReportUiSettings(JSON.parse(raw));
	} catch {
		return normalizeVisualReportUiSettings(void 0);
	}
}
let cached;
const listeners = /* @__PURE__ */ new Set();
function readSettings() {
	if (cached) return cached;
	let raw = null;
	try {
		if (typeof localStorage !== "undefined") raw = localStorage.getItem(VISUAL_REPORT_UI_SETTINGS_KEY);
	} catch {
		raw = null;
	}
	cached = parseVisualReportUiSettings(raw);
	return cached;
}
/** React useSyncExternalStore 订阅：返回对象只在设置变化时替换。 */
function getVisualReportUiSettings() {
	return readSettings();
}
function subscribeVisualReportUiSettings(listener) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}
function notify() {
	for (const listener of [...listeners]) listener();
}
function updateVisualReportUiSettings(patch) {
	const next = normalizeVisualReportUiSettings({
		...readSettings(),
		...patch
	});
	cached = next;
	try {
		if (typeof localStorage !== "undefined") localStorage.setItem(VISUAL_REPORT_UI_SETTINGS_KEY, JSON.stringify(next));
	} catch {}
	notify();
	return next;
}
function resetVisualReportUiSettings() {
	return updateVisualReportUiSettings(DEFAULT_VISUAL_REPORT_UI_SETTINGS);
}

//#endregion
//#region src/skills.ts
const REPO_TYPES = [
	"all",
	"user",
	"install"
];
function asRecord(value) {
	return value !== null && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function asString(value) {
	if (typeof value === "string") return value.trim();
	if (typeof value === "number" || typeof value === "boolean") return String(value);
	return "";
}
function firstString(obj, keys) {
	for (const key$2 of keys) {
		const value = asString(obj[key$2]);
		if (value) return value;
	}
	return "";
}
function firstNumber(obj, keys) {
	for (const key$2 of keys) {
		const raw = obj[key$2];
		if (typeof raw === "number" && Number.isFinite(raw)) return raw;
		if (typeof raw === "string" && raw.trim() !== "") {
			const value = Number(raw);
			if (Number.isFinite(value)) return value;
		}
	}
}
function firstBoolean(obj, keys) {
	for (const key$2 of keys) {
		const value = obj[key$2];
		if (typeof value === "boolean") return value;
		if (value === 1 || value === "1" || value === "true") return true;
		if (value === 0 || value === "0" || value === "false") return false;
	}
}
function asArray(value) {
	return Array.isArray(value) ? value : [];
}
const SECRET_PARAM_KEY = /(?:password|passwd|pwd|secret|token|credential|private[_-]?key|access[_-]?key|api[_-]?key)/i;
/** 递归剔除连接参数里的密钥字段；列表和详情都不应把密钥回传给浏览器或 Agent。 */
function sanitizeParams(value) {
	const input = asRecord(value);
	const out = {};
	for (const [key$2, entry] of Object.entries(input)) {
		if (SECRET_PARAM_KEY.test(key$2)) continue;
		if (Array.isArray(entry)) out[key$2] = entry.map((item) => sanitizeParamsOrValue(item));
		else if (entry !== null && typeof entry === "object") out[key$2] = sanitizeParams(entry);
		else out[key$2] = entry;
	}
	return out;
}
function sanitizeParamsOrValue(value) {
	if (Array.isArray(value)) return value.map(sanitizeParamsOrValue);
	if (value !== null && typeof value === "object") return sanitizeParams(value);
	return value;
}
function hasSecretParam(value) {
	if (Array.isArray(value)) return value.some(hasSecretParam);
	const record = asRecord(value);
	return Object.entries(record).some(([key$2, entry]) => SECRET_PARAM_KEY.test(key$2) || hasSecretParam(entry));
}
function pickContainer(raw, entityKeys, wrappers) {
	let node = asRecord(raw);
	const hasEntity = (value) => entityKeys.some((key$2) => asString(value[key$2]) !== "" || typeof value[key$2] === "number");
	if (!hasEntity(node) && node.data !== void 0) {
		const data = asRecord(node.data);
		if (hasEntity(data) || Object.keys(data).length > 0) node = data;
	}
	if (!hasEntity(node)) for (const wrapper of wrappers) {
		const nested = asRecord(node[wrapper]);
		if (hasEntity(nested)) {
			node = nested;
			break;
		}
	}
	return node;
}
function listKeysOf(keys) {
	return keys;
}
/** 列表接口可能直接回数组、`{ list, total }`，或在 `data` / `result` 下再包一层。 */
function extractList(raw, keys) {
	const outer = asRecord(raw);
	const root = outer.data !== void 0 ? outer.data : raw;
	let container = asRecord(root);
	let list;
	if (Array.isArray(root)) list = root;
	else {
		for (const key$2 of listKeysOf([
			...keys,
			"list",
			"records",
			"rows",
			"items",
			"nodes",
			"resultList"
		])) if (Array.isArray(container[key$2])) {
			list = container[key$2];
			break;
		}
		if (!list) for (const nestedKey of [
			"result",
			"page",
			"pageData",
			"payload",
			"data"
		]) {
			const nested = container[nestedKey];
			if (Array.isArray(nested)) {
				list = nested;
				break;
			}
			if (nested !== null && typeof nested === "object") {
				const nestedRecord = asRecord(nested);
				for (const key$2 of listKeysOf([
					...keys,
					"list",
					"records",
					"rows",
					"items",
					"nodes",
					"resultList"
				])) if (Array.isArray(nestedRecord[key$2])) {
					list = nestedRecord[key$2];
					container = nestedRecord;
					break;
				}
				if (list) break;
			}
		}
	}
	const total = firstNumber(container, [
		"total",
		"totalCount",
		"total_count",
		"totalNum",
		"total_num",
		"count",
		"recordsTotal"
	]) ?? firstNumber(asRecord(container.page), [
		"total",
		"totalCount",
		"total_count"
	]);
	const pageNo = firstNumber(container, [
		"pageNo",
		"pageNum",
		"page",
		"pageIndex",
		"current"
	]) ?? firstNumber(asRecord(container.page), [
		"pageNo",
		"pageNum",
		"page",
		"current"
	]);
	const pageSize = firstNumber(container, [
		"pageSize",
		"size",
		"limit"
	]) ?? firstNumber(asRecord(container.page), [
		"pageSize",
		"size",
		"limit"
	]);
	const explicitHasMore = firstBoolean(container, [
		"hasMore",
		"has_more",
		"more"
	]);
	const items = list ?? [];
	const hasMore = explicitHasMore ?? (total !== void 0 && pageNo !== void 0 && pageSize !== void 0 ? pageNo * pageSize < total : void 0);
	return {
		items,
		...total !== void 0 ? { total } : {},
		...pageNo !== void 0 ? { pageNo } : {},
		...pageSize !== void 0 ? { pageSize } : {},
		...hasMore !== void 0 ? { hasMore } : {}
	};
}
function normalizeRepo(raw) {
	const node = pickContainer(raw, [
		"repoId",
		"repo_id",
		"id",
		"repoName",
		"repo_name",
		"name"
	], [
		"repo",
		"library",
		"knowledgeRepo"
	]);
	const repoGroup = firstString(node, ["repoGroup", "repo_group"]).toLowerCase();
	const rawType = firstString(node, [
		"repoType",
		"repo_type",
		"type"
	]).toLowerCase();
	const repoType = repoGroup || (rawType === "user" && firstString(node, ["marketRepoId", "market_repo_id"]) ? "install" : rawType);
	return {
		repoId: firstString(node, [
			"repoId",
			"repo_id",
			"id",
			"knowledgeRepoId",
			"uuid"
		]),
		name: firstString(node, [
			"name",
			"repoName",
			"repo_name",
			"title",
			"label"
		]) || "未命名语义库",
		description: firstString(node, [
			"desc",
			"description",
			"repoDesc",
			"repo_desc",
			"remark"
		]),
		repoType,
		owner: firstString(node, [
			"owner",
			"ownerName",
			"createUser",
			"creator",
			"userName",
			"uname"
		]),
		createdAt: firstString(node, [
			"createdAt",
			"createTime",
			"gmtCreate",
			"ctime"
		]),
		updatedAt: firstString(node, [
			"updatedAt",
			"updateTime",
			"gmtModified",
			"mtime"
		]),
		raw: node
	};
}
function normalizeRepoList(raw) {
	const result = extractList(raw, [
		"repos",
		"repoList",
		"repo_list",
		"libraries",
		"knowledgeRepos"
	]);
	return {
		...result,
		items: result.items.map(normalizeRepo).filter((repo) => repo.repoId !== "")
	};
}
function normalizeRecommendedQuestion(raw) {
	const node = asRecord(raw);
	return {
		id: firstString(node, [
			"id",
			"queryId",
			"query_id",
			"questionId",
			"question_id"
		]),
		repoId: firstString(node, ["repoId", "repo_id"]),
		name: firstString(node, [
			"name",
			"question",
			"query",
			"content",
			"title"
		]),
		description: firstString(node, [
			"description",
			"desc",
			"remark"
		]),
		userId: firstString(node, ["userId", "user_id"]),
		userName: firstString(node, [
			"userName",
			"user_name",
			"username"
		]),
		createdAt: firstString(node, [
			"createdAt",
			"created_at",
			"createTime",
			"ctime"
		]),
		updatedAt: firstString(node, [
			"updatedAt",
			"updated_at",
			"updateTime",
			"mtime"
		])
	};
}
function normalizeRecommendedQuestionList(raw) {
	const result = extractList(raw, [
		"questions",
		"recommendedQueries",
		"recommended_questions",
		"queries"
	]);
	return {
		...result,
		items: result.items.map(normalizeRecommendedQuestion).filter((item) => item.name !== "")
	};
}
function normalizeKnowledgeField(raw) {
	const node = asRecord(raw);
	return {
		name: firstString(node, [
			"name",
			"fieldName",
			"field_name",
			"colName",
			"columnName",
			"column_name",
			"key",
			"field"
		]) || "未命名字段",
		type: firstString(node, [
			"type",
			"dataType",
			"data_type",
			"colType",
			"columnType",
			"fieldType",
			"field_type"
		]),
		description: firstString(node, [
			"description",
			"desc",
			"comment",
			"remark",
			"label",
			"title"
		])
	};
}
function normalizeKnowledgeItem(raw) {
	const node = asRecord(raw);
	return {
		itemId: firstString(node, [
			"item_id",
			"itemId",
			"knowledge_id",
			"knowledgeId",
			"id",
			"uuid"
		]),
		name: firstString(node, [
			"item_name",
			"itemName",
			"name",
			"title",
			"label"
		]) || "未命名知识项",
		description: firstString(node, [
			"description",
			"desc",
			"remark"
		]),
		fields: asArray(node.fields ?? node.columns ?? node.fieldList ?? node.field_list).map(normalizeKnowledgeField).filter((field) => field.name !== "未命名字段" || field.type !== "" || field.description !== "")
	};
}
/**
* 将 repo_list（按语义库分组返回 items 的只读接口）归一化为 repoId → 知识项列表。
* 知识项始终归属于语义库，而不是数据连接。
*/
function normalizeKnowledgeItemsByRepo(raw) {
	const outer = asRecord(raw);
	const data = outer.data !== void 0 ? outer.data : raw;
	const groups = Array.isArray(data) ? data : Object.values(asRecord(data));
	const out = {};
	const seen = {};
	for (const group of groups) {
		const repos = Array.isArray(group) ? group : Array.isArray(asRecord(group).list) ? asRecord(group).list : [];
		for (const entry of repos) {
			const repo = asRecord(entry);
			const repoId = firstString(repo, [
				"repo_id",
				"repoId",
				"id"
			]);
			if (!repoId) continue;
			const items = asArray(repo.items ?? repo.item_list ?? repo.knowledge_list ?? repo.knowledge ?? repo.children).map(normalizeKnowledgeItem).filter((item) => item.itemId !== "" || item.name !== "未命名知识项");
			const target = out[repoId] ?? (out[repoId] = []);
			const keys = seen[repoId] ?? (seen[repoId] = /* @__PURE__ */ new Set());
			for (const item of items) {
				const key$2 = `${item.itemId}\u0000${item.name}`;
				if (keys.has(key$2)) continue;
				keys.add(key$2);
				target.push(item);
			}
		}
	}
	return out;
}
function normalizeConnection(raw) {
	const node = pickContainer(raw, [
		"connectionId",
		"connection_id",
		"id",
		"datasourceId",
		"engineCode",
		"engine_code",
		"datasourceType",
		"name"
	], [
		"connection",
		"datasource",
		"connectionInfo"
	]);
	const rawParams = asRecord(node.params ?? node.connectionParams);
	const maskedParams = sanitizeParams(rawParams);
	const hasPassword = firstBoolean(node, [
		"hasPassword",
		"passwordSet",
		"has_password",
		"password_set"
	]) ?? hasSecretParam(rawParams) ?? hasSecretParam(node);
	return {
		connectionId: firstString(node, [
			"connectionId",
			"connection_id",
			"id",
			"datasourceId",
			"datasource_id"
		]),
		name: firstString(node, [
			"name",
			"connectionName",
			"connection_name",
			"title"
		]) || "未命名数据连接",
		description: firstString(node, [
			"description",
			"desc",
			"remark"
		]),
		engineCode: firstString(node, [
			"engineCode",
			"engine_code",
			"datasourceType",
			"datasource_type",
			"engine",
			"type"
		]),
		authType: firstString(node, ["authType", "auth_type"]),
		params: maskedParams,
		hasPassword,
		createdAt: firstString(node, [
			"createdAt",
			"createTime",
			"gmtCreate",
			"ctime"
		]),
		updatedAt: firstString(node, [
			"updatedAt",
			"updateTime",
			"gmtModified",
			"mtime"
		])
	};
}
function normalizeConnectionList(raw) {
	const result = extractList(raw, [
		"connections",
		"connectionList",
		"connection_list",
		"datasources",
		"datasourceList"
	]);
	return {
		...result,
		items: result.items.map(normalizeConnection).filter((connection) => connection.connectionId !== "")
	};
}
function normalizeFieldType(value) {
	const type = asString(value).toUpperCase();
	if ([
		"INT",
		"INTEGER",
		"NUMBER",
		"NUMERIC",
		"LONG"
	].includes(type)) return "INT";
	if ([
		"BOOL",
		"BOOLEAN",
		"SWITCH"
	].includes(type)) return "BOOL";
	if (["PASSWORD", "SECRET"].includes(type)) return "PASSWORD";
	if ([
		"TEXTAREA",
		"TEXT",
		"MULTILINE"
	].includes(type)) return "TEXTAREA";
	if ([
		"ENUM",
		"SELECT",
		"OPTION"
	].includes(type)) return "ENUM";
	return "STRING";
}
function normalizeOptions(field) {
	const rawOptions = Array.isArray(field.optionItems) ? field.optionItems : Array.isArray(field.options) ? field.options : [];
	const out = [];
	for (const entry of rawOptions) if (entry !== null && typeof entry === "object") {
		const item = asRecord(entry);
		const value = firstString(item, [
			"value",
			"key",
			"id",
			"name"
		]);
		if (!value) continue;
		out.push({
			value,
			label: firstString(item, [
				"label",
				"title",
				"name"
			]) || value
		});
	} else {
		const value = asString(entry);
		if (value) out.push({
			value,
			label: value
		});
	}
	return out;
}
function normalizeEngineField(raw, fallbackKey = "") {
	const field = asRecord(raw);
	const key$2 = firstString(field, [
		"key",
		"name",
		"field",
		"fieldName",
		"code",
		"id"
	]) || fallbackKey;
	const label = firstString(field, [
		"label",
		"title",
		"displayName",
		"desc"
	]) || key$2;
	const validationRaw = asRecord(field.validation);
	const maxLength = firstNumber(validationRaw, ["maxLength", "max_length"]);
	const min = firstNumber(validationRaw, [
		"min",
		"minValue",
		"minimum"
	]);
	const max = firstNumber(validationRaw, [
		"max",
		"maxValue",
		"maximum"
	]);
	const pattern = firstString(validationRaw, [
		"pattern",
		"regex",
		"regexp"
	]);
	const validation = {
		...maxLength !== void 0 ? { maxLength } : {},
		...min !== void 0 ? { min } : {},
		...max !== void 0 ? { max } : {},
		...pattern !== "" ? { pattern } : {}
	};
	return {
		key: key$2,
		label,
		type: normalizeFieldType(field.type ?? field.valueType ?? field.dataType),
		required: firstBoolean(field, [
			"required",
			"isRequired",
			"must"
		]) ?? false,
		defaultValue: field.defaultValue ?? field.default ?? null,
		options: normalizeOptions(field),
		placeholder: firstString(field, ["placeholder", "hint"]),
		tips: firstString(field, [
			"tips",
			"tip",
			"description",
			"help",
			"remark"
		]),
		advanced: firstBoolean(field, ["advanced", "isAdvanced"]) ?? false,
		secret: firstBoolean(field, [
			"secret",
			"isSecret",
			"password"
		]) ?? false,
		...Object.keys(validation).length > 0 ? { validation } : {}
	};
}
function fieldsFrom(raw) {
	if (Array.isArray(raw)) return raw.map((entry, index) => normalizeEngineField(entry, String(index))).filter((field) => field.key !== "");
	if (raw !== null && typeof raw === "object") return Object.entries(asRecord(raw)).map(([key$2, entry]) => normalizeEngineField(entry, key$2)).filter((field) => field.key !== "");
	return [];
}
function normalizeEngine(raw) {
	const node = pickContainer(raw, [
		"engineCode",
		"engine_code",
		"code",
		"displayName",
		"name"
	], ["engine", "connectionEngine"]);
	const code = firstString(node, [
		"engineCode",
		"engine_code",
		"code",
		"engine",
		"type",
		"id"
	]) || firstString(node, ["name", "displayName"]);
	const auth = asArray(node.auth).map((entry) => {
		const group = asRecord(entry);
		return {
			type: firstString(group, [
				"type",
				"authType",
				"code",
				"value"
			]),
			label: firstString(group, [
				"label",
				"name",
				"title"
			]) || firstString(group, [
				"type",
				"authType",
				"code"
			]),
			tips: firstString(group, [
				"tips",
				"tip",
				"description",
				"help"
			]),
			fields: fieldsFrom(group.fields ?? group.params ?? group.formFields)
		};
	}).filter((group) => group.type !== "");
	const authTypes = asArray(node.authTypes).map(asString).filter(Boolean);
	for (const group of auth) if (!authTypes.includes(group.type)) authTypes.push(group.type);
	const fields = fieldsFrom(node.fields ?? node.params ?? node.formFields ?? node.configFields ?? node.fieldList);
	const defaultPort = firstNumber(node, [
		"defaultPort",
		"default_port",
		"port"
	]);
	return {
		code,
		name: firstString(node, [
			"displayName",
			"name",
			"label",
			"title"
		]) || code || "未知引擎",
		category: firstString(node, [
			"category",
			"group",
			"engineType"
		]),
		authTypes,
		auth,
		fields,
		...defaultPort !== void 0 ? { defaultPort } : {},
		raw: node
	};
}
function normalizeEngines(raw) {
	let entries = extractList(raw, [
		"engines",
		"engineList",
		"engine_list",
		"connectionEngines",
		"connection_engines"
	]).items;
	if (entries.length === 0) {
		const root = asRecord(asRecord(raw).data !== void 0 ? asRecord(raw).data : raw);
		const values = Object.values(root);
		if (values.length > 0 && values.every((value) => value !== null && typeof value === "object" && !Array.isArray(value))) entries = Object.entries(root).map(([code, value]) => ({
			code,
			...asRecord(value)
		}));
	}
	return entries.map(normalizeEngine).filter((engine) => engine.code !== "");
}
function normalizePath(value) {
	if (Array.isArray(value)) return value.map(asString).filter(Boolean);
	const text = asString(value);
	if (!text) return [];
	return text.includes("/") ? text.split("/").map((part) => part.trim()).filter(Boolean) : [text];
}
function normalizeDatabase(raw) {
	const node = asRecord(raw);
	const name$1 = firstString(node, [
		"name",
		"dbName",
		"databaseName",
		"database",
		"schema",
		"label",
		"title",
		"key"
	]);
	const path = normalizePath(node.path ?? node.parentPath ?? node.fullPath);
	const resolvedPath = path.length > 0 ? path : name$1 ? [name$1] : [];
	return {
		key: firstString(node, [
			"key",
			"id",
			"nodeId",
			"path"
		]) || resolvedPath.join("/") || name$1,
		name: name$1 || resolvedPath[resolvedPath.length - 1] || "未命名数据库",
		path: resolvedPath,
		type: firstString(node, [
			"nodeType",
			"type",
			"databaseType",
			"objectType"
		]),
		comment: firstString(node, [
			"comment",
			"description",
			"remark"
		]),
		raw: node
	};
}
function normalizeDatabaseList(raw) {
	const result = extractList(raw, [
		"databases",
		"databaseList",
		"database_list",
		"schemas",
		"children"
	]);
	return {
		...result,
		items: result.items.map(normalizeDatabase).filter((node) => node.name !== "")
	};
}
function normalizeTable(raw) {
	const node = asRecord(raw);
	const tableName = firstString(node, [
		"tableName",
		"table_name",
		"name",
		"table",
		"label",
		"title",
		"id",
		"key"
	]);
	const path = normalizePath(node.path ?? node.parentPath ?? node.fullPath);
	return {
		key: firstString(node, [
			"key",
			"id",
			"tableId",
			"fullTableName",
			"tableFullName"
		]) || [...path, tableName].filter(Boolean).join("/"),
		name: firstString(node, [
			"name",
			"tableName",
			"table_name",
			"label",
			"title"
		]) || tableName || "未命名表",
		tableName: tableName || "未命名表",
		path,
		type: firstString(node, [
			"tableType",
			"type",
			"nodeType",
			"objectType"
		]),
		comment: firstString(node, [
			"comment",
			"description",
			"remark",
			"tableComment"
		]),
		fields: asArray(node.fields ?? node.columns ?? node.columnList ?? node.column_list ?? node.columnInfo).map(normalizeKnowledgeField).filter((field) => field.name !== "未命名字段" || field.type !== "" || field.description !== ""),
		raw: node
	};
}
function normalizeTableList(raw) {
	const result = extractList(raw, [
		"tables",
		"tableList",
		"table_list",
		"views",
		"children"
	]);
	return {
		...result,
		items: result.items.map(normalizeTable).filter((node) => node.tableName !== "")
	};
}
function normalizeVerifyResult(raw) {
	const outer = asRecord(raw);
	const data = outer.data !== void 0 ? outer.data : raw;
	if (typeof data === "boolean") return {
		ok: data,
		message: "",
		raw: data
	};
	const node = asRecord(data);
	let ok$1 = firstBoolean(node, [
		"ok",
		"success",
		"passed",
		"connected",
		"valid",
		"available"
	]);
	if (ok$1 === void 0) {
		const status = firstString(node, [
			"status",
			"state",
			"result"
		]);
		if (/^(ok|success|succeeded|connected|passed|true|valid)$/i.test(status)) ok$1 = true;
		else if (/fail|error|invalid|disconnect|denied|timeout/i.test(status)) ok$1 = false;
	}
	if (ok$1 === void 0) ok$1 = firstString(node, [
		"errorMsg",
		"error_msg",
		"error"
	]) === "";
	const latency = firstNumber(node, [
		"latencyMs",
		"latency_ms",
		"costMs",
		"cost_ms",
		"durationMs",
		"duration",
		"elapsedMs"
	]);
	return {
		ok: ok$1,
		message: firstString(node, [
			"message",
			"msg",
			"errorMsg",
			"error_msg",
			"error",
			"detail"
		]),
		...latency !== void 0 ? { latencyMs: latency } : {},
		raw: data
	};
}
function normalizeDatasourceRegisterResult(raw) {
	const outer = asRecord(raw);
	const node = asRecord(outer.data !== void 0 ? outer.data : raw);
	const successList = asArray(node.success_list ?? node.successList).map((entry) => {
		const item = asRecord(entry);
		return {
			tableId: firstString(item, ["tableId", "table_id"]),
			itemId: firstString(item, ["itemId", "item_id"])
		};
	}).filter((item) => item.tableId !== "" || item.itemId !== "");
	const failList = asArray(node.fail_list ?? node.failList).map((entry) => {
		const item = asRecord(entry);
		return {
			tableId: firstString(item, ["tableId", "table_id"]),
			errorMsg: firstString(item, [
				"errorMsg",
				"error_msg",
				"message",
				"error"
			])
		};
	}).filter((item) => item.tableId !== "" || item.errorMsg !== "");
	return {
		successList,
		failList,
		successCount: firstNumber(node, ["success_count", "successCount"]) ?? successList.length,
		failCount: firstNumber(node, ["fail_count", "failCount"]) ?? failList.length
	};
}

//#endregion
//#region src/repo-cache.ts
/** 语义库列表缓存：我的语义库 10 分钟，数据广场 2 小时；聊天框与语义库页共用。 */
const SEMANTIC_REPO_CACHE_TTL_MS = 10 * 6e4;
const SEMANTIC_DATA_PLAZA_CACHE_TTL_MS = 120 * 6e4;
const SEMANTIC_REPO_PRELOAD_INTERVAL_MS = 10 * 6e4;
let userCache;
let dataPlazaCache;
let inflight;
function isFresh(entry, now) {
	return entry !== void 0 && now - entry.fetchedAt < entry.ttlMs;
}
function isInstall(repo) {
	return repo.repoType === "install";
}
function getCachedSemanticRepos() {
	if (userCache === void 0 && dataPlazaCache === void 0) return void 0;
	return [...userCache?.items ?? [], ...dataPlazaCache?.items ?? []];
}
function isSemanticRepoCacheFresh(now = Date.now()) {
	if (userCache === void 0 && dataPlazaCache === void 0) return false;
	return (userCache === void 0 || isFresh(userCache, now)) && isFresh(dataPlazaCache, now);
}
function invalidateSemanticRepoCache() {
	if (userCache) userCache = {
		...userCache,
		fetchedAt: 0
	};
	if (dataPlazaCache) dataPlazaCache = {
		...dataPlazaCache,
		fetchedAt: 0
	};
}
async function fetchRepoGroup(repoType) {
	const response = await fetchWithRetry(`/api/ai-visual-data-report/skills/repos?repoType=${repoType}&pageNo=1&pageSize=500`);
	const payload = await response.json().catch(() => null);
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	const items = normalizeRepoList(payload?.data ?? {}).items;
	const now = Date.now();
	if (repoType === "user") userCache = {
		items: items.filter((repo) => !isInstall(repo)),
		fetchedAt: now,
		ttlMs: SEMANTIC_REPO_CACHE_TTL_MS
	};
	else {
		const dataPlaza = items.filter(isInstall);
		dataPlazaCache = dataPlaza.length > 0 ? {
			items: dataPlaza,
			fetchedAt: now,
			ttlMs: SEMANTIC_DATA_PLAZA_CACHE_TTL_MS
		} : void 0;
	}
}
/**
* 刷新语义库缓存：我的语义库按需刷新，数据广场仅在过期或首次时刷新。
* 默认只刷新已过期/缺失的缓存；forceUser 用于每 10 分钟的预加载刷新我的语义库。
*/
async function refreshSemanticRepoCache(options$1 = {}) {
	if (inflight) return inflight;
	const task = (async () => {
		const now = Date.now();
		const tasks = [];
		if (options$1.forceUser === true || userCache === void 0 || !isFresh(userCache, now)) tasks.push(fetchRepoGroup("user"));
		if (!isFresh(dataPlazaCache, now)) tasks.push(fetchRepoGroup("install"));
		await Promise.all(tasks);
		return getCachedSemanticRepos() ?? [];
	})();
	inflight = task;
	try {
		return await task;
	} finally {
		if (inflight === task) inflight = void 0;
	}
}

//#endregion
//#region src/client/skills-panel.tsx
/** 登录状态从「未登录」变为「已登录」时广播，供侧边栏页面自动重新拉取数据。 */
const PLATFORM_SIGNED_IN_EVENT = "ai-visual-data-report:platform-signed-in";
const REPO_PAGE_SIZE = 20;
const colors = {
	text: "var(--dsw-alias-label-primary, #1f2329)",
	muted: "var(--dsw-alias-label-secondary, #6b7280)",
	border: "var(--dsw-alias-border-l1)",
	borderStrong: "var(--dsw-alias-border-l2)",
	layer1: "var(--dsw-alias-bg-layer-1)",
	layer2: "var(--dsw-alias-bg-layer-2)",
	brand: "var(--dsw-alias-brand-primary)",
	error: "var(--dsw-alias-state-error-primary, #dc2626)",
	success: "var(--dsw-alias-state-success-primary, #15803d)",
	radius: "var(--dsw-radius-md, 10px)"
};
const styles = {
	page: {
		boxSizing: "border-box",
		height: "100%",
		minHeight: 0,
		overflowY: "auto",
		padding: "18px 24px 40px",
		color: colors.text
	},
	inner: {
		maxWidth: 1080,
		margin: "0 auto"
	},
	sectionHead: {
		display: "flex",
		alignItems: "flex-start",
		justifyContent: "space-between",
		gap: 12,
		flexWrap: "wrap",
		marginBottom: 14
	},
	h2: {
		margin: "0 0 4px",
		fontSize: 19,
		fontWeight: 600
	},
	hint: {
		margin: 0,
		fontSize: 12,
		lineHeight: "18px",
		color: colors.muted
	},
	actions: {
		display: "flex",
		alignItems: "center",
		gap: 8,
		flexWrap: "wrap"
	},
	toolbar: {
		display: "flex",
		alignItems: "center",
		gap: 8,
		flexWrap: "wrap",
		marginBottom: 12
	},
	card: {
		border: `1px solid ${colors.border}`,
		borderRadius: colors.radius,
		background: colors.layer1,
		padding: "12px 14px",
		fontSize: 13,
		lineHeight: 1.55
	},
	itemCard: {
		border: `1px solid ${colors.border}`,
		borderRadius: colors.radius,
		background: colors.layer1,
		padding: "12px 14px",
		marginBottom: 10,
		fontSize: 13,
		lineHeight: 1.5
	},
	itemCardActive: {
		borderColor: colors.brand,
		boxShadow: "inset 3px 0 0 var(--dsw-alias-brand-primary)"
	},
	row: {
		display: "flex",
		alignItems: "center",
		gap: 8,
		flexWrap: "wrap"
	},
	between: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 10,
		flexWrap: "wrap"
	},
	badge: {
		display: "inline-flex",
		alignItems: "center",
		borderRadius: 999,
		padding: "1px 8px",
		fontSize: 11,
		lineHeight: "18px",
		background: colors.layer2,
		color: colors.muted,
		whiteSpace: "nowrap"
	},
	mono: {
		fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
		fontSize: 12,
		wordBreak: "break-all"
	},
	desc: {
		margin: "6px 0 0",
		color: colors.muted,
		fontSize: 12.5,
		lineHeight: "19px",
		whiteSpace: "pre-wrap",
		wordBreak: "break-word"
	},
	meta: {
		marginTop: 6,
		display: "flex",
		gap: "4px 12px",
		flexWrap: "wrap",
		color: colors.muted,
		fontSize: 11.5
	},
	button: {
		border: `0.5px solid ${colors.borderStrong}`,
		borderRadius: 999,
		background: colors.layer2,
		color: colors.text,
		cursor: "pointer",
		fontFamily: "inherit",
		fontSize: 12,
		lineHeight: "20px",
		padding: "3px 11px",
		whiteSpace: "nowrap"
	},
	primaryButton: {
		border: "0.5px solid var(--ai-primary-button-border, transparent)",
		borderRadius: 7,
		background: "var(--ai-primary-button-bg, var(--dsw-alias-brand-primary))",
		color: "var(--ai-primary-button-fg, var(--dsw-alias-label-primary-foreground, #fff))",
		cursor: "pointer",
		fontFamily: "inherit",
		fontSize: 12,
		lineHeight: "20px",
		padding: "5px 12px",
		whiteSpace: "nowrap"
	},
	dangerButton: {
		border: "0.5px solid var(--dsw-alias-state-error-primary, #dc2626)",
		borderRadius: 7,
		background: "transparent",
		color: colors.error,
		cursor: "pointer",
		fontFamily: "inherit",
		fontSize: 12,
		lineHeight: "20px",
		padding: "5px 12px",
		whiteSpace: "nowrap"
	},
	outlineButton: {
		border: `0.5px solid ${colors.borderStrong}`,
		background: "transparent",
		color: "inherit",
		borderRadius: 7,
		padding: "4px 10px",
		fontSize: 12,
		lineHeight: "20px",
		cursor: "pointer",
		textDecoration: "none",
		flex: "none",
		whiteSpace: "nowrap"
	},
	input: {
		boxSizing: "border-box",
		width: "100%",
		border: `1px solid ${colors.borderStrong}`,
		borderRadius: 7,
		background: colors.layer1,
		color: colors.text,
		fontFamily: "inherit",
		fontSize: 13,
		lineHeight: "20px",
		padding: "6px 9px",
		outline: "none"
	},
	inlineInput: {
		boxSizing: "border-box",
		width: 220,
		maxWidth: "100%",
		border: `1px solid ${colors.borderStrong}`,
		borderRadius: 7,
		background: colors.layer1,
		color: colors.text,
		fontFamily: "inherit",
		fontSize: 13,
		lineHeight: "20px",
		padding: "5px 9px",
		outline: "none"
	},
	select: {
		border: `1px solid ${colors.borderStrong}`,
		borderRadius: 7,
		background: colors.layer1,
		color: colors.text,
		fontFamily: "inherit",
		fontSize: 13,
		lineHeight: "20px",
		padding: "5px 8px",
		outline: "none",
		maxWidth: "100%"
	},
	textarea: {
		boxSizing: "border-box",
		width: "100%",
		minHeight: 90,
		border: `1px solid ${colors.borderStrong}`,
		borderRadius: 7,
		background: colors.layer1,
		color: colors.text,
		fontFamily: "inherit",
		fontSize: 13,
		lineHeight: "20px",
		padding: "7px 9px",
		resize: "vertical",
		outline: "none"
	},
	codeArea: {
		boxSizing: "border-box",
		width: "100%",
		minHeight: 110,
		border: `1px solid ${colors.borderStrong}`,
		borderRadius: 7,
		background: colors.layer2,
		color: colors.text,
		fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
		fontSize: 12,
		lineHeight: "18px",
		padding: "7px 9px",
		resize: "vertical",
		outline: "none"
	},
	errorBox: {
		border: `1px solid color-mix(in srgb, ${colors.error} 35%, transparent)`,
		borderRadius: 8,
		padding: "8px 11px",
		color: colors.error,
		fontSize: 12.5,
		lineHeight: "19px",
		background: "color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 7%, transparent)",
		whiteSpace: "pre-wrap",
		wordBreak: "break-word"
	},
	noticeBar: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 10,
		borderRadius: 8,
		padding: "8px 11px",
		marginBottom: 12,
		fontSize: 12.5,
		lineHeight: "19px",
		border: `1px solid ${colors.borderStrong}`,
		background: colors.layer2
	},
	empty: {
		border: `1px dashed ${colors.borderStrong}`,
		borderRadius: colors.radius,
		padding: "30px 20px",
		textAlign: "center",
		color: colors.muted,
		fontSize: 13
	},
	tableHead: {
		display: "grid",
		gridTemplateColumns: "minmax(120px, 1fr) 100px minmax(120px, 1.1fr) minmax(140px, 1.6fr)",
		gap: 10,
		padding: "6px 10px",
		color: colors.muted,
		fontSize: 11.5,
		borderBottom: `1px solid ${colors.border}`
	},
	tableRow: {
		display: "grid",
		gridTemplateColumns: "minmax(120px, 1fr) 100px minmax(120px, 1.1fr) minmax(140px, 1.6fr)",
		gap: 10,
		alignItems: "center",
		padding: "8px 10px",
		borderBottom: `1px solid ${colors.border}`,
		fontSize: 12.5
	},
	field: {
		display: "grid",
		gap: 4,
		marginBottom: 12
	},
	label: {
		fontSize: 12.5,
		fontWeight: 500
	},
	overlay: {
		position: "fixed",
		inset: 0,
		zIndex: 1e3,
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		padding: "24px 16px",
		background: "color-mix(in srgb, var(--dsw-alias-bg-base) 68%, transparent)",
		backdropFilter: "blur(3px)"
	},
	modal: {
		boxSizing: "border-box",
		width: "min(560px, 100%)",
		maxHeight: "min(86vh, 820px)",
		overflowY: "auto",
		border: `1px solid ${colors.borderStrong}`,
		borderRadius: 12,
		background: colors.layer1,
		color: colors.text,
		padding: "16px 18px",
		boxShadow: "0 12px 40px rgba(0,0,0,.18)"
	},
	modalWide: { width: "min(720px, 100%)" },
	modalHead: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 10,
		marginBottom: 14
	},
	modalTitle: {
		margin: 0,
		fontSize: 15,
		fontWeight: 600
	},
	modalClose: {
		width: 28,
		height: 28,
		border: "none",
		borderRadius: 6,
		background: "transparent",
		color: colors.muted,
		cursor: "pointer",
		fontSize: 18,
		lineHeight: "24px"
	},
	modalFoot: {
		display: "flex",
		alignItems: "center",
		justifyContent: "flex-end",
		gap: 8,
		flexWrap: "wrap",
		marginTop: 16
	},
	tabBar: {
		display: "flex",
		alignItems: "center",
		gap: 2,
		padding: "0 20px",
		borderBottom: `1px solid ${colors.border}`,
		overflowX: "auto",
		flex: "none",
		background: colors.layer1
	},
	tab: {
		border: "none",
		borderBottom: "2px solid transparent",
		background: "transparent",
		color: colors.muted,
		cursor: "pointer",
		fontFamily: "inherit",
		fontSize: 13,
		lineHeight: "20px",
		padding: "9px 12px",
		whiteSpace: "nowrap"
	},
	tabActive: {
		borderBottomColor: colors.brand,
		color: colors.text,
		fontWeight: 600
	},
	pager: {
		display: "flex",
		alignItems: "center",
		justifyContent: "flex-end",
		gap: 8,
		marginTop: 12,
		color: colors.muted,
		fontSize: 12
	},
	accountBar: {
		display: "flex",
		alignItems: "center",
		gap: 8,
		flexWrap: "wrap",
		padding: "8px 20px",
		borderBottom: `1px solid ${colors.border}`,
		background: colors.layer1,
		color: colors.text,
		fontSize: 12.5,
		flex: "none"
	}
};
/** DSH 在 body[data-ds-dark-theme] 上切换暗色主题；「去对话」按钮在暗色下改用柔和的中性填充。 */
function useDarkTheme() {
	const read$1 = () => typeof document !== "undefined" && document.body.hasAttribute("data-ds-dark-theme");
	const [dark, setDark] = (0, react.useState)(read$1);
	(0, react.useEffect)(() => {
		const target = document.body;
		const update = () => setDark(target.hasAttribute("data-ds-dark-theme"));
		update();
		const observer = new MutationObserver(update);
		observer.observe(target, {
			attributes: true,
			attributeFilter: ["data-ds-dark-theme"]
		});
		return () => observer.disconnect();
	}, []);
	return dark;
}
function GoConversationButton({ t, onClick }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
		type: "button",
		style: styles.primaryButton,
		title: t("repoGoConversationHint"),
		onClick,
		children: t("repoGoConversation")
	});
}
var ApiRequestError = class extends Error {
	status;
	code;
	constructor(message, status, code) {
		super(message);
		this.name = "ApiRequestError";
		this.status = status;
		this.code = code;
	}
};
const loginRequiredMessages = /* @__PURE__ */ new Set();
function errorMessage(error) {
	const message = error instanceof Error ? error.message : String(error);
	if (error instanceof ApiRequestError && (error.status === 401 || error.code === "NO_TOKEN" || error.code === "DOMERY_AUTH")) loginRequiredMessages.add(message);
	return message;
}
function isLoginRequiredMessage(message) {
	return loginRequiredMessages.has(message) || classifyMessage(message) === "auth";
}
async function skillsRequest(path, options$1 = {}) {
	const params = new URLSearchParams();
	for (const [key$2, value] of Object.entries(options$1.query ?? {})) {
		if (value === void 0 || value === "") continue;
		params.set(key$2, String(value));
	}
	const queryText = params.toString();
	const method = options$1.method ?? "GET";
	const response = await fetchWithRetry(`/api/ai-visual-data-report/skills/${path}${queryText ? `?${queryText}` : ""}`, {
		method,
		headers: options$1.body !== void 0 ? { "content-type": "application/json" } : void 0,
		body: options$1.body !== void 0 ? JSON.stringify(options$1.body) : void 0,
		signal: options$1.signal
	});
	let payload;
	try {
		payload = await response.json();
	} catch {
		payload = null;
	}
	if (!response.ok) {
		const root = asRecord(payload);
		const error = asRecord(root.error);
		const message = asString(error.message) || asString(root.message) || `HTTP ${response.status}`;
		throw new ApiRequestError(isRetryableHttpStatus(response.status) ? `${message}（已自动重试 ${FETCH_MAX_RETRIES} 次）` : message, response.status, asString(error.code));
	}
	return asRecord(payload).data;
}
function skillsQuery(path, query, signal) {
	return skillsRequest(path, {
		query,
		signal
	});
}
async function skillsUploadRequest(path, file, fields) {
	const form = new FormData();
	form.append("file", file, file.name);
	for (const [key$2, value] of Object.entries(fields)) if (value) form.append(key$2, value);
	const response = await fetchWithRetry(`/api/ai-visual-data-report/skills/${path}`, {
		method: "POST",
		body: form
	});
	let payload;
	try {
		payload = await response.json();
	} catch {
		payload = null;
	}
	if (!response.ok) {
		const root = asRecord(payload);
		const error = asRecord(root.error);
		const message = asString(error.message) || asString(root.message) || `HTTP ${response.status}`;
		throw new ApiRequestError(isRetryableHttpStatus(response.status) ? `${message}（已自动重试 ${FETCH_MAX_RETRIES} 次）` : message, response.status, asString(error.code));
	}
	return asRecord(payload).data;
}
async function platformLoginApi(action, locale$1) {
	const response = await fetchWithRetry("/api/ai-visual-data-report/oauth/login", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(locale$1 ? {
			action,
			locale: locale$1
		} : { action })
	});
	const payload = await response.json().catch(() => null);
	if (!response.ok) {
		const message = asString(payload?.error) || `HTTP ${response.status}`;
		throw new Error(isRetryableHttpStatus(response.status) ? `${message}（已自动重试 ${FETCH_MAX_RETRIES} 次）` : message);
	}
	const status = asString(payload?.status);
	return {
		signedIn: payload?.signedIn === true,
		status: status === "signed_in" || status === "signed_out" || status === "pending" || status === "failed" || status === "expired" ? status : "signed_out",
		authorizeUrl: typeof payload?.authorizeUrl === "string" ? payload.authorizeUrl : void 0,
		detail: typeof payload?.detail === "string" ? payload.detail : void 0
	};
}
function loginStatusText$1(state, t) {
	if (!state) return t("loginCheckingStatus");
	if (state.status === "pending") return state.signedIn ? t("loginReauthorizing") : t("loginWaiting");
	if (state.status === "signed_in" || state.signedIn) return t("loginSignedIn");
	if (state.status === "failed") return t("loginFailed");
	if (state.status === "expired") return t("loginExpired");
	return t("loginSignedOut");
}
function loginStatusColor$1(state) {
	if (!state) return "var(--dsw-alias-state-idle-primary, #9ca3af)";
	if (state.status === "failed" || state.status === "expired") return colors.error;
	if (state.signedIn) return colors.success;
	return "var(--dsw-alias-state-idle-primary, #9ca3af)";
}
function usePlatformLogin(getLocaleId) {
	const [state, setState] = (0, react.useState)();
	const [error, setError] = (0, react.useState)("");
	const [starting, setStarting] = (0, react.useState)(false);
	const check = (0, react.useCallback)(async (signal) => {
		try {
			const result = await platformLoginApi("check", getLocaleId?.());
			if (!signal?.aborted) {
				setState(result);
				setError("");
			}
		} catch (reason) {
			if (!signal?.aborted) setError(errorMessage(reason));
		}
	}, [getLocaleId]);
	(0, react.useEffect)(() => {
		const controller = new AbortController();
		check(controller.signal);
		const recheck = () => {
			if (document.visibilityState === "visible") check(controller.signal);
		};
		window.addEventListener("focus", recheck);
		document.addEventListener("visibilitychange", recheck);
		return () => {
			controller.abort();
			window.removeEventListener("focus", recheck);
			document.removeEventListener("visibilitychange", recheck);
		};
	}, [check]);
	(0, react.useEffect)(() => {
		if (state?.status !== "pending") return void 0;
		const controller = new AbortController();
		const timer = window.setInterval(() => {
			check(controller.signal);
		}, 2e3);
		return () => {
			window.clearInterval(timer);
			controller.abort();
		};
	}, [state?.status, check]);
	async function startLogin() {
		const desktop = "dshDesktop" in window;
		const tab = desktop ? null : window.open("about:blank", "_blank");
		if (tab) tab.opener = null;
		setStarting(true);
		setError("");
		try {
			const result = await platformLoginApi("start", getLocaleId?.());
			setState(result);
			if (!result.authorizeUrl) {
				tab?.close();
				setError("no_authorize_url");
				return;
			}
			if (desktop) window.open(result.authorizeUrl, "_blank", "noopener,noreferrer");
			else if (tab && !tab.closed) tab.location.replace(result.authorizeUrl);
			else window.open(result.authorizeUrl, "_blank", "noopener,noreferrer");
		} catch (reason) {
			tab?.close();
			setError(errorMessage(reason));
		} finally {
			setStarting(false);
		}
	}
	return {
		state,
		error,
		starting,
		startLogin,
		recheck: () => {
			check();
		}
	};
}
/** 直接打开 OAuth 授权页，不离开当前侧边栏，也不跳转到插件详情页。 */
async function openPlatformLoginUrl() {
	const desktop = "dshDesktop" in window;
	const tab = desktop ? null : window.open("about:blank", "_blank");
	if (tab) tab.opener = null;
	try {
		const result = await platformLoginApi("start");
		if (!result.authorizeUrl) {
			tab?.close();
			return false;
		}
		if (desktop) window.open(result.authorizeUrl, "_blank", "noopener,noreferrer");
		else if (tab && !tab.closed) tab.location.replace(result.authorizeUrl);
		else window.open(result.authorizeUrl, "_blank", "noopener,noreferrer");
		return true;
	} catch {
		tab?.close();
		return false;
	}
}
function PlatformAccountBar({ t, getLocaleId, onlyWhenSignedOut = false }) {
	const { state, error, starting, startLogin } = usePlatformLogin(getLocaleId);
	const signedIn = state?.signedIn === true;
	const previousSignedIn = (0, react.useRef)(void 0);
	(0, react.useEffect)(() => {
		const previous = previousSignedIn.current;
		previousSignedIn.current = signedIn;
		if (previous === false && signedIn) window.dispatchEvent(new Event(PLATFORM_SIGNED_IN_EVENT));
	}, [signedIn]);
	if (onlyWhenSignedOut && (!state || state.signedIn)) return null;
	const pending$1 = state?.status === "pending" && !!state.authorizeUrl;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: styles.accountBar,
		"aria-label": t("accountLabel"),
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				role: "status",
				"aria-live": "polite",
				style: {
					display: "inline-flex",
					alignItems: "center",
					gap: 7,
					color: colors.muted
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { style: {
					width: 7,
					height: 7,
					borderRadius: "50%",
					background: loginStatusColor$1(state),
					flex: "none"
				} }), loginStatusText$1(state, t)]
			}),
			state?.signedIn ? null : pending$1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
				style: styles.outlineButton,
				href: state?.authorizeUrl,
				target: "_blank",
				rel: "noopener noreferrer",
				children: t("loginOpenAuthorize")
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				style: styles.button,
				disabled: starting || !state,
				onClick: () => {
					startLogin();
				},
				children: !state ? t("loginChecking") : starting ? t("loginStarting") : t("loginSignIn")
			}),
			error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				role: "alert",
				style: { color: colors.error },
				children: error === "no_authorize_url" ? t("loginNoAuthorizeUrl") : t("loginFailed")
			})
		]
	});
}
function Modal({ title, onClose, t, children, wide = false }) {
	(0, react.useEffect)(() => {
		const onKeyDown = (event) => {
			if (event.key === "Escape") onClose();
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [onClose]);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		style: styles.overlay,
		onMouseDown: (event) => {
			if (event.target === event.currentTarget) onClose();
		},
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			role: "dialog",
			"aria-modal": "true",
			"aria-label": title,
			style: {
				...styles.modal,
				...wide ? styles.modalWide : {}
			},
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: styles.modalHead,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
					style: styles.modalTitle,
					children: title
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: styles.modalClose,
					"aria-label": t("commonClose"),
					onClick: onClose,
					children: "×"
				})]
			}), children]
		})
	});
}
function Field({ label, required = false, hint, children }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
		style: styles.field,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				style: styles.label,
				children: [label, required ? " *" : ""]
			}),
			children,
			hint && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				style: {
					fontSize: 11.5,
					lineHeight: "17px",
					color: colors.muted
				},
				children: hint
			})
		]
	});
}
function NoticeBar({ notice, onClose, t }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		role: notice.tone === "error" ? "alert" : "status",
		style: {
			...styles.noticeBar,
			...notice.tone === "error" ? { color: colors.error } : {}
		},
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				style: {
					minWidth: 0,
					wordBreak: "break-word"
				},
				children: notice.text
			}),
			notice.tone === "error" && isLoginRequiredMessage(notice.text) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoginEntryButton, { t }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				style: {
					...styles.button,
					flex: "none"
				},
				onClick: onClose,
				children: t("commonDismiss")
			})
		]
	});
}
/** 统一的「去登录」入口：点击后跳到插件详情页的账号设置。 */
function LoginEntryButton({ t, style }) {
	const [starting, setStarting] = (0, react.useState)(false);
	const [failed, setFailed] = (0, react.useState)(false);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
		type: "button",
		style: {
			...styles.outlineButton,
			...style,
			...starting ? { opacity: .6 } : {}
		},
		disabled: starting,
		onClick: () => {
			if (starting) return;
			setStarting(true);
			setFailed(false);
			openPlatformLoginUrl().then((started) => {
				if (!started) setFailed(true);
				setStarting(false);
			});
		},
		children: starting ? t("loginStarting") : failed ? t("loginFailed") : t("goLogin")
	});
}
/** 错误提示；鉴权失败时附带「去登录」入口，业务失败保持原样。 */
function ErrorNotice({ error, t, style, children }) {
	const needsLogin = isLoginRequiredMessage(error);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		role: "alert",
		style: {
			...styles.errorBox,
			...style
		},
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			style: {
				minWidth: 0,
				wordBreak: "break-word"
			},
			children: error
		}), (children || needsLogin) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			style: {
				display: "flex",
				alignItems: "center",
				gap: 8,
				flexWrap: "wrap",
				marginTop: 8
			},
			children: [children, needsLogin && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoginEntryButton, { t })]
		})]
	});
}
function Pagination({ pageNo, total, hasMore, onPage, t }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: styles.pager,
		children: [
			total !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("paginationTotal", { total }) }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				style: styles.button,
				disabled: pageNo <= 1,
				onClick: () => onPage(pageNo - 1),
				children: t("paginationPrev")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("paginationPage", { page: pageNo }) }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				style: styles.button,
				disabled: !hasMore,
				onClick: () => onPage(pageNo + 1),
				children: t("paginationNext")
			})
		]
	});
}
function DetailRow({ label, children, mono: mono$1 = false }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: {
			display: "grid",
			gridTemplateColumns: "110px minmax(0, 1fr)",
			gap: 10,
			padding: "5px 0",
			borderBottom: `1px solid ${colors.border}`,
			fontSize: 12.5
		},
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			style: { color: colors.muted },
			children: label
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			style: mono$1 ? styles.mono : { wordBreak: "break-word" },
			children
		})]
	});
}
function repoTypeLabel(type, t) {
	switch (type) {
		case "user": return t("repoTypeUser");
		case "install": return t("repoTypeInstall");
		case "all": return t("repoTypeAll");
		default: return type || t("repoTypeUnknown");
	}
}
function formatTime(value) {
	if (!value) return "";
	const text = value.trim();
	let date;
	if (/^\d{10,13}$/.test(text)) {
		const timestamp = Number(text);
		date = new Date(text.length === 10 ? timestamp * 1e3 : timestamp);
	} else date = new Date(text);
	if (Number.isNaN(date.getTime())) return value;
	try {
		return date.toLocaleString();
	} catch {
		return value;
	}
}
function RepoDialog({ t, mode, initial, onClose, onSubmit }) {
	const [name$1, setName] = (0, react.useState)(initial?.name ?? "");
	const [desc, setDesc] = (0, react.useState)(initial?.description ?? "");
	const [busy, setBusy] = (0, react.useState)(false);
	const [error, setError] = (0, react.useState)("");
	async function submit(event) {
		event.preventDefault();
		const trimmed = name$1.trim();
		if (!trimmed) {
			setError(t("validationNameRequired"));
			return;
		}
		setBusy(true);
		setError("");
		try {
			await onSubmit({
				...initial?.repoId ? { repoId: initial.repoId } : {},
				name: trimmed,
				desc: desc.trim()
			});
			onClose();
		} catch (reason) {
			setError(errorMessage(reason));
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
		title: t(mode === "create" ? "repoDialogCreate" : "repoDialogEdit"),
		onClose,
		t,
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
			onSubmit: (event) => {
				submit(event);
			},
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label: t("repoNameLabel"),
					required: true,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						style: styles.input,
						value: name$1,
						autoFocus: true,
						maxLength: 128,
						onChange: (event) => setName(event.target.value),
						placeholder: t("repoNamePlaceholder")
					})
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label: t("repoDescLabel"),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
						style: styles.textarea,
						value: desc,
						rows: 4,
						onChange: (event) => setDesc(event.target.value),
						placeholder: t("repoDescPlaceholder")
					})
				}),
				error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
					error,
					t
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: styles.modalFoot,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: styles.outlineButton,
						onClick: onClose,
						disabled: busy,
						children: t("commonCancel")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "submit",
						style: styles.primaryButton,
						disabled: busy,
						children: busy ? t("commonSaving") : t(mode === "create" ? "commonCreate" : "commonSave")
					})]
				})
			]
		})
	});
}
function fieldsFor(engine, authType) {
	if (!engine) return [];
	const group = engine.auth.find((item) => item.type === authType);
	const merged = [...engine.fields, ...group?.fields ?? []];
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const field of merged) {
		if (!field.key || seen.has(field.key)) continue;
		seen.add(field.key);
		out.push(field);
	}
	return out;
}
function fieldDefault(field) {
	if (field.type === "BOOL") {
		if (field.defaultValue === true || field.defaultValue === "true" || field.defaultValue === 1) return true;
		return false;
	}
	if (field.type === "INT") {
		if (field.defaultValue === null || field.defaultValue === void 0 || field.defaultValue === "") return "";
		const number = Number(field.defaultValue);
		return Number.isFinite(number) ? number : "";
	}
	if (field.defaultValue === null || field.defaultValue === void 0) return "";
	return field.defaultValue;
}
function fieldValidationMessage(field, value, t) {
	const validation = field.validation;
	if (!validation) return "";
	if (value === void 0 || value === null || value === "") return "";
	if (validation.maxLength !== void 0 && String(value).length > validation.maxLength) return t("validationFieldMaxLength", {
		name: field.label,
		max: validation.maxLength
	});
	if (field.type === "INT") {
		const number = Number(value);
		if (Number.isFinite(number)) {
			if (validation.min !== void 0 && number < validation.min) return t("validationFieldRange", {
				name: field.label,
				min: validation.min,
				max: validation.max ?? "∞"
			});
			if (validation.max !== void 0 && number > validation.max) return t("validationFieldRange", {
				name: field.label,
				min: validation.min ?? "-∞",
				max: validation.max
			});
		}
	}
	if (validation.pattern) try {
		if (!new RegExp(validation.pattern).test(String(value))) return `${t("validationFieldPattern", { name: field.label })}${field.tips ? `：${field.tips}` : ""}`;
	} catch {}
	return "";
}
function defaultParams(fields, existing) {
	const out = { ...existing };
	for (const field of fields) if (out[field.key] === void 0) out[field.key] = fieldDefault(field);
	return out;
}
function ConnectionDialog({ t, mode, initial, engines, enginesLoading, enginesError, onRetryEngines, onClose, onSubmit, onTest, requestId }) {
	const [name$1, setName] = (0, react.useState)(initial?.name ?? "");
	const [description, setDescription] = (0, react.useState)(initial?.description ?? "");
	const [engineCode, setEngineCode] = (0, react.useState)(initial?.engineCode ?? "");
	const [authType, setAuthType] = (0, react.useState)(initial?.authType ?? "");
	const [params, setParams] = (0, react.useState)(initial?.params ?? {});
	const [paramsText, setParamsText] = (0, react.useState)(JSON.stringify(initial?.params ?? {}, null, 2));
	const [editParams, setEditParams] = (0, react.useState)(mode === "create");
	const [engineChanged, setEngineChanged] = (0, react.useState)(false);
	const [authChanged, setAuthChanged] = (0, react.useState)(false);
	const [busy, setBusy] = (0, react.useState)(false);
	const [testing, setTesting] = (0, react.useState)(false);
	const [error, setError] = (0, react.useState)("");
	const [testError, setTestError] = (0, react.useState)("");
	const [testResult, setTestResult] = (0, react.useState)();
	const initializedRef = (0, react.useRef)(false);
	const selectedEngine = (0, react.useMemo)(() => engines.find((engine) => engine.code === engineCode) ?? (mode === "create" ? engines[0] : void 0), [
		engines,
		engineCode,
		mode
	]);
	const activeFields = (0, react.useMemo)(() => fieldsFor(selectedEngine, authType), [selectedEngine, authType]);
	(0, react.useEffect)(() => {
		if (!engineCode && engines.length > 0) setEngineCode(engines[0].code);
	}, [engines, engineCode]);
	(0, react.useEffect)(() => {
		if (!selectedEngine) return;
		if (selectedEngine.authTypes.length === 0) return;
		if (!authType || !selectedEngine.authTypes.includes(authType)) setAuthType(initial?.authType || selectedEngine.authTypes[0]);
	}, [
		selectedEngine,
		authType,
		initial?.authType
	]);
	(0, react.useEffect)(() => {
		if (initializedRef.current || !selectedEngine) return;
		initializedRef.current = true;
		const fields = fieldsFor(selectedEngine, authType || selectedEngine.authTypes[0] || "");
		setParams((current) => defaultParams(fields, {
			...initial?.params ?? {},
			...current
		}));
		if (!authType && selectedEngine.authTypes[0]) setAuthType(selectedEngine.authTypes[0]);
	}, [
		selectedEngine,
		authType,
		initial?.params
	]);
	function changeEngine(nextCode) {
		setEngineCode(nextCode);
		setEngineChanged(true);
		setTestResult(void 0);
		setTestError("");
		const engine = engines.find((item) => item.code === nextCode);
		const nextAuth = engine?.authTypes[0] ?? "";
		setAuthType(nextAuth);
		setParams(defaultParams(fieldsFor(engine, nextAuth), {}));
		setParamsText(JSON.stringify(defaultParams(fieldsFor(engine, nextAuth), {}), null, 2));
		setEditParams(true);
	}
	function changeAuth(nextAuth) {
		setAuthType(nextAuth);
		setAuthChanged(true);
		setTestResult(void 0);
		setTestError("");
		setParams((current) => defaultParams(fieldsFor(selectedEngine, nextAuth), current));
		setEditParams(true);
	}
	function setParam(key$2, value) {
		setParams((current) => ({
			...current,
			[key$2]: value
		}));
	}
	function builtPayload(forTest) {
		if (!forTest || !(mode === "edit" && !editParams && initial?.connectionId)) {} else return { payload: { connectionId: initial.connectionId } };
		const trimmedName = name$1.trim();
		const trimmedCode = engineCode.trim() || selectedEngine?.code || "";
		if (!trimmedName) return { error: t("validationNameRequired") };
		if (!trimmedCode) return { error: t("validationEngineRequired") };
		let builtParams;
		if (editParams) if (activeFields.length > 0) {
			builtParams = {};
			for (const field of activeFields) {
				const value = params[field.key];
				if (value === void 0 || value === null || value === "") {
					if (field.type === "PASSWORD" || field.secret) {
						if (mode === "create" && field.required) return { error: t("validationParamRequired", { name: field.label }) };
						delete builtParams[field.key];
						continue;
					}
					if (field.required) return { error: t("validationParamRequired", { name: field.label }) };
					delete builtParams[field.key];
					continue;
				}
				if (field.type === "INT") {
					const number = Number(value);
					if (!Number.isFinite(number)) return { error: t("validationParamNumber", { name: field.label }) };
					builtParams[field.key] = number;
				} else if (field.type === "BOOL") builtParams[field.key] = Boolean(value);
				else builtParams[field.key] = value;
				const validationError = fieldValidationMessage(field, builtParams[field.key], t);
				if (validationError) return { error: validationError };
			}
		} else {
			let parsed;
			try {
				parsed = paramsText.trim() ? JSON.parse(paramsText) : {};
			} catch {
				return { error: t("validationParamsJson") };
			}
			if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return { error: t("validationParamsObject") };
			builtParams = parsed;
		}
		if (forTest) return { payload: {
			name: trimmedName,
			engineCode: trimmedCode,
			...authType.trim() ? { authType: authType.trim() } : {},
			...builtParams !== void 0 ? { params: builtParams } : {}
		} };
		if (mode === "create") return { payload: {
			name: trimmedName,
			...description.trim() ? { description: description.trim() } : {},
			engineCode: trimmedCode,
			...authType.trim() ? { authType: authType.trim() } : {},
			...builtParams !== void 0 ? { params: builtParams } : {},
			...requestId ? { requestId } : {}
		} };
		return { payload: {
			connectionId: initial?.connectionId,
			name: trimmedName,
			description: description.trim(),
			engineCode: trimmedCode,
			...authType.trim() ? { authType: authType.trim() } : {},
			...editParams && builtParams !== void 0 ? { params: builtParams } : {},
			...engineChanged || authChanged ? { confirm: true } : {}
		} };
	}
	async function submit(event) {
		event.preventDefault();
		const built = builtPayload(false);
		if (built.error || !built.payload) {
			setError(built.error || t("commonRequestFailed"));
			return;
		}
		setBusy(true);
		setError("");
		try {
			await onSubmit(built.payload);
			onClose();
		} catch (reason) {
			setError(errorMessage(reason));
		} finally {
			setBusy(false);
		}
	}
	async function testConnection() {
		const built = builtPayload(true);
		if (built.error || !built.payload) {
			setTestError(built.error || t("commonRequestFailed"));
			return;
		}
		setTesting(true);
		setTestError("");
		setTestResult(void 0);
		try {
			setTestResult(await onTest(built.payload));
		} catch (reason) {
			setTestError(errorMessage(reason));
		} finally {
			setTesting(false);
		}
	}
	const hasSchema = activeFields.length > 0;
	const authChoices = selectedEngine?.authTypes ?? [];
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
		title: t(mode === "create" ? "connDialogCreate" : "connDialogEdit"),
		onClose,
		t,
		wide: true,
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
			onSubmit: (event) => {
				submit(event);
			},
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label: t("connNameLabel"),
					required: true,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						style: styles.input,
						value: name$1,
						autoFocus: true,
						maxLength: 128,
						onChange: (event) => setName(event.target.value),
						placeholder: t("connNamePlaceholder")
					})
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label: t("connDescLabel"),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
						style: styles.textarea,
						value: description,
						rows: 2,
						onChange: (event) => setDescription(event.target.value),
						placeholder: t("connDescPlaceholder")
					})
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "grid",
						gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
						gap: 12
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
						label: t("connEngineLabel"),
						required: true,
						hint: enginesError ? t("connEnginesErrorHint") : void 0,
						children: engines.length > 0 && !enginesError ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
							style: styles.select,
							value: engineCode,
							onChange: (event) => changeEngine(event.target.value),
							children: [!engineCode && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: "",
								children: t("connEnginePlaceholder")
							}), engines.map((engine) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("option", {
								value: engine.code,
								children: [
									engine.name,
									" (",
									engine.code,
									")"
								]
							}, engine.code))]
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							style: styles.input,
							value: engineCode,
							onChange: (event) => {
								setEngineCode(event.target.value);
								setEngineChanged(true);
							},
							placeholder: t("connEngineCodePlaceholder")
						})
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
						label: t("connAuthLabel"),
						children: authChoices.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
							style: styles.select,
							value: authType,
							onChange: (event) => changeAuth(event.target.value),
							children: authChoices.map((auth) => {
								const group = selectedEngine?.auth.find((item) => item.type === auth);
								return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
									value: auth,
									children: group?.label || auth
								}, auth);
							})
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							style: styles.input,
							value: authType,
							onChange: (event) => {
								setAuthType(event.target.value);
								setAuthChanged(true);
							},
							placeholder: t("connAuthPlaceholder")
						})
					})]
				}),
				enginesLoading && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						...styles.hint,
						marginBottom: 10
					},
					children: t("connEnginesLoading")
				}),
				enginesError && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
					error: enginesError,
					t,
					style: { marginBottom: 12 },
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: styles.outlineButton,
						onClick: onRetryEngines,
						children: t("commonRetry")
					})
				}),
				selectedEngine?.auth.find((item) => item.type === authType)?.tips && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						...styles.hint,
						marginBottom: 10
					},
					children: selectedEngine.auth.find((item) => item.type === authType)?.tips
				}),
				mode === "edit" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
					style: {
						display: "flex",
						alignItems: "flex-start",
						gap: 8,
						margin: "10px 0 12px",
						fontSize: 12.5
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: editParams,
						onChange: (event) => setEditParams(event.target.checked),
						style: { marginTop: 3 }
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [t("connEditParamsLabel"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							display: "block",
							color: colors.muted,
							fontSize: 11.5
						},
						children: t("connEditParamsHint")
					})] })]
				}),
				(mode === "create" || editParams) && (hasSchema ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [activeFields.filter((field) => !field.advanced).map((field) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConnectionField, {
					t,
					mode,
					field,
					value: params[field.key],
					onChange: (value) => setParam(field.key, value)
				}, field.key)), activeFields.some((field) => field.advanced) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: { marginTop: 8 },
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							...styles.hint,
							marginBottom: 8
						},
						children: t("connAdvancedFields")
					}), activeFields.filter((field) => field.advanced).map((field) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConnectionField, {
						t,
						mode,
						field,
						value: params[field.key],
						onChange: (value) => setParam(field.key, value)
					}, field.key))]
				})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label: t("connParamsJsonLabel"),
					hint: t("connParamsJsonHint"),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
						style: styles.codeArea,
						value: paramsText,
						onChange: (event) => setParamsText(event.target.value),
						spellCheck: false
					})
				})),
				engineChanged && mode === "edit" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						...styles.hint,
						marginBottom: 10
					},
					children: t("connEngineChangeHint")
				}),
				testResult && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						...styles.noticeBar,
						marginBottom: 10,
						marginTop: 10,
						...testResult.ok ? { color: colors.success } : { color: colors.error }
					},
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
						testResult.ok ? t("connTestSuccess") : t("connTestFailed"),
						testResult.latencyMs !== void 0 ? ` · ${testResult.latencyMs} ms` : "",
						testResult.message ? ` · ${testResult.message}` : ""
					] })
				}),
				testError && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
					error: testError,
					t,
					style: { marginTop: 10 }
				}),
				error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
					error,
					t,
					style: { marginTop: 10 }
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: styles.modalFoot,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								marginInlineEnd: "auto",
								display: "flex",
								gap: 8,
								flexWrap: "wrap"
							},
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: styles.outlineButton,
								disabled: busy || testing,
								onClick: () => {
									testConnection();
								},
								children: testing ? t("connTesting") : t("connTestButton")
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: styles.outlineButton,
							onClick: onClose,
							disabled: busy || testing,
							children: t("commonCancel")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "submit",
							style: styles.primaryButton,
							disabled: busy || testing,
							children: busy ? t("commonSaving") : t(mode === "create" ? "commonCreate" : "commonSave")
						})
					]
				})
			]
		})
	});
}
function ConnectionField({ t, mode, field, value, onChange }) {
	const label = `${field.label}${field.required ? " *" : ""}`;
	const hint = field.tips || void 0;
	const placeholder = field.placeholder || (field.secret || field.type === "PASSWORD" ? mode === "edit" ? t("connSecretEditPlaceholder") : t("connSecretCreatePlaceholder") : void 0);
	const validationError = fieldValidationMessage(field, value, t);
	const errorNode = validationError ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
		role: "alert",
		style: {
			color: colors.error,
			fontSize: 11.5,
			lineHeight: "17px"
		},
		children: validationError
	}) : null;
	if (field.type === "BOOL") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
		style: {
			display: "flex",
			alignItems: "flex-start",
			gap: 8,
			marginBottom: 10,
			fontSize: 12.5
		},
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
			type: "checkbox",
			checked: value === true || value === "true" || value === 1,
			onChange: (event) => onChange(event.target.checked),
			style: { marginTop: 3 }
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [label, hint && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			style: {
				display: "block",
				color: colors.muted,
				fontSize: 11.5
			},
			children: hint
		})] })]
	});
	if (field.type === "ENUM") {
		const options$1 = field.options.length > 0 ? field.options : [{
			value: String(value ?? ""),
			label: String(value ?? "")
		}];
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Field, {
			label: field.label,
			required: field.required,
			hint,
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
				style: styles.select,
				value: String(value ?? ""),
				onChange: (event) => onChange(event.target.value),
				children: options$1.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
					value: option.value,
					children: option.label
				}, option.value))
			}), errorNode]
		});
	}
	if (field.type === "TEXTAREA") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Field, {
		label: field.label,
		required: field.required,
		hint,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
			style: styles.textarea,
			value: String(value ?? ""),
			placeholder,
			onChange: (event) => onChange(event.target.value)
		}), errorNode]
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Field, {
		label: field.label,
		required: field.required,
		hint,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
			style: styles.input,
			type: field.type === "PASSWORD" || field.secret ? "password" : field.type === "INT" ? "number" : "text",
			value: value === void 0 || value === null ? "" : String(value),
			placeholder,
			autoComplete: "off",
			onChange: (event) => onChange(event.target.value)
		}), errorNode]
	});
}
function KnowledgeRegisterDialog({ t, repo, connections, onClose, onGoConnections, onSubmit }) {
	const [connectionId, setConnectionId] = (0, react.useState)(connections[0]?.connectionId ?? "");
	const [dbs, setDbs] = (0, react.useState)({
		items: [],
		loading: false,
		error: ""
	});
	const [dbId, setDbId] = (0, react.useState)("");
	const [tables, setTables] = (0, react.useState)({
		items: [],
		loading: false,
		error: ""
	});
	const [selectedTableIds, setSelectedTableIds] = (0, react.useState)([]);
	const [busy, setBusy] = (0, react.useState)(false);
	const [error, setError] = (0, react.useState)("");
	const [result, setResult] = (0, react.useState)();
	const [reload, setReload] = (0, react.useState)(0);
	(0, react.useEffect)(() => {
		if (!connectionId) {
			setDbs({
				items: [],
				loading: false,
				error: ""
			});
			return;
		}
		const controller = new AbortController();
		setDbs((current) => ({
			...current,
			loading: true,
			error: ""
		}));
		setDbId("");
		setTables({
			items: [],
			loading: false,
			error: ""
		});
		setSelectedTableIds([]);
		skillsQuery("databases", {
			connectionId,
			pageNo: 1,
			pageSize: 200
		}, controller.signal).then((raw) => {
			if (controller.signal.aborted) return;
			setDbs({
				items: normalizeDatabaseList(raw).items,
				loading: false,
				error: ""
			});
		}).catch((reason) => {
			if (controller.signal.aborted) return;
			setDbs((current) => ({
				...current,
				loading: false,
				error: errorMessage(reason)
			}));
		});
		return () => controller.abort();
	}, [connectionId, reload]);
	const selectedDb = dbs.items.find((node) => node.key === dbId);
	(0, react.useEffect)(() => {
		if (!connectionId || !selectedDb) {
			setTables({
				items: [],
				loading: false,
				error: ""
			});
			return;
		}
		const controller = new AbortController();
		setTables((current) => ({
			...current,
			loading: true,
			error: ""
		}));
		setSelectedTableIds([]);
		skillsQuery("tables", {
			connectionId,
			...selectedDb.path.length > 0 ? { parentPath: JSON.stringify(selectedDb.path) } : {},
			pageNo: 1,
			pageSize: 200
		}, controller.signal).then((raw) => {
			if (controller.signal.aborted) return;
			setTables({
				items: normalizeTableList(raw).items,
				loading: false,
				error: ""
			});
		}).catch((reason) => {
			if (controller.signal.aborted) return;
			setTables((current) => ({
				...current,
				loading: false,
				error: errorMessage(reason)
			}));
		});
		return () => controller.abort();
	}, [
		connectionId,
		dbId,
		reload
	]);
	function toggleTable(tableName) {
		setSelectedTableIds((current) => current.includes(tableName) ? current.filter((entry) => entry !== tableName) : [...current, tableName]);
	}
	async function submit(event) {
		event.preventDefault();
		if (!connectionId) {
			setError(t("knowledgeRegisterNeedConnection"));
			return;
		}
		if (selectedTableIds.length === 0) {
			setError(t("knowledgeRegisterNeedTables"));
			return;
		}
		setBusy(true);
		setError("");
		try {
			const summary = await onSubmit({
				connectionId,
				tableIds: selectedTableIds
			});
			if (summary.failCount > 0) setResult(summary);
			else onClose();
		} catch (reason) {
			setError(errorMessage(reason));
		} finally {
			setBusy(false);
		}
	}
	if (result) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Modal, {
		title: t("knowledgeRegisterResultTitle"),
		onClose,
		t,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					fontSize: 13,
					lineHeight: "20px",
					marginBottom: 10
				},
				children: t("knowledgeRegisterResultSummary", {
					success: result.successCount,
					fail: result.failCount
				})
			}),
			result.failList.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: styles.errorBox,
				children: [result.failList.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
					item.tableId || "—",
					"：",
					item.errorMsg || "—"
				] }, item.tableId)), result.failList.some((item) => isLoginRequiredMessage(item.errorMsg || "")) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: { marginTop: 8 },
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoginEntryButton, { t })
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: styles.modalFoot,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: styles.primaryButton,
					onClick: onClose,
					children: t("commonClose")
				})
			})
		]
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
		title: t("knowledgeRegisterTitle"),
		onClose,
		t,
		wide: true,
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
			onSubmit: (event) => {
				submit(event);
			},
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						...styles.hint,
						marginBottom: 12
					},
					children: t("knowledgeRegisterRepo", { name: repo.name })
				}),
				connections.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: styles.empty,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: t("knowledgeRegisterNeedConnection") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: {
							...styles.primaryButton,
							marginTop: 10
						},
						onClick: () => {
							onGoConnections();
							onClose();
						},
						children: t("knowledgeGoConnections")
					})]
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "grid",
							gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
							gap: 12
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
							label: t("knowledgeRegisterConnection"),
							required: true,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
								style: styles.select,
								value: connectionId,
								onChange: (event) => setConnectionId(event.target.value),
								children: connections.map((conn) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("option", {
									value: conn.connectionId,
									children: [
										conn.name,
										" (",
										conn.engineCode || "—",
										")"
									]
								}, conn.connectionId))
							})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
							label: t("knowledgeRegisterDatabase"),
							required: true,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
								style: styles.select,
								value: dbId,
								disabled: dbs.loading || dbs.items.length === 0,
								onChange: (event) => setDbId(event.target.value),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
									value: "",
									children: dbs.loading ? t("commonLoading") : t("knowledgeRegisterSelectDatabase")
								}), dbs.items.map((node) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
									value: node.key,
									children: node.path.length > 0 ? node.path.join(" / ") : node.name
								}, node.key))]
							})
						})]
					}),
					dbs.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
						error: dbs.error,
						t,
						style: { marginBottom: 10 }
					}),
					tables.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
						error: tables.error,
						t,
						style: { marginBottom: 10 }
					}),
					!selectedDb && !dbs.loading && dbs.items.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							...styles.hint,
							marginBottom: 10
						},
						children: t("knowledgeRegisterSelectDatabase")
					}),
					selectedDb && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: { marginTop: 6 },
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									...styles.hint,
									marginBottom: 6
								},
								children: [
									t("knowledgeRegisterTablesTitle"),
									" · ",
									t("knowledgeRegisterSelectedCount", { count: selectedTableIds.length })
								]
							}),
							tables.loading && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: styles.hint,
								children: t("commonLoading")
							}),
							!tables.loading && tables.items.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: styles.empty,
								children: t("knowledgeRegisterTablesEmpty")
							}),
							!tables.loading && tables.items.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									border: `1px solid ${colors.border}`,
									borderRadius: 8,
									maxHeight: 280,
									overflowY: "auto"
								},
								children: tables.items.map((table$1) => {
									const checked = selectedTableIds.includes(table$1.tableName);
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: {
											display: "flex",
											alignItems: "flex-start",
											gap: 8,
											padding: "7px 10px",
											borderBottom: `1px solid ${colors.border}`,
											fontSize: 12.5,
											cursor: "pointer"
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked,
											onChange: () => toggleTable(table$1.tableName),
											style: { marginTop: 3 }
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											style: { minWidth: 0 },
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													style: styles.mono,
													children: table$1.tableName
												}),
												table$1.type && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													style: {
														...styles.badge,
														marginInlineStart: 6
													},
													children: table$1.type
												}),
												table$1.comment && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													style: {
														display: "block",
														color: colors.muted
													},
													children: table$1.comment
												})
											]
										})]
									}, table$1.key);
								})
							})
						]
					})
				] }),
				error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
					error,
					t,
					style: { marginTop: 10 }
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: styles.modalFoot,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: styles.outlineButton,
						onClick: onClose,
						disabled: busy,
						children: t("commonCancel")
					}), connections.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "submit",
						style: styles.primaryButton,
						disabled: busy || !selectedDb || selectedTableIds.length === 0,
						children: busy ? t("commonSaving") : t("knowledgeRegisterSubmit")
					})]
				})
			]
		})
	});
}
function KnowledgeUploadDialog({ t, repo, onClose, onSubmit }) {
	const [file, setFile] = (0, react.useState)();
	const [name$1, setName] = (0, react.useState)("");
	const [description, setDescription] = (0, react.useState)("");
	const [busy, setBusy] = (0, react.useState)(false);
	const [error, setError] = (0, react.useState)("");
	async function submit(event) {
		event.preventDefault();
		if (!file) {
			setError(t("knowledgeUploadNeedFile"));
			return;
		}
		if (file.size > 25 * 1024 * 1024) {
			setError(t("knowledgeUploadTooLarge"));
			return;
		}
		setBusy(true);
		setError("");
		try {
			await onSubmit(file, name$1.trim(), description.trim());
			onClose();
		} catch (reason) {
			setError(errorMessage(reason));
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
		title: t("knowledgeUploadTitle"),
		onClose,
		t,
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
			onSubmit: (event) => {
				submit(event);
			},
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						...styles.hint,
						marginBottom: 12
					},
					children: t("knowledgeUploadRepo", { name: repo.name })
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label: t("knowledgeUploadFileLabel"),
					required: true,
					hint: t("knowledgeUploadFileHint"),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						style: styles.input,
						type: "file",
						accept: ".md,.csv,.txt,.docx,.pdf,.ppt,.pptx,.jpg,.jpeg,.png,.svg,.js,.ts,.tsx,.jsx,.html,.css,.scss,.less,.py,.java,.go,.cpp,.c,.rs,.rb,.php,.json,.xml,.yaml,.yml,.toml,.env",
						onChange: (event) => {
							const next = event.target.files?.[0];
							setFile(next);
							if (next && !name$1) setName(next.name.replace(/\.[^.]+$/, ""));
						}
					})
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label: t("knowledgeUploadNameLabel"),
					hint: t("knowledgeUploadNameHint"),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						style: styles.input,
						value: name$1,
						maxLength: 200,
						onChange: (event) => setName(event.target.value)
					})
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label: t("knowledgeUploadDescLabel"),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
						style: styles.textarea,
						value: description,
						rows: 3,
						onChange: (event) => setDescription(event.target.value)
					})
				}),
				error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
					error,
					t
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: styles.modalFoot,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: styles.outlineButton,
						onClick: onClose,
						disabled: busy,
						children: t("commonCancel")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "submit",
						style: styles.primaryButton,
						disabled: busy,
						children: busy ? t("commonSaving") : t("knowledgeUploadSubmit")
					})]
				})
			]
		})
	});
}
function ConnectionExplorer({ t, connection, onGoRepos, onCreated }) {
	const [databases, setDatabases] = (0, react.useState)({
		items: [],
		loading: false,
		error: ""
	});
	const [dbId, setDbId] = (0, react.useState)("");
	const [tables, setTables] = (0, react.useState)({
		items: [],
		loading: false,
		error: ""
	});
	const [selectedTableIds, setSelectedTableIds] = (0, react.useState)([]);
	const [tableKeyword, setTableKeyword] = (0, react.useState)("");
	const [repos, setRepos] = (0, react.useState)({
		items: [],
		loading: false,
		error: ""
	});
	const [repoId, setRepoId] = (0, react.useState)("");
	const [busy, setBusy] = (0, react.useState)(false);
	const [error, setError] = (0, react.useState)("");
	const [result, setResult] = (0, react.useState)();
	const [reload, setReload] = (0, react.useState)(0);
	(0, react.useEffect)(() => {
		const controller = new AbortController();
		setDatabases((current) => ({
			...current,
			loading: true,
			error: ""
		}));
		skillsQuery("databases", {
			connectionId: connection.connectionId,
			pageNo: 1,
			pageSize: 200
		}, controller.signal).then((raw) => {
			if (controller.signal.aborted) return;
			const items = normalizeDatabaseList(raw).items;
			setDatabases({
				items,
				loading: false,
				error: ""
			});
			setDbId((current) => current && items.some((node) => node.key === current) ? current : items[0]?.key ?? "");
		}).catch((reason) => {
			if (controller.signal.aborted) return;
			setDatabases((current) => ({
				...current,
				loading: false,
				error: errorMessage(reason)
			}));
		});
		return () => controller.abort();
	}, [connection.connectionId, reload]);
	(0, react.useEffect)(() => {
		const controller = new AbortController();
		setRepos((current) => ({
			...current,
			loading: true,
			error: ""
		}));
		skillsQuery("repos", {
			repoType: "user",
			pageNo: 1,
			pageSize: 500
		}, controller.signal).then((raw) => {
			if (controller.signal.aborted) return;
			const items = normalizeRepoList(raw).items.filter((repo) => repo.repoType !== "install");
			setRepos({
				items,
				loading: false,
				error: ""
			});
			setRepoId((current) => current && items.some((repo) => repo.repoId === current) ? current : items[0]?.repoId ?? "");
		}).catch((reason) => {
			if (controller.signal.aborted) return;
			setRepos((current) => ({
				...current,
				loading: false,
				error: errorMessage(reason)
			}));
		});
		return () => controller.abort();
	}, [reload]);
	const selectedDb = databases.items.find((node) => node.key === dbId);
	(0, react.useEffect)(() => {
		if (!selectedDb) {
			setTables({
				items: [],
				loading: false,
				error: ""
			});
			setSelectedTableIds([]);
			return;
		}
		const controller = new AbortController();
		setTables((current) => ({
			...current,
			loading: true,
			error: ""
		}));
		setSelectedTableIds([]);
		skillsQuery("tables", {
			connectionId: connection.connectionId,
			...selectedDb.path.length > 0 ? { parentPath: JSON.stringify(selectedDb.path) } : {},
			pageNo: 1,
			pageSize: 200
		}, controller.signal).then((raw) => {
			if (controller.signal.aborted) return;
			setTables({
				items: normalizeTableList(raw).items,
				loading: false,
				error: ""
			});
		}).catch((reason) => {
			if (controller.signal.aborted) return;
			setTables((current) => ({
				...current,
				loading: false,
				error: errorMessage(reason)
			}));
		});
		return () => controller.abort();
	}, [
		connection.connectionId,
		dbId,
		reload
	]);
	function toggleTable(tableName) {
		setSelectedTableIds((current) => current.includes(tableName) ? current.filter((entry) => entry !== tableName) : [...current, tableName]);
	}
	async function createItems() {
		if (!repoId) {
			setError(t("connExplorerNeedRepo"));
			return;
		}
		if (selectedTableIds.length === 0) {
			setError(t("connExplorerNeedTables"));
			return;
		}
		setBusy(true);
		setError("");
		setResult(void 0);
		try {
			const summary = normalizeDatasourceRegisterResult(await skillsRequest("knowledge-item-register", {
				method: "POST",
				body: {
					repoId,
					connectionId: connection.connectionId,
					tables: selectedTableIds.map((tableId) => ({ tableId }))
				}
			}));
			setResult(summary);
			if (summary.failCount === 0) setSelectedTableIds([]);
			onCreated();
		} catch (reason) {
			setError(errorMessage(reason));
		} finally {
			setBusy(false);
		}
	}
	const filteredTables = tableKeyword.trim() ? tables.items.filter((table$1) => `${table$1.tableName} ${table$1.comment}`.toLowerCase().includes(tableKeyword.trim().toLowerCase())) : tables.items;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: {
			...styles.card,
			marginTop: -4,
			marginBottom: 12
		},
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: styles.between,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
					style: { fontSize: 13.5 },
					children: t("connExplorerTitle")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						...styles.hint,
						marginTop: 3
					},
					children: t("connExplorerConnection", { name: connection.name })
				})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: styles.outlineButton,
					disabled: databases.loading || tables.loading || repos.loading,
					onClick: () => setReload((value) => value + 1),
					children: databases.loading || tables.loading ? t("commonLoading") : t("commonRefresh")
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "grid",
					gridTemplateColumns: "minmax(160px, 1fr) minmax(160px, 1fr)",
					gap: 10,
					marginTop: 10
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label: t("connExplorerDatabase"),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
						style: styles.select,
						value: dbId,
						disabled: databases.loading || databases.items.length === 0,
						onChange: (event) => setDbId(event.target.value),
						children: [databases.items.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: "",
							children: t("knowledgeRegisterSelectDatabase")
						}), databases.items.map((node) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: node.key,
							children: node.name
						}, node.key))]
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label: t("connExplorerTableSearch"),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						style: styles.input,
						value: tableKeyword,
						onChange: (event) => setTableKeyword(event.target.value)
					})
				})]
			}),
			databases.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
				error: databases.error,
				t,
				style: { marginBottom: 10 }
			}),
			tables.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
				error: tables.error,
				t,
				style: { marginBottom: 10 }
			}),
			!tables.loading && !tables.error && filteredTables.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					...styles.hint,
					marginBottom: 10
				},
				children: t("connExplorerTablesEmpty")
			}),
			filteredTables.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					border: `1px solid ${colors.border}`,
					borderRadius: 8,
					overflow: "hidden",
					maxHeight: 320,
					overflowY: "auto"
				},
				children: filteredTables.map((table$1) => {
					const checked = selectedTableIds.includes(table$1.tableName);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						style: {
							display: "flex",
							alignItems: "flex-start",
							gap: 8,
							padding: "7px 10px",
							borderBottom: `1px solid ${colors.border}`,
							fontSize: 12.5,
							cursor: "pointer"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked,
							onChange: () => toggleTable(table$1.tableName),
							style: { marginTop: 3 }
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							style: {
								flex: 1,
								minWidth: 0
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										...styles.mono,
										fontWeight: 500
									},
									children: table$1.tableName
								}),
								table$1.type && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										...styles.badge,
										marginInlineStart: 6
									},
									children: table$1.type
								}),
								table$1.comment && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										display: "block",
										color: colors.muted,
										wordBreak: "break-word"
									},
									children: table$1.comment
								})
							]
						})]
					}, table$1.key);
				})
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					marginTop: 8,
					...styles.hint
				},
				children: t("connExplorerSelectedCount", { count: selectedTableIds.length })
			}),
			repos.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
				error: repos.error,
				t,
				style: { marginTop: 10 }
			}),
			!repos.loading && !repos.error && repos.items.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					...styles.empty,
					marginTop: 10
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: t("connExplorerNeedRepo") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: {
						...styles.primaryButton,
						marginTop: 10
					},
					onClick: onGoRepos,
					children: t("knowledgeGoRepos")
				})]
			}),
			repos.items.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "flex-end",
					gap: 10,
					flexWrap: "wrap",
					marginTop: 12
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
					style: {
						display: "grid",
						gap: 4,
						flex: "1 1 220px",
						fontSize: 12.5
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: { color: colors.muted },
						children: t("connExplorerTargetRepo")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
						style: styles.select,
						value: repoId,
						onChange: (event) => setRepoId(event.target.value),
						children: repos.items.map((repo) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: repo.repoId,
							children: repo.name
						}, repo.repoId))
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: styles.primaryButton,
					disabled: busy || !repoId || selectedTableIds.length === 0,
					onClick: () => {
						createItems();
					},
					children: busy ? t("commonSaving") : t("connExplorerCreate", { count: selectedTableIds.length })
				})]
			}),
			error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
				error,
				t,
				style: { marginTop: 10 }
			}),
			result && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: { marginTop: 10 },
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						fontSize: 12.5,
						color: result.failCount > 0 ? colors.error : colors.success
					},
					children: t("knowledgeRegisterResultSummary", {
						success: result.successCount,
						fail: result.failCount
					})
				}), result.failList.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						...styles.errorBox,
						marginTop: 8
					},
					children: [result.failList.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
						item.tableId || "—",
						"：",
						item.errorMsg || "—"
					] }, item.tableId)), result.failList.some((item) => isLoginRequiredMessage(item.errorMsg || "")) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: { marginTop: 8 },
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoginEntryButton, { t })
					})]
				})]
			})
		]
	});
}
function ConfirmDialog({ t, title, message, confirmLabel, onClose, onConfirm }) {
	const [busy, setBusy] = (0, react.useState)(false);
	const [error, setError] = (0, react.useState)("");
	async function confirm() {
		setBusy(true);
		setError("");
		try {
			await onConfirm();
			onClose();
		} catch (reason) {
			setError(errorMessage(reason));
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Modal, {
		title,
		onClose,
		t,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				style: {
					margin: "0 0 12px",
					fontSize: 13,
					lineHeight: "20px",
					color: colors.muted
				},
				children: message
			}),
			error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
				error,
				t
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: styles.modalFoot,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: styles.outlineButton,
					onClick: onClose,
					disabled: busy,
					children: t("commonCancel")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: styles.dangerButton,
					onClick: () => {
						confirm();
					},
					disabled: busy,
					children: busy ? t("commonDeleting") : confirmLabel
				})]
			})
		]
	});
}
function SkillsPanel({ t, getLocaleId: _getLocaleId, section, active, onSectionChange, onGoConversation, onAskRecommended }) {
	const themeVars = useDarkTheme() ? {
		"--ai-primary-button-bg": "var(--dsw-alias-button-primary-dimmed)",
		"--ai-primary-button-fg": "var(--dsw-alias-label-primary)",
		"--ai-primary-button-border": "var(--dsw-alias-border-l2)"
	} : {};
	const [notice, setNotice] = (0, react.useState)();
	const [repos, setRepos] = (0, react.useState)({
		items: [],
		hasMore: false,
		loading: false,
		error: ""
	});
	const [repoType, setRepoType] = (0, react.useState)("all");
	const [repoPage, setRepoPage] = (0, react.useState)(1);
	const [reposReload, setReposReload] = (0, react.useState)(0);
	const [connections, setConnections] = (0, react.useState)({
		items: [],
		loading: false,
		error: ""
	});
	const [connectionsReload, setConnectionsReload] = (0, react.useState)(0);
	const [connKeywordInput, setConnKeywordInput] = (0, react.useState)("");
	const [connKeyword, setConnKeyword] = (0, react.useState)("");
	const [connTest, setConnTest] = (0, react.useState)({});
	const [expandedConnectionId, setExpandedConnectionId] = (0, react.useState)("");
	const [knowledgeLibs, setKnowledgeLibs] = (0, react.useState)({
		items: [],
		loading: false,
		error: ""
	});
	const [knowledgeLibId, setKnowledgeLibId] = (0, react.useState)("");
	const [knowledgeItems, setKnowledgeItems] = (0, react.useState)({
		map: {},
		loading: false,
		error: ""
	});
	const [knowledgeReload, setKnowledgeReload] = (0, react.useState)(0);
	const [authRevision, setAuthRevision] = (0, react.useState)(0);
	const [itemKeywordInput, setItemKeywordInput] = (0, react.useState)("");
	const [itemKeyword, setItemKeyword] = (0, react.useState)("");
	const [knowledgeDetail, setKnowledgeDetail] = (0, react.useState)();
	const [knowledgeCreateDialog, setKnowledgeCreateDialog] = (0, react.useState)();
	const [engines, setEngines] = (0, react.useState)({
		items: [],
		loading: false,
		error: "",
		loaded: false
	});
	const [repoDialog, setRepoDialog] = (0, react.useState)();
	const [connDialog, setConnDialog] = (0, react.useState)();
	const [confirmDelete, setConfirmDelete] = (0, react.useState)();
	const [detail, setDetail] = (0, react.useState)();
	const detailSeq = (0, react.useRef)(0);
	const [recommendedRepoId, setRecommendedRepoId] = (0, react.useState)("");
	const [recommendedState, setRecommendedState] = (0, react.useState)({
		items: [],
		loading: false,
		error: "",
		pageNo: 1,
		pageSize: 3
	});
	const recommendedSeq = (0, react.useRef)(0);
	(0, react.useEffect)(() => {
		const onSignedIn = () => setAuthRevision((value) => value + 1);
		window.addEventListener(PLATFORM_SIGNED_IN_EVENT, onSignedIn);
		return () => window.removeEventListener(PLATFORM_SIGNED_IN_EVENT, onSignedIn);
	}, []);
	(0, react.useEffect)(() => {
		if (authRevision > 0 && recommendedRepoId) loadRecommendedQuestions(recommendedRepoId, 1);
	}, [authRevision]);
	(0, react.useEffect)(() => {
		if (!active || section !== "repos") return void 0;
		const controller = new AbortController();
		const show = (all, loading, error = "") => {
			const filtered = repoType === "all" ? all : all.filter((repo) => repo.repoType === repoType);
			const start = (repoPage - 1) * REPO_PAGE_SIZE;
			const items = filtered.slice(start, start + REPO_PAGE_SIZE);
			setRepos({
				items,
				total: filtered.length,
				hasMore: start + items.length < filtered.length,
				loading,
				error
			});
		};
		const cached$1 = getCachedSemanticRepos();
		if (cached$1) {
			const fresh = isSemanticRepoCacheFresh();
			show(cached$1, !fresh);
			if (fresh) return () => controller.abort();
		} else setRepos((current) => ({
			...current,
			loading: true,
			error: ""
		}));
		refreshSemanticRepoCache().then((all) => {
			if (controller.signal.aborted) return;
			show(all, false);
		}).catch((reason) => {
			if (controller.signal.aborted) return;
			setRepos((current) => ({
				...current,
				loading: false,
				error: errorMessage(reason)
			}));
		});
		return () => controller.abort();
	}, [
		active,
		section,
		repoType,
		repoPage,
		reposReload,
		authRevision
	]);
	(0, react.useEffect)(() => {
		if (!active) return void 0;
		const controller = new AbortController();
		setConnections((current) => ({
			...current,
			loading: true,
			error: ""
		}));
		skillsQuery("connections", connKeyword ? { keyword: connKeyword } : {}, controller.signal).then((raw) => {
			if (controller.signal.aborted) return;
			setConnections({
				items: normalizeConnectionList(raw).items,
				loading: false,
				error: ""
			});
		}).catch((reason) => {
			if (controller.signal.aborted) return;
			setConnections((current) => ({
				...current,
				loading: false,
				error: errorMessage(reason)
			}));
		});
		return () => controller.abort();
	}, [
		active,
		connKeyword,
		connectionsReload,
		authRevision
	]);
	(0, react.useEffect)(() => {
		if (!active || section !== "knowledge") return void 0;
		const controller = new AbortController();
		setKnowledgeLibs((current) => ({
			...current,
			loading: true,
			error: ""
		}));
		skillsQuery("repos", {
			repoType: "all",
			pageNo: 1,
			pageSize: 500
		}, controller.signal).then((raw) => {
			if (controller.signal.aborted) return;
			setKnowledgeLibs({
				items: normalizeRepoList(raw).items,
				loading: false,
				error: ""
			});
		}).catch((reason) => {
			if (controller.signal.aborted) return;
			setKnowledgeLibs((current) => ({
				...current,
				loading: false,
				error: errorMessage(reason)
			}));
		});
		return () => controller.abort();
	}, [
		active,
		section,
		knowledgeReload,
		authRevision
	]);
	(0, react.useEffect)(() => {
		if (!active || section !== "knowledge") return void 0;
		const controller = new AbortController();
		setKnowledgeItems((current) => ({
			...current,
			loading: true,
			error: ""
		}));
		skillsQuery("knowledge-items", {}, controller.signal).then((raw) => {
			if (controller.signal.aborted) return;
			setKnowledgeItems({
				map: normalizeKnowledgeItemsByRepo(raw),
				loading: false,
				error: ""
			});
		}).catch((reason) => {
			if (controller.signal.aborted) return;
			setKnowledgeItems((current) => ({
				...current,
				loading: false,
				error: errorMessage(reason)
			}));
		});
		return () => controller.abort();
	}, [
		active,
		section,
		knowledgeReload,
		authRevision
	]);
	(0, react.useEffect)(() => {
		if (knowledgeLibs.items.length === 0) return;
		if (!knowledgeLibId || !knowledgeLibs.items.some((item) => item.repoId === knowledgeLibId)) setKnowledgeLibId(knowledgeLibs.items[0].repoId);
	}, [knowledgeLibs.items, knowledgeLibId]);
	(0, react.useEffect)(() => {
		setItemKeyword("");
		setItemKeywordInput("");
		setKnowledgeDetail(void 0);
		setKnowledgeCreateDialog(void 0);
	}, [knowledgeLibId]);
	const loadEngines = (0, react.useCallback)(async (force = false) => {
		if (!force && (engines.loading || engines.loaded)) return;
		setEngines((current) => ({
			...current,
			loading: true,
			error: ""
		}));
		try {
			setEngines({
				items: normalizeEngines(await skillsQuery("connection-engines", {})),
				loading: false,
				error: "",
				loaded: true
			});
		} catch (reason) {
			setEngines((current) => ({
				...current,
				loading: false,
				error: errorMessage(reason),
				loaded: false
			}));
		}
	}, [engines.loading, engines.loaded]);
	const reloadRepos = () => {
		invalidateSemanticRepoCache();
		setReposReload((value) => value + 1);
	};
	const reloadConnections = () => setConnectionsReload((value) => value + 1);
	async function loadRecommendedQuestions(repoId, pageNo = 1) {
		const seq = ++recommendedSeq.current;
		setRecommendedState((current) => ({
			...current,
			...pageNo === 1 ? { items: [] } : {},
			loading: true,
			error: "",
			pageNo
		}));
		try {
			const raw = await skillsQuery("recommended-queries", {
				repoId,
				pageNo,
				pageSize: 3
			});
			if (seq !== recommendedSeq.current) return;
			const list = normalizeRecommendedQuestionList(raw);
			setRecommendedState({
				items: list.items,
				loading: false,
				error: "",
				pageNo: list.pageNo ?? pageNo,
				pageSize: list.pageSize ?? 20,
				...list.total !== void 0 ? { total: list.total } : {},
				...list.hasMore !== void 0 ? { hasMore: list.hasMore } : {}
			});
		} catch (reason) {
			if (seq !== recommendedSeq.current) return;
			setRecommendedState((current) => ({
				...current,
				...pageNo === 1 ? { items: [] } : {},
				loading: false,
				error: errorMessage(reason),
				pageNo
			}));
		}
	}
	function toggleRecommendedQuestions(repoId) {
		if (recommendedRepoId === repoId) {
			recommendedSeq.current += 1;
			setRecommendedRepoId("");
			return;
		}
		setRecommendedRepoId(repoId);
		loadRecommendedQuestions(repoId, 1);
	}
	function openEngineDialog(mode, conn) {
		setConnDialog({
			mode,
			...conn ? { conn } : {},
			...mode === "create" ? { requestId: typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? `visual-report-${crypto.randomUUID()}` : `visual-report-${Date.now()}-${Math.random().toString(36).slice(2, 10)}` } : {}
		});
		loadEngines();
	}
	async function openRepoDetail(repo) {
		const seq = ++detailSeq.current;
		setDetail({
			kind: "repo",
			loading: true,
			error: ""
		});
		try {
			const raw = await skillsQuery("repo", { repoId: repo.repoId });
			if (detailSeq.current !== seq) return;
			setDetail({
				kind: "repo",
				loading: false,
				error: "",
				repo: {
					...normalizeRepo(raw),
					repoId: repo.repoId
				}
			});
		} catch (reason) {
			if (detailSeq.current !== seq) return;
			setDetail({
				kind: "repo",
				loading: false,
				error: errorMessage(reason)
			});
		}
	}
	async function openConnectionDetail(conn) {
		const seq = ++detailSeq.current;
		setDetail({
			kind: "connection",
			loading: true,
			error: ""
		});
		try {
			const raw = await skillsQuery("connection", { connectionId: conn.connectionId });
			if (detailSeq.current !== seq) return;
			setDetail({
				kind: "connection",
				loading: false,
				error: "",
				conn: {
					...normalizeConnection(raw),
					connectionId: conn.connectionId
				}
			});
		} catch (reason) {
			if (detailSeq.current !== seq) return;
			setDetail({
				kind: "connection",
				loading: false,
				error: errorMessage(reason)
			});
		}
	}
	function closeDetail() {
		detailSeq.current += 1;
		setDetail(void 0);
	}
	async function createRepo(values) {
		await skillsRequest("repos", {
			method: "POST",
			body: values
		});
		setNotice({
			tone: "ok",
			text: t("repoCreatedNotice", { name: values.name })
		});
		reloadRepos();
	}
	async function updateRepo(values) {
		await skillsRequest("repo", {
			method: "PATCH",
			body: {
				repoId: values.repoId,
				name: values.name,
				desc: values.desc
			}
		});
		setNotice({
			tone: "ok",
			text: t("repoUpdatedNotice", { name: values.name })
		});
		reloadRepos();
	}
	async function submitConnection(mode, payload) {
		if (mode === "create") {
			await skillsRequest("connections", {
				method: "POST",
				body: payload
			});
			setNotice({
				tone: "ok",
				text: t("connCreatedNotice", { name: asString(payload.name) })
			});
		} else {
			await skillsRequest("connection", {
				method: "PATCH",
				body: payload
			});
			setNotice({
				tone: "ok",
				text: t("connUpdatedNotice", { name: asString(payload.name) })
			});
		}
		reloadConnections();
	}
	async function testConnection(payload) {
		return normalizeVerifyResult(await skillsRequest("connection-verify", {
			method: "POST",
			body: payload
		}));
	}
	async function testSavedConnection(connectionId) {
		setConnTest((current) => ({
			...current,
			[connectionId]: { loading: true }
		}));
		try {
			const result = normalizeVerifyResult(await skillsRequest("connection-verify", {
				method: "POST",
				body: { connectionId }
			}));
			setConnTest((current) => ({
				...current,
				[connectionId]: { result }
			}));
			setNotice({
				tone: result.ok ? "ok" : "error",
				text: result.ok ? t("connTestSuccess") : t("connTestFailed")
			});
		} catch (reason) {
			const message = errorMessage(reason);
			setConnTest((current) => ({
				...current,
				[connectionId]: { error: message }
			}));
			setNotice({
				tone: "error",
				text: message
			});
		}
	}
	async function deleteTarget() {
		if (!confirmDelete) return;
		if (confirmDelete.kind === "repo") {
			await skillsRequest("repo", {
				method: "DELETE",
				query: { repoId: confirmDelete.id }
			});
			setNotice({
				tone: "ok",
				text: t("repoDeletedNotice", { name: confirmDelete.name })
			});
			reloadRepos();
		} else {
			await skillsRequest("connection", {
				method: "DELETE",
				query: { connectionId: confirmDelete.id }
			});
			setNotice({
				tone: "ok",
				text: t("connDeletedNotice", { name: confirmDelete.name })
			});
			reloadConnections();
		}
	}
	function renderRepos() {
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: styles.sectionHead,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
					style: styles.h2,
					children: t("reposTitle")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					style: styles.hint,
					children: t("reposHint")
				})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: styles.actions,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: styles.outlineButton,
						onClick: reloadRepos,
						disabled: repos.loading,
						children: repos.loading ? t("commonLoading") : t("commonRefresh")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: styles.primaryButton,
						onClick: () => setRepoDialog({ mode: "create" }),
						children: t("repoCreateButton")
					})]
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				role: "tablist",
				"aria-label": t("repoTypeLabel"),
				style: {
					display: "flex",
					alignItems: "center",
					gap: 2,
					marginBottom: 12,
					borderBottom: `1px solid ${colors.border}`,
					overflowX: "auto"
				},
				children: REPO_TYPES.map((type) => {
					const isActive = repoType === type;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						role: "tab",
						"aria-selected": isActive,
						style: {
							...styles.tab,
							borderBottom: `2px solid ${isActive ? colors.brand : "transparent"}`,
							color: isActive ? colors.text : colors.muted,
							fontWeight: isActive ? 600 : 400
						},
						onClick: () => {
							if (repoType === type) reloadRepos();
							else setRepoType(type);
							setRepoPage(1);
						},
						children: repoTypeLabel(type, t)
					}, type);
				})
			}),
			repos.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
				error: repos.error,
				t,
				style: { marginBottom: 10 }
			}),
			repos.loading && repos.items.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					...styles.empty,
					marginBottom: 10
				},
				children: t("commonLoading")
			}),
			!repos.loading && !repos.error && repos.items.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: styles.empty,
				children: t("reposEmpty")
			}),
			repos.items.map((repo) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					...styles.itemCard,
					display: "flex",
					flexDirection: "column",
					gap: 10
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: { minWidth: 0 },
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: styles.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
									style: {
										fontSize: 14,
										wordBreak: "break-word"
									},
									children: repo.name
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: styles.badge,
									children: repoTypeLabel(repo.repoType, t)
								})]
							}),
							repo.description && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: styles.desc,
								children: repo.description
							}),
							(repo.owner || repo.updatedAt) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: styles.meta,
								children: [repo.owner && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("repoOwner", { owner: repo.owner }) }), repo.updatedAt && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("repoUpdated", { time: formatTime(repo.updatedAt) }) })]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							...styles.actions,
							justifyContent: "flex-start",
							width: "100%"
						},
						children: [
							onGoConversation && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(GoConversationButton, {
								t,
								onClick: () => onGoConversation(repo.repoId)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: styles.outlineButton,
								onClick: () => {
									setKnowledgeLibId(repo.repoId);
									onSectionChange?.("knowledge");
								},
								children: t("repoViewItems")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: styles.outlineButton,
								onClick: () => {
									openRepoDetail(repo);
								},
								children: t("commonDetail")
							}),
							onAskRecommended && repo.repoType === "install" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: styles.outlineButton,
								"aria-expanded": recommendedRepoId === repo.repoId,
								onClick: () => toggleRecommendedQuestions(repo.repoId),
								children: recommendedRepoId === repo.repoId ? t("recommendedQuestionsCollapse") : t("recommendedQuestionsButton")
							}),
							repo.repoType !== "install" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: styles.outlineButton,
								onClick: () => setRepoDialog({
									mode: "edit",
									repo
								}),
								children: t("commonEdit")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: {
									...styles.outlineButton,
									color: colors.error
								},
								onClick: () => setConfirmDelete({
									kind: "repo",
									id: repo.repoId,
									name: repo.name
								}),
								children: t("commonDelete")
							})] })
						]
					}),
					onAskRecommended && repo.repoType === "install" && recommendedRepoId === repo.repoId && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							marginTop: 2,
							paddingTop: 10,
							borderTop: `1px solid ${colors.border}`
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: styles.between,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
									style: { fontSize: 12.5 },
									children: t("recommendedQuestionsTitle")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: styles.outlineButton,
									disabled: recommendedState.loading,
									onClick: () => {
										loadRecommendedQuestions(repo.repoId, recommendedState.pageNo);
									},
									children: recommendedState.loading ? t("commonLoading") : t("commonRefresh")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									...styles.hint,
									marginTop: 4
								},
								children: t("recommendedQuestionsHint")
							}),
							recommendedState.error && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: { marginTop: 8 },
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
									error: recommendedState.error,
									t
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: { marginTop: 8 },
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										style: styles.primaryButton,
										onClick: () => {
											loadRecommendedQuestions(repo.repoId, 1);
										},
										children: t("commonRefresh")
									})
								})]
							}),
							recommendedState.loading && recommendedState.items.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									...styles.hint,
									marginTop: 8
								},
								children: t("recommendedQuestionsLoading")
							}),
							!recommendedState.loading && !recommendedState.error && recommendedState.items.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									...styles.hint,
									marginTop: 8
								},
								children: t("recommendedQuestionsEmpty")
							}),
							recommendedState.items.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									display: "grid",
									gap: 6,
									marginTop: 8
								},
								children: recommendedState.items.slice(0, 3).map((question, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									title: question.description || question.name,
									onClick: () => onAskRecommended(repo.repoId, question.name),
									style: {
										textAlign: "left",
										border: `1px solid ${colors.border}`,
										borderRadius: 8,
										background: colors.layer2,
										color: colors.text,
										padding: "8px 10px",
										cursor: "pointer",
										fontFamily: "inherit"
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										style: {
											fontSize: 12.5,
											lineHeight: "19px",
											fontWeight: 500,
											wordBreak: "break-word"
										},
										children: question.name
									}), question.description && question.description.trim() !== question.name.trim() && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										style: {
											...styles.hint,
											marginTop: 2,
											wordBreak: "break-word"
										},
										children: question.description
									})]
								}, `${question.id || index}:${question.name}`))
							})
						]
					})
				]
			}, repo.repoId)),
			(repos.items.length > 0 || (repos.total ?? 0) > 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Pagination, {
				t,
				pageNo: repoPage,
				...repos.total !== void 0 ? { total: repos.total } : {},
				hasMore: repos.hasMore,
				onPage: (next) => setRepoPage(next)
			})
		] });
	}
	function renderConnections() {
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: styles.sectionHead,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
					style: styles.h2,
					children: t("connectionsTitle")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					style: styles.hint,
					children: t("connectionsHint")
				})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: styles.actions,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: styles.outlineButton,
						onClick: reloadConnections,
						disabled: connections.loading,
						children: connections.loading ? t("commonLoading") : t("commonRefresh")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: styles.primaryButton,
						onClick: () => openEngineDialog("create"),
						children: t("connCreateButton")
					})]
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: styles.toolbar,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						style: styles.inlineInput,
						value: connKeywordInput,
						placeholder: t("connSearchPlaceholder"),
						onChange: (event) => setConnKeywordInput(event.target.value),
						onKeyDown: (event) => {
							if (event.key === "Enter") {
								setConnKeyword(connKeywordInput.trim());
								reloadConnections();
							}
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: styles.outlineButton,
						onClick: () => {
							setConnKeyword(connKeywordInput.trim());
							reloadConnections();
						},
						children: t("commonSearch")
					}),
					connKeyword && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: styles.button,
						onClick: () => {
							setConnKeywordInput("");
							setConnKeyword("");
							reloadConnections();
						},
						children: t("commonClear")
					})
				]
			}),
			connections.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
				error: connections.error,
				t,
				style: { marginBottom: 10 }
			}),
			connections.loading && connections.items.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					...styles.empty,
					marginBottom: 10
				},
				children: t("commonLoading")
			}),
			!connections.loading && !connections.error && connections.items.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: styles.empty,
				children: t("connectionsEmpty")
			}),
			connections.items.map((conn) => {
				const test = connTest[conn.connectionId];
				const expanded = expandedConnectionId === conn.connectionId;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						...styles.itemCard,
						display: "flex",
						flexDirection: "column",
						gap: 10
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: { minWidth: 0 },
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: styles.row,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											style: {
												...styles.outlineButton,
												border: "none",
												padding: 0,
												fontFamily: "inherit",
												fontSize: 14,
												fontWeight: 600,
												lineHeight: "21px",
												whiteSpace: "normal",
												textAlign: "start"
											},
											onClick: () => setExpandedConnectionId(expanded ? "" : conn.connectionId),
											children: conn.name
										}),
										conn.engineCode && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: styles.badge,
											children: conn.engineCode
										}),
										conn.authType && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: styles.badge,
											children: conn.authType
										}),
										conn.hasPassword && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: styles.badge,
											children: t("connSecretBadge")
										})
									]
								}),
								conn.description && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									style: styles.desc,
									children: conn.description
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: styles.meta,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: styles.mono,
										children: conn.connectionId
									}), conn.updatedAt && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("repoUpdated", { time: formatTime(conn.updatedAt) }) })]
								})
							]
						}),
						test?.result && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								fontSize: 12,
								color: test.result.ok ? colors.success : colors.error
							},
							children: [
								test.result.ok ? t("connTestSuccess") : t("connTestFailed"),
								test.result.latencyMs !== void 0 ? ` · ${test.result.latencyMs} ms` : "",
								test.result.message ? ` · ${test.result.message}` : ""
							]
						}),
						test?.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								fontSize: 12,
								color: colors.error
							},
							children: test.error
						}),
						test?.error && isLoginRequiredMessage(test.error) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoginEntryButton, { t }) }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								...styles.actions,
								justifyContent: "flex-start",
								width: "100%"
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: styles.outlineButton,
									onClick: () => setExpandedConnectionId(expanded ? "" : conn.connectionId),
									children: expanded ? t("connExplorerCollapse") : t("connExplorerExpand")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: styles.outlineButton,
									onClick: () => {
										openConnectionDetail(conn);
									},
									children: t("commonDetail")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: styles.outlineButton,
									disabled: test?.loading,
									onClick: () => {
										testSavedConnection(conn.connectionId);
									},
									children: test?.loading ? t("connTesting") : t("connTestButton")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: styles.outlineButton,
									onClick: () => openEngineDialog("edit", conn),
									children: t("commonEdit")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: {
										...styles.outlineButton,
										color: colors.error
									},
									onClick: () => setConfirmDelete({
										kind: "connection",
										id: conn.connectionId,
										name: conn.name
									}),
									children: t("commonDelete")
								})
							]
						})
					]
				}), expanded && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConnectionExplorer, {
					t,
					connection: conn,
					onGoRepos: () => onSectionChange?.("repos"),
					onCreated: () => setKnowledgeReload((value) => value + 1)
				})] }, conn.connectionId);
			})
		] });
	}
	function renderKnowledge() {
		const selectedLib = knowledgeLibs.items.find((repo) => repo.repoId === knowledgeLibId);
		const allItems = knowledgeLibId ? knowledgeItems.map[knowledgeLibId] ?? [] : [];
		const needle = itemKeyword.toLowerCase();
		const visibleItems = needle ? allItems.filter((item) => `${item.name} ${item.itemId} ${item.description}`.toLowerCase().includes(needle)) : allItems;
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: styles.sectionHead,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
					style: styles.h2,
					children: t("knowledgeTitle")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					style: styles.hint,
					children: t("knowledgeHint")
				})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: styles.actions,
					children: [
						selectedLib && onGoConversation && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(GoConversationButton, {
							t,
							onClick: () => onGoConversation(selectedLib.repoId)
						}),
						selectedLib && selectedLib.repoType !== "install" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: styles.outlineButton,
							onClick: () => setKnowledgeCreateDialog("register"),
							children: t("knowledgeRegisterButton")
						}) }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: styles.outlineButton,
							onClick: () => setKnowledgeReload((value) => value + 1),
							disabled: knowledgeLibs.loading || knowledgeItems.loading,
							children: knowledgeLibs.loading || knowledgeItems.loading ? t("commonLoading") : t("commonRefresh")
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: styles.toolbar,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 6,
						fontSize: 12.5
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: { color: colors.muted },
						children: t("knowledgeLibraryLabel")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
						style: styles.select,
						value: knowledgeLibId,
						onChange: (event) => setKnowledgeLibId(event.target.value),
						children: [knowledgeLibs.items.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: "",
							children: t("knowledgeLibraryPlaceholder")
						}), knowledgeLibs.items.map((repo) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("option", {
							value: repo.repoId,
							children: [
								repo.name,
								"（",
								repoTypeLabel(repo.repoType, t),
								"）"
							]
						}, repo.repoId))]
					})]
				})
			}),
			knowledgeLibs.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
				error: knowledgeLibs.error,
				t,
				style: { marginBottom: 10 }
			}),
			knowledgeLibs.items.length === 0 && !knowledgeLibs.loading && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: styles.empty,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: t("knowledgeNeedLibrary") }), onSectionChange && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: {
						...styles.primaryButton,
						marginTop: 10
					},
					onClick: () => onSectionChange("repos"),
					children: t("knowledgeGoRepos")
				})]
			}),
			knowledgeLibs.items.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: styles.card,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: styles.between,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
							style: { fontSize: 13.5 },
							children: t("knowledgeItemsTitle")
						}), selectedLib && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								...styles.hint,
								marginTop: 3
							},
							children: t("knowledgeSelectedLibrary", {
								name: selectedLib.name,
								type: repoTypeLabel(selectedLib.repoType, t)
							})
						})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 8,
								flexWrap: "wrap"
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									style: styles.inlineInput,
									value: itemKeywordInput,
									placeholder: t("knowledgeSearchPlaceholder"),
									onChange: (event) => setItemKeywordInput(event.target.value),
									onKeyDown: (event) => {
										if (event.key === "Enter") setItemKeyword(itemKeywordInput.trim());
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: styles.outlineButton,
									onClick: () => setItemKeyword(itemKeywordInput.trim()),
									children: t("commonSearch")
								}),
								itemKeyword && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: styles.button,
									onClick: () => {
										setItemKeywordInput("");
										setItemKeyword("");
									},
									children: t("commonClear")
								})
							]
						})]
					}),
					selectedLib?.description && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: {
							...styles.desc,
							marginTop: 6
						},
						children: selectedLib.description
					}),
					selectedLib?.repoType === "install" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							...styles.hint,
							marginTop: 6
						},
						children: t("knowledgeDataPlazaReadonly")
					}),
					knowledgeItems.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
						error: knowledgeItems.error,
						t,
						style: { marginTop: 10 }
					}),
					(knowledgeItems.loading || knowledgeLibs.loading) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							...styles.hint,
							marginTop: 10
						},
						children: t("commonLoading")
					}),
					!knowledgeItems.loading && !knowledgeItems.error && visibleItems.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							...styles.hint,
							marginTop: 10
						},
						children: t("knowledgeEmpty")
					}),
					!knowledgeItems.loading && visibleItems.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							...styles.hint,
							marginTop: 8
						},
						children: t("knowledgeCount", { total: visibleItems.length })
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							marginTop: 8,
							border: `1px solid ${colors.border}`,
							borderRadius: 8,
							overflow: "hidden"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								...styles.tableHead,
								gridTemplateColumns: "minmax(150px, 1.2fr) minmax(160px, 1.4fr) auto"
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("knowledgeColName") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("knowledgeColDescription") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {})
							]
						}), visibleItems.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								...styles.tableRow,
								gridTemplateColumns: "minmax(150px, 1.2fr) minmax(160px, 1.4fr) auto"
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										fontWeight: 500,
										wordBreak: "break-word"
									},
									children: item.name
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: {
										color: colors.muted,
										wordBreak: "break-word"
									},
									children: item.description || "—"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: { textAlign: "end" },
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										style: styles.outlineButton,
										onClick: () => setKnowledgeDetail(item),
										children: t("commonDetail")
									})
								})
							]
						}, `${item.itemId}:${item.name}`))]
					})] })
				]
			})
		] });
	}
	const selectedKnowledgeLib = knowledgeLibs.items.find((repo) => repo.repoId === knowledgeLibId);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: {
			...styles.page,
			...themeVars
		},
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: styles.inner,
				children: [
					notice && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(NoticeBar, {
						notice,
						t,
						onClose: () => setNotice(void 0)
					}),
					section === "repos" && renderRepos(),
					section === "connections" && renderConnections(),
					section === "knowledge" && renderKnowledge()
				]
			}),
			repoDialog && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RepoDialog, {
				t,
				mode: repoDialog.mode,
				...repoDialog.repo ? { initial: repoDialog.repo } : {},
				onClose: () => setRepoDialog(void 0),
				onSubmit: async (values) => {
					if (repoDialog.mode === "create") await createRepo(values);
					else await updateRepo(values);
				}
			}),
			connDialog && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConnectionDialog, {
				t,
				mode: connDialog.mode,
				...connDialog.conn ? { initial: connDialog.conn } : {},
				...connDialog.requestId ? { requestId: connDialog.requestId } : {},
				engines: engines.items,
				enginesLoading: engines.loading,
				enginesError: engines.error,
				onRetryEngines: () => {
					loadEngines(true);
				},
				onClose: () => setConnDialog(void 0),
				onSubmit: (payload) => submitConnection(connDialog.mode, payload),
				onTest: testConnection
			}),
			confirmDelete && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmDialog, {
				t,
				title: confirmDelete.kind === "repo" ? t("repoDeleteTitle") : t("connDeleteTitle"),
				message: confirmDelete.kind === "repo" ? t("repoDeleteBody", { name: confirmDelete.name }) : t("connDeleteBody", { name: confirmDelete.name }),
				confirmLabel: t("commonDelete"),
				onClose: () => setConfirmDelete(void 0),
				onConfirm: deleteTarget
			}),
			detail && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Modal, {
				title: detail.kind === "repo" ? t("repoDetailTitle") : t("connDetailTitle"),
				onClose: closeDetail,
				t,
				children: [
					detail.loading && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: styles.hint,
						children: t("commonLoading")
					}),
					detail.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorNotice, {
						error: detail.error,
						t
					}),
					detail.kind === "repo" && detail.repo && !detail.loading && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("repoNameLabel"),
							children: detail.repo.name
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("repoDescLabel"),
							children: detail.repo.description || "—"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("repoTypeLabel"),
							children: repoTypeLabel(detail.repo.repoType, t)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("repoOwnerLabel"),
							children: detail.repo.owner || "—"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("repoCreatedLabel"),
							children: formatTime(detail.repo.createdAt) || "—"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("repoUpdatedLabel"),
							children: formatTime(detail.repo.updatedAt) || "—"
						}),
						onGoConversation && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: styles.modalFoot,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(GoConversationButton, {
								t,
								onClick: () => {
									const repoId = detail.repo.repoId;
									closeDetail();
									onGoConversation(repoId);
								}
							})
						})
					] }),
					detail.kind === "connection" && detail.conn && !detail.loading && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("connIdLabel"),
							mono: true,
							children: detail.conn.connectionId
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("connNameLabel"),
							children: detail.conn.name
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("connDescLabel"),
							children: detail.conn.description || "—"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("connEngineLabel"),
							mono: true,
							children: detail.conn.engineCode || "—"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("connAuthLabel"),
							children: detail.conn.authType || "—"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("connSecretLabel"),
							children: detail.conn.hasPassword ? t("connSecretConfigured") : t("connSecretNotConfigured")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("connCreatedLabel"),
							children: formatTime(detail.conn.createdAt) || "—"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
							label: t("connUpdatedLabel"),
							children: formatTime(detail.conn.updatedAt) || "—"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: { marginTop: 12 },
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									...styles.hint,
									marginBottom: 4
								},
								children: t("connParamsNonSecretLabel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
								style: {
									...styles.codeArea,
									margin: 0,
									whiteSpace: "pre-wrap"
								},
								children: JSON.stringify(detail.conn.params, null, 2)
							})]
						}),
						(() => {
							const test = connTest[detail.conn.connectionId];
							if (!test?.result && !test?.error) return null;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									marginTop: 10,
									fontSize: 12,
									lineHeight: "19px",
									color: test?.result?.ok ? colors.success : colors.error
								},
								children: test?.result ? `${test.result.ok ? t("connTestSuccess") : t("connTestFailed")}${test.result.latencyMs !== void 0 ? ` · ${test.result.latencyMs} ms` : ""}${test.result.message ? ` · ${test.result.message}` : ""}` : test?.error
							});
						})(),
						(() => {
							const message = connTest[detail.conn.connectionId]?.error;
							return message && isLoginRequiredMessage(message) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: { marginTop: 8 },
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoginEntryButton, { t })
							}) : null;
						})(),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: styles.modalFoot,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: styles.outlineButton,
								onClick: () => {
									testSavedConnection(detail.conn.connectionId);
								},
								children: t("connTestButton")
							})
						})
					] })
				]
			}),
			knowledgeDetail && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Modal, {
				title: t("knowledgeDetailTitle"),
				onClose: () => setKnowledgeDetail(void 0),
				t,
				wide: true,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
						label: t("knowledgeColName"),
						children: knowledgeDetail.name
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
						label: t("knowledgeColDescription"),
						children: knowledgeDetail.description || "—"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DetailRow, {
						label: t("knowledgeFieldCount"),
						children: String(knowledgeDetail.fields.length)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: { marginTop: 14 },
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								...styles.hint,
								marginBottom: 6
							},
							children: t("knowledgeFieldsTitle")
						}), knowledgeDetail.fields.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: styles.empty,
							children: t("knowledgeFieldsEmpty")
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								border: `1px solid ${colors.border}`,
								borderRadius: 8,
								overflow: "hidden"
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									...styles.tableHead,
									gridTemplateColumns: "minmax(120px, 1fr) 100px minmax(160px, 1.6fr)"
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("knowledgeFieldName") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("knowledgeFieldType") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("knowledgeFieldDescription") })
								]
							}), knowledgeDetail.fields.map((field, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									...styles.tableRow,
									gridTemplateColumns: "minmax(120px, 1fr) 100px minmax(160px, 1.6fr)"
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: styles.mono,
										children: field.name
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: field.type || "—" }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: {
											color: colors.muted,
											wordBreak: "break-word"
										},
										children: field.description || "—"
									})
								]
							}, `${field.name}:${index}`))]
						})]
					})
				]
			}),
			knowledgeCreateDialog === "register" && selectedKnowledgeLib && selectedKnowledgeLib.repoType !== "install" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(KnowledgeRegisterDialog, {
				t,
				repo: selectedKnowledgeLib,
				connections: connections.items,
				onClose: () => setKnowledgeCreateDialog(void 0),
				onGoConnections: () => onSectionChange?.("connections"),
				onSubmit: async ({ connectionId, tableIds }) => {
					const summary = normalizeDatasourceRegisterResult(await skillsRequest("knowledge-item-register", {
						method: "POST",
						body: {
							repoId: selectedKnowledgeLib.repoId,
							connectionId,
							tables: tableIds.map((tableId) => ({ tableId }))
						}
					}));
					setNotice({
						tone: summary.failCount > 0 || summary.successCount === 0 ? "error" : "ok",
						text: t("knowledgeRegisterResultSummary", {
							success: summary.successCount,
							fail: summary.failCount
						})
					});
					setKnowledgeReload((value) => value + 1);
					return summary;
				}
			}),
			knowledgeCreateDialog === "upload" && selectedKnowledgeLib && selectedKnowledgeLib.repoType !== "install" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(KnowledgeUploadDialog, {
				t,
				repo: selectedKnowledgeLib,
				onClose: () => setKnowledgeCreateDialog(void 0),
				onSubmit: async (file, name$1, description) => {
					await skillsUploadRequest("knowledge-item-upload", file, {
						repoId: selectedKnowledgeLib.repoId,
						name: name$1,
						description
					});
					setNotice({
						tone: "ok",
						text: t("knowledgeUploadedNotice", { name: name$1 || file.name })
					});
					setKnowledgeReload((value) => value + 1);
				}
			})
		]
	});
}

//#endregion
//#region locale/zh.json
var messages$1 = {
	"groupUser": "自有",
	"groupShared": "共享",
	"groupMarket": "广场",
	"titleToken": "Token",
	"titleOAuth": "授权登录",
	"titleOAuthPending": "授权登录 · 待授权",
	"titleOAuthAuthorized": "授权登录 · 已授权",
	"titleOAuthFailed": "授权登录 · 失败",
	"titleOAuthExpired": "授权登录 · 已过期",
	"titleRepos": "知识库 · {total} 个",
	"titleAskNew": "数据分析 · 新会话",
	"titleAskFollowup": "数据分析 · 追问",
	"titleArtifactRequest": "{type} · 已发起",
	"titleArtifact": "{type} · {name}",
	"titleArtifacts": "分析产物 · {total} 个",
	"titleFiles": "会话文件 · {total} 个",
	"titleUpload": "上传 · {name}",
	"titleDatasource": "数据源注册 · 成功 {success} / 失败 {fail}",
	"titlePoll": "数据分析结果 · {status}",
	"titleError": "调用失败",
	"tokenReady": "Token 已就绪",
	"tokenMissing": "等待用户从 Token 页面取 token",
	"openAuthorizePage": "去Axirow授权",
	"oauthNone": "当前没有进行中的授权。",
	"oauthPending": "请在浏览器打开授权页面完成授权，然后返回 DSH。",
	"oauthAuthorized": "授权成功，token 已保存。",
	"oauthFailed": "授权失败，请重新发起授权。",
	"oauthExpired": "授权已过期，请重新发起授权。",
	"reposTotal": "共 {total} 个知识库",
	"reposCounts": "（{counts}）",
	"reposKeyword": " · 关键词「{keyword}」",
	"reposTruncated": " · 卡片仅展示筛选后列表",
	"reposListFallback": "知识库列表",
	"openInSidebar": "在右侧查看",
	"noItems": "无知识项",
	"itemSeparator": "、",
	"filesSession": "会话",
	"filesTotal": "共 {total} 个产物文件",
	"filesNone": "没有产物文件",
	"download": "下载",
	"noDownloadLink": "无下载链接",
	"filesLinkHint": "链接默认 20 分钟内有效，使用前请重新获取；PPT / HTML 等生成产物不提供下载，请到Axirow查看。",
	"viewOnPlatform": "去Axirow查看/编辑",
	"uploadToRepo": "已上传到指定知识库",
	"uploadToSkills": "已上传到 skills 容器库",
	"viewKnowledgeBase": "去Axirow查看你的知识库",
	"datasourceRepo": "知识库",
	"datasourceCounts": "成功 {success} 张 · 失败 {fail} 张",
	"unknownTable": "未知表",
	"itemIntroduced": "已引入为知识项",
	"registerFailed": "注册失败",
	"datasourceFailHint": "失败项请核对表名或连接信息；注册非幂等，不要直接重复提交。",
	"followup": "追问",
	"newConversation": "新会话",
	"pendingConversation": "待返回",
	"askContext": "知识库 {repos} 个 · 知识项 {items} 个",
	"artifactTypePpt": "PPT",
	"artifactTypeHtml": "HTML",
	"artifactTypeIllustration": "插画报告",
	"artifactTypeTabsAria": "产物类型",
	"artifactRequestMessage": "已发起{type}生成请求，结果会在完成后的产物卡片中展示。",
	"artifactSourcePath": "产物路径",
	"artifactNoDownloadHint": "请去Axirow查看/编辑该产物；插件不提供下载。",
	"artifactPreview": "预览",
	"previewLoading": "正在加载产物预览…",
	"previewReopen": "预览已失效，请从产物卡片重新打开。",
	"previewUnavailable": "当前环境不支持直接预览该产物，请到Axirow查看。",
	"previewSlidesFailed": "没有可预览的页面，请到Axirow查看。",
	"previewSlideAlt": "第 {index} 页",
	"pollComplete": "分析完成",
	"pollPending": "处理中",
	"pollTimeout": "等待超时",
	"pollFailed": "调用失败",
	"pollProgress": "轮询 {attempts} 次 · {seconds}s",
	"pollNoResult": "结果尚未返回",
	"connecting": "正在连接…",
	"failed": "调用失败",
	"resultReturned": "结果已返回",
	"toolSetToken": "保存 Token",
	"toolOAuthLogin": "授权登录",
	"toolOAuthWait": "检查授权",
	"toolListRepos": "获取知识库",
	"toolAsk": "发起分析",
	"toolMakePpt": "发起 PPT 生成",
	"toolMakeHtml": "发起 HTML 生成",
	"toolMakeIllustrationReport": "发起插画报告生成",
	"toolPoll": "等待分析结果",
	"toolFetchArtifact": "获取产物",
	"toolUpload": "上传文件",
	"toolWorkspaceFiles": "获取会话文件",
	"toolDatasource": "注册数据源",
	"listStale": "列表数据已失效，请重新调用工具。",
	"listTitle": "知识库列表",
	"tabTitle": "知识库",
	"tabTitleCount": "知识库 · {total}",
	"loginCheckingStatus": "正在检查登录状态…",
	"loginReauthorizing": "已登录，正在重新授权…",
	"loginWaiting": "等待授权完成",
	"loginSignedIn": "已登录",
	"loginFailed": "登录失败，请重试",
	"loginExpired": "授权已过期，请重新登录",
	"loginSignedOut": "未登录",
	"loginOpenAuthorize": "去Axirow授权",
	"loginChecking": "正在检查…",
	"loginStarting": "正在发起…",
	"loginReauthorize": "重新登录",
	"loginSignIn": "登录",
	"accountLabel": "账号",
	"loginStatusReadError": "无法读取登录状态。",
	"loginNoAuthorizeUrl": "没有生成授权链接，请稍后重试。",
	"loginStartError": "无法发起登录。",
	"loginApiHttpError": "登录接口返回 HTTP {status}",
	"loginApiInvalidRequest": "请从 DSH 插件页发起登录。",
	"loginApiInvalidAction": "无效的登录操作。",
	"loginApiFailed": "无法发起登录，请稍后重试。",
	"loginFailedHint": "请重新登录。",
	"loginExpiredHint": "授权已过期，请重新登录。",
	"loginPromptTitle": "登录账号",
	"loginPromptBody": "这个插件需要登录Axirow账号才能取数和生成报告。点下面的「登录」完成授权，token 会自动保存。",
	"loginLater": "稍后",
	"artifactOpenInPlatform": "去Axirow查看/编辑",
	"panelLabel": "看板",
	"artifactsPageTitle": "报告产物",
	"artifactsPageHint": "这里列出本插件生成并定位过的 PPT / HTML / 插画报告；点击顶部标签或「预览」即可在当前面板内打开。",
	"artifactsRefresh": "刷新",
	"artifactsLoading": "正在加载…",
	"artifactsEmpty": "还没有生成过报告产物。在对话里把分析结论生成 PPT / HTML / 插画报告后，产物会出现在这里。",
	"artifactsEmptyForType": "还没有生成过{type}产物。在对话里生成后会出现在这里。",
	"artifactsLoadError": "加载产物列表失败",
	"artifactsRemove": "从列表移除",
	"artifactsCount": "{total} 个",
	"artifactsTabOverview": "总览",
	"styleLabel": "报告样式",
	"styleDefault": "默认",
	"styleSelectHint": "选择生成报告时使用的样式",
	"styleTechBlue": "科技蓝风",
	"styleAcademicReport": "学术报告风",
	"styleBlackGoldBusiness": "黑金商务风",
	"styleDataDashboard": "数据看板风",
	"styleComic": "漫画风",
	"styleIvoryBusiness": "象牙白商务风",
	"styleCyberpunk": "赛博朋克风",
	"commonCancel": "取消",
	"commonClear": "清除",
	"commonClose": "关闭",
	"commonCreate": "创建",
	"commonDelete": "删除",
	"commonDeleting": "删除中…",
	"commonDetail": "详情",
	"commonDismiss": "知道了",
	"commonEdit": "编辑",
	"commonLoading": "加载中…",
	"commonRefresh": "刷新",
	"commonRequestFailed": "操作失败",
	"commonRetry": "重试",
	"commonSave": "保存",
	"commonSaving": "保存中…",
	"commonSearch": "搜索",
	"tabRepos": "语义库",
	"tabConnections": "数据连接",
	"reposTitle": "语义库",
	"reposHint": "管理你的语义库；支持新建、查看详情、修改名称/描述与删除。",
	"repoCreateButton": "新建语义库",
	"reposEmpty": "还没有语义库。点击「新建语义库」创建第一个。",
	"repoTypeLabel": "类型",
	"repoTypeAll": "全部",
	"repoTypeUser": "我的",
	"repoTypeInstall": "数据广场",
	"repoTypeUnknown": "未知",
	"repoOwner": "所有者：{owner}",
	"repoUpdated": "更新于 {time}",
	"repoDialogCreate": "新建语义库",
	"repoDialogEdit": "编辑语义库",
	"repoNameLabel": "名称",
	"repoNamePlaceholder": "输入语义库名称",
	"repoDescLabel": "描述",
	"repoDescPlaceholder": "可选，说明该语义库的用途",
	"repoDetailTitle": "语义库详情",
	"repoOwnerLabel": "所有者",
	"repoCreatedLabel": "创建时间",
	"repoUpdatedLabel": "更新时间",
	"repoCreatedNotice": "已创建语义库「{name}」",
	"repoUpdatedNotice": "已更新语义库「{name}」",
	"repoDeletedNotice": "已删除语义库「{name}」",
	"repoDeleteTitle": "删除语义库",
	"repoDeleteBody": "确定删除语义库「{name}」吗？库下知识项会一并软删，且可能无法恢复；已发布或已分享的库会被Axirow拒绝。",
	"validationNameRequired": "名称不能为空",
	"connectionsTitle": "数据连接",
	"connectionsHint": "管理自己的数据连接。",
	"connectionsEmpty": "还没有数据连接。点击「新建数据连接」按引擎表单配置。",
	"connCreateButton": "新建数据连接",
	"connSearchPlaceholder": "按名称搜索数据连接",
	"connDialogCreate": "新建数据连接",
	"connDialogEdit": "编辑数据连接",
	"connNameLabel": "名称",
	"connNamePlaceholder": "输入数据连接名称",
	"connDescLabel": "描述",
	"connDescPlaceholder": "可选，说明连接用途",
	"connEngineLabel": "引擎",
	"connEnginePlaceholder": "请选择引擎",
	"connEngineCodePlaceholder": "如 MYSQL",
	"connEnginesErrorHint": "引擎列表加载失败时可直接手动填写 engineCode",
	"connEnginesLoading": "正在加载引擎列表…",
	"connAuthLabel": "鉴权方式",
	"connAuthPlaceholder": "如 PASSWORD",
	"connAdvancedFields": "高级参数",
	"connEditParamsLabel": "修改连接参数",
	"connEditParamsHint": "不勾选时本次不传 params，Axirow会保留已保存的连接信息；勾选后请填写需要变更的参数和密钥，留空的密钥字段不会提交。",
	"connSecretEditPlaceholder": "留空保持不变",
	"connSecretCreatePlaceholder": "请输入密钥",
	"connParamsJsonLabel": "连接参数（JSON）",
	"connParamsJsonHint": "Axirow未返回字段描述，请直接填写 JSON 对象，例如 {\"host\":\"10.0.0.1\",\"port\":3306}。",
	"connEngineChangeHint": "引擎变更会按高风险操作提交（confirm=true）。",
	"connTestButton": "测试连接",
	"connTesting": "测试中…",
	"connTestSuccess": "连接测试成功",
	"connTestFailed": "连接测试失败",
	"connSecretBadge": "密钥已配置",
	"connSecretLabel": "密钥",
	"connSecretConfigured": "已配置（不会回显）",
	"connSecretNotConfigured": "未配置",
	"connCreatedLabel": "创建时间",
	"connUpdatedLabel": "更新时间",
	"connIdLabel": "连接 ID",
	"connDetailTitle": "数据连接详情",
	"connCreatedNotice": "已创建数据连接「{name}」",
	"connUpdatedNotice": "已更新数据连接「{name}」",
	"connDeletedNotice": "已删除数据连接「{name}」",
	"connDeleteTitle": "删除数据连接",
	"connDeleteBody": "确定删除数据连接「{name}」吗？如果正被语义库引用，Axirow会拒绝删除。",
	"connParamsNonSecretLabel": "非密钥参数",
	"validationEngineRequired": "请选择或填写引擎",
	"validationParamRequired": "{name} 不能为空",
	"validationParamNumber": "{name} 必须是数字",
	"validationParamsJson": "连接参数 JSON 格式无效",
	"validationParamsObject": "连接参数必须是 JSON 对象",
	"paginationPrev": "上一页",
	"paginationNext": "下一页",
	"paginationPage": "第 {page} 页",
	"paginationTotal": "共 {total} 条",
	"tabKnowledge": "知识项",
	"repoViewItems": "知识项",
	"knowledgeTitle": "知识项",
	"knowledgeHint": "管理你的知识项",
	"knowledgeLibraryLabel": "语义库",
	"knowledgeLibraryPlaceholder": "暂无语义库",
	"knowledgeItemsTitle": "知识项列表",
	"knowledgeSelectedLibrary": "当前语义库：{name}（{type}）",
	"knowledgeDataPlazaReadonly": "数据广场语义库为只读，不能添加知识项。",
	"knowledgeSearchPlaceholder": "搜索知识项名称、ID 或描述",
	"knowledgeEmpty": "该语义库下没有知识项",
	"knowledgeNeedLibrary": "还没有语义库，先去「语义库」创建或查看。",
	"knowledgeGoRepos": "去语义库",
	"knowledgeCount": "共 {total} 个知识项",
	"knowledgeColName": "知识项",
	"knowledgeColDescription": "描述",
	"knowledgeDetailTitle": "知识项详情",
	"knowledgeFieldCount": "字段数量",
	"knowledgeFieldsTitle": "字段信息",
	"knowledgeFieldsEmpty": "Axirow未返回该知识项的字段详情",
	"knowledgeFieldName": "字段名",
	"knowledgeFieldType": "类型",
	"knowledgeFieldDescription": "描述",
	"validationFieldMaxLength": "{name} 长度不能超过 {max} 个字符",
	"validationFieldRange": "{name} 必须在 {min} 到 {max} 之间",
	"validationFieldPattern": "{name} 格式不正确",
	"knowledgeRegisterButton": "从数据连接添加",
	"knowledgeUploadButton": "上传文件",
	"knowledgeGoConnections": "去数据连接",
	"knowledgeRegisterNeedConnection": "还没有数据连接，请先在「数据连接」中创建连接",
	"knowledgeRegisterNeedTables": "请至少选择一张表",
	"knowledgeRegisterResultTitle": "知识项导入结果",
	"knowledgeRegisterResultSummary": "成功 {success} 个，失败 {fail} 个",
	"knowledgeRegisterTitle": "从数据连接添加知识项",
	"knowledgeRegisterRepo": "目标语义库：{name}",
	"knowledgeRegisterConnection": "数据连接",
	"knowledgeRegisterDatabase": "数据库",
	"knowledgeRegisterSelectDatabase": "请选择数据库",
	"knowledgeRegisterTablesTitle": "选择要导入的表",
	"knowledgeRegisterSelectedCount": "已选 {count} 张",
	"knowledgeRegisterTablesEmpty": "没有返回表",
	"knowledgeRegisterSubmit": "导入所选表",
	"knowledgeUploadNeedFile": "请选择要上传的文件",
	"knowledgeUploadTooLarge": "文件过大，单次上传不能超过 25MB",
	"knowledgeUploadTitle": "上传文件创建知识项",
	"knowledgeUploadRepo": "目标语义库：{name}",
	"knowledgeUploadFileLabel": "文件",
	"knowledgeUploadFileHint": "支持 md、csv、txt、docx、pdf、ppt、pptx、图片、代码及常见文本格式；单次最大 25MB",
	"knowledgeUploadNameLabel": "知识项名称",
	"knowledgeUploadNameHint": "不填时默认使用文件名",
	"knowledgeUploadDescLabel": "描述",
	"knowledgeUploadSubmit": "上传并创建",
	"knowledgeUploadedNotice": "已上传文件并创建知识项「{name}」",
	"connExplorerExpand": "查看表",
	"connExplorerCollapse": "收起",
	"connExplorerTitle": "数据库与表",
	"connExplorerConnection": "数据连接：{name}",
	"connExplorerDatabase": "数据库",
	"connExplorerTableSearch": "搜索表名",
	"connExplorerTablesEmpty": "没有返回表",
	"connExplorerFields": "字段",
	"connExplorerFieldsEmpty": "当前开放接口未返回该表的字段信息",
	"connExplorerSelectedCount": "已选 {count} 张表",
	"connExplorerNeedRepo": "请先创建或选择一个「我的」语义库",
	"connExplorerTargetRepo": "创建到语义库",
	"connExplorerCreate": "一键创建知识项（{count}）",
	"connExplorerNeedTables": "请至少选择一张表",
	"kbLabel": "数据语义库",
	"kbNone": "未选择数据语义库",
	"kbLoading": "数据语义库加载中…",
	"kbLoadError": "数据语义库加载失败",
	"kbLoginRequired": "请前往插件页面登录",
	"kbSelectHint": "选择问数和生成动态 HTML 看板使用的数据语义库",
	"semanticPanelLabel": "数据语义库",
	"dynamicPanelLabel": "看板",
	"dashboardSourceTabsAria": "看板来源页签",
	"sourceTabDynamic": "动态看板",
	"sourceTabVisualReport": "报告产物",
	"sourceTabHtmlReports": "HTML 报告",
	"visualReportUnavailable": "未检测到 dsh-ai-visual-data-report 插件。安装并启用后，这里会显示该插件生成的报告产物。",
	"htmlReportUnavailable": "未检测到 dsh-ai-html-report 插件。安装并启用后，这里会显示该插件生成的 HTML 报告产物。",
	"kbSelectedCount": "已选 {count} 个数据语义库",
	"kbMultiHint": "可多选用于问数和看板生成的数据语义库",
	"kbClearSelection": "清空选择",
	"kbNoLibrary": "暂无数据语义库",
	"uiSettingsTitle": "界面入口",
	"uiSettingsHint": "可按需取消固定本插件在左侧边栏添加的入口；不会停用插件，主面板和工具仍保留。修改立即生效，并保存在当前浏览器。",
	"uiSettingSidebarSemantic": "左侧边栏显示「数据语义库」入口",
	"uiSettingSidebarDynamic": "左侧边栏显示「看板」入口",
	"uiSettingComposerDynamicReport": "聊天框上方显示「看板」入口",
	"uiSettingsReset": "恢复默认显示",
	"repoGoConversation": "去对话",
	"repoGoConversationHint": "跳转到对话，并以该语义库预填数据分析请求",
	"recommendedQuestionsButton": "推荐问题",
	"recommendedQuestionsCollapse": "收起推荐问题",
	"recommendedQuestionsTitle": "推荐问题",
	"recommendedQuestionsHint": "点击问题会开启新会话，使用当前语义库并以数据分析技能预填问题；发送后由分析插件处理。",
	"recommendedQuestionsLoading": "正在加载推荐问题…",
	"recommendedQuestionsEmpty": "暂无推荐问题",
	"goLogin": "去登录",
	"dynamicReportLabel": "看板",
	"dynamicReportTriggerAria": "看板：{summary}",
	"dynamicReportMenuAria": "看板设置",
	"dynamicReportBack": "返回",
	"dynamicReportDone": "完成",
	"dynamicReportSaveError": "保存数据语义库选择失败：{message}"
};

//#endregion
//#region locale/en.json
var messages = {
	"groupUser": "Owned",
	"groupShared": "Shared",
	"groupMarket": "Marketplace",
	"titleToken": "Token",
	"titleOAuth": "Sign-in",
	"titleOAuthPending": "Sign-in · Awaiting authorization",
	"titleOAuthAuthorized": "Sign-in · Authorized",
	"titleOAuthFailed": "Sign-in · Failed",
	"titleOAuthExpired": "Sign-in · Expired",
	"titleRepos": "Knowledge bases · {total}",
	"titleAskNew": "Axirow analysis · New conversation",
	"titleAskFollowup": "Axirow analysis · Follow-up",
	"titleArtifactRequest": "{type} · Requested",
	"titleArtifact": "{type} · {name}",
	"titleArtifacts": "Axirow artifacts · {total}",
	"titleFiles": "Session files · {total}",
	"titleUpload": "Upload · {name}",
	"titleDatasource": "Axirow data source registration · {success} succeeded / {fail} failed",
	"titlePoll": "Axirow analysis result · {status}",
	"titleError": "Request failed",
	"tokenReady": "Token is ready",
	"tokenMissing": "Waiting for a token from the token page",
	"openAuthorizePage": "Authorize on Axirow",
	"oauthNone": "No authorization in progress.",
	"oauthPending": "Complete the authorization in your browser, then return to DSH.",
	"oauthAuthorized": "Authorized; the token is saved.",
	"oauthFailed": "Authorization failed; start it again.",
	"oauthExpired": "Authorization expired; start it again.",
	"reposTotal": "{total} knowledge bases",
	"reposCounts": " ({counts})",
	"reposKeyword": " · Keyword: “{keyword}”",
	"reposTruncated": " · Only filtered results are shown",
	"reposListFallback": "Knowledge bases",
	"openInSidebar": "View in sidebar",
	"noItems": "No items",
	"itemSeparator": ", ",
	"filesSession": "Conversation",
	"filesTotal": "{total} output files",
	"filesNone": "No output files",
	"download": "Download",
	"noDownloadLink": "No download link",
	"filesLinkHint": "Links expire after 20 minutes. Fetch a fresh link before use. Generated PPT / HTML artifacts are not downloadable here; view them in Axirow.",
	"viewOnPlatform": "View / edit on Axirow",
	"uploadToRepo": "Uploaded to the selected knowledge base",
	"uploadToSkills": "Uploaded to the skills container library",
	"viewKnowledgeBase": "View your knowledge bases in Axirow",
	"datasourceRepo": "Knowledge base",
	"datasourceCounts": "{success} succeeded · {fail} failed",
	"unknownTable": "Unknown table",
	"itemIntroduced": "Added as a knowledge item",
	"registerFailed": "Registration failed",
	"datasourceFailHint": "Check the table names or connection details for failures. Registration is not idempotent; do not resubmit blindly.",
	"followup": "Follow-up",
	"newConversation": "New conversation",
	"pendingConversation": "Pending",
	"askContext": "{repos} knowledge bases · {items} items",
	"artifactTypePpt": "PPT",
	"artifactTypeHtml": "HTML",
	"artifactTypeIllustration": "Illustration report",
	"artifactTypeTabsAria": "Artifact types",
	"artifactRequestMessage": "{type} generation request submitted. The result will appear in an artifact card when ready.",
	"artifactSourcePath": "Artifact path",
	"artifactNoDownloadHint": "Go to Axirow to view or edit this artifact; download is not available here.",
	"artifactPreview": "Preview",
	"previewLoading": "Loading artifact preview…",
	"previewReopen": "This preview expired. Reopen it from the artifact card.",
	"previewUnavailable": "This artifact cannot be previewed here. Open it in Axirow.",
	"previewSlidesFailed": "No previewable slides. Open it in Axirow.",
	"previewSlideAlt": "Slide {index}",
	"pollComplete": "Analysis complete",
	"pollPending": "Processing",
	"pollTimeout": "Timed out",
	"pollFailed": "Request failed",
	"pollProgress": "Polled {attempts} times · {seconds}s",
	"pollNoResult": "No result yet",
	"connecting": "Connecting…",
	"failed": "Request failed",
	"resultReturned": "Result received",
	"toolSetToken": "Save token",
	"toolOAuthLogin": "Sign in",
	"toolOAuthWait": "Check authorization",
	"toolListRepos": "List knowledge bases",
	"toolAsk": "Start analysis",
	"toolMakePpt": "Start PPT generation",
	"toolMakeHtml": "Start HTML generation",
	"toolMakeIllustrationReport": "Start illustrated report",
	"toolPoll": "Wait for the analysis",
	"toolFetchArtifact": "Get artifact",
	"toolUpload": "Upload file",
	"toolWorkspaceFiles": "Get session files",
	"toolDatasource": "Register data source",
	"listStale": "The list is stale; call the tool again.",
	"listTitle": "Knowledge bases",
	"tabTitle": "Knowledge bases",
	"tabTitleCount": "Knowledge bases · {total}",
	"loginCheckingStatus": "Checking the sign-in state…",
	"loginReauthorizing": "Signed in; authorizing again…",
	"loginWaiting": "Waiting for authorization",
	"loginSignedIn": "Signed in",
	"loginFailed": "Sign-in failed; try again",
	"loginExpired": "Authorization expired; sign in again",
	"loginSignedOut": "Not signed in",
	"loginOpenAuthorize": "Authorize on Axirow",
	"loginChecking": "Checking…",
	"loginStarting": "Starting…",
	"loginReauthorize": "Sign in again",
	"loginSignIn": "Sign in",
	"accountLabel": "Account",
	"loginStatusReadError": "Could not read the sign-in state.",
	"loginNoAuthorizeUrl": "No authorization link was created; try again.",
	"loginStartError": "Could not start signing in.",
	"loginApiHttpError": "The sign-in endpoint returned HTTP {status}",
	"loginApiInvalidRequest": "Start signing in from the DSH plugin page.",
	"loginApiInvalidAction": "Invalid sign-in operation.",
	"loginApiFailed": "Could not start signing in; try again.",
	"loginFailedHint": "Sign in again.",
	"loginExpiredHint": "Authorization expired; sign in again.",
	"loginPromptTitle": "Sign in to your account",
	"loginPromptBody": "This plugin needs your Axirow account to read data and build reports. Use “Sign in” below; the token is saved automatically.",
	"loginLater": "Later",
	"artifactOpenInPlatform": "View / edit on Axirow",
	"panelLabel": "Dashboards",
	"artifactsPageTitle": "Report artifacts",
	"artifactsPageHint": "PPT, HTML and illustration reports generated and located by this plugin. Click a tab or Preview to open one inline in this panel.",
	"artifactsRefresh": "Refresh",
	"artifactsLoading": "Loading…",
	"artifactsEmpty": "No report artifacts yet. Generate a PPT, HTML or illustration report from a conclusion in a chat and it will appear here.",
	"artifactsEmptyForType": "No {type} artifacts yet. Generate one in a chat and it will appear here.",
	"artifactsLoadError": "Could not load artifacts",
	"artifactsRemove": "Remove from list",
	"artifactsCount": "{total} total",
	"artifactsTabOverview": "Overview",
	"styleLabel": "Report style",
	"styleDefault": "Default",
	"styleSelectHint": "Choose the style used when generating reports",
	"styleTechBlue": "Tech Blue",
	"styleAcademicReport": "Academic Report",
	"styleBlackGoldBusiness": "Black Gold Business",
	"styleDataDashboard": "Data Dashboard",
	"styleComic": "Comic",
	"styleIvoryBusiness": "Ivory Business",
	"styleCyberpunk": "Cyberpunk",
	"commonCancel": "Cancel",
	"commonClear": "Clear",
	"commonClose": "Close",
	"commonCreate": "Create",
	"commonDelete": "Delete",
	"commonDeleting": "Deleting…",
	"commonDetail": "Details",
	"commonDismiss": "Dismiss",
	"commonEdit": "Edit",
	"commonLoading": "Loading…",
	"commonRefresh": "Refresh",
	"commonRequestFailed": "Request failed",
	"commonRetry": "Retry",
	"commonSave": "Save",
	"commonSaving": "Saving…",
	"commonSearch": "Search",
	"tabRepos": "Semantic libraries",
	"tabConnections": "Connections",
	"reposTitle": "Semantic libraries",
	"reposHint": "Manage your semantic libraries: create, inspect, rename/update description, and delete.",
	"repoCreateButton": "New semantic library",
	"reposEmpty": "No semantic libraries yet. Use “New semantic library” to create one.",
	"repoTypeLabel": "Type",
	"repoTypeAll": "All",
	"repoTypeUser": "My libraries",
	"repoTypeInstall": "Data Plaza",
	"repoTypeUnknown": "Unknown",
	"repoOwner": "Owner: {owner}",
	"repoUpdated": "Updated {time}",
	"repoDialogCreate": "New semantic library",
	"repoDialogEdit": "Edit semantic library",
	"repoNameLabel": "Name",
	"repoNamePlaceholder": "Enter a semantic library name",
	"repoDescLabel": "Description",
	"repoDescPlaceholder": "Optional: describe what this library is for",
	"repoDetailTitle": "Semantic library details",
	"repoOwnerLabel": "Owner",
	"repoCreatedLabel": "Created",
	"repoUpdatedLabel": "Updated",
	"repoCreatedNotice": "Created semantic library “{name}”",
	"repoUpdatedNotice": "Updated semantic library “{name}”",
	"repoDeletedNotice": "Deleted semantic library “{name}”",
	"repoDeleteTitle": "Delete semantic library",
	"repoDeleteBody": "Delete semantic library “{name}”? Its items will also be soft-deleted and may not be recoverable; published or shared libraries may be rejected.",
	"validationNameRequired": "Name is required",
	"connectionsTitle": "Data connections",
	"connectionsHint": "Manage your data connections.",
	"connectionsEmpty": "No data connections yet. Use “New data connection” to configure one.",
	"connCreateButton": "New data connection",
	"connSearchPlaceholder": "Search connections by name",
	"connDialogCreate": "New data connection",
	"connDialogEdit": "Edit data connection",
	"connNameLabel": "Name",
	"connNamePlaceholder": "Enter a connection name",
	"connDescLabel": "Description",
	"connDescPlaceholder": "Optional: describe the connection",
	"connEngineLabel": "Engine",
	"connEnginePlaceholder": "Select an engine",
	"connEngineCodePlaceholder": "e.g. MYSQL",
	"connEnginesErrorHint": "You can enter engineCode manually if the engine list fails to load",
	"connEnginesLoading": "Loading engines…",
	"connAuthLabel": "Auth type",
	"connAuthPlaceholder": "e.g. PASSWORD",
	"connAdvancedFields": "Advanced parameters",
	"connEditParamsLabel": "Update connection parameters",
	"connEditParamsHint": "When unchecked, params is omitted and Axirow keeps the saved connection settings. When checked, enter the parameters and secrets you want to change; blank secret fields are not submitted.",
	"connSecretEditPlaceholder": "Leave blank to keep the current value",
	"connSecretCreatePlaceholder": "Enter secret",
	"connParamsJsonLabel": "Connection params (JSON)",
	"connParamsJsonHint": "Axirow did not return field descriptions; enter a JSON object such as {\"host\":\"10.0.0.1\",\"port\":3306}.",
	"connEngineChangeHint": "Engine changes are submitted as a high-risk operation (confirm=true).",
	"connTestButton": "Test connection",
	"connTesting": "Testing…",
	"connTestSuccess": "Connection test succeeded",
	"connTestFailed": "Connection test failed",
	"connSecretBadge": "Secret configured",
	"connSecretLabel": "Secret",
	"connSecretConfigured": "Configured (not shown)",
	"connSecretNotConfigured": "Not configured",
	"connCreatedLabel": "Created",
	"connUpdatedLabel": "Updated",
	"connIdLabel": "Connection ID",
	"connDetailTitle": "Data connection details",
	"connCreatedNotice": "Created data connection “{name}”",
	"connUpdatedNotice": "Updated data connection “{name}”",
	"connDeletedNotice": "Deleted data connection “{name}”",
	"connDeleteTitle": "Delete data connection",
	"connDeleteBody": "Delete data connection “{name}”? Axirow will reject deletion if it is referenced by semantic libraries.",
	"connParamsNonSecretLabel": "Non-secret parameters",
	"validationEngineRequired": "Engine is required",
	"validationParamRequired": "{name} is required",
	"validationParamNumber": "{name} must be a number",
	"validationParamsJson": "Connection params JSON is invalid",
	"validationParamsObject": "Connection params must be a JSON object",
	"paginationPrev": "Previous",
	"paginationNext": "Next",
	"paginationPage": "Page {page}",
	"paginationTotal": "{total} total",
	"tabKnowledge": "Knowledge items",
	"repoViewItems": "Knowledge items",
	"knowledgeTitle": "Knowledge items",
	"knowledgeHint": "Manage your knowledge items",
	"knowledgeLibraryLabel": "Semantic library",
	"knowledgeLibraryPlaceholder": "No semantic libraries",
	"knowledgeItemsTitle": "Knowledge items",
	"knowledgeSelectedLibrary": "Current library: {name} ({type})",
	"knowledgeDataPlazaReadonly": "Data Plaza semantic libraries are read-only; knowledge items cannot be added.",
	"knowledgeSearchPlaceholder": "Search item name, ID, or description",
	"knowledgeEmpty": "No knowledge items in this library",
	"knowledgeNeedLibrary": "No semantic libraries yet. Go to Semantic libraries to create or view one.",
	"knowledgeGoRepos": "Go to semantic libraries",
	"knowledgeCount": "{total} knowledge items",
	"knowledgeColName": "Item",
	"knowledgeColDescription": "Description",
	"knowledgeDetailTitle": "Knowledge item details",
	"knowledgeFieldCount": "Fields",
	"knowledgeFieldsTitle": "Fields",
	"knowledgeFieldsEmpty": "Axirow did not return field details for this item",
	"knowledgeFieldName": "Field",
	"knowledgeFieldType": "Type",
	"knowledgeFieldDescription": "Description",
	"validationFieldMaxLength": "{name} must be at most {max} characters",
	"validationFieldRange": "{name} must be between {min} and {max}",
	"validationFieldPattern": "{name} has an invalid format",
	"knowledgeRegisterButton": "Add from connection",
	"knowledgeUploadButton": "Upload file",
	"knowledgeGoConnections": "Go to connections",
	"knowledgeRegisterNeedConnection": "No data connections yet. Create one on the Connections tab first.",
	"knowledgeRegisterNeedTables": "Select at least one table",
	"knowledgeRegisterResultTitle": "Knowledge item import result",
	"knowledgeRegisterResultSummary": "{success} succeeded, {fail} failed",
	"knowledgeRegisterTitle": "Add knowledge items from a connection",
	"knowledgeRegisterRepo": "Target semantic library: {name}",
	"knowledgeRegisterConnection": "Data connection",
	"knowledgeRegisterDatabase": "Database",
	"knowledgeRegisterSelectDatabase": "Select a database",
	"knowledgeRegisterTablesTitle": "Select tables to import",
	"knowledgeRegisterSelectedCount": "{count} selected",
	"knowledgeRegisterTablesEmpty": "No tables returned",
	"knowledgeRegisterSubmit": "Import selected tables",
	"knowledgeUploadNeedFile": "Select a file to upload",
	"knowledgeUploadTooLarge": "File is too large; maximum upload size is 25 MB",
	"knowledgeUploadTitle": "Create a knowledge item by uploading a file",
	"knowledgeUploadRepo": "Target semantic library: {name}",
	"knowledgeUploadFileLabel": "File",
	"knowledgeUploadFileHint": "Supports md, csv, txt, docx, pdf, ppt, pptx, images, code, and common text formats; max 25 MB",
	"knowledgeUploadNameLabel": "Item name",
	"knowledgeUploadNameHint": "Defaults to the file name",
	"knowledgeUploadDescLabel": "Description",
	"knowledgeUploadSubmit": "Upload and create",
	"knowledgeUploadedNotice": "Uploaded file and created knowledge item “{name}”",
	"connExplorerExpand": "View tables",
	"connExplorerCollapse": "Collapse",
	"connExplorerTitle": "Databases and tables",
	"connExplorerConnection": "Connection: {name}",
	"connExplorerDatabase": "Database",
	"connExplorerTableSearch": "Search tables",
	"connExplorerTablesEmpty": "No tables returned",
	"connExplorerFields": "Fields",
	"connExplorerFieldsEmpty": "The current OpenAPI does not return field details for this table",
	"connExplorerSelectedCount": "{count} tables selected",
	"connExplorerNeedRepo": "Create or select a personal semantic library first",
	"connExplorerTargetRepo": "Create in semantic library",
	"connExplorerCreate": "Create knowledge items ({count})",
	"connExplorerNeedTables": "Select at least one table",
	"kbLabel": "Data Semantics",
	"kbNone": "No data semantics selected",
	"kbLoading": "Loading data semantics…",
	"kbLoadError": "Failed to load data semantics",
	"kbLoginRequired": "Sign in on the plugin page",
	"kbSelectHint": "Choose the data semantics for data questions and dynamic HTML dashboards",
	"semanticPanelLabel": "Data Semantics",
	"dynamicPanelLabel": "Dashboards",
	"dashboardSourceTabsAria": "Dashboard sources",
	"sourceTabDynamic": "Dynamic Dashboards",
	"sourceTabVisualReport": "Report Artifacts",
	"sourceTabHtmlReports": "HTML Reports",
	"visualReportUnavailable": "dsh-ai-visual-data-report is not enabled. Install and enable it to see the report artifacts generated by that plugin here.",
	"htmlReportUnavailable": "dsh-ai-html-report is not enabled. Install and enable it to see the HTML report artifacts generated by that plugin here.",
	"kbSelectedCount": "{count} data semantics selected",
	"kbMultiHint": "Select data semantics for questions and dashboards",
	"kbClearSelection": "Clear selection",
	"kbNoLibrary": "No data semantic libraries",
	"uiSettingsTitle": "Interface entries",
	"uiSettingsHint": "Unpin the entries this plugin adds to the left sidebar. The plugin, its main panels, and tools stay available. Changes apply immediately and are saved in this browser.",
	"uiSettingSidebarSemantic": "Show “Data Semantics” in the left sidebar",
	"uiSettingSidebarDynamic": "Show “Dashboards” in the left sidebar",
	"uiSettingComposerDynamicReport": "Show the “Dashboard” entry above the chat box",
	"uiSettingsReset": "Restore defaults",
	"repoGoConversation": "Go to chat",
	"repoGoConversationHint": "Open a conversation with an analysis prompt prefilled for this semantic library",
	"recommendedQuestionsButton": "Recommended questions",
	"recommendedQuestionsCollapse": "Hide recommended questions",
	"recommendedQuestionsTitle": "Recommended questions",
	"recommendedQuestionsHint": "Click a question to open a new session with this semantic library and an analysis prompt prefilled using the data-analysis skill; sending it invokes the analysis plugin.",
	"recommendedQuestionsLoading": "Loading recommended questions…",
	"recommendedQuestionsEmpty": "No recommended questions",
	"goLogin": "Go to login",
	"dynamicReportLabel": "Dashboard",
	"dynamicReportTriggerAria": "Dashboard: {summary}",
	"dynamicReportMenuAria": "Dashboard settings",
	"dynamicReportBack": "Back",
	"dynamicReportDone": "Done",
	"dynamicReportSaveError": "Failed to save the data semantics selection: {message}"
};

//#endregion
//#region src/client/index.tsx
const { registerHome, startUpdates, Preferences, Version, usePluginView } = createPluginUpdates({
	name: "dsh-ai-visual-data-report",
	version,
	history: release_notes_default,
	label: "AI Visual Data Report",
	icon: "data:image/png;base64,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08/oqWVP6+mnntYrr762wT83atRIjRs3VltuOU5jtxinbbedqB223041tTV9VI4se/LJZXrwwT/p6aee0rJlz+ipZU/puedeUFtb23r/TL9+/TR23FhtscUYbbHFWI0fP17v33lHbbrpJn1YXj5844nSez4se/zm6JQec/lxYgCADOGSITKvOK/++yYdE90RYsBGSg+/RKruF10CAH3ikYcf1W233aF7fn+f/vSnR9Te3l6Sr1tTW6OddtxBu35gF02atK8mvGfrknxdZN/Klat066236Z7f3ad77rlPL7/8Ssm+9tixY/SBD+yiPfbcTfvtt7dq+9WW7GuXvbWvK1n4WaltTXRJj5l8W5u99NHoDqAzGAAg03zB5KHeVnhOUkXef+WTTpG/54PRGQDQq1aseEk333SLrrvuV3r8sSf65N+51VbjNfWgBk2b1qgRIzhgtdKkxVT33vsHXX/9Iv365t9o3bp1vf7vHDhooD74wX110EGN2m33XWUV8FQfu/9q2T1XRmf0mMvOK8xe/MXoDqAz8v/Oglzz5oY5bj43uiOCj9xKfui3xcsYQF498ee/6Ic//IkWL75RaTENaUiSRB8+4IOaceJxGj9+y5AG9J21a9fqml9cpx/98Kd6ccVLYR1jxmyuo47+pA4++EBVVeX4jt1iu5KfnyStfjm6pKdetJqXx9qM+0qzJQnoRawckGnpvPo/Sto+uiOC158pH/eB6AwAKLk/PfSILrvsCt1x+13yMjkk7O+DgOOPP0ZbT9gqOgcltmbNGv3kx1fpZz9dqNdffyM65x8233y0jjr6CH3kIwepUChE5/QKe2SJ7PZLozN6zOSH2uyl10R3AO+GAQAyy5vr93PTbdEdEXzUBPlHLhAvYQB5snLlKn13wfe1cOHVYVf8302hUND0wz+qk076jAYOGhidgxK47bbbdcH5F+v551+ITlmvCe+ZoC9+6TTttNMO0Smll3YoWThLWlW+3/9Ouj6ZvWRadATwblg9ILOKLQ0/MvdPRXdE8MavyMfsHJ0BACVz7bU3aN7cS8rq6uuGjBo1Uqd9/mRNnvKh6BR00/Jnn9P537xQd915d3RKp5iZpk2bqpNPmamhQ4dE55SUPX6z7DfzojN6qmiJj7eZS5+JDgE2JJ97iZB73nLACHlyuSrwUZa+0ZbyPY8W8zsAebD6zdVqajpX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"
});
const name = "ai-visual-data-report";
const inject = [
	"slots",
	"sidebarRight",
	"sidebarRightTabs",
	"locale",
	"uiWorkspace"
];
const LOCALE_NAMESPACE = "ai-visual-data-report";
const ZH_MESSAGES = messages$1;
const EN_MESSAGES = messages;
const card = {
	border: "1px solid var(--dsw-alias-border-l2)",
	borderRadius: 12,
	background: "var(--dsw-alias-bg-layer-1)",
	color: "var(--dsw-alias-label-primary, #1f2329)",
	padding: "12px 14px",
	fontSize: 13,
	lineHeight: 1.6,
	fontFamily: "-apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", sans-serif",
	overflow: "hidden"
};
const header = {
	display: "flex",
	alignItems: "center",
	gap: 8,
	marginBottom: 8
};
const badge = {
	background: "var(--dsw-alias-bg-layer-2)",
	borderRadius: 6,
	padding: "1px 7px",
	fontSize: 11,
	color: "var(--dsw-alias-label-secondary, #5c6572)"
};
const muted = {
	color: "var(--dsw-alias-label-secondary, #8a929e)",
	fontSize: 12
};
const link = {
	color: "var(--dsw-alias-brand-primary)",
	textDecoration: "none"
};
const mono = {
	fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
	fontSize: 12,
	wordBreak: "break-all"
};
const row = {
	display: "flex",
	justifyContent: "space-between",
	gap: 10,
	padding: "6px 0",
	borderBottom: "1px solid var(--dsw-alias-border-l1)"
};
const table = {
	borderCollapse: "collapse",
	width: "100%",
	fontSize: 12,
	margin: "8px 0"
};
const cell = {
	border: "1px solid var(--dsw-alias-border-l1)",
	padding: "4px 8px",
	textAlign: "left"
};
const button = {
	border: "0.5px solid var(--dsw-alias-border-l2)",
	borderRadius: 999,
	background: "var(--dsw-alias-bg-layer-2)",
	color: "var(--dsw-alias-label-primary, #1f2329)",
	cursor: "pointer",
	fontFamily: "inherit",
	fontSize: 11,
	lineHeight: "18px",
	padding: "2px 9px",
	whiteSpace: "nowrap"
};
const outlineButton = {
	border: "0.5px solid var(--dsw-alias-border-l2)",
	background: "transparent",
	color: "inherit",
	borderRadius: 6,
	padding: "3px 8px",
	fontSize: 12,
	lineHeight: "18px",
	cursor: "pointer",
	textDecoration: "none",
	flex: "none",
	whiteSpace: "nowrap"
};
function groupLabel(group, t) {
	switch (group) {
		case "user": return t("groupUser");
		case "shared": return t("groupShared");
		case "market": return t("groupMarket");
	}
}
function oauthTitle(status, t) {
	switch (status) {
		case "pending": return t("titleOAuthPending");
		case "authorized": return t("titleOAuthAuthorized");
		case "failed": return t("titleOAuthFailed");
		case "expired": return t("titleOAuthExpired");
		default: return t("titleOAuth");
	}
}
function oauthMessage(status, t) {
	switch (status) {
		case "pending": return t("oauthPending");
		case "authorized": return t("oauthAuthorized");
		case "failed": return t("oauthFailed");
		case "expired": return t("oauthExpired");
		default: return t("oauthNone");
	}
}
function pollStatusText(status, t) {
	switch (status) {
		case "complete": return t("pollComplete");
		case "pending": return t("pollPending");
		case "timeout": return t("pollTimeout");
		default: return t("pollFailed");
	}
}
function Shell({ title, children }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: card,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			style: header,
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				style: { fontWeight: 600 },
				children: title
			})
		}), children]
	});
}
function PlatformLink({ url, t }) {
	if (!url) return null;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
		"data-ai-dashboard-external": "",
		style: link,
		href: url,
		target: "_blank",
		rel: "noreferrer",
		children: t("viewOnPlatform")
	});
}
function PlatformButton({ url, label }) {
	if (!url) return null;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
		"data-ai-dashboard-external": "",
		style: outlineButton,
		href: url,
		target: "_blank",
		rel: "noreferrer",
		children: label
	});
}
function artifactTypeLabel(type, t) {
	switch (type) {
		case "ppt": return t("artifactTypePpt");
		case "html": return t("artifactTypeHtml");
		case "illustration": return t("artifactTypeIllustration");
	}
}
function inline(text) {
	const parts = [];
	const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
	let cursor = 0;
	let match;
	let key$2 = 0;
	while ((match = pattern.exec(text)) !== null) {
		if (match.index > cursor) parts.push(text.slice(cursor, match.index));
		const token = match[0];
		if (token.startsWith("**")) parts.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: token.slice(2, -2) }, key$2++));
		else if (token.startsWith("`")) parts.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
			style: mono,
			children: token.slice(1, -1)
		}, key$2++));
		else {
			const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
			const href = linkMatch?.[2] ?? "";
			parts.push(href.startsWith("http") ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
				style: link,
				href,
				target: "_blank",
				rel: "noreferrer",
				children: linkMatch?.[1]
			}, key$2++) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: linkMatch?.[1] ?? token }, key$2++));
		}
		cursor = match.index + token.length;
	}
	if (cursor < text.length) parts.push(text.slice(cursor));
	return parts;
}
/** 轻量 Markdown 渲染：标题、列表、表格、代码块、段落，无第三方依赖。 */
function Markdown({ text }) {
	const nodes = [];
	const lines = text.split("\n");
	let key$2 = 0;
	let index = 0;
	while (index < lines.length) {
		const line = lines[index];
		if (line.trim().startsWith("```")) {
			const code = [];
			index += 1;
			while (index < lines.length && !lines[index].trim().startsWith("```")) {
				code.push(lines[index]);
				index += 1;
			}
			index += 1;
			nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
				style: {
					...mono,
					overflowX: "auto",
					background: "var(--dsw-alias-bg-layer-2)",
					padding: 10,
					borderRadius: 8
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: code.join("\n") })
			}, key$2++));
			continue;
		}
		const heading = /^(#{1,6})\s+(.*)$/.exec(line);
		if (heading) {
			const level = heading[1].length;
			const style = {
				margin: "10px 0 4px",
				fontSize: level <= 2 ? 16 : level <= 4 ? 14 : 13
			};
			nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					...style,
					fontWeight: 600
				},
				children: inline(heading[2])
			}, key$2++));
			index += 1;
			continue;
		}
		if (/^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
			const items = [];
			while (index < lines.length && (/^\s*[-*]\s+/.test(lines[index]) || /^\s*\d+\.\s+/.test(lines[index]))) {
				items.push(lines[index].replace(/^\s*(?:[-*]|\d+\.)\s+/, ""));
				index += 1;
			}
			nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				style: {
					margin: "4px 0",
					paddingLeft: 20
				},
				children: items.map((item, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: inline(item) }, i))
			}, key$2++));
			continue;
		}
		if (line.trim().startsWith("|")) {
			const rows$1 = [];
			while (index < lines.length && lines[index].trim().startsWith("|")) {
				rows$1.push(lines[index].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
				index += 1;
			}
			const [head, ...tail] = rows$1.filter((r) => !r.every((c) => /^[-: ]+$/.test(c)));
			nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
				style: table,
				children: [head && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tr", { children: head.map((c, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
					style: cell,
					children: inline(c)
				}, i)) }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: tail.map((r, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tr", { children: r.map((c, j) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
					style: cell,
					children: inline(c)
				}, j)) }, i)) })]
			}, key$2++));
			continue;
		}
		if (line.trim() === "") {
			index += 1;
			continue;
		}
		nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
			style: { margin: "4px 0" },
			children: inline(line)
		}, key$2++));
		index += 1;
	}
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: nodes });
}
function MetaBody({ meta, t, onOpen, onPreview }) {
	switch (meta.kind) {
		case "domery-token": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			style: muted,
			children: meta.hasToken ? t("tokenReady") : t("tokenMissing")
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			style: mono,
			children: meta.tokenFile
		})] });
		case "domery-oauth": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: muted,
				children: oauthMessage(meta.status, t)
			}),
			meta.detail && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					...muted,
					marginTop: 4,
					wordBreak: "break-word"
				},
				children: meta.detail
			}),
			meta.status === "pending" && meta.authorizeUrl && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: { marginTop: 8 },
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
					style: outlineButton,
					href: meta.authorizeUrl,
					target: "_blank",
					rel: "noreferrer",
					children: t("openAuthorizePage")
				})
			})
		] });
		case "domery-repos": {
			const counts = [
				["user", meta.userCount],
				["shared", meta.sharedCount],
				["market", meta.marketCount ?? 0]
			].filter(([, count]) => count > 0).map(([group, count]) => `${groupLabel(group, t)} ${count}`).join(" / ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "flex-start",
					justifyContent: "space-between",
					gap: 10
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: muted,
					children: [
						t("reposTotal", { total: meta.total }),
						counts ? t("reposCounts", { counts }) : "",
						meta.keyword ? t("reposKeyword", { keyword: meta.keyword }) : "",
						meta.truncated ? t("reposTruncated") : ""
					]
				}), onOpen && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: button,
					onClick: onOpen,
					children: t("openInSidebar")
				})]
			}), meta.repos.map((repo) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: row,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: { fontWeight: 600 },
						children: [
							repo.name,
							" ",
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: badge,
								children: groupLabel(repo.group, t)
							})
						]
					}),
					repo.description && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: muted,
						children: repo.description
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: muted,
						children: repo.items.length ? repo.items.map((i) => i.name).join(t("itemSeparator")) : t("noItems")
					})
				] })
			}, repo.id))] });
		}
		case "domery-files": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: muted,
				children: [
					t("filesSession"),
					" ",
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: mono,
						children: meta.conversationId
					}),
					" · ",
					t("filesTotal", { total: meta.total })
				]
			}),
			meta.files.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: muted,
				children: t("filesNone")
			}),
			meta.files.map((file) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: row,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: { fontWeight: 600 },
					children: file.name
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: muted,
					children: file.path
				})] }), file.fileUrl ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
					style: link,
					href: file.fileUrl,
					target: "_blank",
					rel: "noreferrer",
					children: t("download")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: muted,
					children: t("noDownloadLink")
				})]
			}, `${file.path}:${file.fileUrl}`)),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					...muted,
					marginTop: 6
				},
				children: t("filesLinkHint")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: { marginTop: 8 },
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlatformLink, {
					url: meta.platformUrl,
					t
				})
			})
		] });
		case "domery-upload": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: { fontWeight: 600 },
				children: meta.name || meta.fileName
			}),
			meta.name !== meta.fileName && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: muted,
				children: meta.fileName
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: muted,
				children: [meta.targetRepoSpecified ? t("uploadToRepo") : t("uploadToSkills"), meta.sourceType ? ` · ${meta.sourceType}` : ""]
			}),
			meta.description && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: muted,
				children: meta.description
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: { marginTop: 8 },
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
					style: outlineButton,
					href: KNOWLEDGE_PAGE_URL,
					target: "_blank",
					rel: "noreferrer",
					children: t("viewKnowledgeBase")
				})
			})
		] });
		case "domery-datasource": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: muted,
				children: [
					t("datasourceRepo"),
					" ",
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: mono,
						children: meta.repoId
					}),
					" · ",
					t("datasourceCounts", {
						success: meta.successCount,
						fail: meta.failCount
					})
				]
			}),
			meta.successList.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: row,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: { fontWeight: 600 },
					children: item.tableId || t("unknownTable")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: muted,
					children: t("itemIntroduced")
				})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						...mono,
						...muted,
						textAlign: "right"
					},
					children: item.itemId || "—"
				})]
			}, `${item.tableId}:${item.itemId}`)),
			meta.failList.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: row,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: { fontWeight: 600 },
					children: item.tableId || t("unknownTable")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: { color: "var(--dsw-alias-state-error-primary)" },
					children: item.errorMsg || t("registerFailed")
				})] })
			}, `${item.tableId}:${item.errorMsg}`)),
			meta.failCount > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					...muted,
					marginTop: 6
				},
				children: t("datasourceFailHint")
			})
		] });
		case "domery-ask": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: { marginBottom: 6 },
				children: meta.question
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: row,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: muted,
					children: meta.followup ? t("followup") : t("newConversation")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: mono,
					children: meta.conversationId || t("pendingConversation")
				})]
			}),
			(meta.repoIds.length > 0 || meta.itemIds.length > 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: muted,
				children: t("askContext", {
					repos: meta.repoIds.length,
					items: meta.itemIds.length
				})
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: { marginTop: 8 },
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlatformLink, {
					url: meta.platformUrl,
					t
				})
			})
		] });
		case "domery-artifact-request": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			style: muted,
			children: t("artifactRequestMessage", { type: artifactTypeLabel(meta.artifactType, t) })
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			style: { marginTop: 8 },
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlatformLink, {
				url: meta.platformUrl,
				t
			})
		})] });
		case "domery-artifact": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: 6,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: badge,
					children: artifactTypeLabel(meta.artifactType, t)
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: { fontWeight: 600 },
					children: meta.fileName || meta.sourcePath
				})]
			}),
			meta.sourcePath && meta.sourcePath !== meta.fileName && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					...muted,
					marginTop: 4
				},
				children: t("artifactSourcePath")
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: mono,
				children: meta.sourcePath
			})] }),
			meta.message && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					...muted,
					marginTop: 4,
					wordBreak: "break-word"
				},
				children: meta.message
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					gap: 8,
					flexWrap: "wrap",
					marginTop: 8
				},
				children: [onPreview && meta.fileName && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: button,
					onClick: () => onPreview({
						conversationId: meta.conversationId,
						artifactType: meta.artifactType,
						fileName: meta.fileName
					}),
					children: t("artifactPreview")
				}), meta.platformUrl && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlatformButton, {
					url: meta.platformUrl,
					label: t("artifactOpenInPlatform")
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					...muted,
					marginTop: 6
				},
				children: t("artifactNoDownloadHint")
			})
		] });
		case "domery-poll": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: row,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: badge,
					children: pollStatusText(meta.status, t)
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: muted,
					children: t("pollProgress", {
						attempts: meta.attempts,
						seconds: Math.round(meta.waitedMs / 1e3)
					})
				})]
			}),
			meta.content ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Markdown, { text: meta.content }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: muted,
				children: meta.message || t("pollNoResult")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: { marginTop: 8 },
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlatformLink, {
					url: meta.platformUrl,
					t
				})
			})
		] });
		case "domery-error": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			style: muted,
			children: meta.tool
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: meta.message })] });
	}
}
function titleFor(meta, t) {
	switch (meta.kind) {
		case "domery-token": return t("titleToken");
		case "domery-oauth": return oauthTitle(meta.status, t);
		case "domery-repos": return t("titleRepos", { total: meta.total });
		case "domery-ask": return meta.followup ? t("titleAskFollowup") : t("titleAskNew");
		case "domery-artifact-request": return t("titleArtifactRequest", { type: artifactTypeLabel(meta.artifactType, t) });
		case "domery-artifact": return t("titleArtifact", {
			type: artifactTypeLabel(meta.artifactType, t),
			name: meta.fileName || meta.sourcePath
		});
		case "domery-files": return t("titleFiles", { total: meta.total });
		case "domery-upload": return t("titleUpload", { name: meta.name || meta.fileName });
		case "domery-datasource": return t("titleDatasource", {
			success: meta.successCount,
			fail: meta.failCount
		});
		case "domery-poll": return t("titlePoll", { status: pollStatusText(meta.status, t) });
		case "domery-error": return t("titleError");
	}
}
function fallbackText(block) {
	if (!("content" in block)) return "";
	return block.content[0]?.text ?? "";
}
function canOpenList(meta) {
	return meta.kind === "domery-repos";
}
function makeView(titleKey, openList, openPreview) {
	return function DomeryToolView({ block, t }) {
		if (!("kind" in block)) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Shell, {
			title: t(titleKey),
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: muted,
				children: t("connecting")
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { style: {
				marginTop: 6,
				height: 4,
				borderRadius: 4,
				background: "linear-gradient(90deg, transparent, var(--dsw-alias-brand-primary), transparent)"
			} })]
		});
		const meta = domeryMetaFrom(block.meta);
		if (!meta) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Shell, {
			title: t(titleKey),
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: muted,
				children: block.isError ? t("failed") : fallbackText(block) || t("resultReturned")
			})
		});
		return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Shell, {
			title: titleFor(meta, t),
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MetaBody, {
				meta,
				t,
				onOpen: canOpenList(meta) ? () => openList(meta) : void 0,
				onPreview: openPreview
			})
		});
	};
}
const VIEWS = [
	{
		key: "set_token",
		titleKey: "toolSetToken"
	},
	{
		key: "oauth_login",
		titleKey: "toolOAuthLogin"
	},
	{
		key: "oauth_login_wait",
		titleKey: "toolOAuthWait"
	},
	{
		key: "list_repos",
		titleKey: "toolListRepos"
	},
	{
		key: "ask",
		titleKey: "toolAsk"
	},
	{
		key: "make_ppt",
		titleKey: "toolMakePpt"
	},
	{
		key: "make_html",
		titleKey: "toolMakeHtml"
	},
	{
		key: "make_illustration_report",
		titleKey: "toolMakeIllustrationReport"
	},
	{
		key: "poll",
		titleKey: "toolPoll"
	},
	{
		key: "fetch_artifact",
		titleKey: "toolFetchArtifact"
	},
	{
		key: "workspace_files",
		titleKey: "toolWorkspaceFiles"
	}
];
const LIST_TAB_ID = "ai-visual-data-report/list-preview";
const LIST_TAB_KIND = "domery-list-preview";
const LIST_RESOURCE_PREFIX = "dsh-resource://domery-list/";
const LIST_STORAGE_PREFIX = "ai-visual-data-report.list.v1:";
/** 从本轮 Chat 节点里找到最后一次指定类型的Axirow结果 meta。 */
function latestMeta(snapshot, turnNumber, kind) {
	const keys = snapshot.locations.getTurn(turnNumber);
	for (let index = keys.length - 1; index >= 0; index -= 1) {
		const node = snapshot.nodes.get(keys[index]);
		if (node?.kind !== "tool-call") continue;
		const root = node.data?.root;
		if (!root || root.kind === void 0) continue;
		const raw = root.meta;
		if (raw !== null && typeof raw === "object" && raw.kind === kind) return raw;
	}
}
/** 收集本轮所有指定类型的Axirow结果 meta（按出现顺序，已按文件名去重）。 */
function allMetasOfKind(snapshot, turnNumber, kind, toolNames) {
	const keys = snapshot.locations.getTurn(turnNumber);
	const found = [];
	for (const key$2 of keys) {
		const node = snapshot.nodes.get(key$2);
		if (node?.kind !== "tool-call") continue;
		const root = node.data?.root;
		const raw = root?.meta;
		if (toolNames && !(root?.name && toolNames.includes(root.name))) continue;
		if (raw !== null && typeof raw === "object" && raw.kind === kind) found.push(raw);
	}
	return found;
}
/** 回答下方只显示摘要和右侧入口，具体条目放在右侧栏。 */
function ListSummary({ meta, t, onOpen }) {
	if (meta.kind === "domery-repos") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			gap: 10
		},
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			style: muted,
			children: [[
				["user", meta.userCount],
				["shared", meta.sharedCount],
				["market", meta.marketCount ?? 0]
			].filter(([, count]) => count > 0).map(([group, count]) => `${groupLabel(group, t)} ${count}`).join(" / ") || t("reposListFallback"), meta.keyword ? t("reposKeyword", { keyword: meta.keyword }) : ""]
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
			type: "button",
			style: button,
			onClick: onOpen,
			children: t("openInSidebar")
		})]
	});
	return null;
}
/** 回答结束后补充知识库 / OAuth 卡片，不受工作步骤折叠影响。 */
function ListTurnTail({ turn, useChat, openList, t }) {
	const reposRaw = useChat((snapshot) => latestMeta(snapshot, turn.turn, "domery-repos"));
	const oauthRaw = useChat((snapshot) => latestMeta(snapshot, turn.turn, "domery-oauth"));
	const repos = domeryMetaFrom(reposRaw);
	const oauthRawMeta = domeryMetaFrom(oauthRaw);
	const oauth = oauthRawMeta?.kind === "domery-oauth" && oauthRawMeta.source === "ai-html-dashboard" ? void 0 : oauthRawMeta;
	if (repos?.kind !== "domery-repos" && oauth?.kind !== "domery-oauth") return null;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [repos?.kind === "domery-repos" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Shell, {
		title: titleFor(repos, t),
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListSummary, {
			meta: repos,
			t,
			onOpen: () => openList(repos)
		})
	}), oauth?.kind === "domery-oauth" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Shell, {
		title: titleFor(oauth, t),
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MetaBody, {
			meta: oauth,
			t
		})
	})] });
}
function artifactsOfTurn(snapshot, turnNumber) {
	const raws = allMetasOfKind(snapshot, turnNumber, "domery-artifact", ["fetch_artifact"]);
	const seen = /* @__PURE__ */ new Set();
	const items = [];
	for (const raw of raws) {
		const meta = domeryMetaFrom(raw);
		if (meta?.kind !== "domery-artifact") continue;
		if (meta.source && meta.source !== "ai-visual-data-report") continue;
		const key$2 = `${meta.conversationId}:${meta.fileName}`;
		if (seen.has(key$2)) continue;
		seen.add(key$2);
		items.push(meta);
	}
	return items;
}
/** 回答结束后汇总本轮生成的产物：预览 + 去Axirow，不受工作步骤折叠影响。 */
function ArtifactsTurnTail({ turn, useChat, openPreview, t, lang }) {
	const items = useChat((snapshot) => artifactsOfTurn(snapshot, turn.turn));
	if (items.length === 0) return null;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Shell, {
		title: t("titleArtifacts", { total: items.length }),
		children: [items.map((meta) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			style: row,
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: { minWidth: 0 },
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 6,
						flexWrap: "wrap"
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: badge,
						children: artifactTypeLabel(meta.artifactType, t)
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							fontWeight: 600,
							wordBreak: "break-all"
						},
						children: meta.fileName || meta.sourcePath
					})]
				}), meta.sourcePath && meta.sourcePath !== meta.fileName && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						...muted,
						wordBreak: "break-all"
					},
					children: meta.sourcePath
				})]
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: 8,
					flexShrink: 0
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: button,
					onClick: () => openPreview({
						conversationId: meta.conversationId,
						artifactType: meta.artifactType,
						fileName: meta.fileName
					}),
					children: t("artifactPreview")
				}), meta.platformUrl && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
					"data-ai-dashboard-external": "",
					style: link,
					href: meta.platformUrl,
					target: "_blank",
					rel: "noreferrer",
					children: t("artifactOpenInPlatform")
				})]
			})]
		}, `${meta.conversationId}:${meta.fileName}`)), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Version, { t: { lang } })]
	});
}
const ARTIFACT_TAB_ID = "ai-visual-data-report/artifact-preview";
const ARTIFACT_TAB_KIND = "domery-artifact-preview";
const ARTIFACT_RESOURCE_PREFIX = "dsh-resource://domery-artifact/";
function artifactTargetFromTab(info) {
	const params = info.tab.navigation.params;
	if (!params) return void 0;
	const { conversationId, fileName, artifactType } = params;
	if (typeof conversationId !== "string" || !conversationId) return void 0;
	if (typeof fileName !== "string" || !fileName) return void 0;
	if (artifactType !== "ppt" && artifactType !== "html" && artifactType !== "illustration") return void 0;
	return {
		conversationId,
		artifactType,
		fileName
	};
}
function PreviewGuard() {
	usePluginView(true);
	return null;
}
function usePreviewVisible(element) {
	const [visible, setVisible] = (0, react.useState)(false);
	(0, react.useEffect)(() => {
		if (!element) {
			setVisible(false);
			return;
		}
		const measure = () => setVisible(element.clientWidth > 0 && element.clientHeight > 0);
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(element);
		return () => observer.disconnect();
	}, [element]);
	return visible;
}
function ArtifactPreviewView({ target, t }) {
	const [container, setContainer] = (0, react.useState)(null);
	const visible = usePreviewVisible(container);
	const [state, setState] = (0, react.useState)({ status: "loading" });
	(0, react.useEffect)(() => {
		if (!target) return void 0;
		const controller = new AbortController();
		setState({ status: "loading" });
		(async () => {
			try {
				const response = await fetchWithRetry("/api/ai-visual-data-report/artifact/preview", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(target),
					signal: controller.signal
				});
				const payload = await response.json().catch(() => null);
				if (!response.ok) throw new Error(typeof payload?.message === "string" ? payload.message : `HTTP ${response.status}`);
				if (payload?.mode === "html") {
					setState({ status: "html" });
					return;
				}
				if (payload?.mode === "slides") {
					const slides = Array.isArray(payload.slides) ? payload.slides.filter((slide) => typeof slide === "string") : [];
					setState({
						status: "slides",
						slides,
						pageCount: typeof payload.pageCount === "number" ? payload.pageCount : slides.length
					});
					return;
				}
				setState({ status: "unavailable" });
			} catch (error) {
				if (controller.signal.aborted) return;
				setState({
					status: "error",
					message: error instanceof Error ? error.message : String(error)
				});
			}
		})();
		return () => controller.abort();
	}, [
		target?.conversationId,
		target?.fileName,
		target?.artifactType
	]);
	if (!target) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		style: {
			boxSizing: "border-box",
			height: "100%",
			padding: 16,
			...muted
		},
		children: t("previewReopen")
	});
	const platformUrl = `${PLATFORM_URL_PREFIX}${encodeURIComponent(target.conversationId)}`;
	const htmlSrc = `/api/ai-visual-data-report/artifact/html?conversationId=${encodeURIComponent(target.conversationId)}&fileName=${encodeURIComponent(target.fileName)}`;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		ref: setContainer,
		style: {
			boxSizing: "border-box",
			height: "100%",
			display: "flex",
			flexDirection: "column"
		},
		children: [
			visible && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PreviewGuard, {}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 10,
					padding: "10px 14px",
					borderBottom: "1px solid var(--dsw-alias-border-l1)"
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: {
						fontWeight: 600,
						minWidth: 0,
						overflow: "hidden",
						textOverflow: "ellipsis",
						whiteSpace: "nowrap"
					},
					children: target.fileName
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
					"data-ai-dashboard-external": "",
					style: outlineButton,
					href: platformUrl,
					target: "_blank",
					rel: "noreferrer",
					children: t("artifactOpenInPlatform")
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					flex: 1,
					minHeight: 0,
					position: "relative"
				},
				children: [
					state.status === "loading" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							padding: 16,
							...muted
						},
						children: t("previewLoading")
					}),
					state.status === "error" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							padding: 16,
							...muted
						},
						children: state.message
					}),
					state.status === "unavailable" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							padding: 16,
							...muted
						},
						children: [t("previewUnavailable"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: { marginTop: 8 },
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
								"data-ai-dashboard-external": "",
								style: outlineButton,
								href: platformUrl,
								target: "_blank",
								rel: "noreferrer",
								children: t("artifactOpenInPlatform")
							})
						})]
					}),
					state.status === "html" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("iframe", {
						title: target.fileName,
						src: htmlSrc,
						sandbox: "allow-scripts allow-popups allow-forms",
						referrerPolicy: "no-referrer",
						style: {
							width: "100%",
							height: "100%",
							border: 0,
							display: "block",
							background: "#fff"
						}
					}),
					state.status === "slides" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							boxSizing: "border-box",
							height: "100%",
							overflowY: "auto",
							padding: 12
						},
						children: [state.slides.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: muted,
							children: t("previewSlidesFailed")
						}), state.slides.map((slide, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
							src: slide,
							alt: t("previewSlideAlt", { index: index + 1 }),
							style: {
								display: "block",
								width: "100%",
								height: "auto",
								marginBottom: 10,
								borderRadius: 8,
								border: "1px solid var(--dsw-alias-border-l1)"
							}
						}, `${index}:${slide.length}`))]
					})
				]
			})
		]
	});
}
function ArtifactTabBody({ useTabInfo, t }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ArtifactPreviewView, {
		target: artifactTargetFromTab(useTabInfo()),
		t
	});
}
function ArtifactTabTitle({ useTabInfo, t }) {
	const target = artifactTargetFromTab(useTabInfo());
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
		title: target?.fileName,
		children: target?.fileName || t("artifactPreview")
	});
}
function savedListMeta(address) {
	try {
		if (typeof localStorage === "undefined") return void 0;
		const raw = localStorage.getItem(LIST_STORAGE_PREFIX + address);
		return raw ? domeryMetaFrom(JSON.parse(raw)) : void 0;
	} catch {
		return;
	}
}
function listMetaFromTab(info) {
	const { address, params } = info.tab.navigation;
	return domeryMetaFrom(params) ?? savedListMeta(address);
}
function isRemovedAgentTab(info) {
	const isAgentMeta = (value) => value !== null && typeof value === "object" && value.kind === "domery-agents";
	if (isAgentMeta(info.tab.navigation.params)) return true;
	try {
		if (typeof localStorage === "undefined") return false;
		const raw = localStorage.getItem(LIST_STORAGE_PREFIX + info.tab.navigation.address);
		return raw !== null && isAgentMeta(JSON.parse(raw));
	} catch {
		return false;
	}
}
function ListTabBody({ useTabInfo, t }) {
	const info = useTabInfo();
	const removedAgentTab = isRemovedAgentTab(info);
	(0, react.useEffect)(() => {
		if (!removedAgentTab) return;
		try {
			if (typeof localStorage !== "undefined") localStorage.removeItem(LIST_STORAGE_PREFIX + info.tab.navigation.address);
		} catch {}
		info.tab.actions?.close();
	}, [
		removedAgentTab,
		info.tab.actions,
		info.tab.navigation.address
	]);
	if (removedAgentTab) return null;
	const meta = listMetaFromTab(info);
	if (meta?.kind !== "domery-repos") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		style: {
			boxSizing: "border-box",
			height: "100%",
			padding: 16,
			...muted
		},
		children: t("listStale")
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: {
			boxSizing: "border-box",
			height: "100%",
			overflowY: "auto",
			padding: 16
		},
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			style: {
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				gap: 12,
				marginBottom: 12
			},
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: { fontWeight: 600 },
				children: t("listTitle")
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
				style: outlineButton,
				href: KNOWLEDGE_PAGE_URL,
				target: "_blank",
				rel: "noreferrer",
				children: t("viewKnowledgeBase")
			})]
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Shell, {
			title: titleFor(meta, t),
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MetaBody, {
				meta,
				t
			})
		})]
	});
}
function ListTabTitle({ useTabInfo, t }) {
	const meta = listMetaFromTab(useTabInfo());
	if (meta?.kind === "domery-repos") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("tabTitleCount", { total: meta.total }) });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("tabTitle") });
}
var DomeryLoginApiError = class extends Error {
	code;
	constructor(code) {
		super(code);
		this.name = "DomeryLoginApiError";
		this.code = code;
	}
};
async function domeryLoginApi(action, signal, locale$1) {
	const response = await fetchWithRetry("/api/ai-visual-data-report/oauth/login", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(locale$1 ? {
			action,
			locale: locale$1
		} : { action }),
		signal
	});
	const payload = await response.json().catch(() => null);
	if (!response.ok) throw new DomeryLoginApiError(typeof payload?.error === "string" ? payload.error : `http_${response.status}`);
	const status = payload?.status;
	return {
		signedIn: payload?.signedIn === true,
		status: status === "signed_in" || status === "signed_out" || status === "pending" || status === "failed" || status === "expired" ? status : "signed_out",
		authorizeUrl: typeof payload?.authorizeUrl === "string" ? payload.authorizeUrl : void 0,
		detail: typeof payload?.detail === "string" ? payload.detail : void 0
	};
}
function loginApiErrorCodeText(code, t) {
	switch (code) {
		case "invalid_request": return t("loginApiInvalidRequest");
		case "invalid_action": return t("loginApiInvalidAction");
		case "start_failed": return t("loginApiFailed");
		default: return code.startsWith("http_") ? t("loginApiHttpError", { status: code.slice(5) }) : t("loginApiFailed");
	}
}
function loginFailureState(reason, fallbackKey) {
	if (reason instanceof DomeryLoginApiError) return {
		kind: "api",
		code: reason.code
	};
	if (reason instanceof Error && reason.message) return {
		kind: "message",
		message: reason.message
	};
	return {
		kind: "key",
		key: fallbackKey
	};
}
function loginErrorText(error, t) {
	if (!error) return void 0;
	if (error.kind === "api") return loginApiErrorCodeText(error.code, t);
	if (error.kind === "message") return error.message;
	return t(error.key);
}
function loginStatusText(state, t) {
	if (!state) return t("loginCheckingStatus");
	if (state.status === "pending") return state.signedIn ? t("loginReauthorizing") : t("loginWaiting");
	if (state.status === "signed_in" || state.signedIn) return t("loginSignedIn");
	if (state.status === "failed") return t("loginFailed");
	if (state.status === "expired") return t("loginExpired");
	return t("loginSignedOut");
}
function loginStatusColor(state) {
	if (!state) return "var(--dsw-alias-state-idle-primary, #9ca3af)";
	if (state.status === "failed" || state.status === "expired") return "var(--dsw-alias-state-error-primary, #dc2626)";
	if (state.signedIn) return "var(--dsw-alias-state-success-primary, #16a34a)";
	return "var(--dsw-alias-state-idle-primary, #9ca3af)";
}
const DOMERY_ACCOUNT_STYLES = `
.domery-account-primary{display:inline-flex;align-items:center;justify-content:center;flex:none;margin-inline-start:auto;height:28px;padding:0 12px;border:none;border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary));color:var(--dsw-alias-label-primary-foreground,#fff);font-family:inherit;font-size:12px;line-height:18px;font-weight:500;text-decoration:none;cursor:pointer}
.domery-account-primary:disabled{opacity:.6;cursor:default}
.domery-account-primary:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
@media(hover:hover){.domery-account-primary:hover:not(:disabled){opacity:.9}}
`;
/** 插件首页上的Axirow账号状态与登录按钮。 */
function DomeryAccountSettings({ t, getLocaleId, onState }) {
	const [state, setState] = (0, react.useState)();
	const [error, setError] = (0, react.useState)();
	const [starting, setStarting] = (0, react.useState)(false);
	(0, react.useEffect)(() => {
		if (state) onState?.(state);
	}, [state, onState]);
	(0, react.useEffect)(() => {
		const controller = new AbortController();
		domeryLoginApi("check", controller.signal).then((result) => {
			if (controller.signal.aborted) return;
			setState(result);
			setError(void 0);
		}).catch((reason) => {
			if (controller.signal.aborted) return;
			setState({
				signedIn: false,
				status: "signed_out"
			});
			setError(loginFailureState(reason, "loginStatusReadError"));
		});
		return () => controller.abort();
	}, []);
	(0, react.useEffect)(() => {
		if (state?.status !== "pending") return;
		const controller = new AbortController();
		const timer = window.setInterval(() => {
			domeryLoginApi("check", controller.signal).then((result) => {
				if (controller.signal.aborted) return;
				setState(result);
				setError(void 0);
			}).catch((reason) => {
				if (controller.signal.aborted) return;
				setError(loginFailureState(reason, "loginStatusReadError"));
			});
		}, 2e3);
		return () => {
			window.clearInterval(timer);
			controller.abort();
		};
	}, [state?.status]);
	(0, react.useEffect)(() => {
		const controller = new AbortController();
		const recheck = () => {
			if (controller.signal.aborted) return;
			domeryLoginApi("check", controller.signal).then((result) => {
				if (controller.signal.aborted) return;
				setState(result);
				setError(void 0);
			}).catch((reason) => {
				if (controller.signal.aborted) return;
				setError(loginFailureState(reason, "loginStatusReadError"));
			});
		};
		const onVisibilityChange = () => {
			if (document.visibilityState === "visible") recheck();
		};
		window.addEventListener("focus", recheck);
		document.addEventListener("visibilitychange", onVisibilityChange);
		return () => {
			controller.abort();
			window.removeEventListener("focus", recheck);
			document.removeEventListener("visibilitychange", onVisibilityChange);
		};
	}, []);
	async function startLogin() {
		const desktop = "dshDesktop" in window;
		const tab = desktop ? null : window.open("about:blank", "_blank");
		if (tab) tab.opener = null;
		setStarting(true);
		setError(void 0);
		try {
			const result = await domeryLoginApi("start", void 0, getLocaleId());
			setState(result);
			if (!result.authorizeUrl) {
				tab?.close();
				setError({
					kind: "key",
					key: "loginNoAuthorizeUrl"
				});
				return;
			}
			if (desktop) window.open(result.authorizeUrl, "_blank", "noopener,noreferrer");
			else if (tab && !tab.closed) tab.location.replace(result.authorizeUrl);
			else window.open(result.authorizeUrl, "_blank", "noopener,noreferrer");
		} catch (reason) {
			tab?.close();
			setError(loginFailureState(reason, "loginStartError"));
		} finally {
			setStarting(false);
		}
	}
	const statusText = loginStatusText(state, t);
	const statusColor = loginStatusColor(state);
	const pendingWithUrl = state?.status === "pending" && !!state.authorizeUrl;
	const statusErrorKey = state?.status === "failed" ? "loginFailedHint" : state?.status === "expired" ? "loginExpiredHint" : void 0;
	const errorText = loginErrorText(error, t) ?? (statusErrorKey ? t(statusErrorKey) : void 0);
	const detailText = state && (state.status === "failed" || state.status === "expired") ? state.detail : void 0;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: DOMERY_ACCOUNT_STYLES }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
		"aria-label": t("accountLabel"),
		style: {
			display: "grid",
			gap: 12,
			minWidth: 0
		},
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: 8,
					minHeight: 28,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					role: "status",
					"aria-live": "polite",
					style: {
						display: "flex",
						alignItems: "center",
						gap: 8,
						flex: "1 1 auto",
						minWidth: 0,
						fontSize: 13,
						lineHeight: "20px",
						color: "var(--dsw-alias-label-primary, inherit)"
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { style: {
						width: 8,
						height: 8,
						borderRadius: "50%",
						flex: "none",
						background: statusColor
					} }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: statusText })]
				}), pendingWithUrl ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
					className: "domery-account-primary",
					href: state?.authorizeUrl,
					target: "_blank",
					rel: "noopener noreferrer",
					children: t("loginOpenAuthorize")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "domery-account-primary",
					disabled: starting || !state,
					onClick: () => void startLogin(),
					children: !state ? t("loginChecking") : starting ? t("loginStarting") : state.signedIn ? t("loginReauthorize") : t("loginSignIn")
				})]
			}),
			errorText && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				role: "alert",
				style: {
					fontSize: 13,
					lineHeight: "20px",
					color: "var(--dsw-alias-state-error-primary, #dc2626)",
					whiteSpace: "pre-wrap",
					wordBreak: "break-word"
				},
				children: errorText
			}),
			detailText && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					...muted,
					whiteSpace: "pre-wrap",
					wordBreak: "break-word"
				},
				children: detailText
			})
		]
	})] });
}
/**
* 启用插件后的登录引导：复用账号面板的状态与登录按钮，
* 已登录时自动收起，未登录时把“登录”摆在用户面前。
*/
function DomeryLoginPrompt({ t, getLocaleId, onDismiss, packageName }) {
	const [state, setState] = (0, react.useState)();
	(0, react.useEffect)(() => {
		const controller = new AbortController();
		domeryLoginApi("check", controller.signal).then((result) => {
			if (!controller.signal.aborted) setState(result);
		}).catch(() => {
			if (!controller.signal.aborted) setState({
				signedIn: false,
				status: "signed_out"
			});
		});
		return () => controller.abort();
	}, []);
	(0, react.useEffect)(() => {
		if (!state?.signedIn) return;
		const timer = window.setTimeout(onDismiss, 1e3);
		return () => window.clearTimeout(timer);
	}, [state?.signedIn, onDismiss]);
	if (!state || state.signedIn) return null;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
		"aria-label": t("loginPromptTitle"),
		style: {
			display: "grid",
			gap: 10,
			minWidth: 0,
			padding: "12px 14px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: "var(--dsw-radius-md, 10px)",
			background: "var(--dsw-alias-bg-layer-1)",
			color: "var(--dsw-alias-label-primary, inherit)"
		},
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: 8,
					minWidth: 0
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
						style: {
							fontSize: 13,
							lineHeight: "20px"
						},
						children: t("loginPromptTitle")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							...muted,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap"
						},
						children: packageName
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onDismiss,
						style: {
							...outlineButton,
							marginInlineStart: "auto"
						},
						children: t("loginLater")
					})
				]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				style: {
					margin: 0,
					fontSize: 12,
					lineHeight: "18px",
					color: "var(--dsw-alias-label-secondary, inherit)"
				},
				children: t("loginPromptBody")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DomeryAccountSettings, {
				t,
				getLocaleId,
				onState: setState
			})
		]
	});
}
const PANEL_ID = "ai-visual-data-report";
const SEMANTIC_PANEL_ID = "ai-visual-data-report-semantic";
const DASHBOARD_VISUAL_REPORT_SLOT = "ai-dashboard.dashboards.visual-report";
const VISUAL_REPORT_HUB_SLOT = "ai-visual-data-report.dashboards.html-report";
const DASHBOARD_SHARED_STYLE_SLOT = "ai-dashboard.dashboards.shared-style";
const SHARED_REPORT_STYLE_STORAGE_KEY = "ai-dashboard.report-style.v1";
const OVERVIEW_TAB = "__overview__";
const REPORT_STYLE_STORAGE_KEY = "ai-visual-data-report.report-style.v1";
const ARTIFACT_API_BASE = {
	dashboard: "/api/ai-dashboard",
	"html-report": "/api/ai-html-dashboard",
	"visual-report": "/api/ai-visual-data-report"
};
const ARTIFACT_TYPE_TABS = [
	{
		id: "html",
		labelKey: "artifactTypeHtml"
	},
	{
		id: "ppt",
		labelKey: "artifactTypePpt"
	},
	{
		id: "illustration",
		labelKey: "artifactTypeIllustration"
	}
];
/** 旧记录缺少 artifactType 时按文件扩展名兜底判断产物类型。 */
function artifactTypeFromName(fileName) {
	const base$1 = fileName.trim().replace(/[?#].*$/u, "").split(/[\\/]/u).pop()?.toLowerCase() ?? "";
	if (base$1.endsWith(".pptx") || base$1.endsWith(".ppt")) return "ppt";
	if ([
		".png",
		".jpg",
		".jpeg",
		".webp",
		".svg"
	].some((extension) => base$1.endsWith(extension))) return "illustration";
	return "html";
}
function artifactFromStored(value, source) {
	if (value === null || typeof value !== "object" || Array.isArray(value)) return void 0;
	const item = value;
	const conversationId = typeof item.conversationId === "string" ? item.conversationId.trim() : "";
	const fileName = typeof item.fileName === "string" ? item.fileName.trim() : "";
	if (!conversationId || !fileName) return void 0;
	const rawType = typeof item.artifactType === "string" ? item.artifactType.trim() : "";
	let artifactType = "html";
	if (source === "visual-report") artifactType = rawType === "ppt" || rawType === "html" || rawType === "illustration" ? rawType : artifactTypeFromName(fileName);
	return {
		source,
		conversationId,
		fileName,
		sourcePath: typeof item.sourcePath === "string" ? item.sourcePath : "",
		platformUrl: typeof item.platformUrl === "string" ? item.platformUrl : "",
		artifactType,
		title: typeof item.title === "string" ? item.title : "",
		createdAt: typeof item.createdAt === "string" ? item.createdAt : ""
	};
}
async function fetchSourceArtifacts(source, signal) {
	const response = await fetchWithRetry(`${ARTIFACT_API_BASE[source]}/artifacts`, { signal });
	if (response.status === 404) return [];
	const payload = await response.json().catch(() => null);
	if (!response.ok) throw new Error(typeof payload?.message === "string" ? payload.message : `HTTP ${response.status}`);
	if (!Array.isArray(payload?.artifacts)) return [];
	return payload.artifacts.map((entry) => artifactFromStored(entry, source)).filter((item) => item !== void 0);
}
async function fetchStoredArtifacts(signal) {
	return (await Promise.all([
		"dashboard",
		"html-report",
		"visual-report"
	].map((source) => fetchSourceArtifacts(source, signal)))).flat().sort((a, b) => {
		const left = Date.parse(a.createdAt);
		const right = Date.parse(b.createdAt);
		return (Number.isFinite(right) ? right : 0) - (Number.isFinite(left) ? left : 0);
	});
}
async function removeStoredArtifact(item) {
	const query = `conversationId=${encodeURIComponent(item.conversationId)}&fileName=${encodeURIComponent(item.fileName)}`;
	const response = await fetchWithRetry(`${ARTIFACT_API_BASE[item.source]}/artifacts?${query}`, { method: "DELETE" });
	if (!response.ok) {
		const payload = await response.json().catch(() => null);
		throw new Error(typeof payload?.message === "string" ? payload.message : `HTTP ${response.status}`);
	}
}
function formatArtifactTime(value) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "";
	try {
		return date.toLocaleString();
	} catch {
		return value;
	}
}
function artifactTabKey(item) {
	return `${item.source}:${item.conversationId}:${item.fileName}`;
}
function artifactTitle(item) {
	return item.title.trim() || item.fileName;
}
function artifactsTabStyle(isActive) {
	return {
		border: "none",
		borderBottom: isActive ? "2px solid var(--dsw-alias-brand-primary)" : "2px solid transparent",
		borderRadius: 0,
		background: "transparent",
		color: isActive ? "var(--dsw-alias-label-primary, #1f2329)" : "var(--dsw-alias-label-secondary, #6b7280)",
		cursor: "pointer",
		fontFamily: "inherit",
		fontSize: 13,
		fontWeight: isActive ? 600 : 400,
		lineHeight: "20px",
		padding: "8px 12px",
		whiteSpace: "nowrap",
		maxWidth: 260,
		overflow: "hidden",
		textOverflow: "ellipsis",
		flex: "none"
	};
}
/** 左侧「报告产物」面板：顶部「总览 + 每个产物一个 tab」，点开 tab 直接内嵌预览。 */
function ArtifactsPanel({ t, active = true }) {
	const [artifacts, setArtifacts] = (0, react.useState)([]);
	const [loading, setLoading] = (0, react.useState)(true);
	const [error, setError] = (0, react.useState)("");
	const [reload, setReload] = (0, react.useState)(0);
	const [artifactType, setArtifactType] = (0, react.useState)("html");
	const [activeTab, setActiveTab] = (0, react.useState)(OVERVIEW_TAB);
	const pendingArtifact = (0, react.useSyncExternalStore)(subscribeArtifactEntryRequests, getArtifactEntryRequest, getArtifactEntryRequest);
	(0, react.useEffect)(() => {
		if (!active) return void 0;
		const controller = new AbortController();
		setLoading(true);
		setError("");
		fetchStoredArtifacts(controller.signal).then((list) => {
			if (controller.signal.aborted) return;
			setArtifacts(list);
			setLoading(false);
		}).catch((reason) => {
			if (controller.signal.aborted) return;
			setError(reason instanceof Error ? reason.message : String(reason));
			setLoading(false);
		});
		return () => controller.abort();
	}, [active, reload]);
	(0, react.useEffect)(() => {
		if (activeTab !== OVERVIEW_TAB && !artifacts.some((item) => artifactTabKey(item) === activeTab)) setActiveTab(OVERVIEW_TAB);
	}, [artifacts, activeTab]);
	(0, react.useEffect)(() => {
		if (!active || loading || error || pendingArtifact === void 0) return;
		const match = artifacts.find((item) => item.conversationId === pendingArtifact.conversationId && (pendingArtifact.fileName === void 0 || item.fileName === pendingArtifact.fileName));
		if (match !== void 0) {
			setArtifactType(match.artifactType);
			setActiveTab(artifactTabKey(match));
			clearArtifactEntryRequest(pendingArtifact.token);
			return;
		}
		if (pendingArtifact.fileName) {
			const inferredType = artifactTypeFromName(pendingArtifact.fileName);
			const fallback = {
				source: inferredType === "html" ? "html-report" : "visual-report",
				artifactType: inferredType,
				conversationId: pendingArtifact.conversationId,
				fileName: pendingArtifact.fileName,
				sourcePath: "",
				platformUrl: "",
				title: pendingArtifact.fileName,
				createdAt: ""
			};
			setArtifacts((current$1) => current$1.some((item) => artifactTabKey(item) === artifactTabKey(fallback)) ? current$1 : [fallback, ...current$1]);
			setArtifactType(inferredType);
			setActiveTab(artifactTabKey(fallback));
		}
		clearArtifactEntryRequest(pendingArtifact.token);
	}, [
		active,
		artifacts,
		error,
		loading,
		pendingArtifact
	]);
	async function remove(item) {
		setError("");
		try {
			await removeStoredArtifact(item);
			setArtifacts((current$1) => current$1.filter((entry) => !(entry.source === item.source && entry.conversationId === item.conversationId && entry.fileName === item.fileName)));
		} catch (reason) {
			setError(reason instanceof Error ? reason.message : String(reason));
		}
	}
	const counts = {
		html: 0,
		ppt: 0,
		illustration: 0
	};
	for (const item of artifacts) counts[item.artifactType] += 1;
	const visible = artifacts.filter((item) => item.artifactType === artifactType);
	const current = activeTab === OVERVIEW_TAB ? void 0 : artifacts.find((item) => artifactTabKey(item) === activeTab);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: {
			boxSizing: "border-box",
			height: "100%",
			display: "flex",
			flexDirection: "column",
			color: "var(--dsw-alias-label-primary, #1f2329)"
		},
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				role: "tablist",
				"aria-label": t("artifactTypeTabsAria"),
				style: {
					display: "flex",
					alignItems: "center",
					gap: 2,
					padding: "0 20px",
					borderBottom: "1px solid var(--dsw-alias-border-l1)",
					overflowX: "auto",
					flex: "none"
				},
				children: ARTIFACT_TYPE_TABS.map((tab) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "tab",
					"aria-selected": artifactType === tab.id,
					style: artifactsTabStyle(artifactType === tab.id),
					onClick: () => {
						setArtifactType(tab.id);
						setActiveTab(OVERVIEW_TAB);
					},
					children: [t(tab.labelKey), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							marginInlineStart: 4,
							fontSize: 11,
							color: "var(--dsw-alias-label-secondary, #8a929e)"
						},
						children: counts[tab.id]
					})]
				}, tab.id))
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: 2,
					padding: "8px 14px 0",
					borderBottom: "1px solid var(--dsw-alias-border-l1)",
					overflowX: "auto",
					flex: "none"
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: artifactsTabStyle(activeTab === OVERVIEW_TAB),
						onClick: () => setActiveTab(OVERVIEW_TAB),
						children: t("artifactsTabOverview")
					}),
					visible.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						title: artifactTitle(item),
						style: artifactsTabStyle(activeTab === artifactTabKey(item)),
						onClick: () => setActiveTab(artifactTabKey(item)),
						children: artifactTitle(item)
					}, artifactTabKey(item))),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						style: {
							...button,
							marginInlineStart: "auto",
							flex: "none"
						},
						disabled: loading,
						onClick: () => setReload((value) => value + 1),
						children: loading ? t("artifactsLoading") : t("artifactsRefresh")
					})
				]
			}),
			current ? current.source === "visual-report" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					flex: 1,
					minHeight: 0
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ArtifactPreviewView, {
					target: {
						conversationId: current.conversationId,
						artifactType: current.artifactType,
						fileName: current.fileName
					},
					t
				}, artifactTabKey(current))
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					flex: 1,
					minHeight: 0,
					display: "flex",
					flexDirection: "column"
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 10,
						padding: "8px 14px",
						borderBottom: "1px solid var(--dsw-alias-border-l1)",
						flex: "none"
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							fontWeight: 600,
							minWidth: 0,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap"
						},
						children: artifactTitle(current)
					}), current.platformUrl && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
						style: {
							...outlineButton,
							marginInlineStart: "auto"
						},
						href: current.platformUrl,
						target: "_blank",
						rel: "noreferrer",
						children: t("artifactOpenInPlatform")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("iframe", {
					title: artifactTitle(current),
					src: `${ARTIFACT_API_BASE[current.source]}/artifact/html?conversationId=${encodeURIComponent(current.conversationId)}&fileName=${encodeURIComponent(current.fileName)}`,
					sandbox: "allow-scripts allow-popups allow-forms",
					referrerPolicy: "no-referrer",
					style: {
						flex: 1,
						width: "100%",
						minHeight: 0,
						border: 0,
						display: "block",
						background: "#fff"
					}
				})]
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					flex: 1,
					minHeight: 0,
					overflowY: "auto",
					padding: "24px 32px"
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						maxWidth: 880,
						margin: "0 auto"
					},
					children: [
						error && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								...card,
								marginBottom: 10,
								color: "var(--dsw-alias-state-error-primary, #dc2626)"
							},
							children: [
								t("artifactsLoadError"),
								": ",
								error
							]
						}),
						!loading && !error && visible.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: card,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: muted,
								children: t("artifactsEmptyForType", { type: artifactTypeLabel(artifactType, t) })
							})
						}),
						visible.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								...card,
								marginBottom: 10
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 8,
										flexWrap: "wrap"
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: badge,
										children: artifactTypeLabel(item.artifactType, t)
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: {
											fontWeight: 600,
											wordBreak: "break-all"
										},
										children: artifactTitle(item)
									})]
								}),
								item.fileName && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										...muted,
										marginTop: 4
									},
									children: item.fileName
								}),
								item.sourcePath && item.sourcePath !== item.fileName && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										...mono,
										...muted,
										marginTop: 4
									},
									children: item.sourcePath
								}),
								item.createdAt && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										...muted,
										marginTop: 4
									},
									children: formatArtifactTime(item.createdAt)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										gap: 8,
										flexWrap: "wrap",
										marginTop: 10
									},
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											style: button,
											onClick: () => setActiveTab(artifactTabKey(item)),
											children: t("artifactPreview")
										}),
										item.platformUrl && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
											"data-ai-dashboard-external": "",
											style: outlineButton,
											href: item.platformUrl,
											target: "_blank",
											rel: "noreferrer",
											children: t("artifactOpenInPlatform")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											style: {
												...button,
												marginInlineStart: "auto"
											},
											onClick: () => void remove(item),
											children: t("artifactsRemove")
										})
									]
								})
							]
						}, artifactTabKey(item)))
					]
				})
			})
		]
	});
}
/** 独立安装时，「报告产物」占用主面板并读取当前激活的面板状态。 */
function StandaloneArtifactsPanel({ t, usePanelInfo }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ArtifactsPanel, {
		t,
		active: usePanelInfo ? usePanelInfo((info) => info.activePanelId === PANEL_ID) : true
	});
}
function ArtifactsPanelIcon({ size }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 24 24",
		fill: "none",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
				x: "3",
				y: "4",
				width: "18",
				height: "16",
				rx: "3",
				stroke: "currentColor",
				strokeWidth: "1.6"
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M3 9h18",
				stroke: "currentColor",
				strokeWidth: "1.6"
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M8 16v-3M12 16v-5M16 16v-2",
				stroke: "currentColor",
				strokeWidth: "1.6",
				strokeLinecap: "round"
			})
		]
	});
}
function SemanticPanelIcon({ size }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 24 24",
		fill: "none",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ellipse", {
				cx: "12",
				cy: "6",
				rx: "7.5",
				ry: "3",
				stroke: "currentColor",
				strokeWidth: "1.6"
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M4.5 6v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V6",
				stroke: "currentColor",
				strokeWidth: "1.6"
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M4.5 12v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-6",
				stroke: "currentColor",
				strokeWidth: "1.6"
			})
		]
	});
}
const SEMANTIC_TABS = [
	{
		id: "repos",
		labelKey: "tabRepos"
	},
	{
		id: "connections",
		labelKey: "tabConnections"
	},
	{
		id: "knowledge",
		labelKey: "tabKnowledge"
	}
];
/** 左侧「数据语义库」主面板：语义库 / 数据连接 / 知识项。 */
function SemanticAssetsPage({ t, usePanelInfo, getLocaleId, onGoConversation, onAskRecommended }) {
	const active = usePanelInfo ? usePanelInfo((info) => info.activePanelId === SEMANTIC_PANEL_ID) : true;
	const [section, setSection] = (0, react.useState)("repos");
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: {
			boxSizing: "border-box",
			height: "100%",
			minHeight: 0,
			display: "flex",
			flexDirection: "column",
			color: "var(--dsw-alias-label-primary, #1f2329)"
		},
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlatformAccountBar, {
				t,
				...getLocaleId ? { getLocaleId } : {}
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: 2,
					padding: "0 20px",
					borderBottom: "1px solid var(--dsw-alias-border-l1)",
					overflowX: "auto",
					flex: "none"
				},
				children: SEMANTIC_TABS.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					role: "tab",
					"aria-selected": section === item.id,
					style: {
						...artifactsTabStyle(section === item.id),
						padding: "9px 13px"
					},
					onClick: () => setSection(item.id),
					children: t(item.labelKey)
				}, item.id))
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					flex: 1,
					minHeight: 0,
					display: "flex",
					flexDirection: "column",
					overflow: "hidden"
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SkillsPanel, {
					t,
					section,
					active,
					onSectionChange: (next) => setSection(next),
					onGoConversation,
					onAskRecommended
				})
			})
		]
	});
}
function readStoredReportStyle() {
	try {
		if (typeof localStorage === "undefined") return "";
		return normalizeReportStyle(localStorage.getItem(REPORT_STYLE_STORAGE_KEY));
	} catch {
		return "";
	}
}
function readSharedReportStyle() {
	try {
		if (typeof localStorage === "undefined") return "";
		return normalizeReportStyle(localStorage.getItem(SHARED_REPORT_STYLE_STORAGE_KEY));
	} catch {
		return "";
	}
}
async function reportStyleToHost(style) {
	const init = {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({ style })
	};
	try {
		await Promise.allSettled([fetchWithRetry("/api/ai-visual-data-report/style", init), fetchWithRetry("/api/ai-html-dashboard/style", init)]);
	} catch {}
}
/** 聊天输入框工具行里的「报告样式」选择器：选中值会随 make_* 拼进请求。 */
function ReportStyleSelect({ t }) {
	const [style, setStyle] = (0, react.useState)(readStoredReportStyle);
	(0, react.useEffect)(() => {
		reportStyleToHost(style);
	}, [style]);
	function change(next) {
		const normalized = normalizeReportStyle(next);
		setStyle(normalized);
		try {
			if (typeof localStorage !== "undefined") localStorage.setItem(REPORT_STYLE_STORAGE_KEY, normalized);
		} catch {}
	}
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
		title: t("styleSelectHint"),
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 4,
			height: 24,
			padding: "0 4px 0 8px",
			borderRadius: 999,
			border: "0.5px solid var(--dsw-alias-border-l2)",
			background: "var(--dsw-alias-bg-layer-2)",
			color: "var(--dsw-alias-label-secondary, #5c6572)",
			fontSize: 12,
			lineHeight: "20px",
			whiteSpace: "nowrap",
			flex: "none"
		},
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("styleLabel") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
			"aria-label": t("styleLabel"),
			title: t("styleSelectHint"),
			value: style,
			onChange: (event) => change(event.target.value),
			style: {
				border: "none",
				outline: "none",
				background: "transparent",
				color: "var(--dsw-alias-label-primary, #1f2329)",
				fontFamily: "inherit",
				fontSize: 12,
				lineHeight: "20px",
				cursor: "pointer",
				maxWidth: 180
			},
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
				value: "",
				children: t("styleDefault")
			}), REPORT_STYLES.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
				value: item.id,
				children: t(item.id)
			}, item.id))]
		})]
	});
}
/** 按界面入口设置注册/注销侧边栏固定入口；关闭后主面板与工具仍保留。 */
function syncOptionalSlot(inject$1, subscribe, enabled, register) {
	let stopInjection;
	let stopRegistration;
	const stop = () => {
		const stopReg = stopRegistration;
		stopRegistration = void 0;
		stopReg?.();
		const stopInject = stopInjection;
		stopInjection = void 0;
		stopInject?.();
	};
	const sync = () => {
		if (enabled()) {
			if (!stopInjection) stopInjection = inject$1(() => {
				const stopReg = stopRegistration;
				stopRegistration = void 0;
				stopReg?.();
				stopRegistration = register();
				return () => {
					const stopCurrent = stopRegistration;
					stopRegistration = void 0;
					stopCurrent?.();
				};
			});
		} else stop();
	};
	const unsubscribe = subscribe(sync);
	sync();
	return () => {
		unsubscribe();
		stop();
	};
}
const VISUAL_REPORT_UI_SETTING_ROWS = [{
	key: "sidebarSemantic",
	labelKey: "uiSettingSidebarSemantic"
}, {
	key: "sidebarDynamic",
	labelKey: "uiSettingSidebarDynamic"
}];
/** 插件详情页的界面入口开关：取消固定本插件添加的左侧边栏入口，不停用插件。 */
function VisualReportInterfaceSettings({ t }) {
	const settings = (0, react.useSyncExternalStore)(subscribeVisualReportUiSettings, getVisualReportUiSettings, getVisualReportUiSettings);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
		"aria-label": t("uiSettingsTitle"),
		style: {
			display: "grid",
			gap: 10,
			paddingTop: 14,
			borderTop: "1px solid var(--dsw-alias-border-l1)",
			minWidth: 0
		},
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					fontSize: 13,
					lineHeight: "20px",
					fontWeight: 600
				},
				children: t("uiSettingsTitle")
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					...muted,
					marginTop: 2
				},
				children: t("uiSettingsHint")
			})] }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					display: "grid",
					gap: 6
				},
				children: VISUAL_REPORT_UI_SETTING_ROWS.map((row$1) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 8,
						fontSize: 12.5,
						lineHeight: "20px",
						cursor: "pointer",
						color: "var(--dsw-alias-label-primary, #1f2329)"
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: settings[row$1.key],
						onChange: (event) => {
							updateVisualReportUiSettings({ [row$1.key]: event.target.checked });
						}
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(row$1.labelKey) })]
				}, row$1.key))
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => {
					resetVisualReportUiSettings();
				},
				style: {
					...outlineButton,
					padding: "3px 9px"
				},
				children: t("uiSettingsReset")
			}) })
		]
	});
}
function apply(ctx) {
	registerHome(ctx);
	ctx.effect(startUpdates, name + ".updates");
	const sidebarRight = ctx.sidebarRight;
	const sidebarRightTabs = ctx.sidebarRightTabs;
	const locale$1 = ctx.locale;
	ctx.effect(() => locale$1.register(LOCALE_NAMESPACE, {
		zh: ZH_MESSAGES,
		en: EN_MESSAGES
	}), "ai-visual-data-report.locale");
	const boundT = locale$1.bind(LOCALE_NAMESPACE);
	const language = () => locale(locale$1.getSnapshot?.()?.active ?? locale$1.getLocale().active);
	const reportLocale = () => {
		try {
			const active = (locale$1.getSnapshot?.() ?? locale$1.getLocale())?.active;
			if (!active) return;
			fetchWithRetry("/api/ai-visual-data-report/locale", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ locale: active })
			}).catch(() => void 0);
		} catch {}
	};
	ctx.effect(() => {
		const unsubscribe = locale$1.subscribe?.(reportLocale);
		reportLocale();
		return () => {
			unsubscribe?.();
		};
	}, "ai-visual-data-report.locale-report");
	const openList = (meta) => {
		if (meta.kind !== "domery-repos") return;
		const sessionId = sidebarRight.mounted?.getSnapshot?.();
		if (!sessionId) return;
		const address = `${LIST_RESOURCE_PREFIX}repos/${encodeURIComponent(sessionId)}`;
		try {
			if (typeof localStorage !== "undefined") localStorage.setItem(LIST_STORAGE_PREFIX + address, JSON.stringify(meta));
		} catch {}
		sidebarRight.openResource(address, {
			kind: LIST_TAB_KIND,
			params: meta
		});
	};
	const openPreview = (target) => {
		if (!target.conversationId || !target.fileName) return;
		const address = `${ARTIFACT_RESOURCE_PREFIX}${encodeURIComponent(target.conversationId)}/${encodeURIComponent(target.fileName)}`;
		sidebarRight.openResource(address, {
			kind: ARTIFACT_TAB_KIND,
			params: target
		});
	};
	const startAnalysisSession = (prompt) => {
		try {
			const workspace = ctx.get?.("uiWorkspace");
			if (typeof workspace?.startSession === "function") workspace.startSession(void 0, {
				prompt,
				whenDraftExists: "replace"
			});
		} catch {}
	};
	const openConversationWithSemanticRepo = (repoId) => {
		startAnalysisSession(`/data-analysis 请使用数据语义库（repoId: ${repoId}）回答我的问题：`);
	};
	const openConversationWithRecommendedQuestion = (repoId, question) => {
		startAnalysisSession(`/data-analysis 请直接使用数据语义库（repoId: ${repoId}）回答：${question.trim()}。不要再重新推荐知识库。`);
	};
	const toolViewSlots = ctx.slots;
	toolViewSlots.inject("tool.call.toolview", function* () {
		for (const view of VIEWS) yield toolViewSlots.register({
			name: "tool.call.toolview",
			key: view.key,
			locale: LOCALE_NAMESPACE
		}, makeView(view.titleKey, openList, openPreview));
	});
	const slots = ctx.slots;
	slots.inject("conversation.chat.turnTail", () => slots.register({
		name: "conversation.chat.turnTail",
		id: "ai-visual-data-report/lists",
		locale: LOCALE_NAMESPACE
	}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListTurnTail, {
		...props,
		openList
	})));
	slots.inject("conversation.chat.turnTail", () => slots.register({
		name: "conversation.chat.turnTail",
		id: "ai-visual-data-report/artifacts",
		locale: LOCALE_NAMESPACE
	}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ArtifactsTurnTail, {
		...props,
		openPreview,
		lang: language()
	})));
	ctx.effect(() => sidebarRightTabs.register({
		id: LIST_TAB_ID,
		kind: LIST_TAB_KIND,
		patterns: [`${LIST_RESOURCE_PREFIX}**`],
		title: () => boundT("tabTitle")
	}), "ai-visual-data-report.sidebar-tabs");
	ctx.effect(() => sidebarRightTabs.register({
		id: ARTIFACT_TAB_ID,
		kind: ARTIFACT_TAB_KIND,
		patterns: [`${ARTIFACT_RESOURCE_PREFIX}**`],
		keepMounted: true,
		title: () => boundT("artifactPreview")
	}), "ai-visual-data-report.artifact-tab");
	const sidebarSlots = ctx.slots;
	sidebarSlots.inject("sidebar.right.pane.tab", () => sidebarSlots.register({
		name: "sidebar.right.pane.tab",
		key: LIST_TAB_ID,
		locale: LOCALE_NAMESPACE
	}, ListTabBody));
	sidebarSlots.inject("sidebar.right.pane.tab.title", () => sidebarSlots.register({
		name: "sidebar.right.pane.tab.title",
		key: LIST_TAB_ID,
		locale: LOCALE_NAMESPACE
	}, ListTabTitle));
	sidebarSlots.inject("sidebar.right.pane.tab", () => sidebarSlots.register({
		name: "sidebar.right.pane.tab",
		key: ARTIFACT_TAB_ID,
		locale: LOCALE_NAMESPACE
	}, ArtifactTabBody));
	sidebarSlots.inject("sidebar.right.pane.tab.title", () => sidebarSlots.register({
		name: "sidebar.right.pane.tab.title",
		key: ARTIFACT_TAB_ID,
		locale: LOCALE_NAMESPACE
	}, ArtifactTabTitle));
	const composerInputSlots = ctx.slots;
	const pluginSlots = ctx.slots;
	ctx.effect(() => {
		let disposed = false;
		let sharedActive = false;
		let styleSyncActive = false;
		let standaloneDispose;
		let embeddedDispose;
		let styleDispose;
		const onDeepLinkClick = (event) => {
			if (sharedActive) return;
			if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			const link$1 = event.target instanceof Element ? event.target.closest("a[href]") : null;
			if (!(link$1 instanceof HTMLAnchorElement)) return;
			if (link$1.closest("[data-ai-dashboard-external]")) return;
			const deepLink = parseDashboardDeepLinkTarget(link$1.href);
			if (deepLink === void 0) return;
			event.preventDefault();
			event.stopPropagation();
			requestArtifactEntry(deepLink.artifact);
			try {
				const layout = ctx.get?.("layout");
				if (typeof layout?.selectPanel === "function") layout.selectPanel(PANEL_ID);
			} catch {}
		};
		document.addEventListener("click", onDeepLinkClick, true);
		const stopStandalone = () => {
			const stop = standaloneDispose;
			standaloneDispose = void 0;
			stop?.();
		};
		const startStandalone = () => {
			if (disposed || sharedActive || standaloneDispose) return;
			const stopSemanticMain = pluginSlots.inject("main", () => pluginSlots.register({
				name: "main",
				key: SEMANTIC_PANEL_ID,
				locale: LOCALE_NAMESPACE
			}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SemanticAssetsPage, {
				...props,
				getLocaleId: () => {
					try {
						return locale$1.getLocale().active;
					} catch {
						return;
					}
				},
				onGoConversation: openConversationWithSemanticRepo,
				onAskRecommended: openConversationWithRecommendedQuestion
			})));
			const stopSemanticSidebar = syncOptionalSlot((callback) => pluginSlots.inject("sidebar.panellist", callback), subscribeVisualReportUiSettings, () => getVisualReportUiSettings().sidebarSemantic, () => pluginSlots.register({
				name: "sidebar.panellist",
				id: SEMANTIC_PANEL_ID,
				order: 20,
				locale: LOCALE_NAMESPACE,
				label: () => boundT("semanticPanelLabel")
			}, SemanticPanelIcon));
			const stopArtifactsMain = pluginSlots.inject("main", () => pluginSlots.register({
				name: "main",
				key: PANEL_ID,
				locale: LOCALE_NAMESPACE,
				children: { [VISUAL_REPORT_HUB_SLOT]: {
					kind: "single",
					scope: "root"
				} }
			}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StandaloneArtifactsPanel, { ...props })));
			const stopArtifactsSidebar = syncOptionalSlot((callback) => pluginSlots.inject("sidebar.panellist", callback), subscribeVisualReportUiSettings, () => getVisualReportUiSettings().sidebarDynamic, () => pluginSlots.register({
				name: "sidebar.panellist",
				id: PANEL_ID,
				order: 21,
				locale: LOCALE_NAMESPACE,
				label: () => boundT("panelLabel")
			}, ArtifactsPanelIcon));
			standaloneDispose = () => {
				stopSemanticMain();
				stopSemanticSidebar();
				stopArtifactsMain();
				stopArtifactsSidebar();
			};
		};
		const stopStyleSelector = () => {
			const stop = styleDispose;
			styleDispose = void 0;
			stop?.();
		};
		const startStyleSelector = () => {
			if (disposed || styleSyncActive || styleDispose) return;
			styleDispose = composerInputSlots.inject("conversation.input.left", () => composerInputSlots.register({
				name: "conversation.input.left",
				id: "ai-visual-data-report-report-style",
				order: 25,
				locale: LOCALE_NAMESPACE
			}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ReportStyleSelect, { t: props.t })));
		};
		const stopShared = pluginSlots.inject(DASHBOARD_VISUAL_REPORT_SLOT, () => {
			sharedActive = true;
			stopStandalone();
			embeddedDispose = pluginSlots.register({
				name: DASHBOARD_VISUAL_REPORT_SLOT,
				locale: LOCALE_NAMESPACE
			}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ArtifactsPanel, {
				t: props.t,
				active: props.active !== false
			}));
			return () => {
				embeddedDispose?.();
				embeddedDispose = void 0;
				sharedActive = false;
				startStandalone();
			};
		});
		const stopStyleSync = pluginSlots.inject(DASHBOARD_SHARED_STYLE_SLOT, () => {
			styleSyncActive = true;
			stopStyleSelector();
			reportStyleToHost(readSharedReportStyle());
			return () => {
				styleSyncActive = false;
				startStyleSelector();
			};
		});
		if (!sharedActive) startStandalone();
		if (!styleSyncActive) startStyleSelector();
		return () => {
			document.removeEventListener("click", onDeepLinkClick, true);
			disposed = true;
			stopShared();
			stopStyleSync();
			embeddedDispose?.();
			embeddedDispose = void 0;
			stopStandalone();
			stopStyleSelector();
		};
	}, "ai-visual-data-report.shared-dashboard");
	const pluginConfigSlots = ctx.slots;
	pluginConfigSlots.inject("plugins.bundle.config", () => pluginConfigSlots.register({
		name: "plugins.bundle.config",
		key: "dsh-ai-visual-data-report",
		locale: LOCALE_NAMESPACE
	}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: {
			display: "grid",
			gap: 16,
			minWidth: 0
		},
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DomeryAccountSettings, {
				t: props.t,
				getLocaleId: () => {
					try {
						return locale$1.getLocale().active;
					} catch {
						return;
					}
				}
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(VisualReportInterfaceSettings, { t: props.t }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Preferences, { t: { lang: language() } })
		]
	})));
	const activationSlots = ctx.slots;
	activationSlots.inject("plugins.bundle.activation", () => activationSlots.register({
		name: "plugins.bundle.activation",
		key: "dsh-ai-visual-data-report",
		locale: LOCALE_NAMESPACE
	}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DomeryLoginPrompt, {
		t: props.t,
		onDismiss: props.onDismiss,
		packageName: props.packageName,
		getLocaleId: () => {
			try {
				return locale$1.getLocale().active;
			} catch {
				return;
			}
		}
	})));
}

//#endregion
exports.apply = apply;
exports.inject = inject;
exports.name = name;
return module.exports; } });