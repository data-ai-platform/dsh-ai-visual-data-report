import { chmod, mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import z from "@deepseek-ai/schemastery";
import { BUNDLED_SKILL_RANK } from "@deepseek-ai/dsh-skill";
import { defineTool } from "@deepseek-ai/dsh-tools";

//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/activity.js
function createActivity(now = Date.now) {
	const leases = /* @__PURE__ */ new Map();
	let requests = 0;
	function hold(id, ms) {
		if (!id || !Number.isFinite(ms) || ms <= 0) throw new Error("Invalid lease");
		leases.set(id, now() + ms);
	}
	function busy() {
		const time = now();
		for (const [id, until] of leases) if (until <= time) leases.delete(id);
		return requests > 0 || leases.size > 0;
	}
	async function during(fn) {
		requests++;
		try {
			return await fn();
		} finally {
			requests--;
		}
	}
	return {
		busy,
		during,
		hold,
		release: (id) => leases.delete(id)
	};
}

//#endregion
//#region node_modules/@data-ai-platform/dsh-plugin-sdk/src/maintenance.js
const version = (v) => typeof v === "string" && /^\d{1,9}\.\d{1,9}\.\d{1,9}$/.test(v);
const shared = Symbol.for("dsh.analysis.maintenance.v1");
const guards = globalThis[shared] ??= /* @__PURE__ */ new Set();
function guardUpdates(busy) {
	guards.add(busy);
	return () => {
		guards.delete(busy);
	};
}
function maintenance(name$1, root = process.env.DSH_HOME || join(homedir(), ".dsh")) {
	const dir = join(root, name$1), path = join(dir, "updates.json");
	let chain = Promise.resolve();
	let notes, expires = 0;
	const read = async () => {
		try {
			const saved = JSON.parse(await readFile(path, "utf8"));
			if (!saved || typeof saved !== "object" || Array.isArray(saved)) return { install: false };
			return saved;
		} catch (error) {
			return error.code === "ENOENT" ? {} : { install: false };
		}
	};
	async function save(patch) {
		const prefs = await read();
		for (const key of ["check", "install"]) if (typeof patch[key] === "boolean") prefs[key] = patch[key];
		if (version(patch.seen)) prefs.seen = patch.seen;
		if (version(patch.later)) {
			prefs.later = patch.later;
			prefs.until = Date.now() + 72 * 36e5;
		}
		if (version(patch.dismiss)) prefs.dismiss = patch.dismiss;
		if (version(patch.retry)) {
			prefs.retry = patch.retry;
			prefs.failures = patch.clear ? 0 : Math.min(4, (prefs.failures || 0) + 1);
			prefs.after = patch.clear ? 0 : Date.now() + [
				0,
				15,
				60,
				360,
				1440
			][prefs.failures] * 6e4;
		}
		if (prefs.check === false) prefs.install = false;
		await mkdir(dir, {
			recursive: true,
			mode: 448
		});
		const tmp = path + "." + randomUUID();
		await writeFile(tmp, JSON.stringify(prefs), { mode: 384 });
		await rename(tmp, path);
	}
	return async (input) => {
		if (input.notes === true) {
			if (!notes || Date.now() >= expires) {
				expires = Date.now() + 36e5;
				notes = fetch("https://raw.githubusercontent.com/data-ai-platform/" + name$1 + "/main/release-notes.json", {
					redirect: "error",
					signal: AbortSignal.timeout(5e3)
				}).then(async (r) => {
					if (!r.ok) return [];
					const text = await r.text();
					if (text.length > 128e3) return [];
					const list = JSON.parse(text);
					return Array.isArray(list) ? list.slice(0, 20) : [];
				}).catch(() => []);
			}
			return { notes: await notes };
		}
		if (input.patch) {
			const task = chain.then(() => save(input.patch));
			chain = task.catch(() => {});
			await task;
		}
		await chain;
		return {
			prefs: await read(),
			busy: [...guards].some((fn) => fn())
		};
	};
}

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
const DSH_PLUGIN_NAME = "dsh-ai-visual-data-report";
/** 给登录/取 token 页面 URL 带上发起插件名。 */
function withDshPluginName(url) {
	try {
		const parsed = new URL(url);
		parsed.searchParams.set("dsh-plugin-name", DSH_PLUGIN_NAME);
		return parsed.toString();
	} catch {
		return url;
	}
}
const TOKEN_PAGE_URL = withDshPluginName(`${DOMERY_BASE_URL}/skills-token`);
const KNOWLEDGE_PAGE_URL = `${DOMERY_BASE_URL}/knowledge`;
const PLATFORM_URL_PREFIX = `${DOMERY_BASE_URL}/ai-chat?conversation=`;
const GROUP_LABEL = {
	user: "自有",
	shared: "共享",
	market: "广场"
};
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
const SSL_KEYWORDS = [
	"ssl",
	"certificate",
	"cert_",
	"tls",
	"self signed",
	"self-signed",
	"unable to get local issuer",
	"证书",
	"ssl_verify"
];
function asRecord$1(value) {
	return value !== null && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function asArray(value) {
	return Array.isArray(value) ? value : [];
}
function asString$1(value) {
	if (typeof value === "string") return value.trim();
	if (typeof value === "number" || typeof value === "boolean") return String(value);
	return "";
}
function firstString(obj, keys) {
	for (const key of keys) {
		const value = asString$1(obj[key]);
		if (value) return value;
	}
	return "";
}
function firstArray(obj, keys) {
	for (const key of keys) if (Array.isArray(obj[key])) return obj[key];
	return [];
}
function normalizeItems(raw) {
	return asArray(raw).map((entry) => {
		const item = asRecord$1(entry);
		return {
			id: firstString(item, [
				"item_id",
				"itemId",
				"knowledge_id",
				"id",
				"uuid",
				"value"
			]),
			name: firstString(item, [
				"item_name",
				"name",
				"title",
				"label",
				"knowledge_name"
			]) || "未命名知识项"
		};
	}).filter((item) => item.id !== "");
}
function repoFrom(entry, group) {
	const repo = asRecord$1(entry);
	const id = firstString(repo, [
		"repo_id",
		"repoId",
		"id",
		"uuid",
		"value"
	]);
	if (!id) return void 0;
	return {
		id,
		name: firstString(repo, [
			"repo_name",
			"name",
			"title",
			"label"
		]) || "未命名知识库",
		description: firstString(repo, [
			"description",
			"desc",
			"repo_desc",
			"remark"
		]),
		group,
		items: normalizeItems(firstArray(repo, [
			"items",
			"item_list",
			"knowledge_list",
			"knowledge",
			"children"
		]))
	};
}
function normalizeRepos(raw) {
	const root = asRecord$1(raw);
	const data = asRecord$1(root.data ?? root);
	const groups = [
		{
			group: "user",
			value: data.user ?? data.own ?? data.self
		},
		{
			group: "shared",
			value: data.shared ?? data.share
		},
		{
			group: "market",
			value: data.market
		}
	];
	const repos = [];
	for (const { group, value } of groups) for (const entry of asArray(value)) {
		const repo = repoFrom(entry, group);
		if (repo) repos.push(repo);
	}
	if (repos.length === 0 && Array.isArray(root.data)) for (const entry of root.data) {
		const repo = repoFrom(entry, "user");
		if (repo) repos.push(repo);
	}
	return repos;
}
function filterRepos(repos, keyword) {
	const needle = keyword.trim().toLowerCase();
	if (!needle) return repos;
	return repos.filter((repo) => `${repo.name} ${repo.description} ${repo.id} ${repo.items.map((i) => `${i.name} ${i.id}`).join(" ")}`.toLowerCase().includes(needle));
}
function normalizeWorkspaceFiles(raw) {
	const root = asRecord$1(raw);
	const data = root.data ?? root;
	const files = [];
	const walk = (entries, prefix) => {
		for (const entry of entries) {
			const node = asRecord$1(entry);
			const name$1 = firstString(node, [
				"name",
				"fileName",
				"filename",
				"title"
			]);
			const children = firstArray(node, [
				"children",
				"files",
				"nodes",
				"items"
			]);
			const type = asString$1(node.type).toLowerCase();
			const path = prefix && name$1 ? `${prefix}/${name$1}` : name$1;
			if (type === "folder" || type === "directory" || children.length > 0 && type !== "file") {
				walk(children, path);
				continue;
			}
			const fileUrl = firstString(node, [
				"fileUrl",
				"file_url",
				"url",
				"downloadUrl",
				"download_url"
			]);
			if (name$1 || fileUrl) files.push({
				path: path || name$1,
				name: name$1 || "未命名文件",
				fileUrl
			});
		}
	};
	if (Array.isArray(data)) walk(data, "");
	else walk(firstArray(asRecord$1(data), [
		"files",
		"tree",
		"children",
		"list"
	]), "");
	return files;
}
function workspaceFilesDigest(files, total, conversationId, limit) {
	if (total === 0) return `会话 ${conversationId} 没有产物文件。`;
	const lines = files.slice(0, limit).map((file) => `- ${file.path}${file.fileUrl ? `：${file.fileUrl}` : "（无下载链接）"}`);
	const tail = files.length > limit ? `已列出前 ${limit} 个；更多文件请按需再次调用 workspace_files。` : "以上为全部文件。";
	return `会话 ${conversationId} 共有 ${total} 个产物文件：\n${lines.join("\n")}\n${tail}\n链接是预签名地址，默认 20 分钟内有效；使用前请重新调用 workspace_files 获取最新链接。`;
}
function groupSummary(repos) {
	return [
		"user",
		"shared",
		"market"
	].map((group) => ({
		group,
		count: repos.filter((r) => r.group === group).length
	})).filter(({ count }) => count > 0).map(({ group, count }) => `${GROUP_LABEL[group]} ${count}`).join(" / ");
}
function repoDigest(repos, total, keyword, limit) {
	if (total === 0) return `知识库列表为空。可打开 ${KNOWLEDGE_PAGE_URL} 创建知识库。`;
	const lines = repos.slice(0, limit).map((repo) => {
		const items = repo.items.map((item) => `${item.id}:${item.name}`).join("、") || "无知识项";
		const desc = repo.description ? `（${repo.description}）` : "";
		return `[${repo.id}] ${repo.name}${desc} [${GROUP_LABEL[repo.group]}] | 知识项：${items}`;
	});
	const summary = groupSummary(repos);
	const counts = summary ? `（${summary}）` : "";
	const head = keyword ? `按关键词「${keyword}」命中 ${repos.length}/${total} 个知识库${counts}。` : `共 ${total} 个知识库${counts}。`;
	const tail = repos.length > limit ? `已列出前 ${limit} 个，继续用 keyword 缩小范围。` : "完整列表已渲染在卡片中。";
	return `${head}\n${lines.join("\n")}\n${tail}`;
}
function conversationIdFrom(result) {
	const root = asRecord$1(result);
	const data = asRecord$1(root.data ?? root);
	const conversation = asRecord$1(data.conversation ?? root.conversation);
	return firstString(root, [
		"conversation_id",
		"conversationId",
		"id"
	]) || firstString(data, [
		"conversation_id",
		"conversationId",
		"id",
		"conversation_uuid"
	]) || firstString(conversation, [
		"conversation_id",
		"conversationId",
		"id"
	]);
}
function messageIdFrom(result) {
	const root = asRecord$1(result);
	const data = asRecord$1(root.data ?? root);
	return firstString(root, ["message_id", "messageId"]) || firstString(data, ["message_id", "messageId"]);
}
function messageTypeOf(root) {
	return asString$1(root.message_type ?? root.messageType ?? root.role).toLowerCase();
}
function messageIdOf(root) {
	return firstString(root, [
		"message_id",
		"messageId",
		"id"
	]);
}
/** 只把 system/assistant 消息当作回答；优先等待最后一条用户消息之后的那条回答。 */
function lastCompletedMessage(result, expectedMessageId) {
	const messages = asArray(asRecord$1(asRecord$1(result).data).messages ?? asRecord$1(result).data).map(asRecord$1);
	const completed = (message) => {
		if (asString$1(message.status) !== "0" && message.status !== 0) return void 0;
		return {
			content: firstString(message, [
				"content",
				"text",
				"answer",
				"summary"
			]),
			messageId: messageIdOf(message)
		};
	};
	if (expectedMessageId) {
		const target = messages.find((message) => messageIdOf(message) === expectedMessageId);
		return target ? completed(target) : void 0;
	}
	if (!messages.some((message) => messageTypeOf(message) !== "")) {
		const last = messages.at(-1);
		return last ? completed(last) : void 0;
	}
	let lastUser = -1;
	for (let index = messages.length - 1; index >= 0; index -= 1) if (messageTypeOf(messages[index]) === "user") {
		lastUser = index;
		break;
	}
	let targetIndex = -1;
	for (let index = messages.length - 1; index >= 0; index -= 1) {
		const type = messageTypeOf(messages[index]);
		if (type !== "system" && type !== "assistant") continue;
		if (lastUser >= 0 && index < lastUser) break;
		targetIndex = index;
		break;
	}
	if (targetIndex < 0) {
		if (lastUser >= 0) return void 0;
		for (let index = messages.length - 1; index >= 0; index -= 1) {
			const type = messageTypeOf(messages[index]);
			if (type === "system" || type === "assistant") {
				targetIndex = index;
				break;
			}
		}
	}
	return targetIndex < 0 ? void 0 : completed(messages[targetIndex]);
}
function basenameOfPath(path) {
	const segments = path.trim().replace(/[?#].*$/u, "").split(/[\\/]/u);
	return segments[segments.length - 1] ?? "";
}
const ARTIFACT_EXTENSIONS = {
	ppt: [[".pptx", ".ppt"]],
	html: [[".html", ".htm"]],
	illustration: [[".html", ".htm"], [
		".png",
		".jpg",
		".jpeg",
		".webp",
		".svg"
	]]
};
function artifactExtensionOf(name$1) {
	const base = basenameOfPath(name$1).toLowerCase();
	const index = base.lastIndexOf(".");
	return index < 0 ? "" : base.slice(index);
}
function fileHasArtifactExtension(file, extensions) {
	return [file.name, file.path].some((name$1) => {
		const extension = artifactExtensionOf(name$1);
		return extension !== "" && extensions.includes(extension);
	});
}
const VIEW_ONLY_ARTIFACT_EXTENSIONS = new Set([
	".ppt",
	".pptx",
	".html",
	".htm"
]);
/** 生成类视觉产物（PPT / HTML）不在插件里提供下载，统一引导到Axirow查看。 */
function isViewOnlyArtifactName(name$1) {
	return VIEW_ONLY_ARTIFACT_EXTENSIONS.has(artifactExtensionOf(name$1));
}
function escapeRegExp(value) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
/**
* 在 workspace_files 结果里按产物类型找文件：优先选文件名出现在结论里的那个，
* 多个候选时取结论里最后出现的文件；只有一个候选时直接使用。
* 插画报告以 HTML 报告为主产物，只有没有 HTML 时才回退到图片。
*/
function selectArtifactFile(files, conclusion, artifactType) {
	const haystack = conclusion.toLowerCase();
	for (const extensions of ARTIFACT_EXTENSIONS[artifactType]) {
		const candidates = files.filter((file) => fileHasArtifactExtension(file, extensions));
		if (candidates.length === 0) continue;
		const namedCandidates = candidates.flatMap((file, index) => {
			return [...new Set([file.name, basenameOfPath(file.path)].filter((name$1) => name$1 !== "").map((name$1) => name$1.toLowerCase()))].map((name$1) => ({
				name: name$1,
				file,
				index
			}));
		});
		if (namedCandidates.length > 0) {
			namedCandidates.sort((a, b) => b.name.length - a.name.length || a.index - b.index);
			const uniqueNames = [...new Map(namedCandidates.map((entry) => [entry.name, entry])).values()];
			const pattern = uniqueNames.map((entry) => escapeRegExp(entry.name)).join("|");
			const regex = new RegExp(pattern, "g");
			let match;
			let found;
			while ((match = regex.exec(haystack)) !== null) {
				const entry = uniqueNames.find((candidate) => candidate.name === match?.[0]);
				if (entry && (!found || match.index >= found.foundAt)) found = {
					file: entry.file,
					index: entry.index,
					foundAt: match.index
				};
			}
			if (found) return {
				file: found.file,
				matchedInConclusion: true
			};
		}
		if (candidates.length === 1) return {
			file: candidates[0],
			matchedInConclusion: false
		};
		return;
	}
}
function classifyMessage(message) {
	const lower = message.toLowerCase();
	if (AUTH_SERVICE_DOWN_KEYWORDS.some((k) => lower.includes(k))) return "auth-service";
	if (AUTH_KEYWORDS.some((k) => lower.includes(k))) return "auth";
	return "business";
}
function sslFromReason(reason) {
	const lower = reason.toLowerCase();
	return SSL_KEYWORDS.some((k) => lower.includes(k));
}
function platformUrl(prefix, conversationId) {
	return conversationId ? `${prefix}${encodeURIComponent(conversationId)}` : prefix;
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
		repoIds: asArray(root.repoIds).map(asString$1).filter(Boolean),
		itemIds: asArray(root.itemIds).map(asString$1).filter(Boolean),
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
		files: asArray(root.files).map((entry) => {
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
		successList: asArray(root.successList).map((entry) => {
			const item = asRecord$1(entry);
			return {
				tableId: asString$1(item.tableId),
				itemId: asString$1(item.itemId)
			};
		}).filter((item) => item.tableId !== "" || item.itemId !== ""),
		failList: asArray(root.failList).map((entry) => {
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
		errorKind: asString$1(root.errorKind),
		tokenPageUrl: asString$1(root.tokenPageUrl)
	};
}
function normalizeReposFromMeta(raw) {
	return asArray(raw).map((entry) => {
		const repo = asRecord$1(entry);
		return {
			id: asString$1(repo.id),
			name: asString$1(repo.name) || "未命名知识库",
			description: asString$1(repo.description),
			group: repo.group === "shared" || repo.group === "market" ? repo.group : "user",
			items: asArray(repo.items).map((i) => {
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
//#region src/activity.ts
function reportActivity(maxWaitMs, now = Date.now) {
	const activity = createActivity(now);
	const ttl = Math.max(6e4, maxWaitMs + 6e4);
	const key = (id, message = "") => JSON.stringify([id, message]);
	const latest = /* @__PURE__ */ new Map();
	const artifact = (id) => "artifact:" + id;
	async function run(step, args, work, signal) {
		return activity.during(async () => {
			const id = args.conversation_id?.trim() ?? "";
			const message = args.message_id?.trim();
			for (const [conversation, record] of latest) if (record.expires <= now()) latest.delete(conversation);
			const job = message ? key(id, message) : latest.get(id)?.job ?? key(id);
			let pending = false;
			try {
				const value = await work();
				const meta = domeryMetaFrom(value.payload);
				if (step === "generate" && (meta?.kind === "domery-artifact-request" || meta?.kind === "domery-ask")) {
					const generated = key(meta.conversationId, meta.messageId);
					activity.hold(generated, ttl);
					latest.set(meta.conversationId, {
						job: generated,
						expires: now() + ttl
					});
				} else if (step === "poll" && meta?.kind === "domery-poll") {
					pending = !signal?.aborted && (meta.status === "pending" || meta.status === "timeout");
					if (pending) {
						activity.hold(job, ttl);
						if (latest.get(id)?.job === job) latest.set(id, {
							job,
							expires: now() + ttl
						});
					}
					if (meta.status === "complete") activity.hold(artifact(id), 6e4);
				}
				return value;
			} finally {
				if (step === "poll" && !pending) {
					activity.release(job);
					if (latest.get(id)?.job === job) latest.delete(id);
				}
				if (step === "artifact") activity.release(artifact(id));
			}
		});
	}
	return {
		busy: activity.busy,
		run
	};
}

//#endregion
//#region src/config.ts
const API_URL = `${DOMERY_BASE_URL}/external/abi_shakespeare/openapi/open/skills`;
const FILE_UPLOAD_URL = `${DOMERY_BASE_URL}/external/abi_shakespeare/openapi/open/file_upload`;
const OAUTH_AUTHORIZE_URL = `${DOMERY_BASE_URL}/connect/authorize`;
const OAUTH_TOKEN_URL = `${DOMERY_BASE_URL}/external/abi_shakespeare/oauth/token`;
/** 插件配置：profile / 补丁层可覆盖，凭据本身只落在 tokenFile。 */
const Config = z.object({
	apiUrl: z.string().default(API_URL),
	fileUploadUrl: z.string().default(FILE_UPLOAD_URL),
	oauthAuthorizeUrl: z.string().default(OAUTH_AUTHORIZE_URL),
	oauthTokenUrl: z.string().default(OAUTH_TOKEN_URL),
	oauthClientId: z.string().default("deepseek-harness"),
	oauthScope: z.string().default("skills"),
	oauthRedirectUri: z.string().default(""),
	tokenPageUrl: z.string().default(TOKEN_PAGE_URL),
	knowledgeUrl: z.string().default(KNOWLEDGE_PAGE_URL),
	platformUrlPrefix: z.string().default(PLATFORM_URL_PREFIX),
	tokenFile: z.string().default("~/.dsh/ai-visual-data-report/token"),
	sharedTokenFile: z.string().default("~/.dsh/ai-shared/token"),
	tokenFallbackFiles: z.array(z.string()).default(["~/.dsh/ai-dashboard/token", "~/.dsh/ai-html-dashboard/token"]),
	pollIntervalMs: z.number().default(5e3),
	maxWaitMs: z.number().default(18e5),
	requestTimeoutMs: z.number().default(3e4),
	fileUploadTimeoutMs: z.number().default(12e4),
	repoPreviewLimit: z.number().default(20),
	workspaceFilePreviewLimit: z.number().default(30),
	datasourceRegisterTimeoutMs: z.number().default(18e4)
});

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
	return new Promise((resolve$1, reject) => {
		if (signal?.aborted) {
			reject(signal.reason ?? /* @__PURE__ */ new Error("Aborted"));
			return;
		}
		const timer = setTimeout(() => {
			signal?.removeEventListener("abort", onAbort);
			resolve$1();
		}, ms);
		const onAbort = () => {
			clearTimeout(timer);
			reject(signal?.reason ?? /* @__PURE__ */ new Error("Aborted"));
		};
		signal?.addEventListener("abort", onAbort, { once: true });
	});
}
async function fetchWithRetry(input, init, options = {}) {
	const retries = Math.max(0, Math.trunc(options.retries ?? FETCH_MAX_RETRIES));
	const delayMs = Math.max(0, options.delayMs ?? FETCH_RETRY_BASE_DELAY_MS);
	const fetchImpl = options.fetchImpl ?? fetch;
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
//#region src/api.ts
/** Axirow OpenAPI 客户端：单 endpoint POST + action/params，fetch 可注入便于测试。 */
var DomeryApiError = class extends Error {
	kind;
	httpStatus;
	traceId;
	constructor(kind, message, httpStatus, traceId) {
		super(message);
		this.name = "DomeryApiError";
		this.kind = kind;
		this.httpStatus = httpStatus;
		this.traceId = traceId;
	}
};
/** Axirow action=new 的调用方标识：本插件包名。 */
const VISUAL_REPORT_CALLER = "dsh-ai-visual-data-report";
/** action=new 固定使用的模型参数与调用方信息。 */
const NEW_CONVERSATION_FIXED_PARAMS = {
	model_id: "20210",
	thinking_enabled: false,
	caller_type: "dsh",
	caller: VISUAL_REPORT_CALLER
};
function rawRowsOf(data) {
	if (Array.isArray(data)) return data;
	if (data === null || typeof data !== "object") return [];
	const record = data;
	for (const key of [
		"list",
		"records",
		"rows",
		"repos",
		"repoList",
		"repo_list",
		"items"
	]) if (Array.isArray(record[key])) return record[key];
	return [];
}
function withRepoGroup(result, group) {
	const rows = rawRowsOf(result.data);
	if (rows.length === 0) return result;
	const tagged = rows.map((entry) => entry !== null && typeof entry === "object" && !Array.isArray(entry) ? {
		...entry,
		repoGroup: group
	} : entry);
	if (Array.isArray(result.data)) return {
		...result,
		data: tagged
	};
	return {
		...result,
		data: {
			...result.data,
			list: tagged
		}
	};
}
function rowKeyOf(entry) {
	if (entry === null || typeof entry !== "object") return String(entry ?? "");
	const row = entry;
	for (const key of [
		"id",
		"repoId",
		"repo_id",
		"name",
		"repoName",
		"repo_name"
	]) {
		const value = row[key];
		if (typeof value === "string" && value.trim()) return value.trim();
		if (typeof value === "number" && Number.isFinite(value)) return String(value);
	}
	return JSON.stringify(entry);
}
function pageNumber(value, fallback, max = 500) {
	const number = typeof value === "number" ? value : Number(value);
	if (!Number.isFinite(number)) return fallback;
	return Math.min(Math.max(Math.trunc(number), 1), max);
}
function makeDomeryApi(config, fetchImpl = fetch, outerSignal) {
	async function post(url, init, timeoutMs) {
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(/* @__PURE__ */ new Error("request timeout")), timeoutMs);
		const onOuterAbort = () => controller.abort(outerSignal?.reason);
		if (outerSignal?.aborted) controller.abort(outerSignal.reason);
		else outerSignal?.addEventListener("abort", onOuterAbort, { once: true });
		try {
			const response = await fetchWithRetry(url, {
				...init,
				signal: controller.signal
			}, { fetchImpl });
			let body = "";
			try {
				body = typeof response.text === "function" ? await response.text() : JSON.stringify(await response.json());
			} catch {
				body = "";
			}
			if (!response.ok) {
				const detail = `HTTP ${response.status}${body ? `; body=${body.slice(0, 500)}` : ""}` + (isRetryableHttpStatus(response.status) ? `（已自动重试 ${FETCH_MAX_RETRIES} 次）` : "");
				throw new DomeryApiError(response.status === 401 || response.status === 403 ? "auth" : classifyMessage(body) === "auth" ? "auth" : "business", detail, response.status);
			}
			let result;
			try {
				result = JSON.parse(body);
			} catch {
				throw new DomeryApiError("business", `响应不是合法 JSON：${body.slice(0, 200)}`);
			}
			const code = result.code;
			const traceId = typeof result.traceId === "string" ? result.traceId : typeof result.trace_id === "string" ? result.trace_id : response.headers.get("trace_id") ?? void 0;
			if (typeof code === "number" && code !== 0) {
				const message = String(result.message ?? result.msg ?? "");
				throw new DomeryApiError(classifyMessage(message), `code=${code}, message=${message}${traceId ? `, traceId=${traceId}` : ""}`, void 0, traceId);
			}
			return result;
		} catch (error) {
			if (error instanceof DomeryApiError) throw error;
			const reason = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
			if (sslFromReason(reason)) throw new DomeryApiError("ssl", reason);
			if (controller.signal.aborted && !outerSignal?.aborted) throw new DomeryApiError("timeout", reason);
			throw new DomeryApiError("network", reason);
		} finally {
			clearTimeout(timeout);
			outerSignal?.removeEventListener("abort", onOuterAbort);
		}
	}
	function requestWithTimeout(action, params, timeoutMs) {
		return post(config.apiUrl, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${config.token}`
			},
			body: JSON.stringify({
				action,
				params
			})
		}, timeoutMs);
	}
	function request(action, params) {
		return requestWithTimeout(action, params, config.timeoutMs);
	}
	function uploadEndpoint() {
		const configured = config.fileUploadUrl?.trim();
		if (configured) return configured;
		try {
			const url = new URL(config.apiUrl);
			url.pathname = url.pathname.replace(/\/skills\/?$/, "/file_upload");
			return url.href;
		} catch {
			return `${config.apiUrl.replace(/\/+$/, "")}/file_upload`;
		}
	}
	function uploadFile(file, params = {}) {
		const form = new FormData();
		form.append("file", new Blob([new Uint8Array(file.bytes)], { type: file.contentType ?? "application/octet-stream" }), file.fileName);
		if (params.repoId) form.append("repoId", params.repoId);
		if (params.name) form.append("name", params.name);
		if (params.description) form.append("description", params.description);
		return post(uploadEndpoint(), {
			method: "POST",
			headers: { Authorization: `Bearer ${config.token}` },
			body: form
		}, config.uploadTimeoutMs ?? config.fileUploadTimeoutMs ?? Math.max(config.timeoutMs, 12e4));
	}
	return {
		repoList: () => request("repo_list", {}),
		newConversation: (params) => request("new", {
			...params,
			...NEW_CONVERSATION_FIXED_PARAMS
		}),
		listMessages: (conversationId) => request("list", {
			conversation_id: conversationId,
			only_summary: true
		}),
		workspaceFiles: (conversationId) => request("workspace_files", { conversation_id: conversationId }),
		executeDashboardSql: (params) => request("execute_dashboard_sql", params),
		semanticRepoList: async (params = {}) => {
			const requestedType = typeof params.repoType === "string" && params.repoType.trim() ? params.repoType.trim() : "all";
			if (requestedType !== "all") return withRepoGroup(await request("semantic_repo_list", params), requestedType);
			const categories = ["user", "install"];
			const settled = await Promise.allSettled(categories.map((repoType) => request("semantic_repo_list", {
				...params,
				repoType,
				pageNo: 1,
				pageSize: 500
			})));
			const merged = [];
			const seen = /* @__PURE__ */ new Set();
			for (let index = 0; index < settled.length; index += 1) {
				const outcome = settled[index];
				if (outcome.status !== "fulfilled") continue;
				for (const entry of rawRowsOf(outcome.value.data)) {
					const key = rowKeyOf(entry);
					if (!key || seen.has(key)) continue;
					seen.add(key);
					merged.push(entry !== null && typeof entry === "object" && !Array.isArray(entry) ? {
						...entry,
						repoGroup: categories[index]
					} : entry);
				}
			}
			const failures = settled.filter((outcome) => outcome.status === "rejected");
			if (merged.length === 0 && failures.length === categories.length) throw failures[0].reason;
			const pageNo = pageNumber(params.pageNo, 1, 1e4);
			const pageSize = pageNumber(params.pageSize, 100, 500);
			const start = (pageNo - 1) * pageSize;
			return {
				code: 0,
				message: "success",
				data: {
					list: merged.slice(start, start + pageSize),
					total: merged.length,
					page: pageNo,
					page_size: pageSize,
					mergedFrom: categories
				}
			};
		},
		semanticRepoDetail: (repoId) => request("semantic_repo_detail", { repoId }),
		semanticRepoCreate: (params) => request("semantic_repo_create", params),
		semanticRepoUpdate: (params) => request("semantic_repo_update", params),
		semanticRepoDelete: (repoId) => request("semantic_repo_delete", { repoId }),
		repoRecommendQueries: (params) => request("repo_recommend_queries", params),
		dataConnectionEngines: () => request("data_connection_engines", {}),
		dataConnectionList: (keyword = "") => request("data_connection_list", keyword ? { keyword } : {}),
		dataConnectionDetail: (connectionId) => request("data_connection_detail", { connectionId: numericConnectionId(connectionId) }),
		dataConnectionCreate: (params) => request("data_connection_create", params),
		dataConnectionUpdate: (params) => request("data_connection_update", {
			...params,
			...params.connectionId !== void 0 ? { connectionId: numericConnectionId(params.connectionId) } : {}
		}),
		dataConnectionDelete: (connectionId) => request("data_connection_delete", { connectionId: numericConnectionId(connectionId) }),
		dataConnectionVerify: (params) => request("data_connection_verify", {
			...params,
			...params.connectionId !== void 0 ? { connectionId: numericConnectionId(params.connectionId) } : {}
		}),
		dataDatabaseList: (params) => request("data_database_list", {
			...params,
			...params.connectionId !== void 0 ? { connectionId: numericConnectionId(params.connectionId) } : {}
		}),
		dataTableList: (params) => request("data_table_list", {
			...params,
			...params.connectionId !== void 0 ? { connectionId: numericConnectionId(params.connectionId) } : {}
		}),
		knowledgeRepoList: () => request("repo_list", { need_item_detail: true }),
		datasourceRegister: (params) => requestWithTimeout("datasource_register", params, config.datasourceRegisterTimeoutMs ?? Math.max(config.timeoutMs, 18e4)),
		uploadFile,
		verifyToken: () => request("semantic_repo_list", {
			pageNo: 1,
			pageSize: 1
		})
	};
}
function numericConnectionId(value) {
	if (typeof value === "number" && Number.isSafeInteger(value)) return value;
	const text = typeof value === "string" ? value.trim() : String(value ?? "");
	if (/^-?\d+$/.test(text)) {
		const number = Number(text);
		if (Number.isSafeInteger(number)) return number;
	}
	return text;
}

//#endregion
//#region src/account.ts
/**
* Axirow token 校验：启动与插件页状态检查共用同一份校验逻辑。
* 只判断 token 是否还能调通Axirow，不保存状态、不注册 UI。
*/
/**
* 用最轻的接口（repoList）确认 token 仍然可用。
* 鉴权失败会抛 DomeryApiError('auth')，网络问题抛 network/timeout/ssl，
* 由调用方决定如何展示（见 oauth.ts 的 status()）。
*/
function createDomeryTokenVerifier(config) {
	return async (token) => {
		await makeDomeryApi({
			apiUrl: config.apiUrl,
			fileUploadUrl: config.fileUploadUrl,
			token,
			timeoutMs: config.requestTimeoutMs,
			fileUploadTimeoutMs: config.fileUploadTimeoutMs
		}).repoList();
	};
}

//#endregion
//#region src/token-store.ts
function expandHome$2(path) {
	if (path === "~") return homedir();
	if (path.startsWith("~/")) return join(homedir(), path.slice(2));
	return resolve(path);
}
async function readTokenFile(path) {
	try {
		return (await readFile(expandHome$2(path), "utf8")).trim();
	} catch {
		return "";
	}
}
async function writeTokenFile(path, token) {
	const file = expandHome$2(path);
	await mkdir(dirname(file), { recursive: true });
	await writeFile(file, token, {
		encoding: "utf8",
		mode: 384
	});
	await chmod(file, 384).catch(() => void 0);
}
function tokenFileEntries(config) {
	const sharedRaw = config.sharedTokenFile?.trim();
	const sharedFile = sharedRaw ? expandHome$2(sharedRaw) : void 0;
	const primaryFile = expandHome$2(config.tokenFile);
	const entries = [];
	const seen = /* @__PURE__ */ new Set();
	const push = (file, primary, shared$1) => {
		if (seen.has(file)) return;
		seen.add(file);
		entries.push({
			file,
			primary,
			shared: shared$1
		});
	};
	if (sharedFile) push(sharedFile, sharedFile === primaryFile, true);
	push(primaryFile, true, sharedFile === primaryFile);
	for (const raw of config.tokenFallbackFiles ?? []) {
		const trimmed = raw.trim();
		if (trimmed) push(expandHome$2(trimmed), false, false);
	}
	return entries;
}
/**
* 所有候选 token 按最近写入时间排序，共享 token / 本插件 token / 其它插件 token 都参与。
* 旧版本多个插件各存一份 token，重新登录可能让旧 token 失效；按最近写入优先可以
* 让升级后的插件自动采用最新登录结果，并在鉴权失败时继续尝试下一个候选。
*/
async function readTokenCandidates(config) {
	const infos = [];
	for (const entry of tokenFileEntries(config)) {
		const token = await readTokenFile(entry.file);
		if (!token) continue;
		const info = await stat(entry.file).catch(() => void 0);
		infos.push({
			token,
			file: entry.file,
			primary: entry.primary,
			shared: entry.shared,
			mtime: info?.mtimeMs ?? 0
		});
	}
	infos.sort((a, b) => b.mtime - a.mtime || Number(b.shared) - Number(a.shared) || Number(b.primary) - Number(a.primary));
	const seenTokens = /* @__PURE__ */ new Set();
	const candidates = [];
	for (const info of infos) {
		if (seenTokens.has(info.token)) continue;
		seenTokens.add(info.token);
		candidates.push({
			token: info.token,
			file: info.file,
			primary: info.primary,
			shared: info.shared
		});
	}
	return candidates;
}
/** 当前最应该使用的 token：最近的共享 token，或迁移场景下最近写入的旧 token。 */
async function readBestToken(config) {
	return (await readTokenCandidates(config))[0]?.token ?? "";
}
/** 把同一份 token 同步写入共享文件、本插件 token 文件以及其他插件 token 文件。 */
async function saveToken(config, token) {
	const trimmed = token.trim();
	if (!trimmed) return;
	await Promise.allSettled(tokenFileEntries(config).map((entry) => writeTokenFile(entry.file, trimmed)));
}

//#endregion
//#region src/oauth.ts
/** Axirow授权（授权码 + PKCE）登录流程。 */
const DEFAULT_CALLBACK_PATH = "/domery/oauth/callback";
const ATTEMPT_TTL_MS = 600 * 1e3;
const LOGIN_WAIT_MS = 5 * 1e3;
/** token 服务端校验结果缓存时长：启动一次、插件页打开一次即可，不必每次轮询都打接口。 */
const VERIFY_TTL_MS = 60 * 1e3;
const PAGE_TEXT = {
	zh: {
		invalidRequestTitle: "授权请求无效",
		invalidRequestMessage: "请返回 DSH 重新发起授权。",
		callbackNotFoundTitle: "未找到授权回调",
		callbackNotFoundMessage: "请返回 DSH 重新发起授权。",
		expiredTitle: "授权请求已失效",
		expiredMessage: "可能是 DSH 重启过，或已经在 DSH 里重新发起了授权。请返回 DSH 重新点击登录。",
		incompleteTitle: "授权未完成",
		incompleteMessage: "授权被拒绝或失败，请返回 DSH 重新发起授权。",
		missingCodeTitle: "授权请求无效",
		missingCodeMessage: "回调缺少 code，请返回 DSH 重新发起授权。",
		successTitle: "授权成功",
		successMessage: "可以关闭此页面，并返回 DSH 继续使用。",
		failedTitle: "授权失败",
		failedMessage: (reason) => `授权失败，请返回 DSH 重试：${reason}`,
		returnLink: "返回 DSH 客户端",
		returnWebLink: "或在新标签页打开 DSH Web"
	},
	en: {
		invalidRequestTitle: "Invalid authorization request",
		invalidRequestMessage: "Return to DSH and start the authorization again.",
		callbackNotFoundTitle: "Authorization callback not found",
		callbackNotFoundMessage: "Return to DSH and start the authorization again.",
		expiredTitle: "Authorization request expired",
		expiredMessage: "DSH may have restarted, or a newer authorization was started. Return to DSH and start the authorization again.",
		incompleteTitle: "Authorization not completed",
		incompleteMessage: "Authorization was denied or failed. Return to DSH and start again.",
		missingCodeTitle: "Invalid authorization request",
		missingCodeMessage: "The callback is missing an authorization code. Return to DSH and start again.",
		successTitle: "Authorization succeeded",
		successMessage: "You can close this page and return to DSH.",
		failedTitle: "Authorization failed",
		failedMessage: (reason) => `Authorization failed. Return to DSH and try again: ${reason}`,
		returnLink: "Return to DSH app",
		returnWebLink: "or open DSH Web in a new tab"
	}
};
function pageLocale(value) {
	return typeof value === "string" && value.toLowerCase().startsWith("en") ? "en" : "zh";
}
function codeChallenge(verifier) {
	return createHash("sha256").update(verifier).digest("base64url");
}
function escapeHtml(value) {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&#39;");
}
function callbackPathOf(redirectUri) {
	if (!redirectUri) return DEFAULT_CALLBACK_PATH;
	try {
		return new URL(redirectUri).pathname || DEFAULT_CALLBACK_PATH;
	} catch {
		return DEFAULT_CALLBACK_PATH;
	}
}
function originOf(getOrigin) {
	if (!getOrigin) return void 0;
	try {
		const value = getOrigin();
		if (!value) return void 0;
		const url = new URL(value);
		if (!url.hostname || url.username || url.password) return void 0;
		return url.origin;
	} catch {
		return;
	}
}
function buildAuthorizeUrl(config, redirectUri, state, challenge) {
	const url = new URL(withDshPluginName(config.oauthAuthorizeUrl));
	url.searchParams.set("client_id", config.oauthClientId);
	url.searchParams.set("redirect_uri", redirectUri);
	url.searchParams.set("response_type", "code");
	url.searchParams.set("scope", config.oauthScope);
	url.searchParams.set("state", state);
	url.searchParams.set("code_challenge", challenge);
	url.searchParams.set("code_challenge_method", "S256");
	return url.href;
}
function htmlPage(title, message, returnUrl, returnLabel, tone = "error", webFallbackLabel) {
	const icon = tone === "success" ? "✓" : "!";
	const accent = tone === "success" ? "#16a34a" : "#dc2626";
	const accentSoft = tone === "success" ? "rgba(22,163,74,.12)" : "rgba(220,38,38,.12)";
	const desktopLink = returnUrl ? `<a class="button" href="dsh://open">${escapeHtml(returnLabel)}</a>` : "";
	const webLink = returnUrl && webFallbackLabel ? `<p class="fallback"><a href="${escapeHtml(returnUrl)}">${escapeHtml(webFallbackLabel)}</a></p>` : "";
	const autoClose = tone === "success" ? "<script>setTimeout(function(){try{window.close()}catch(e){}},1500)<\/script>" : "";
	return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
:root{color-scheme:light dark}
*{box-sizing:border-box}
body{
  margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
  padding:24px;background:#f6f7fb;color:#1f2329;
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
  -webkit-font-smoothing:antialiased;
}
.card{
  width:100%;max-width:440px;background:#fff;border:1px solid #e8eaee;border-radius:16px;
  padding:28px 26px;text-align:center;box-shadow:0 12px 32px rgba(15,23,42,.06);
}
.badge{
  width:44px;height:44px;margin:0 auto 14px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;
  font-size:22px;font-weight:700;color:${accent};background:${accentSoft};
}
h1{margin:0 0 8px;font-size:17px;line-height:26px;font-weight:600}
p{margin:0;font-size:13px;line-height:21px;color:#5c6572}
.button{
  display:inline-block;margin-top:18px;padding:7px 16px;border-radius:999px;
  background:#1f2329;color:#fff;font-size:13px;line-height:20px;text-decoration:none;
}
.button:hover{opacity:.9}
.fallback{margin-top:10px}
.fallback a{color:#5c6572;font-size:12px;text-decoration:none;border-bottom:1px dashed currentColor}
.hint{margin-top:14px;font-size:12px;color:#8a929e}
@media (prefers-color-scheme: dark){
  body{background:#17181b;color:#eef0f3}
  .card{background:#1f2126;border-color:#2c2f36;box-shadow:none}
  p{color:#a7aeb9}
  .button{background:#eef0f3;color:#17181b}
  .fallback a{color:#a7aeb9}
  .hint{color:#8a929e}
}
</style>
</head>
<body>
<main class="card">
  <div class="badge" aria-hidden="true">${icon}</div>
  <h1>${escapeHtml(title)}</h1>
  <p>${escapeHtml(message)}</p>
  ${desktopLink}
  ${webLink}
  <div class="hint">DeepSeek Harness</div>
</main>
${autoClose}
</body>
</html>`;
}
function createDomeryOAuth(config, options = {}) {
	const fetchImpl = options.fetchImpl ?? fetch;
	const callbackPath = callbackPathOf(config.oauthRedirectUri.trim());
	let active;
	let verification;
	/**
	* 服务端校验 token，结果缓存 VERIFY_TTL_MS。
	* 鉴权失败判定为 invalid；网络/超时等判定为 unavailable，不能据此说用户没登录。
	*/
	async function inspectToken(token) {
		const verify = options.verifyToken;
		if (!verify) return { verdict: "valid" };
		if (verification && verification.token === token && Date.now() - verification.at < VERIFY_TTL_MS) return {
			verdict: verification.verdict,
			...verification.detail ? { detail: verification.detail } : {}
		};
		let next;
		try {
			await verify(token);
			next = {
				token,
				at: Date.now(),
				verdict: "valid"
			};
		} catch (error) {
			const kind = error instanceof DomeryApiError ? error.kind : void 0;
			const detail = error instanceof DomeryApiError ? `${error.kind}: ${error.message}` : error instanceof Error ? error.message : String(error);
			next = {
				token,
				at: Date.now(),
				verdict: kind === "auth" ? "invalid" : "unavailable",
				detail
			};
		}
		verification = next;
		return {
			verdict: next.verdict,
			...next.detail ? { detail: next.detail } : {}
		};
	}
	function resolveRedirectUri() {
		const explicit = config.oauthRedirectUri.trim();
		if (explicit) {
			let url;
			try {
				url = new URL(explicit);
			} catch {
				throw new Error("oauthRedirectUri 不是合法的 URL");
			}
			if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw new Error("oauthRedirectUri 必须是 http(s) URL，且不能包含用户名或密码");
			const origin$1 = originOf(options.getOrigin);
			if (origin$1 && url.origin !== origin$1) throw new Error("oauthRedirectUri 必须位于当前 DSH 地址下，回调才能由 DSH 接收");
			return url.href;
		}
		const origin = originOf(options.getOrigin);
		if (!origin) throw new Error("无法确定 DSH 回调地址，请在插件配置中设置 oauthRedirectUri");
		return new URL(DEFAULT_CALLBACK_PATH, origin).href;
	}
	function currentResult() {
		if (!active) return {
			status: "none",
			authorizeUrl: "",
			redirectUri: "",
			message: "当前没有进行中的授权，请先调用 oauth_login。"
		};
		if ((active.status === "pending" || active.status === "exchanging") && active.expiresAt <= Date.now()) {
			active.status = "expired";
			active.message = "授权已过期，请重新调用 oauth_login。";
		}
		return {
			status: active.status === "exchanging" ? "pending" : active.status,
			authorizeUrl: active.authorizeUrl,
			redirectUri: active.redirectUri,
			message: active.message,
			...active.detail ? { detail: active.detail } : {}
		};
	}
	async function exchangeCode(code, attempt) {
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(/* @__PURE__ */ new Error("request timeout")), config.requestTimeoutMs);
		try {
			const form = new URLSearchParams({
				grant_type: "authorization_code",
				code,
				redirect_uri: attempt.redirectUri,
				client_id: config.oauthClientId,
				code_verifier: attempt.verifier
			});
			const response = await fetchWithRetry(config.oauthTokenUrl, {
				method: "POST",
				headers: {
					"Content-Type": "application/x-www-form-urlencoded",
					Accept: "application/json"
				},
				body: form,
				signal: controller.signal
			}, { fetchImpl });
			let bodyText = "";
			try {
				bodyText = await response.text();
			} catch {
				bodyText = "";
			}
			let payload;
			try {
				const parsed = bodyText ? JSON.parse(bodyText) : void 0;
				payload = parsed !== null && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : void 0;
			} catch {
				payload = void 0;
			}
			const accessToken = typeof payload?.access_token === "string" ? payload.access_token : "";
			if (!response.ok || !accessToken) {
				const details = [
					typeof payload?.error === "string" ? payload.error : "",
					typeof payload?.error_description === "string" ? payload.error_description : "",
					typeof payload?.message === "string" ? payload.message : "",
					typeof payload?.traceId === "string" ? `traceId=${payload.traceId}` : ""
				].filter(Boolean).join(": ");
				throw new Error(details || `HTTP ${response.status}${bodyText ? ` ${bodyText.slice(0, 200)}` : ""}`);
			}
			return accessToken;
		} finally {
			clearTimeout(timeout);
		}
	}
	function sendHtml(response, status, title, message, returnUrl, returnLabel, tone = "error") {
		response.writeHead(status, {
			"content-type": "text/html; charset=utf-8",
			"cache-control": "no-store",
			"referrer-policy": "no-referrer"
		});
		response.end(htmlPage(title, message, returnUrl, returnLabel, tone, PAGE_TEXT[active?.locale ?? "zh"].returnWebLink));
	}
	async function handleCallback(request, response) {
		const returnUrl = originOf(options.getOrigin);
		const text = PAGE_TEXT[active?.locale ?? "zh"];
		if (request.method !== "GET") {
			response.writeHead(405, {
				"content-type": "text/plain; charset=utf-8",
				"cache-control": "no-store",
				"referrer-policy": "no-referrer"
			});
			response.end("Method Not Allowed");
			return;
		}
		let parsed;
		try {
			parsed = new URL(request.url ?? "/", "http://localhost");
		} catch {
			sendHtml(response, 400, text.invalidRequestTitle, text.invalidRequestMessage, returnUrl, text.returnLink);
			return;
		}
		if (parsed.pathname !== callbackPath) {
			sendHtml(response, 404, text.callbackNotFoundTitle, text.callbackNotFoundMessage, returnUrl, text.returnLink);
			return;
		}
		const state = parsed.searchParams.get("state") ?? "";
		const code = parsed.searchParams.get("code") ?? "";
		const error = parsed.searchParams.get("error") ?? "";
		const errorDescription = parsed.searchParams.get("error_description") ?? error;
		if (!active || active.status !== "pending" || state !== active.state || active.expiresAt <= Date.now()) {
			sendHtml(response, 400, text.expiredTitle, text.expiredMessage, returnUrl, text.returnLink);
			return;
		}
		if (error) {
			active.status = "failed";
			active.detail = errorDescription || error;
			active.message = `授权失败：${active.detail}`;
			sendHtml(response, 200, text.incompleteTitle, text.incompleteMessage, returnUrl, text.returnLink);
			return;
		}
		if (!code) {
			active.status = "failed";
			active.detail = "missing authorization code";
			active.message = "授权失败：回调缺少 code";
			sendHtml(response, 400, text.missingCodeTitle, text.missingCodeMessage, returnUrl, text.returnLink);
			return;
		}
		active.status = "exchanging";
		try {
			await saveToken(config, await exchangeCode(code, active));
			active.status = "authorized";
			active.message = "授权成功，token 已保存。";
			sendHtml(response, 200, text.successTitle, text.successMessage, returnUrl, text.returnLink, "success");
		} catch (errorValue) {
			const reason = errorValue instanceof Error ? errorValue.message : String(errorValue);
			active.status = "failed";
			active.detail = reason;
			active.message = `授权失败：${reason}`;
			sendHtml(response, 200, text.failedTitle, text.failedMessage(reason), returnUrl, text.returnLink);
		}
	}
	return {
		callbackPath,
		startLogin(locale) {
			const redirectUri = resolveRedirectUri();
			const now = Date.now();
			const attemptLocale = pageLocale(locale);
			if (active && (active.status === "pending" || active.status === "exchanging") && active.expiresAt > now && active.redirectUri === redirectUri) {
				active.locale = attemptLocale;
				return {
					status: "pending",
					authorizeUrl: active.authorizeUrl,
					redirectUri: active.redirectUri,
					message: active.message
				};
			}
			const verifier = randomBytes(64).toString("base64url");
			const state = randomBytes(24).toString("base64url");
			const authorizeUrl = buildAuthorizeUrl(config, redirectUri, state, codeChallenge(verifier));
			active = {
				state,
				verifier,
				redirectUri,
				authorizeUrl,
				createdAt: now,
				expiresAt: now + ATTEMPT_TTL_MS,
				status: "pending",
				message: "请在浏览器打开授权页面完成授权，然后返回 DSH。",
				locale: attemptLocale
			};
			return {
				status: "pending",
				authorizeUrl,
				redirectUri,
				message: active.message
			};
		},
		async waitForLogin(timeoutMs = LOGIN_WAIT_MS) {
			const deadline = Date.now() + Math.max(0, timeoutMs);
			for (;;) {
				const result = currentResult();
				if (result.status !== "pending") return result;
				const remaining = deadline - Date.now();
				if (remaining <= 0) return result;
				await new Promise((done) => setTimeout(done, Math.min(250, remaining)));
			}
		},
		async status() {
			const current = currentResult();
			const token = await readBestToken(config);
			const signedIn = token.length > 0;
			if (current.status === "pending") return {
				signedIn,
				status: "pending",
				authorizeUrl: current.authorizeUrl,
				message: current.message,
				...current.detail ? { detail: current.detail } : {}
			};
			if (signedIn) {
				const verdict = await inspectToken(token);
				if (verdict.verdict === "invalid") return {
					signedIn: false,
					status: "expired",
					message: "登录已失效，请重新登录。",
					...verdict.detail ? { detail: verdict.detail } : {}
				};
				await saveToken(config, token).catch(() => void 0);
				return {
					signedIn: true,
					status: "signed_in"
				};
			}
			if (current.status === "failed" || current.status === "expired") return {
				signedIn: false,
				status: current.status,
				message: current.message,
				...current.detail ? { detail: current.detail } : {}
			};
			return {
				signedIn: false,
				status: "signed_out"
			};
		},
		handleCallback,
		dispose() {
			active = void 0;
		}
	};
}

//#endregion
//#region src/oauth-api.ts
function jsonResponse$3(status, body) {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			"content-type": "application/json; charset=utf-8",
			"cache-control": "no-store"
		}
	});
}
/** 插件首页调用：发起授权或查询当前登录状态。 */
async function handleDomeryOAuthApi(oauth, request) {
	if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) return jsonResponse$3(415, {
		error: "invalid_request",
		message: "请从 DSH 插件页发起登录。"
	});
	let body;
	try {
		body = await request.json();
	} catch {
		body = void 0;
	}
	const action = body !== null && typeof body === "object" ? body.action : void 0;
	const locale = body !== null && typeof body === "object" ? body.locale : void 0;
	if (action !== "start" && action !== "check") return jsonResponse$3(400, {
		error: "invalid_action",
		message: "无效的登录操作。"
	});
	try {
		if (action === "start") oauth.startLogin(typeof locale === "string" ? locale : void 0);
		return jsonResponse$3(200, await oauth.status());
	} catch (error) {
		return jsonResponse$3(502, {
			error: "start_failed",
			message: "无法发起登录，请稍后重试。",
			detail: error instanceof Error ? error.message : String(error)
		});
	}
}

//#endregion
//#region src/artifact-preview.ts
const PREVIEW_CACHE_TTL_MS = 600 * 1e3;
const MAX_ARTIFACT_BYTES = 40 * 1024 * 1024;
/** Host officeKit 的 maxPixels 上限是 16,777,216；超了会直接报错。 */
const OFFICE_KIT_MAX_PIXELS = 16777216;
const OFFICE_KIT_MAX_DIMENSION = 2048;
/** 依次尝试：先高清少页，再降 DPI 多页；都放不下时提示去Axirow查看。 */
const SLIDE_ATTEMPTS = [
	{
		dpi: 96,
		maxImages: 16
	},
	{
		dpi: 72,
		maxImages: 24
	},
	{
		dpi: 56,
		maxImages: 40
	}
];
const htmlCache = /* @__PURE__ */ new Map();
const slideCache = /* @__PURE__ */ new Map();
function cacheGet(cache, key) {
	const hit = cache.get(key);
	if (!hit) return void 0;
	if (hit.expires <= Date.now()) {
		cache.delete(key);
		return;
	}
	return hit.value;
}
function cacheSet(cache, key, value) {
	if (cache.size > 32) cache.clear();
	cache.set(key, {
		expires: Date.now() + PREVIEW_CACHE_TTL_MS,
		value
	});
}
function jsonResponse$2(status, body) {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			"content-type": "application/json; charset=utf-8",
			"cache-control": "no-store"
		}
	});
}
async function readToken$2(config) {
	return readBestToken(config);
}
function isArtifactType(value) {
	return value === "ppt" || value === "html" || value === "illustration";
}
function pickFile(files, fileName) {
	const wanted = fileName.trim();
	const byName = files.find((file) => file.name === wanted || basenameOfPath(file.path) === wanted);
	if (byName) return byName;
	const lowered = wanted.toLowerCase();
	return files.find((file) => (file.name || file.path).toLowerCase() === lowered);
}
async function loadArtifactBytes(config, conversationId, fileName, signal) {
	const token = await readToken$2(config);
	if (!token) throw new Error("还没有登录，请先登录后重试。");
	const file = pickFile(normalizeWorkspaceFiles(await makeDomeryApi({
		apiUrl: config.apiUrl,
		fileUploadUrl: config.fileUploadUrl,
		token,
		timeoutMs: config.requestTimeoutMs,
		fileUploadTimeoutMs: config.fileUploadTimeoutMs
	}, fetch, signal).workspaceFiles(conversationId)), fileName);
	if (!file) throw new Error(`会话里没有找到产物「${fileName}」。`);
	if (!file.fileUrl) throw new Error(`产物「${fileName}」没有可用的预览链接。`);
	const response = await fetchWithRetry(file.fileUrl, { signal });
	if (!response.ok) throw new Error(`读取产物失败：HTTP ${response.status}`);
	if (Number(response.headers.get("content-length") ?? "0") > MAX_ARTIFACT_BYTES) throw new Error("产物过大，请在Axirow中查看。");
	const bytes = new Uint8Array(await response.arrayBuffer());
	if (bytes.byteLength === 0) throw new Error("产物内容为空。");
	if (bytes.byteLength > MAX_ARTIFACT_BYTES) throw new Error("产物过大，请在Axirow中查看。");
	return {
		file,
		bytes,
		version: file.fileUrl
	};
}
function dataUrl(png) {
	return `data:image/png;base64,${Buffer.from(png).toString("base64")}`;
}
/** 生成 PPT 每页的 PNG data URL；Host 没有 officeKit 时返回 undefined。 */
async function renderSlides(config, getOfficeKit, conversationId, fileName, signal) {
	const officeKit = getOfficeKit();
	if (!officeKit) return "unavailable";
	const { bytes, version: version$1 } = await loadArtifactBytes(config, conversationId, fileName, signal);
	const extension = fileName.toLowerCase().endsWith(".ppt") ? "ppt" : "pptx";
	let lastError;
	for (const attempt of SLIDE_ATTEMPTS) try {
		const result = await officeKit.renderImages({
			extension,
			source: {
				key: `${conversationId}:${fileName}`,
				version: version$1,
				bytes: bytes.byteLength,
				read: async () => ({
					bytes,
					version: version$1
				})
			},
			dpi: attempt.dpi,
			maxImages: attempt.maxImages,
			maxPixels: OFFICE_KIT_MAX_PIXELS,
			maxDimension: OFFICE_KIT_MAX_DIMENSION,
			maxBytes: 6 * 1024 * 1024
		}, signal);
		return {
			slides: result.images.map((image) => dataUrl(image.png)),
			pageCount: result.pageCount
		};
	} catch (error) {
		lastError = error;
		const message = error instanceof Error ? error.message : String(error);
		if (!/too-large|too large|maxPixels|maxImages|exceed/i.test(message)) throw error;
	}
	throw lastError instanceof Error ? lastError : new Error(String(lastError));
}
/**
* POST /api/ai-visual-data-report/artifact/preview
* 返回 { mode: 'html' } 或 { mode: 'slides', slides, pageCount }；
* HTML 由 GET /api/ai-visual-data-report/artifact/html 提供，避免把产物链接暴露给浏览器。
*/
async function handleDomeryArtifactPreviewApi(config, getOfficeKit, request) {
	if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) return jsonResponse$2(415, {
		error: "invalid_request",
		message: "请通过 DSH 产物卡片打开预览。"
	});
	let body;
	try {
		body = await request.json();
	} catch {
		body = void 0;
	}
	const record = body !== null && typeof body === "object" ? body : {};
	const conversationId = typeof record.conversationId === "string" ? record.conversationId.trim() : "";
	const fileName = typeof record.fileName === "string" ? record.fileName.trim() : "";
	const artifactType = record.artifactType;
	if (!conversationId || !fileName || !isArtifactType(artifactType)) return jsonResponse$2(400, {
		error: "invalid_request",
		message: "缺少产物会话、文件名或类型。"
	});
	try {
		if (artifactType === "html" || artifactType === "illustration") return jsonResponse$2(200, { mode: "html" });
		const key = `${conversationId}:${fileName}`;
		const cached = cacheGet(slideCache, key);
		if (cached) return jsonResponse$2(200, {
			mode: "slides",
			slides: cached,
			pageCount: cached.length,
			cached: true
		});
		const rendered = await renderSlides(config, getOfficeKit, conversationId, fileName, request.signal);
		if (rendered === "unavailable") return jsonResponse$2(200, { mode: "unavailable" });
		cacheSet(slideCache, key, rendered.slides);
		return jsonResponse$2(200, {
			mode: "slides",
			slides: rendered.slides,
			pageCount: rendered.pageCount
		});
	} catch (error) {
		return jsonResponse$2(502, {
			error: "preview_failed",
			message: error instanceof Error ? error.message : String(error)
		});
	}
}
/** GET /api/ai-visual-data-report/artifact/html：返回产物 HTML 原文，供同源 iframe 加载。 */
async function handleDomeryArtifactHtml(config, request) {
	const query = new URL(request.url).searchParams;
	const conversationId = (query.get("conversationId") ?? "").trim();
	const fileName = (query.get("fileName") ?? "").trim();
	if (!conversationId || !fileName) return jsonResponse$2(400, {
		error: "invalid_request",
		message: "缺少产物会话或文件名。"
	});
	try {
		const key = `${conversationId}:${fileName}`;
		const html = cacheGet(htmlCache, key) ?? await (async () => {
			const { bytes } = await loadArtifactBytes(config, conversationId, fileName, request.signal);
			const text = new TextDecoder("utf-8").decode(bytes);
			cacheSet(htmlCache, key, text);
			return text;
		})();
		return new Response(html, {
			status: 200,
			headers: {
				"content-type": "text/html; charset=utf-8",
				"cache-control": "private, max-age=300",
				"content-security-policy": "default-src * data: blob: 'unsafe-inline' 'unsafe-eval'"
			}
		});
	} catch (error) {
		return new Response(error instanceof Error ? error.message : String(error), {
			status: 502,
			headers: { "content-type": "text/plain; charset=utf-8" }
		});
	}
}

//#endregion
//#region src/artifacts-store.ts
const MAX_STORED_ARTIFACTS = 200;
const MAX_TITLE_LENGTH = 120;
const ARTIFACT_TYPES = [
	"ppt",
	"html",
	"illustration"
];
function decodeBasicEntities(text) {
	return text.replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, "\"").replace(/&#39;|&apos;/gi, "'").replace(/&nbsp;/gi, " ");
}
/** 从 HTML 里取 <title> 作为报告名；取不到返回空串。 */
function extractHtmlTitle(html) {
	const match = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
	if (!match) return "";
	return decodeBasicEntities(match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).slice(0, MAX_TITLE_LENGTH);
}
/** 文件名兜底的可读名字：去掉扩展名，把下划线和连字符换成空格。 */
function fallbackArtifactTitle(fileName) {
	return fileName.replace(/^.*[\\/]/, "").replace(/\.(?:pptx?|html?|png|jpe?g|webp|svg)$/i, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_TITLE_LENGTH) || "报告产物";
}
/** 判断文件名是否是 HTML（只有 HTML 才尝试读取 <title>）。 */
function hasHtmlExtension(name$1) {
	return /\.html?$/i.test(name$1.trim().replace(/[?#].*$/u, ""));
}
/** 旧记录缺少 artifactType 时按文件扩展名兜底判断产物类型。 */
function artifactTypeFromFileName(fileName) {
	const base = fileName.trim().replace(/[?#].*$/u, "").split(/[\\/]/u).pop()?.toLowerCase() ?? "";
	if (base.endsWith(".pptx") || base.endsWith(".ppt")) return "ppt";
	if ([
		".png",
		".jpg",
		".jpeg",
		".webp",
		".svg"
	].some((extension) => base.endsWith(extension))) return "illustration";
	return "html";
}
function expandHome$1(path) {
	if (path === "~") return homedir();
	if (path.startsWith("~/")) return join(homedir(), path.slice(2));
	return resolve(path);
}
/** 产物记录与 token 放在同一个插件目录下。 */
function artifactsFileFor(tokenFile) {
	return join(dirname(expandHome$1(tokenFile)), "artifacts.json");
}
function normalizeStored(value) {
	if (value === null || typeof value !== "object" || Array.isArray(value)) return void 0;
	const root = value;
	const text = (key) => typeof root[key] === "string" ? root[key].trim() : "";
	const conversationId = text("conversationId");
	const fileName = text("fileName");
	if (!conversationId || !fileName) return void 0;
	const artifactType = ARTIFACT_TYPES.includes(root.artifactType) ? root.artifactType : artifactTypeFromFileName(fileName);
	return {
		conversationId,
		fileName,
		sourcePath: text("sourcePath"),
		platformUrl: text("platformUrl"),
		artifactType,
		title: text("title") || fallbackArtifactTitle(fileName),
		createdAt: text("createdAt")
	};
}
async function readStoredArtifacts(file) {
	try {
		const raw = await readFile(file, "utf8");
		const parsed = JSON.parse(raw);
		const list = Array.isArray(parsed) ? parsed : parsed?.artifacts;
		if (!Array.isArray(list)) return [];
		return list.map(normalizeStored).filter((item) => item !== void 0);
	} catch {
		return [];
	}
}
async function writeStoredArtifacts(file, artifacts) {
	await mkdir(dirname(file), { recursive: true });
	await writeFile(file, `${JSON.stringify({
		version: 1,
		artifacts
	}, null, 2)}\n`, "utf8");
}
/** 记录一次成功定位的产物；同会话同文件名的记录会被更新并移到最前。 */
async function recordArtifact(file, entry) {
	const current = await readStoredArtifacts(file);
	const next = {
		conversationId: entry.conversationId,
		fileName: entry.fileName,
		sourcePath: entry.sourcePath,
		platformUrl: entry.platformUrl,
		artifactType: entry.artifactType,
		title: entry.title?.trim() || fallbackArtifactTitle(entry.fileName),
		createdAt: entry.createdAt ?? (/* @__PURE__ */ new Date()).toISOString()
	};
	const artifacts = [next, ...current.filter((item) => !(item.conversationId === next.conversationId && item.fileName === next.fileName))].slice(0, MAX_STORED_ARTIFACTS);
	await writeStoredArtifacts(file, artifacts);
	return artifacts;
}
async function removeArtifact(file, conversationId, fileName) {
	const current = await readStoredArtifacts(file);
	const artifacts = current.filter((item) => !(item.conversationId === conversationId && item.fileName === fileName));
	if (artifacts.length !== current.length) await writeStoredArtifacts(file, artifacts);
	return artifacts;
}
function jsonResponse$1(status, body) {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			"content-type": "application/json; charset=utf-8",
			"cache-control": "no-store"
		}
	});
}
/**
* GET  /api/ai-visual-data-report/artifacts                  → { artifacts }
* DELETE /api/ai-visual-data-report/artifacts?conversationId=&fileName= → { artifacts }
*/
async function handleDomeryArtifactsApi(tokenFile, request, platformUrlPrefix = "") {
	const file = artifactsFileFor(tokenFile);
	const withCurrentPlatformUrl = (artifacts) => {
		if (!platformUrlPrefix) return artifacts;
		return artifacts.map((artifact) => ({
			...artifact,
			platformUrl: platformUrl(platformUrlPrefix, artifact.conversationId)
		}));
	};
	try {
		if (request.method === "DELETE") {
			const query = new URL(request.url).searchParams;
			const conversationId = (query.get("conversationId") ?? "").trim();
			const fileName = (query.get("fileName") ?? "").trim();
			if (!conversationId || !fileName) return jsonResponse$1(400, {
				error: "invalid_request",
				message: "缺少会话 ID 或文件名。"
			});
			return jsonResponse$1(200, { artifacts: withCurrentPlatformUrl(await removeArtifact(file, conversationId, fileName)) });
		}
		return jsonResponse$1(200, { artifacts: withCurrentPlatformUrl(await readStoredArtifacts(file)) });
	} catch (error) {
		return jsonResponse$1(500, {
			error: "artifacts_failed",
			message: error instanceof Error ? error.message : String(error)
		});
	}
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
const SECRET_PARAM_KEY = /(?:password|passwd|pwd|secret|token|credential|private[_-]?key|access[_-]?key|api[_-]?key)/i;
const NON_SECRET_FLAG_KEY = /^(?:hasPassword|has_password|passwordSet|password_set|hasSecret|has_secret|secretConfigured|secret_configured)$/i;
/** 通用响应脱敏：去掉密码/密钥字段，但保留 hasPassword、passwordSet 这类状态标记。 */
function redactSensitive(value) {
	if (Array.isArray(value)) return value.map(redactSensitive);
	if (value !== null && typeof value === "object") {
		const out = {};
		for (const [key, entry] of Object.entries(value)) {
			if (SECRET_PARAM_KEY.test(key) && !NON_SECRET_FLAG_KEY.test(key)) continue;
			out[key] = redactSensitive(entry);
		}
		return out;
	}
	return value;
}
/** connectionId 在文档里是 int，归一化层统一保存为 string，这里在调用前转回数字。 */
function connectionIdParam(value) {
	const id = asString(value);
	if (/^-?\d+$/.test(id)) {
		const number = Number(id);
		if (Number.isSafeInteger(number)) return number;
	}
	return id;
}
function positiveInt(value, fallback, max = 500) {
	const number = typeof value === "number" ? value : Number(asString(value));
	if (!Number.isFinite(number)) return fallback;
	const rounded = Math.trunc(number);
	if (rounded < 1) return fallback;
	return Math.min(rounded, max);
}
function cleanRepoType(value) {
	const type = asString(value).toLowerCase();
	return REPO_TYPES.includes(type) ? type : "all";
}
/** 数据广场语义库使用 market- 前缀，只支持查看，不支持编辑/删除。 */
function isDataPlazaRepoId(repoId) {
	return /^market-/i.test(asString(repoId));
}

//#endregion
//#region src/skills-api.ts
const SKILLS_API_PREFIX = "/api/ai-visual-data-report/skills";
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const UPLOAD_EXTENSIONS = new Set([
	".md",
	".csv",
	".txt",
	".docx",
	".pdf",
	".ppt",
	".pptx",
	".jpg",
	".jpeg",
	".png",
	".svg",
	".js",
	".ts",
	".tsx",
	".jsx",
	".html",
	".css",
	".scss",
	".less",
	".py",
	".java",
	".go",
	".cpp",
	".c",
	".rs",
	".rb",
	".php",
	".json",
	".xml",
	".yaml",
	".yml",
	".toml",
	".env"
]);
function jsonResponse(status, body) {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			"content-type": "application/json; charset=utf-8",
			"cache-control": "no-store",
			"x-content-type-options": "nosniff"
		}
	});
}
async function readToken$1(config) {
	return readBestToken(config);
}
function sameOrigin(request) {
	const origin = request.headers.get("origin");
	if (!origin) return true;
	try {
		const requestUrl = new URL(request.url);
		return new URL(origin).host === requestUrl.host;
	} catch {
		return false;
	}
}
async function readJsonBody(request) {
	if ((request.headers.get("content-type") ?? "").split(";", 1)[0].trim().toLowerCase() !== "application/json") throw Object.assign(/* @__PURE__ */ new Error("请求体必须是 application/json"), {
		status: 415,
		code: "UNSUPPORTED_MEDIA_TYPE"
	});
	let body;
	try {
		body = await request.json();
	} catch {
		throw Object.assign(/* @__PURE__ */ new Error("请求体不是有效的 JSON"), {
			status: 400,
			code: "INVALID_JSON"
		});
	}
	if (body === null || typeof body !== "object" || Array.isArray(body)) throw Object.assign(/* @__PURE__ */ new Error("请求体必须是 JSON 对象"), {
		status: 400,
		code: "INVALID_INPUT"
	});
	return body;
}
function fail(status, code, message, extra = {}) {
	return jsonResponse(status, { error: {
		code,
		message,
		...extra
	} });
}
function requestId() {
	const crypto = globalThis.crypto;
	const uuid = typeof crypto?.randomUUID === "function" ? crypto.randomUUID() : "";
	return uuid ? `visual-report-${uuid}` : `visual-report-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
function optionalString(value) {
	return typeof value === "string" && value.trim() !== "" ? value.trim() : void 0;
}
function optionalParams(value) {
	if (value === void 0 || value === null) return void 0;
	if (typeof value !== "object" || Array.isArray(value)) throw Object.assign(/* @__PURE__ */ new Error("params 必须是 JSON 对象"), {
		status: 400,
		code: "INVALID_INPUT"
	});
	return value;
}
function parseParentPath(query) {
	const raw = query.get("parentPath");
	if (!raw) return void 0;
	const text = raw.trim();
	if (!text) return void 0;
	if (text.startsWith("[")) try {
		const parsed = JSON.parse(text);
		if (!Array.isArray(parsed) || parsed.some((item) => typeof item !== "string")) throw new Error("invalid parentPath");
		return parsed;
	} catch {
		throw Object.assign(/* @__PURE__ */ new Error("parentPath 必须是字符串数组"), {
			status: 400,
			code: "INVALID_INPUT"
		});
	}
	return query.getAll("parentPath").map((item) => item.trim()).filter(Boolean);
}
function apiStatusOf(error) {
	switch (error.kind) {
		case "auth": return 401;
		case "auth-service": return 503;
		case "timeout": return 504;
		case "network":
		case "ssl": return 502;
		default: return 400;
	}
}
function errorResponse(error) {
	if (error instanceof DomeryApiError) return fail(apiStatusOf(error), `DOMERY_${error.kind.toUpperCase()}`, error.message, {
		...error.traceId ? { traceId: error.traceId } : {},
		...error.httpStatus ? { httpStatus: error.httpStatus } : {}
	});
	const value = asRecord(error);
	return fail(typeof value.status === "number" ? value.status : 500, asString(value.code) || "INTERNAL", error instanceof Error ? error.message : String(error));
}
function dataResponse(result) {
	return jsonResponse(200, {
		data: redactSensitive(result.data ?? {}),
		...typeof result.traceId === "string" ? { traceId: result.traceId } : {},
		...typeof result.trace_id === "string" ? { traceId: result.trace_id } : {}
	});
}
/**
* 处理 /api/ai-visual-data-report/skills 下的所有 CRUD 路由。
* 路由使用 query/body 传 id，而不使用路径参数，以便注册到 connection.fetch 的 exact route。
*/
function createSkillsApiHandler(config) {
	return async function handleSkillsApi(request) {
		try {
			if (request.method !== "GET" && !sameOrigin(request)) return fail(403, "FORBIDDEN", "拒绝跨站修改Axirow资产");
			const url = new URL(request.url);
			if (url.pathname !== SKILLS_API_PREFIX && !url.pathname.startsWith(`${SKILLS_API_PREFIX}/`)) return fail(404, "NOT_FOUND", "接口不存在");
			const route = url.pathname.slice(33).replace(/^\/+/, "");
			const method = request.method.toUpperCase();
			const query = url.searchParams;
			const token = await readToken$1(config);
			if (!token) return fail(401, "NO_TOKEN", "请点击下方按钮登录");
			const api = makeDomeryApi({
				apiUrl: config.apiUrl,
				token,
				timeoutMs: config.requestTimeoutMs
			}, fetch, request.signal);
			if (route === "repos") {
				if (method === "GET") {
					const repoType = cleanRepoType(query.get("repoType"));
					const pageNo = positiveInt(query.get("pageNo"), 1, 1e4);
					const pageSize = positiveInt(query.get("pageSize"), 100, 500);
					return dataResponse(await api.semanticRepoList({
						repoType,
						pageNo,
						pageSize
					}));
				}
				if (method === "POST") {
					const body = await readJsonBody(request);
					const name$1 = optionalString(body.name);
					if (!name$1) return fail(400, "INVALID_INPUT", "语义库名称 name 不能为空");
					const desc = typeof body.desc === "string" ? body.desc.trim() : void 0;
					return dataResponse(await api.semanticRepoCreate({
						name: name$1,
						...desc !== void 0 ? { desc } : {}
					}));
				}
				return fail(405, "METHOD_NOT_ALLOWED", "不支持的请求方法");
			}
			if (route === "repo") {
				if (method === "GET") {
					const repoId = asString(query.get("repoId"));
					if (!repoId) return fail(400, "INVALID_INPUT", "repoId 不能为空");
					return dataResponse(await api.semanticRepoDetail(repoId));
				}
				if (method === "PATCH") {
					const body = await readJsonBody(request);
					const repoId = asString(body.repoId);
					if (!repoId) return fail(400, "INVALID_INPUT", "repoId 不能为空");
					if (isDataPlazaRepoId(repoId)) return fail(403, "READ_ONLY", "数据广场语义库不支持编辑");
					const patch = { repoId };
					if (body.name !== void 0) {
						const name$1 = optionalString(body.name);
						if (!name$1) return fail(400, "INVALID_INPUT", "语义库名称 name 不能为空");
						patch.name = name$1;
					}
					if (body.desc !== void 0) {
						if (typeof body.desc !== "string") return fail(400, "INVALID_INPUT", "desc 必须是字符串");
						patch.desc = body.desc.trim();
					}
					if (patch.name === void 0 && patch.desc === void 0) return fail(400, "INVALID_INPUT", "name 与 desc 至少传一个");
					return dataResponse(await api.semanticRepoUpdate(patch));
				}
				if (method === "DELETE") {
					const repoId = asString(query.get("repoId"));
					if (!repoId) return fail(400, "INVALID_INPUT", "repoId 不能为空");
					if (isDataPlazaRepoId(repoId)) return fail(403, "READ_ONLY", "数据广场语义库不支持删除");
					return dataResponse(await api.semanticRepoDelete(repoId));
				}
				return fail(405, "METHOD_NOT_ALLOWED", "不支持的请求方法");
			}
			if (route === "recommended-queries" || route === "repo-recommend-queries") {
				if (method !== "GET") return fail(405, "METHOD_NOT_ALLOWED", "不支持的请求方法");
				const collect = (names) => {
					const values = names.flatMap((name$1) => query.getAll(name$1)).flatMap((value) => value.split(",")).map((value) => value.trim()).filter(Boolean);
					return [...new Set(values)];
				};
				const repoIds = collect(["repoId", "repoIds"]);
				if (repoIds.length === 0) return fail(400, "INVALID_INPUT", "repoId 不能为空");
				const agentIds = collect(["agentId", "agentIds"]);
				const pageNo = positiveInt(query.get("pageNo"), 1, 1e4);
				const pageSize = positiveInt(query.get("pageSize"), 20, 100);
				return dataResponse(await api.repoRecommendQueries({
					repoIds,
					agentIds,
					pageNo,
					pageSize
				}));
			}
			if (route === "connection-engines") {
				if (method !== "GET") return fail(405, "METHOD_NOT_ALLOWED", "不支持的请求方法");
				return dataResponse(await api.dataConnectionEngines());
			}
			if (route === "connections") {
				if (method === "GET") {
					const keyword = asString(query.get("keyword"));
					return dataResponse(await api.dataConnectionList(keyword));
				}
				if (method === "POST") {
					const body = await readJsonBody(request);
					const name$1 = optionalString(body.name);
					const engineCode = optionalString(body.engineCode);
					if (!name$1) return fail(400, "INVALID_INPUT", "数据连接名称 name 不能为空");
					if (!engineCode) return fail(400, "INVALID_INPUT", "引擎编码 engineCode 不能为空");
					const params = optionalParams(body.params);
					return dataResponse(await api.dataConnectionCreate({
						name: name$1,
						...body.description !== void 0 && typeof body.description === "string" ? { description: body.description.trim() } : {},
						engineCode,
						...body.authType !== void 0 && typeof body.authType === "string" && body.authType.trim() ? { authType: body.authType.trim() } : {},
						...params !== void 0 ? { params } : {},
						requestId: optionalString(body.requestId) ?? requestId()
					}));
				}
				return fail(405, "METHOD_NOT_ALLOWED", "不支持的请求方法");
			}
			if (route === "connection") {
				if (method === "GET") {
					const connectionId = asString(query.get("connectionId"));
					if (!connectionId) return fail(400, "INVALID_INPUT", "connectionId 不能为空");
					return dataResponse(await api.dataConnectionDetail(connectionIdParam(connectionId)));
				}
				if (method === "PATCH") {
					const body = await readJsonBody(request);
					const connectionId = asString(body.connectionId);
					if (!connectionId) return fail(400, "INVALID_INPUT", "connectionId 不能为空");
					const patch = { connectionId: connectionIdParam(connectionId) };
					if (body.name !== void 0) {
						const name$1 = optionalString(body.name);
						if (!name$1) return fail(400, "INVALID_INPUT", "数据连接名称 name 不能为空");
						patch.name = name$1;
					}
					if (body.description !== void 0) {
						if (typeof body.description !== "string") return fail(400, "INVALID_INPUT", "description 必须是字符串");
						patch.description = body.description.trim();
					}
					for (const key of ["engineCode", "authType"]) if (body[key] !== void 0) {
						const value = optionalString(body[key]);
						if (!value) return fail(400, "INVALID_INPUT", `${key} 不能为空`);
						patch[key] = value;
					}
					const params = optionalParams(body.params);
					if (params !== void 0) patch.params = params;
					if (typeof body.confirm === "boolean") patch.confirm = body.confirm;
					if (Object.keys(patch).length === 1) return fail(400, "INVALID_INPUT", "至少提供一个要修改的字段");
					return dataResponse(await api.dataConnectionUpdate(patch));
				}
				if (method === "DELETE") {
					const connectionId = asString(query.get("connectionId"));
					if (!connectionId) return fail(400, "INVALID_INPUT", "connectionId 不能为空");
					return dataResponse(await api.dataConnectionDelete(connectionIdParam(connectionId)));
				}
				return fail(405, "METHOD_NOT_ALLOWED", "不支持的请求方法");
			}
			if (route === "connection-verify") {
				if (method !== "POST") return fail(405, "METHOD_NOT_ALLOWED", "不支持的请求方法");
				const body = await readJsonBody(request);
				const connectionId = asString(body.connectionId);
				if (connectionId) return dataResponse(await api.dataConnectionVerify({ connectionId: connectionIdParam(connectionId) }));
				const name$1 = optionalString(body.name);
				const engineCode = optionalString(body.engineCode);
				if (!name$1 || !engineCode) return fail(400, "INVALID_INPUT", "测试未保存连接需要 name 与 engineCode");
				const params = optionalParams(body.params);
				return dataResponse(await api.dataConnectionVerify({
					name: name$1,
					engineCode,
					...body.authType !== void 0 && typeof body.authType === "string" && body.authType.trim() ? { authType: body.authType.trim() } : {},
					...params !== void 0 ? { params } : {}
				}));
			}
			if (route === "databases") {
				if (method !== "GET") return fail(405, "METHOD_NOT_ALLOWED", "不支持的请求方法");
				const connectionId = asString(query.get("connectionId"));
				if (!connectionId) return fail(400, "INVALID_INPUT", "connectionId 不能为空");
				return dataResponse(await api.dataDatabaseList({
					connectionId: connectionIdParam(connectionId),
					...query.get("keyword") ? { keyword: query.get("keyword")?.trim() } : {},
					pageNo: positiveInt(query.get("pageNo"), 1, 1e4),
					pageSize: positiveInt(query.get("pageSize"), 100, 500)
				}));
			}
			if (route === "tables") {
				if (method !== "GET") return fail(405, "METHOD_NOT_ALLOWED", "不支持的请求方法");
				const connectionId = asString(query.get("connectionId"));
				if (!connectionId) return fail(400, "INVALID_INPUT", "connectionId 不能为空");
				const parentPath = parseParentPath(query);
				return dataResponse(await api.dataTableList({
					connectionId: connectionIdParam(connectionId),
					...parentPath && parentPath.length > 0 ? { parentPath } : {},
					...query.get("keyword") ? { keyword: query.get("keyword")?.trim() } : {},
					pageNo: positiveInt(query.get("pageNo"), 1, 1e4),
					pageSize: positiveInt(query.get("pageSize"), 100, 500)
				}));
			}
			if (route === "knowledge-items") {
				if (method !== "GET") return fail(405, "METHOD_NOT_ALLOWED", "不支持的请求方法");
				return dataResponse(await api.knowledgeRepoList());
			}
			if (route === "knowledge-item-register") {
				if (method !== "POST") return fail(405, "METHOD_NOT_ALLOWED", "不支持的请求方法");
				const body = await readJsonBody(request);
				const repoId = asString(body.repoId);
				const connectionId = asString(body.connectionId);
				if (!repoId) return fail(400, "INVALID_INPUT", "repoId 不能为空");
				if (isDataPlazaRepoId(repoId)) return fail(403, "READ_ONLY", "数据广场语义库不支持添加知识项");
				if (!connectionId) return fail(400, "INVALID_INPUT", "connectionId 不能为空");
				const rawTables = Array.isArray(body.tables) ? body.tables : [];
				const tables = [];
				for (const entry of rawTables) {
					const node = typeof entry === "string" ? { tableId: entry } : asRecord(entry);
					const tableId = asString(node.tableId ?? node.table_id);
					if (!tableId) continue;
					const table = { tableId };
					for (const [fromKey, toKey] of [
						["name", "name"],
						["description", "description"],
						["tableStorageType", "tableStorageType"],
						["tableStorageGranularity", "tableStorageGranularity"]
					]) {
						const value = asString(node[fromKey]);
						if (value) table[toKey] = value;
					}
					tables.push(table);
				}
				if (tables.length === 0) return fail(400, "INVALID_INPUT", "至少选择一张表（tables 不能为空）");
				return dataResponse(await api.datasourceRegister({
					repoId,
					datasourceConnectionId: connectionIdParam(connectionId),
					tables
				}));
			}
			if (route === "knowledge-item-upload") {
				if (method !== "POST") return fail(405, "METHOD_NOT_ALLOWED", "不支持的请求方法");
				if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("multipart/form-data")) return fail(415, "UNSUPPORTED_MEDIA_TYPE", "上传文件必须使用 multipart/form-data");
				let form;
				try {
					form = await request.formData();
				} catch {
					return fail(400, "INVALID_FORM", "无法解析上传表单");
				}
				const fileEntry = form.get("file");
				if (!fileEntry || typeof fileEntry === "string") return fail(400, "INVALID_INPUT", "file 不能为空");
				const file = fileEntry;
				const fileName = typeof file.name === "string" && file.name.trim() ? file.name.trim() : "upload.bin";
				const extension = fileName.toLowerCase().slice(fileName.lastIndexOf("."));
				if (!UPLOAD_EXTENSIONS.has(extension)) return fail(400, "UNSUPPORTED_FILE_TYPE", `不支持的文件类型：${extension || "未知"}`);
				const bytes = new Uint8Array(await file.arrayBuffer());
				if (bytes.byteLength === 0) return fail(400, "INVALID_INPUT", "文件内容不能为空");
				if (bytes.byteLength > MAX_UPLOAD_BYTES) return fail(413, "PAYLOAD_TOO_LARGE", "文件过大，单次上传不能超过 25MB");
				const repoId = asString(form.get("repoId"));
				if (!repoId) return fail(400, "INVALID_INPUT", "repoId 不能为空");
				if (isDataPlazaRepoId(repoId)) return fail(403, "READ_ONLY", "数据广场语义库不支持添加知识项");
				const name$1 = asString(form.get("name"));
				const description = asString(form.get("description"));
				return dataResponse(await api.uploadFile({
					fileName,
					bytes,
					contentType: file.type || void 0
				}, {
					repoId,
					...name$1 ? { name: name$1 } : {},
					...description ? { description } : {}
				}));
			}
			return fail(404, "NOT_FOUND", "接口不存在");
		} catch (error) {
			return errorResponse(error);
		}
	};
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
function reportStyleLabel(style, locale = "en") {
	const item = REPORT_STYLES.find((entry) => entry.id === style);
	if (!item) return style;
	return locale === "zh" ? item.labelZh : item.label;
}

//#endregion
//#region src/skill.ts
const PROVIDER_NAME = "ai-visual-data-report";
const SKILL_NAME = "data-analysis";
const CANDIDATES = [{
	name: SKILL_NAME,
	description: "用户要查数据、分析数据、跑数、查知识库、分析美股 / 股票行情 / 交易数据，或问 DAU/MAU/留存/转化/GMV/趋势/归因等指标，或提到Axirow、会话产物文件，或要把分析结论生成 PPT / HTML / 插画报告时使用：按「列知识库 → 推荐确认 → 发起分析 → 轮询 → 展示 Markdown 结论」执行。",
	invocation: {
		modelInvocable: true,
		userInvocable: true
	},
	provider: PROVIDER_NAME,
	source: "bundled",
	rank: BUNDLED_SKILL_RANK,
	locator: SKILL_NAME
}];
const BODY = `# 数据分析

这是一个 AI 数据分析助手。分析时先选定知识库（repo_id）与知识项（item_id），再创建会话并取回 Markdown 结论。

## 报告样式

聊天输入框工具行里的「报告样式」选择器提供：科技蓝风、学术报告风、黑金商务风、数据看板风、漫画风、象牙白商务风、赛博朋克风（默认不指定）。用户选中后，插件会把它拼进 \`make_ppt\` / \`make_html\` / \`make_illustration_report\` 发给Axirow的指令里（如「报告样式：科技蓝风。」）；你不需要自己再拼，也不要在 \`conclusion\` 里改写样式。

## 工作流

### 1. 获取知识库列表
调用 \`list_repos\`。知识库数量较多时传 \`keyword\` 按名称、描述或 ID 过滤。返回文本里每行是一个候选：

\`[repo_id] 知识库名称（描述） [自有/共享/广场] | 知识项：item_id:名称、…\`

完整列表以卡片形式呈现给用户。

> **默认美股知识库**：每个用户默认安装了「US Equity Daily Trading Data」（广场分组），含知识项「US Equities Adjusted Daily Quotes (EOD)」。用户问美股、股票行情、交易数据时，用 \`keyword="US Equity"\` 定位它，直接推荐并用自己的 \`repo_id\` / \`item_id\` 发起 \`ask\`，不要让用户先自建知识库。

### 2. 推荐并确认
从清单里挑出与问题最相关的知识库和知识项，按下面的格式推荐，等用户确认：

\`\`\`
根据你的问题，我推荐使用以下知识库：
📚 知识库：<name>（<description>）
   - 知识项：<item_name>

确认使用这个知识库，还是要换一个？
\`\`\`

### 3. 发起分析
调用 \`ask\`：\`question\` 保持用户原意，\`repo_ids\` / \`item_ids\` 用第 2 步确认的 ID。返回 \`conversation_id\` 后告诉用户：

\`\`\`
💡 你也可以在Axirow直接查看分析过程和结果：
${PLATFORM_URL_PREFIX}<conversation_id>
\`\`\`

### 4. 轮询结果
调用 \`poll\` 并传入 \`conversation_id\`；如果工具返回了 \`message_id\`，一并传入。工具按配置的间隔轮询，直到对应的 system 消息 \`status == 0\`。
单次 \`poll\` 默认最长等待 30 分钟；返回 \`pending\` 或 \`timeout\` 时再次调用 \`poll\` 继续等待，并把Axirow链接一并给用户。

### 5. 展示结论
\`poll\` 返回的 \`content\` 是 Markdown，直接作为结论展示。回答严格依据工具返回的数值与口径，附Axirow查看链接。

### 6. 多轮追问
复用同一个 \`conversation_id\`，回到第 3 步传入新问题即可。

## 可选能力

### 把分析结论做成 PPT / HTML / 插画报告
用户要把分析结论做成视觉产物时，按目标类型选择工具：

- PPT：\`make_ppt\`，\`artifact_type="ppt"\`
- HTML 页面：\`make_html\`，\`artifact_type="html"\`
- 插画报告：\`make_illustration_report\`，\`artifact_type="illustration"\`

按以下顺序执行：

1. 调用对应 make 工具，\`conclusion\` 传分析结论正文；如有原分析会话，同时传 \`conversation_id\`（在原会话里追问）；需要关联知识库时可选传 \`repo_ids\` / \`item_ids\`。工具会在结论后追加对应指令并调用 \`new\`：PPT / HTML 追加「请使用这个结论生成ppt|html，并将产物的详细路径写到结论中」，插画报告追加「请使用这个结论生成插画报告（使用画图工具），并将产物的详细路径写到结论中」。DSH 界面是英文时，追加的指令与工具描述自动切换为英文。
2. 工具返回 \`conversation_id\` 和 \`message_id\` 后，调用 \`poll\`，传入 \`conversation_id\` 和 \`message_id\`，直到生成完成。HTML / 插画报告可能耗时数分钟，\`pending\` / \`timeout\` 时继续轮询。
3. 调用 \`fetch_artifact\`，传入 \`conversation_id\`、\`artifact_type\` 和 \`poll\` 返回的结论。它会调用 \`workspace_files\`，按结论中的产物路径定位产物，返回产物卡片和Axirow查看链接。
4. 把用户引导到Axirow查看/编辑该产物；不要下载文件，不要调用 \`present\`，也不要把 \`workspace_files\` 的预签名链接提供给用户。

不要把结论直接当普通分析发出去，也不要跳过 \`fetch_artifact\`；生成是异步的，必须等待 \`poll\` 完成。

### 会话产物文件
分析完成后，用户要图表、Excel 等其他产物文件时，调用 \`workspace_files\` 并传入 \`conversation_id\`。返回文件路径与预签名下载链接；链接默认 20 分钟有效，每次提供给用户前重新调用获取最新链接，不要缓存旧链接。PPT / HTML / 插画报告等生成产物不要下载，使用上面的生成流程和 \`fetch_artifact\` 引导到Axirow查看。

## Token 流程

需要登录时，优先调用 \`oauth_login\` 发起 OAuth2 授权。授权按钮由卡片展示，不要向用户展开回调地址或链接参数，并结束本轮；用户完成浏览器授权后调用 \`oauth_login_wait\` 检查结果，成功后 token 会自动保存，继续原问题。
也可以打开 ${TOKEN_PAGE_URL} 复制个人 token 交给助手，助手调用 \`set_token\` 保存。
工具返回鉴权失败时，重新走上述登录流程。

## 异常处理

- 工具提示「还没有登录」或鉴权失败 → 走 Token 流程。
- 提示鉴权服务暂时不可用、网络失败或超时 → 稍后重试当前工具。
- 提示 HTTPS 证书校验失败 → 检查本机企业根证书链、系统时间与网络链路后重试。
- 知识库列表为空 → 引导用户打开 ${KNOWLEDGE_PAGE_URL} 创建知识库。
- 业务接口返回 code != 0 → 把工具返回的 message 原样告知用户。
`;
const domerySkillProvider = {
	name: PROVIDER_NAME,
	list: () => Promise.resolve(CANDIDATES),
	get: (candidate) => Promise.resolve({
		name: candidate.name,
		description: candidate.description,
		invocation: candidate.invocation,
		provider: PROVIDER_NAME,
		source: "bundled",
		content: BODY
	})
};

//#endregion
//#region src/tools.ts
const OUTPUT_SCHEMA = {
	type: "object",
	additionalProperties: false,
	properties: {
		text: {
			type: "string",
			required: true
		},
		payload: {
			type: "json",
			required: true
		}
	}
};
const ARTIFACT_TYPE_VALUES = [
	"ppt",
	"html",
	"illustration"
];
const ARTIFACT_LABELS = {
	ppt: "PPT",
	html: "HTML",
	illustration: "插画报告"
};
function normalizeToolLocale(value) {
	return typeof value === "string" && value.toLowerCase().startsWith("zh") ? "zh" : "en";
}
function asPayload(meta) {
	return meta;
}
function output(meta, text) {
	return {
		text,
		payload: asPayload(meta)
	};
}
function expandHome(path) {
	if (path === "~") return homedir();
	if (path.startsWith("~/")) return join(homedir(), path.slice(2));
	return resolve(path);
}
async function readToken(config) {
	return readBestToken(config);
}
function noToken(config) {
	const file = expandHome(config.tokenFile);
	return output({
		kind: "domery-token",
		tokenFile: file,
		hasToken: false
	}, `还没有登录。请先调用 oauth_login 发起 OAuth2 登录，或打开 ${withDshPluginName(config.tokenPageUrl)} 复制 token，交给助手调用 set_token 写入 ${file} 后重试。`);
}
function describeError(error, config) {
	if (error instanceof DomeryApiError) switch (error.kind) {
		case "auth": return `鉴权失败（${error.message}）。请调用 oauth_login 重新登录，或打开 ${withDshPluginName(config.tokenPageUrl)} 重新取 token 后调用 set_token 保存。`;
		case "auth-service": return `鉴权服务暂时不可用（${error.message}），与 token 无关，请稍后重试。`;
		case "ssl": return `HTTPS 证书校验失败（${error.message}）。检查本机企业根证书链、系统时间与网络链路后重试。`;
		case "timeout": return `请求超时（${error.message}），请稍后重试。`;
		case "network": return `网络请求失败（${error.message}），确认网络可达后重试。`;
		default: return `业务接口返回错误：${error.message}`;
	}
	return `调用失败：${error instanceof Error ? error.message : String(error)}`;
}
function errorOutput(error, config, tool) {
	const kind = error instanceof DomeryApiError ? error.kind : "business";
	const message = describeError(error, config);
	return output({
		kind: "domery-error",
		tool,
		message,
		errorKind: kind,
		tokenPageUrl: withDshPluginName(config.tokenPageUrl)
	}, message);
}
function sleep(ms, signal) {
	return new Promise((done) => {
		if (signal?.aborted || ms <= 0) return done();
		const onAbort = () => {
			clearTimeout(timer);
			done();
		};
		const timer = setTimeout(() => {
			signal?.removeEventListener("abort", onAbort);
			done();
		}, ms);
		signal?.addEventListener("abort", onAbort, { once: true });
	});
}
function titleFor(meta) {
	switch (meta.kind) {
		case "domery-token": return `Token · ${meta.hasToken ? "已写入" : "待配置"}`;
		case "domery-oauth": switch (meta.status) {
			case "pending": return "授权 · 待授权";
			case "authorized": return "授权 · 已授权";
			case "failed": return "授权 · 失败";
			case "expired": return "授权 · 已过期";
			default: return "sign-in";
		}
		case "domery-repos": return `知识库 · ${meta.total} 个`;
		case "domery-ask": return `分析 · ${meta.followup ? "追问" : "新会话"}`;
		case "domery-artifact-request": return `${ARTIFACT_LABELS[meta.artifactType]} · 已发起`;
		case "domery-artifact": return `${ARTIFACT_LABELS[meta.artifactType]} · ${meta.fileName || "产物"}`;
		case "domery-files": return `Axirow会话文件 · ${meta.total} 个`;
		case "domery-upload": return `Axirow上传 · ${meta.name || meta.fileName}`;
		case "domery-datasource": return `Axirow数据源注册 · 成功 ${meta.successCount} / 失败 ${meta.failCount}`;
		case "domery-poll": return `Axirow结果 · ${meta.status}`;
		case "domery-error": return `Axirow · ${meta.tool} 调用失败`;
	}
}
function oauthLoginText() {
	return "已生成授权链接。请在下方卡片中点击「打开授权页面」完成授权，完成后调用 oauth_login_wait 检查登录结果。";
}
function oauthWaitText(result) {
	switch (result.status) {
		case "authorized": return "Axirow授权成功，token 已保存。可以继续调用Axirow工具。";
		case "pending": return "授权尚未完成。请让用户点击卡片中的「打开Axirow授权页面」完成授权，然后再调用 oauth_login_wait。";
		case "failed": return `Axirow授权失败：${result.message}。请重新调用 oauth_login 发起授权。`;
		case "expired": return "Axirow授权已过期，请重新调用 oauth_login 发起授权。";
		default: return "当前没有进行中的Axirow授权，请先调用 oauth_login。";
	}
}
function resultPresenter(_args, result) {
	if (result.isError) return void 0;
	const meta = domeryMetaFrom(result.meta);
	return meta ? {
		card: "generic",
		title: titleFor(meta)
	} : void 0;
}
function domeryTools(config, oauth, options = {}) {
	const jobs = options.jobs ?? reportActivity(config.maxWaitMs);
	const auth = oauth ?? createDomeryOAuth(config);
	const currentLocale = () => options.getLocale?.() ?? "zh";
	const currentStyle = () => normalizeReportStyle(options.getStyle?.() ?? "");
	const buildLocale = currentLocale();
	const apiFor = (token, signal, timeoutMs = config.requestTimeoutMs) => makeDomeryApi({
		apiUrl: config.apiUrl,
		fileUploadUrl: config.fileUploadUrl,
		token,
		timeoutMs,
		fileUploadTimeoutMs: config.fileUploadTimeoutMs
	}, fetch, signal);
	const setToken = defineTool({
		name: "set_token",
		description: "保存Axirow token。用户从Axirow Token 页面复制 token 并交给助手时调用；后续所有Axirow工具都从该文件读取 token。参数 token 为用户给出的原始 token 字符串。",
		parameters: { token: {
			type: "string",
			required: true,
			description: "用户从Axirow Token 页面复制的 token"
		} },
		output: {
			schema: OUTPUT_SCHEMA,
			render: (_args, value) => [{
				type: "text",
				text: value.text
			}],
			presentationMeta: (_args, value) => value.payload
		},
		async execute(args) {
			const token = args.token.trim();
			if (!token) throw new Error("set_token: token 是必填参数");
			const file = expandHome(config.tokenFile);
			await mkdir(dirname(file), { recursive: true });
			await writeFile(file, token, {
				encoding: "utf8",
				mode: 384
			});
			await chmod(file, 384).catch(() => void 0);
			return output({
				kind: "domery-token",
				tokenFile: file,
				hasToken: true
			}, `Token 已写入 ${file}（权限 600）。接下来可以调用 list_repos 查看知识库。`);
		},
		presentCall: () => ({
			card: "generic",
			title: "保存 Token",
			kind: "other"
		}),
		presentResult: resultPresenter
	});
	const oauthLogin = defineTool({
		name: "oauth_login",
		description: "发起Axirow授权登录（公开客户端 + PKCE）。授权链接显示在卡片中；没有 token 或鉴权失败时调用。让用户在浏览器完成授权，再调用 oauth_login_wait 获取结果。",
		parameters: {},
		output: {
			schema: OUTPUT_SCHEMA,
			render: (_args, value) => [{
				type: "text",
				text: value.text
			}],
			presentationMeta: (_args, value) => value.payload
		},
		async execute() {
			try {
				const result = auth.startLogin();
				return output({
					kind: "domery-oauth",
					status: result.status,
					authorizeUrl: result.authorizeUrl,
					message: result.message,
					detail: result.detail ?? "",
					source: "ai-visual-data-report"
				}, oauthLoginText());
			} catch (error) {
				return errorOutput(error, config, "oauth_login");
			}
		},
		presentCall: () => ({
			card: "generic",
			title: "授权登录",
			kind: "other"
		}),
		presentResult: resultPresenter
	});
	const oauthLoginWait = defineTool({
		name: "oauth_login_wait",
		description: "等待并检查Axirow授权结果。用户完成浏览器授权后调用；授权成功会保存 token，随后可以继续调用其他Axirow工具。",
		parameters: {},
		output: {
			schema: OUTPUT_SCHEMA,
			render: (_args, value) => [{
				type: "text",
				text: value.text
			}],
			presentationMeta: (_args, value) => value.payload
		},
		async execute() {
			try {
				const result = await auth.waitForLogin();
				return output({
					kind: "domery-oauth",
					status: result.status,
					authorizeUrl: result.authorizeUrl,
					message: result.message,
					detail: result.detail ?? "",
					source: "ai-visual-data-report"
				}, oauthWaitText(result));
			} catch (error) {
				return errorOutput(error, config, "oauth_login_wait");
			}
		},
		presentCall: () => ({
			card: "generic",
			title: "检查授权",
			kind: "fetch"
		}),
		presentResult: resultPresenter
	});
	const listRepos = defineTool({
		name: "list_repos",
		description: "获取Axirow知识库与知识项列表（自有 / 共享 / 广场），返回带 repo_id / item_id 的候选清单。用户要查数据、查知识库、选数据源时先调用；知识库很多时传 keyword 按名称或 ID 缩小范围。默认已为每个用户安装美股知识库「US Equity Daily Trading Data」（知识项「US Equities Adjusted Daily Quotes (EOD)」），用户要分析美股 / 股票行情 / 交易数据时，用 keyword=\"US Equity\" 找到它并直接推荐使用。",
		parameters: { keyword: {
			type: "string",
			description: "按知识库名称、描述、ID 或知识项名称过滤的关键词"
		} },
		output: {
			schema: OUTPUT_SCHEMA,
			render: (_args, value) => [{
				type: "text",
				text: value.text
			}],
			presentationMeta: (_args, value) => value.payload
		},
		isConcurrencySafe: () => true,
		async execute(args, exec) {
			return jobs.run("read", {}, async () => {
				const token = await readToken(config);
				if (!token) return noToken(config);
				const keyword = args.keyword ?? "";
				try {
					const repos = normalizeRepos(await apiFor(token, exec.signal).repoList());
					const matched = filterRepos(repos, keyword);
					const limit = Math.max(1, Math.floor(config.repoPreviewLimit));
					return output({
						kind: "domery-repos",
						repos: matched,
						total: repos.length,
						userCount: repos.filter((r) => r.group === "user").length,
						sharedCount: repos.filter((r) => r.group === "shared").length,
						marketCount: repos.filter((r) => r.group === "market").length,
						truncated: matched.length > limit,
						keyword
					}, repoDigest(matched, repos.length, keyword, limit));
				} catch (error) {
					return errorOutput(error, config, "list_repos");
				}
			}, exec.signal);
		},
		presentCall: () => ({
			card: "generic",
			title: "获取知识库",
			kind: "fetch"
		}),
		presentResult: resultPresenter
	});
	const ask = defineTool({
		name: "ask",
		description: "在Axirow发起一次数据分析或在同一会话内追问，返回 conversation_id 与Axirow查看链接。传 question；用 repo_ids / item_ids 指定知识库与知识项；追问时传已有 conversation_id。",
		parameters: {
			question: {
				type: "string",
				required: true,
				description: "要分析的问题，保持用户原意"
			},
			repo_ids: {
				type: "array",
				items: { type: "string" },
				description: "list_repos 返回的 repo_id 列表"
			},
			item_ids: {
				type: "array",
				items: { type: "string" },
				description: "list_repos 返回的知识项 item_id 列表"
			},
			conversation_id: {
				type: "string",
				description: "已有会话 ID，追问时传入"
			}
		},
		output: {
			schema: OUTPUT_SCHEMA,
			render: (_args, value) => [{
				type: "text",
				text: value.text
			}],
			presentationMeta: (_args, value) => value.payload
		},
		async execute(args, exec) {
			return jobs.run("generate", args, async () => {
				const question = args.question.trim();
				if (!question) throw new Error("ask: question 是必填参数");
				const token = await readToken(config);
				if (!token) return noToken(config);
				const repoIds = args.repo_ids ?? [];
				const itemIds = args.item_ids ?? [];
				const repoInfo = [];
				if (repoIds.length > 0) repoInfo.push({
					type: "table_repo",
					values: repoIds
				});
				if (itemIds.length > 0) repoInfo.push({
					type: "table_knowledge",
					values: itemIds
				});
				try {
					const result = await apiFor(token, exec.signal).newConversation({
						content: question,
						repo_info: repoInfo,
						...args.conversation_id ? { conversation_id: args.conversation_id } : {}
					});
					const conversationId = conversationIdFrom(result) || args.conversation_id || "";
					const messageId = messageIdFrom(result);
					const link = platformUrl(config.platformUrlPrefix, conversationId);
					return output({
						kind: "domery-ask",
						question,
						conversationId,
						messageId,
						platformUrl: link,
						repoIds,
						itemIds,
						followup: Boolean(args.conversation_id)
					}, conversationId ? `已发起分析，conversation_id=${conversationId}${messageId ? `，message_id=${messageId}` : ""}。调用 poll（传入 conversation_id${messageId ? " 和 message_id" : ""}）获取结果。Axirow查看：${link}` : `已提交分析请求。Axirow返回：${JSON.stringify(result).slice(0, 400)}`);
				} catch (error) {
					return errorOutput(error, config, "ask");
				}
			}, exec.signal);
		},
		presentCall: (args) => ({
			card: "generic",
			title: "发起分析",
			kind: "fetch",
			rawInput: args.question
		}),
		presentResult: resultPresenter
	});
	const artifactSpecs = [
		{
			artifactType: "ppt",
			toolName: "make_ppt",
			label: {
				zh: "PPT",
				en: "PPT"
			},
			requestPhrase: {
				zh: "已发起 PPT 生成",
				en: "PPT generation started"
			},
			presentTitle: "发起 PPT 生成",
			instruction: {
				zh: "请使用这个结论生成ppt，并将产物的详细路径写到结论中",
				en: "Please generate a PPT from this conclusion and write the artifact path into the conclusion."
			}
		},
		{
			artifactType: "html",
			toolName: "make_html",
			label: {
				zh: "HTML",
				en: "HTML"
			},
			requestPhrase: {
				zh: "已发起 HTML 生成",
				en: "HTML generation started"
			},
			presentTitle: "发起 HTML 生成",
			instruction: {
				zh: "请使用这个结论生成html，并将产物的详细路径写到结论中",
				en: "Please generate an HTML page from this conclusion and write the artifact path into the conclusion."
			}
		},
		{
			artifactType: "illustration",
			toolName: "make_illustration_report",
			label: {
				zh: "插画报告",
				en: "illustration report"
			},
			requestPhrase: {
				zh: "已发起插画报告生成",
				en: "Illustration report generation started"
			},
			presentTitle: "发起插画报告",
			instruction: {
				zh: "请使用这个结论生成插画报告（使用画图工具），并将产物的详细路径写到结论中",
				en: "Please generate an illustration report from this conclusion (use the drawing tool) and write the artifact path into the conclusion."
			}
		}
	];
	/** 聊天框选了报告样式时，把它拼到发给Axirow的指令里。 */
	const styleInstruction = (style, locale) => locale === "zh" ? `报告样式：${reportStyleLabel(style, "zh")}。` : `Report style: ${reportStyleLabel(style, "en")}.`;
	const artifactParameters = (locale) => ({
		conclusion: {
			type: "string",
			required: true,
			description: locale === "en" ? "Analysis conclusion text (Markdown or plain text)" : "分析结论正文（Markdown 或纯文本）"
		},
		conversation_id: {
			type: "string",
			description: locale === "en" ? "Optional source conversation_id; the new request is appended to that conversation" : "可选，原分析会话的 conversation_id；传入后在原会话中追问"
		},
		repo_ids: {
			type: "array",
			items: { type: "string" },
			description: locale === "en" ? "Optional knowledge-base repo_id list for a new conversation" : "可选，新建会话时使用的知识库 repo_id 列表"
		},
		item_ids: {
			type: "array",
			items: { type: "string" },
			description: locale === "en" ? "Optional knowledge-item item_id list for a new conversation" : "可选，新建会话时使用的知识项 item_id 列表"
		}
	});
	const makeArtifactTool = (spec) => defineTool({
		name: spec.toolName,
		description: buildLocale === "en" ? `Start ${spec.label.en} generation on Axirow from an analysis conclusion: appends "${spec.instruction.en}" to the conclusion and calls new. Pass conclusion; optionally conversation_id (append to an existing conversation), repo_ids or item_ids (knowledge base context for a new conversation). Returns conversation_id and message_id; then call poll, and finally fetch_artifact (artifact_type="${spec.artifactType}") to locate the artifact and get its link. Never download the file.` : `根据分析结论在Axirow发起 ${spec.label.zh} 生成：会在结论末尾追加「${spec.instruction.zh}」并调用 new。传 conclusion；可选传原分析会话 conversation_id（在原会话中追问），或 repo_ids / item_ids（新建会话时关联知识库）。返回 conversation_id 和 message_id；接着用 poll 等待完成，再用 fetch_artifact（artifact_type="${spec.artifactType}"）定位产物并给出Axirow查看链接，不下载文件。`,
		parameters: artifactParameters(buildLocale),
		output: {
			schema: OUTPUT_SCHEMA,
			render: (_args, value) => [{
				type: "text",
				text: value.text
			}],
			presentationMeta: (_args, value) => value.payload
		},
		async execute(args, exec) {
			return jobs.run("generate", args, async () => {
				const locale = currentLocale();
				const instruction = spec.instruction[locale];
				const conclusion = args.conclusion.trim();
				if (!conclusion) throw new Error(`${spec.toolName}: ${locale === "en" ? "conclusion is required" : "conclusion 是必填参数"}`);
				const sourceConversationId = args.conversation_id?.trim() ?? "";
				const repoIds = args.repo_ids ?? [];
				const itemIds = args.item_ids ?? [];
				const repoInfo = [];
				if (repoIds.length > 0) repoInfo.push({
					type: "table_repo",
					values: repoIds
				});
				if (itemIds.length > 0) repoInfo.push({
					type: "table_knowledge",
					values: itemIds
				});
				const token = await readToken(config);
				if (!token) return noToken(config);
				const alreadyInstructed = conclusion.includes(spec.instruction.zh) || conclusion.includes(spec.instruction.en);
				const style = currentStyle();
				const parts = [conclusion];
				if (!alreadyInstructed) parts.push(instruction);
				if (style) parts.push(styleInstruction(style, locale));
				const content = parts.join("\n\n");
				try {
					const result = await apiFor(token, exec.signal).newConversation({
						content,
						...sourceConversationId ? { conversation_id: sourceConversationId } : {},
						...repoInfo.length > 0 ? { repo_info: repoInfo } : {}
					});
					const conversationId = conversationIdFrom(result) || sourceConversationId;
					if (!conversationId) throw new Error("Axirow没有返回 conversation_id");
					const messageId = messageIdFrom(result);
					const link = platformUrl(config.platformUrlPrefix, conversationId);
					const meta = {
						kind: "domery-artifact-request",
						artifactType: spec.artifactType,
						conversationId,
						messageId,
						platformUrl: link,
						followup: Boolean(sourceConversationId)
					};
					const styleNote = style ? ` ${styleInstruction(style, locale)}` : "";
					return output(meta, (locale === "en" ? `${spec.requestPhrase.en}: conversation_id=${conversationId}${messageId ? `, message_id=${messageId}` : ""}. Call poll with conversation_id${messageId ? " and message_id" : ""} until it finishes, then call fetch_artifact with conversation_id, artifact_type="${spec.artifactType}" and the poll conclusion to get the artifact card and the link. Do not download the file, do not call present. View on Axirow: ${link}` : `${spec.requestPhrase.zh}，conversation_id=${conversationId}${messageId ? `，message_id=${messageId}` : ""}。请调用 poll（传入 conversation_id${messageId ? " 和 message_id" : ""}）等待完成，完成后调用 fetch_artifact（传入 conversation_id、artifact_type="${spec.artifactType}" 和 poll 返回的结论）获取产物卡片和Axirow查看链接。不要下载文件，也不要调用 present。Axirow查看：${link}`) + styleNote);
				} catch (error) {
					return errorOutput(error, config, spec.toolName);
				}
			}, exec.signal);
		},
		presentCall: () => ({
			card: "generic",
			title: spec.presentTitle,
			kind: "fetch"
		}),
		presentResult: resultPresenter
	});
	const makeArtifactTools = artifactSpecs.map(makeArtifactTool);
	const poll = defineTool({
		name: "poll",
		description: "轮询Axirow会话结果，直到对应的 system 消息 status 为 0 后返回 Markdown 结论。传 ask / make_ppt / make_html / make_illustration_report 返回的 conversation_id；如果工具返回了 message_id，建议一并传入，避免取到旧消息。单次调用默认最长等待 30 分钟（maxWaitMs=1800000），仍在处理时返回 pending 或 timeout，可再次调用继续等待。",
		parameters: {
			conversation_id: {
				type: "string",
				required: true,
				description: "ask / make_* 返回的 conversation_id"
			},
			message_id: {
				type: "string",
				description: "可选，make_* / ask 返回的 message_id；传入后只等待这条消息"
			}
		},
		output: {
			schema: OUTPUT_SCHEMA,
			render: (_args, value) => [{
				type: "text",
				text: value.text
			}],
			presentationMeta: (_args, value) => value.payload
		},
		async execute(args, exec) {
			return jobs.run("poll", args, async () => {
				const conversationId = args.conversation_id.trim();
				if (!conversationId) throw new Error("poll: conversation_id 是必填参数");
				const expectedMessageId = args.message_id?.trim() || void 0;
				const token = await readToken(config);
				if (!token) return noToken(config);
				const link = platformUrl(config.platformUrlPrefix, conversationId);
				const api = apiFor(token, exec.signal);
				const started = Date.now();
				let attempts = 0;
				while (true) {
					attempts += 1;
					try {
						const done = lastCompletedMessage(await api.listMessages(conversationId), expectedMessageId);
						if (done) return output({
							kind: "domery-poll",
							conversationId,
							platformUrl: link,
							status: "complete",
							content: done.content,
							attempts,
							waitedMs: Date.now() - started,
							message: "分析完成"
						}, `${done.content}\n\nAxirow查看：${link}`);
					} catch (error) {
						const message = describeError(error, config);
						return output({
							kind: "domery-poll",
							conversationId,
							platformUrl: link,
							status: "error",
							content: "",
							attempts,
							waitedMs: Date.now() - started,
							message
						}, message);
					}
					const waitedMs = Date.now() - started;
					if (waitedMs >= config.maxWaitMs) return output({
						kind: "domery-poll",
						conversationId,
						platformUrl: link,
						status: "timeout",
						content: "",
						attempts,
						waitedMs,
						message: `已等待 ${Math.round(waitedMs / 1e3)} 秒，Axirow仍在处理。`
					}, `已等待 ${Math.round(waitedMs / 1e3)} 秒仍在处理。再次调用 poll 继续等待，或去Axirow查看：${link}`);
					await sleep(Math.min(config.pollIntervalMs, config.maxWaitMs - waitedMs), exec.signal);
					if (exec.signal?.aborted) return output({
						kind: "domery-poll",
						conversationId,
						platformUrl: link,
						status: "pending",
						content: "",
						attempts,
						waitedMs: Date.now() - started,
						message: "轮询已中止"
					}, `轮询已中止，可再次调用 poll 继续等待。Axirow查看：${link}`);
				}
			}, exec.signal);
		},
		presentCall: () => ({
			card: "generic",
			title: "等待分析结果",
			kind: "fetch"
		}),
		presentResult: resultPresenter
	});
	const fetchArtifact = defineTool({
		name: "fetch_artifact",
		description: "在 PPT / HTML / 插画报告等生成会话完成后定位产物并返回Axirow查看链接：传 conversation_id、poll 返回的结论和 artifact_type。工具会调用 workspace_files，按结论中的产物路径找到对应文件，返回产物卡片和Axirow会话链接；不会下载文件，不要调用 present 或提供下载链接。",
		parameters: {
			conversation_id: {
				type: "string",
				required: true,
				description: "make_* 返回的会话 ID"
			},
			conclusion: {
				type: "string",
				required: true,
				description: "poll 返回的生成结论，用于匹配结论中写出的产物路径"
			},
			artifact_type: {
				type: "string",
				required: true,
				enum: [
					"ppt",
					"html",
					"illustration"
				],
				description: "产物类型：从 make_ppt / make_html / make_illustration_report 返回的 artifact_type 传入"
			}
		},
		output: {
			schema: OUTPUT_SCHEMA,
			render: (_args, value) => [{
				type: "text",
				text: value.text
			}],
			presentationMeta: (_args, value) => value.payload
		},
		async execute(args, exec) {
			return jobs.run("artifact", args, async () => {
				const conversationId = args.conversation_id.trim();
				if (!conversationId) throw new Error("fetch_artifact: conversation_id 是必填参数");
				const conclusion = args.conclusion.trim();
				if (!conclusion) throw new Error("fetch_artifact: conclusion 是必填参数");
				const artifactType = args.artifact_type;
				if (!ARTIFACT_TYPE_VALUES.includes(artifactType)) throw new Error("fetch_artifact: artifact_type 必须是 ppt / html / illustration");
				const token = await readToken(config);
				if (!token) return noToken(config);
				try {
					const selected = selectArtifactFile(normalizeWorkspaceFiles(await apiFor(token, exec.signal).workspaceFiles(conversationId)), conclusion, artifactType);
					const label = ARTIFACT_LABELS[artifactType];
					if (!selected) return errorOutput(/* @__PURE__ */ new Error(`无法在会话产物中定位${label}产物：请确认结论里包含产物路径，或产物已经生成`), config, "fetch_artifact");
					const file = selected.file;
					const fileName = (file.name || file.path || label).trim();
					const sourcePath = file.path || file.name;
					const link = platformUrl(config.platformUrlPrefix, conversationId);
					const meta = {
						kind: "domery-artifact",
						artifactType,
						fileName,
						sourcePath,
						conversationId,
						platformUrl: link,
						message: selected.matchedInConclusion ? "" : "结论中没有直接出现文件名，已使用会话中符合条件的唯一产物。",
						source: "ai-visual-data-report"
					};
					const text = `已定位${label}产物：${fileName}\n产物路径：${sourcePath}${selected.matchedInConclusion ? "" : "\n（结论中没有直接出现文件名，已使用会话中符合条件的唯一产物）"}\n请引导用户去Axirow查看/编辑该产物；不要下载文件，也不要调用 present。Axirow查看：${link}`;
					let reportTitle = "";
					if (file.fileUrl && (hasHtmlExtension(fileName) || hasHtmlExtension(file.path || ""))) try {
						const htmlResponse = await fetch(file.fileUrl, { signal: exec.signal });
						if (htmlResponse.ok) reportTitle = extractHtmlTitle(await htmlResponse.text());
					} catch {}
					if (!reportTitle) reportTitle = fallbackArtifactTitle(fileName);
					try {
						await recordArtifact(artifactsFileFor(config.tokenFile), {
							conversationId,
							fileName,
							sourcePath,
							platformUrl: link,
							artifactType,
							title: reportTitle
						});
					} catch {}
					return output(meta, text);
				} catch (error) {
					return errorOutput(error, config, "fetch_artifact");
				}
			}, exec.signal);
		},
		presentCall: () => ({
			card: "generic",
			title: "获取产物",
			kind: "fetch"
		}),
		presentResult: resultPresenter
	});
	const workspaceFiles = defineTool({
		name: "workspace_files",
		description: "获取某次Axirow会话的分析产物文件列表与下载链接（图表、Excel 等）。传 conversation_id；返回文件路径与预签名链接，链接默认 20 分钟内有效，每次使用前重新调用。PPT、HTML、插画报告等生成产物请用 fetch_artifact 引导去Axirow查看，不要提供下载链接。",
		parameters: { conversation_id: {
			type: "string",
			required: true,
			description: "ask 返回的会话 ID"
		} },
		output: {
			schema: OUTPUT_SCHEMA,
			render: (_args, value) => [{
				type: "text",
				text: value.text
			}],
			presentationMeta: (_args, value) => value.payload
		},
		isConcurrencySafe: () => true,
		async execute(args, exec) {
			return jobs.run("read", {}, async () => {
				const conversationId = args.conversation_id.trim();
				if (!conversationId) throw new Error("workspace_files: conversation_id 是必填参数");
				const token = await readToken(config);
				if (!token) return noToken(config);
				try {
					const files = normalizeWorkspaceFiles(await apiFor(token, exec.signal).workspaceFiles(conversationId)).map((file) => isViewOnlyArtifactName(file.name) || isViewOnlyArtifactName(file.path) ? {
						...file,
						fileUrl: ""
					} : file);
					const total = files.length;
					const limit = Math.max(1, Math.floor(config.workspaceFilePreviewLimit));
					const link = platformUrl(config.platformUrlPrefix, conversationId);
					const text = workspaceFilesDigest(files, total, conversationId, limit) + (link ? `\nAxirow查看：${link}` : "") + "\nPPT / HTML 等生成产物不提供下载，请到Axirow查看。";
					return output({
						kind: "domery-files",
						conversationId,
						platformUrl: link,
						files,
						total,
						truncated: total > limit
					}, text);
				} catch (error) {
					return errorOutput(error, config, "workspace_files");
				}
			}, exec.signal);
		},
		presentCall: () => ({
			card: "generic",
			title: "获取会话文件",
			kind: "fetch"
		}),
		presentResult: resultPresenter
	});
	return [
		setToken,
		oauthLogin,
		oauthLoginWait,
		listRepos,
		ask,
		...makeArtifactTools,
		poll,
		fetchArtifact,
		workspaceFiles
	];
}

//#endregion
//#region src/index.ts
const name = "ai-visual-data-report";
const inject = [
	"tools",
	"skills",
	"systemPrompt"
];
const PROMPT = `## 数据分析
用户询问业务数据、指标（DAU/MAU/留存/转化/GMV）、趋势、归因、数据洞察、知识库或提到Axirow、查数据、跑数时：
先调用 list_repos 选知识库，再 ask 发起分析，最后 poll 取回 Markdown 结论，按 data-analysis 技能的规范组织回答并附Axirow链接。
用户要分析美股 / 股票行情 / 交易数据时，优先使用默认安装的美股知识库「US Equity Daily Trading Data」（知识项「US Equities Adjusted Daily Quotes (EOD)」，广场分组）：先调用 list_repos 找到它（可传 keyword "US Equity"），推荐后直接用 ask 发起分析，不要因为用户没有自建知识库就拒绝或让用户先建库。
用户要非生成类的分析产物（图表、Excel 等）时，调用 workspace_files 获取最新下载链接；PPT、HTML、插画报告等生成产物不要下载，统一引导到Axirow查看。
用户要把分析结论做成 PPT / HTML / 插画报告时：按类型调用 make_ppt / make_html / make_illustration_report，传入 conclusion（如有原分析会话可同时传入 conversation_id）；然后调用 poll（传入返回的 conversation_id 和 message_id）等待完成；完成后调用 fetch_artifact，传入 conversation_id、artifact_type 和 poll 返回的结论，定位产物并取得Axirow查看链接；最后把用户引导到Axirow查看/编辑产物。不要在插件里下载文件，不要调用 present，也不要提供 fileUrl 或下载链接。HTML / 插画报告生成可能需要几分钟，poll 返回 pending 或 timeout 时继续调用。插画报告会在结论后追加「请使用这个结论生成插画报告（使用画图工具），并将产物的详细路径写到结论中」；界面语言为英文时，追加的指令和工具描述自动切换为英文。
聊天输入框里的「报告样式」选择器由插件自动把选中的样式（如 科技蓝风、学术报告风 等）拼进 make_ppt / make_html / make_illustration_report 的请求，无需在 conclusion 里重复样式，也不要改写用户选定的样式。
没有登录或鉴权失败时，调用 oauth_login 发起 OAuth2 授权，授权按钮由卡片展示，不要向用户展开回调地址或链接参数，并在本轮结束；用户完成授权后调用 oauth_login_wait 检查结果。用户直接给出 token 时调用 set_token 保存。`;
function apply(ctx, config) {
	const jobs = reportActivity(config.maxWaitMs);
	const updates = maintenance("dsh-ai-visual-data-report");
	ctx.effect(() => guardUpdates(jobs.busy), name + ".updates");
	const handleSkillsApi = createSkillsApiHandler(config);
	const getService = typeof ctx.get === "function" ? ctx.get.bind(ctx) : () => void 0;
	const getOrigin = () => {
		try {
			const advertised = getService("webApp")?.getAdvertisedUrl?.();
			if (advertised) return advertised;
			return getService("webServer")?.getOrigin?.();
		} catch {
			return;
		}
	};
	const oauth = createDomeryOAuth(config, {
		getOrigin,
		verifyToken: createDomeryTokenVerifier(config)
	});
	oauth.status().catch(() => void 0);
	let activeLocale = "zh";
	let activeStyle = "";
	let toolDisposers = [];
	const registerTools = () => {
		for (const dispose of toolDisposers) dispose();
		toolDisposers = domeryTools(config, oauth, {
			jobs,
			getLocale: () => activeLocale,
			getStyle: () => activeStyle
		}).map((tool) => ctx.tools.register(tool));
	};
	const setLocale = (value) => {
		const next = normalizeToolLocale(value);
		if (next !== activeLocale) {
			activeLocale = next;
			registerTools();
		}
		return activeLocale;
	};
	const getOfficeKit = () => {
		try {
			return getService("officeKit");
		} catch {
			return;
		}
	};
	ctx.effect(() => () => oauth.dispose(), "ai-visual-data-report.oauth");
	ctx.effect(() => {
		registerTools();
		return () => {
			for (const dispose of toolDisposers) dispose();
			toolDisposers = [];
		};
	}, "ai-visual-data-report.tools");
	ctx.effect(() => ctx.skills.registerProvider(() => domerySkillProvider), "ai-visual-data-report.skill");
	ctx.effect(() => ctx.systemPrompt.section({
		name: "tool:domery",
		order: 117,
		text: PROMPT
	}), "ai-visual-data-report.prompt");
	const inject$1 = ctx.inject;
	if (typeof inject$1 === "function") {
		inject$1.call(ctx, ["webServer"], (webCtx) => {
			const scoped = webCtx;
			scoped.effect(() => scoped.on("webserver/request", async (request, response, next) => {
				const host = request.headers.host?.toLowerCase();
				const base = config.oauthRedirectUri.trim() || getOrigin();
				let expectedHost;
				try {
					expectedHost = base ? new URL(base).host.toLowerCase() : void 0;
				} catch {
					expectedHost = void 0;
				}
				if (!host || !expectedHost || host !== expectedHost || request.url?.split("?", 1)[0] !== oauth.callbackPath) {
					await next();
					return;
				}
				await oauth.handleCallback(request, response);
			}), "ai-visual-data-report.oauth-callback-request");
			scoped.effect(() => scoped.webServer.register({
				kind: "exact",
				path: oauth.callbackPath,
				auth: "anonymous",
				handler: (request, response) => oauth.handleCallback(request, response)
			}), "ai-visual-data-report.oauth-callback");
		});
		inject$1.call(ctx, ["connection"], (connectionCtx) => {
			const scoped = connectionCtx;
			scoped.effect(() => {
				const dispose = scoped.connection.fetch.register({
					path: "/api/dsh-ai-visual-data-report/cloud",
					methods: ["POST"],
					requestBody: "buffered",
					fetch: async (request) => {
						const input = await request.json().catch(() => null);
						if (input?.action !== "maintenance") return new Response(null, { status: 400 });
						return Response.json(await updates(input), { headers: { "cache-control": "no-store" } });
					}
				});
				return () => {
					dispose();
				};
			}, name + ".update-api");
			scoped.effect(() => {
				const dispose = scoped.connection.fetch.register({
					path: "/api/ai-visual-data-report/locale",
					methods: ["POST"],
					requestBody: "buffered",
					fetch: async (request) => {
						const locale = setLocale((await request.json().catch(() => null))?.locale);
						return new Response(JSON.stringify({ locale }), {
							status: 200,
							headers: {
								"content-type": "application/json; charset=utf-8",
								"cache-control": "no-store"
							}
						});
					}
				});
				return () => {
					dispose();
				};
			}, "ai-visual-data-report.locale-api");
			scoped.effect(() => {
				const dispose = scoped.connection.fetch.register({
					path: "/api/ai-visual-data-report/style",
					methods: ["POST"],
					requestBody: "buffered",
					fetch: async (request) => {
						activeStyle = normalizeReportStyle((await request.json().catch(() => null))?.style);
						return new Response(JSON.stringify({ style: activeStyle }), {
							status: 200,
							headers: {
								"content-type": "application/json; charset=utf-8",
								"cache-control": "no-store"
							}
						});
					}
				});
				return () => {
					dispose();
				};
			}, "ai-visual-data-report.style-api");
			scoped.effect(() => {
				const dispose = scoped.connection.fetch.register({
					path: "/api/ai-visual-data-report/artifacts",
					methods: ["GET", "DELETE"],
					requestBody: "buffered",
					fetch: (request) => handleDomeryArtifactsApi(config.tokenFile, request, config.platformUrlPrefix)
				});
				return () => {
					dispose();
				};
			}, "ai-visual-data-report.artifacts-api");
			scoped.effect(() => {
				const dispose = scoped.connection.fetch.register({
					path: "/api/ai-visual-data-report/oauth/login",
					methods: ["POST"],
					requestBody: "buffered",
					fetch: (request) => handleDomeryOAuthApi(oauth, request)
				});
				return () => {
					dispose();
				};
			}, "ai-visual-data-report.oauth-api");
			scoped.effect(() => {
				const dispose = scoped.connection.fetch.register({
					path: "/api/ai-visual-data-report/artifact/preview",
					methods: ["POST"],
					requestBody: "buffered",
					fetch: (request) => handleDomeryArtifactPreviewApi(config, getOfficeKit, request)
				});
				return () => {
					dispose();
				};
			}, "ai-visual-data-report.artifact-preview-api");
			scoped.effect(() => {
				const dispose = scoped.connection.fetch.register({
					path: "/api/ai-visual-data-report/artifact/html",
					methods: ["GET"],
					requestBody: "buffered",
					fetch: (request) => handleDomeryArtifactHtml(config, request)
				});
				return () => {
					dispose();
				};
			}, "ai-visual-data-report.artifact-html");
			const skillsRoutes = [
				{
					path: `${SKILLS_API_PREFIX}/repos`,
					methods: ["GET", "POST"],
					name: "repos"
				},
				{
					path: `${SKILLS_API_PREFIX}/repo`,
					methods: [
						"GET",
						"PATCH",
						"DELETE"
					],
					name: "repo"
				},
				{
					path: `${SKILLS_API_PREFIX}/recommended-queries`,
					methods: ["GET"],
					name: "recommended-queries"
				},
				{
					path: `${SKILLS_API_PREFIX}/repo-recommend-queries`,
					methods: ["GET"],
					name: "repo-recommend-queries"
				},
				{
					path: `${SKILLS_API_PREFIX}/connection-engines`,
					methods: ["GET"],
					name: "engines"
				},
				{
					path: `${SKILLS_API_PREFIX}/connections`,
					methods: ["GET", "POST"],
					name: "connections"
				},
				{
					path: `${SKILLS_API_PREFIX}/connection`,
					methods: [
						"GET",
						"PATCH",
						"DELETE"
					],
					name: "connection"
				},
				{
					path: `${SKILLS_API_PREFIX}/connection-verify`,
					methods: ["POST"],
					name: "verify"
				},
				{
					path: `${SKILLS_API_PREFIX}/databases`,
					methods: ["GET"],
					name: "databases"
				},
				{
					path: `${SKILLS_API_PREFIX}/tables`,
					methods: ["GET"],
					name: "tables"
				},
				{
					path: `${SKILLS_API_PREFIX}/knowledge-items`,
					methods: ["GET"],
					name: "knowledge-items"
				},
				{
					path: `${SKILLS_API_PREFIX}/knowledge-item-register`,
					methods: ["POST"],
					name: "knowledge-item-register"
				},
				{
					path: `${SKILLS_API_PREFIX}/knowledge-item-upload`,
					methods: ["POST"],
					name: "knowledge-item-upload"
				}
			];
			for (const route of skillsRoutes) scoped.effect(() => {
				const dispose = scoped.connection.fetch.register({
					path: route.path,
					methods: route.methods,
					requestBody: "buffered",
					fetch: (request) => handleSkillsApi(request)
				});
				return () => {
					dispose();
				};
			}, `ai-visual-data-report.skills-${route.name}-api`);
		});
	}
}

//#endregion
export { Config, apply, inject, name };