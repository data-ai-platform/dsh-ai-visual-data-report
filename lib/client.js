window.__ModuleLoader__.load({ id: "dsh-ai-visual-data-report", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
let react = require("react");
let react_jsx_runtime = require("react/jsx-runtime");

//#region src/fragment.ts
/**
* Axirow插件的共享契约层：Node 端、浏览器端、测试三方共用的纯函数。
* 这里不 import 任何 Node 内置模块，保证浏览器沙箱可直接打包。
*/
/**
* 环境域名：默认生产域名 https://domery.ai，构建时可通过 DOMERY_BASE_URL 注入（tsdown define）。
*/
const DOMERY_BASE_URL = "https://domery.ai".replace(/\/+$/, "");
const TOKEN_PAGE_URL = `${DOMERY_BASE_URL}/skills-token`;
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
		errorKind: asString$1(root.errorKind),
		tokenPageUrl: asString$1(root.tokenPageUrl)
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
	for (const key of keys) {
		const value = asString(obj[key]);
		if (value) return value;
	}
	return "";
}
function firstNumber(obj, keys) {
	for (const key of keys) {
		const raw = obj[key];
		if (typeof raw === "number" && Number.isFinite(raw)) return raw;
		if (typeof raw === "string" && raw.trim() !== "") {
			const value = Number(raw);
			if (Number.isFinite(value)) return value;
		}
	}
}
function firstBoolean(obj, keys) {
	for (const key of keys) {
		const value = obj[key];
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
	for (const [key, entry] of Object.entries(input)) {
		if (SECRET_PARAM_KEY.test(key)) continue;
		if (Array.isArray(entry)) out[key] = entry.map((item) => sanitizeParamsOrValue(item));
		else if (entry !== null && typeof entry === "object") out[key] = sanitizeParams(entry);
		else out[key] = entry;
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
	return Object.entries(record).some(([key, entry]) => SECRET_PARAM_KEY.test(key) || hasSecretParam(entry));
}
function pickContainer(raw, entityKeys, wrappers) {
	let node = asRecord(raw);
	const hasEntity = (value) => entityKeys.some((key) => asString(value[key]) !== "" || typeof value[key] === "number");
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
		for (const key of listKeysOf([
			...keys,
			"list",
			"records",
			"rows",
			"items",
			"nodes",
			"resultList"
		])) if (Array.isArray(container[key])) {
			list = container[key];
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
				for (const key of listKeysOf([
					...keys,
					"list",
					"records",
					"rows",
					"items",
					"nodes",
					"resultList"
				])) if (Array.isArray(nestedRecord[key])) {
					list = nestedRecord[key];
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
				const key = `${item.itemId}\u0000${item.name}`;
				if (keys.has(key)) continue;
				keys.add(key);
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
	const key = firstString(field, [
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
	]) || key;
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
		key,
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
	if (raw !== null && typeof raw === "object") return Object.entries(asRecord(raw)).map(([key, entry]) => normalizeEngineField(entry, key)).filter((field) => field.key !== "");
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
	let ok = firstBoolean(node, [
		"ok",
		"success",
		"passed",
		"connected",
		"valid",
		"available"
	]);
	if (ok === void 0) {
		const status = firstString(node, [
			"status",
			"state",
			"result"
		]);
		if (/^(ok|success|succeeded|connected|passed|true|valid)$/i.test(status)) ok = true;
		else if (/fail|error|invalid|disconnect|denied|timeout/i.test(status)) ok = false;
	}
	if (ok === void 0) ok = firstString(node, [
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
		ok,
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
async function refreshSemanticRepoCache(options = {}) {
	if (inflight) return inflight;
	const task = (async () => {
		const now = Date.now();
		const tasks = [];
		if (options.forceUser === true || userCache === void 0 || !isFresh(userCache, now)) tasks.push(fetchRepoGroup("user"));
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
		border: "0.5px solid transparent",
		borderRadius: 7,
		background: colors.brand,
		color: "var(--dsw-alias-label-primary-foreground, #fff)",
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
async function skillsRequest(path, options = {}) {
	const params = new URLSearchParams();
	for (const [key, value] of Object.entries(options.query ?? {})) {
		if (value === void 0 || value === "") continue;
		params.set(key, String(value));
	}
	const queryText = params.toString();
	const method = options.method ?? "GET";
	const response = await fetchWithRetry(`/api/ai-visual-data-report/skills/${path}${queryText ? `?${queryText}` : ""}`, {
		method,
		headers: options.body !== void 0 ? { "content-type": "application/json" } : void 0,
		body: options.body !== void 0 ? JSON.stringify(options.body) : void 0,
		signal: options.signal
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
	for (const [key, value] of Object.entries(fields)) if (value) form.append(key, value);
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
async function platformLoginApi(action, locale) {
	const response = await fetchWithRetry("/api/ai-visual-data-report/oauth/login", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(locale ? {
			action,
			locale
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
	const pending = state?.status === "pending" && !!state.authorizeUrl;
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
			state?.signedIn ? null : pending ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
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
	function setParam(key, value) {
		setParams((current) => ({
			...current,
			[key]: value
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
		const options = field.options.length > 0 ? field.options : [{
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
				children: options.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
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
		const cached = getCachedSemanticRepos();
		if (cached) {
			const fresh = isSemanticRepoCacheFresh();
			show(cached, !fresh);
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
							onGoConversation && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: styles.primaryButton,
								title: t("repoGoConversationHint"),
								onClick: () => onGoConversation(repo.repoId),
								children: t("repoGoConversation")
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
						selectedLib && onGoConversation && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: styles.primaryButton,
							title: t("repoGoConversationHint"),
							onClick: () => onGoConversation(selectedLib.repoId),
							children: t("repoGoConversation")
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
		style: styles.page,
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
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: styles.primaryButton,
								title: t("repoGoConversationHint"),
								onClick: () => {
									const repoId = detail.repo.repoId;
									closeDetail();
									onGoConversation(repoId);
								},
								children: t("repoGoConversation")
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
	"openTokenPage": "去Axirow获取 Token →",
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
	"retryToken": "去Axirow获取 Token →",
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
	"panelLabel": "报告产物",
	"artifactsPageTitle": "报告产物",
	"artifactsPageHint": "这里列出本插件生成并定位过的 PPT / HTML / 插画报告；点击顶部标签或「预览」即可在当前面板内打开。",
	"artifactsRefresh": "刷新",
	"artifactsLoading": "正在加载…",
	"artifactsEmpty": "还没有生成过报告产物。在对话里把分析结论生成 PPT / HTML / 插画报告后，产物会出现在这里。",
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
	"uiSettingsHint": "可按需隐藏本插件在左侧边栏和聊天输入框中添加的入口；修改立即生效，并保存在当前浏览器。",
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
	"openTokenPage": "Get a token on Axirow →",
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
	"retryToken": "Get a token on Axirow →",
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
	"panelLabel": "Report artifacts",
	"artifactsPageTitle": "Report artifacts",
	"artifactsPageHint": "PPT, HTML and illustration reports generated and located by this plugin. Click a tab or Preview to open one inline in this panel.",
	"artifactsRefresh": "Refresh",
	"artifactsLoading": "Loading…",
	"artifactsEmpty": "No report artifacts yet. Generate a PPT, HTML or illustration report from a conclusion in a chat and it will appear here.",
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
	"uiSettingsHint": "Hide the entries this plugin adds to the left sidebar and chat composer. Changes apply immediately and are saved in this browser.",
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
	let key = 0;
	while ((match = pattern.exec(text)) !== null) {
		if (match.index > cursor) parts.push(text.slice(cursor, match.index));
		const token = match[0];
		if (token.startsWith("**")) parts.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: token.slice(2, -2) }, key++));
		else if (token.startsWith("`")) parts.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
			style: mono,
			children: token.slice(1, -1)
		}, key++));
		else {
			const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
			const href = linkMatch?.[2] ?? "";
			parts.push(href.startsWith("http") ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
				style: link,
				href,
				target: "_blank",
				rel: "noreferrer",
				children: linkMatch?.[1]
			}, key++) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: linkMatch?.[1] ?? token }, key++));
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
	let key = 0;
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
			}, key++));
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
			}, key++));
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
			}, key++));
			continue;
		}
		if (line.trim().startsWith("|")) {
			const rows = [];
			while (index < lines.length && lines[index].trim().startsWith("|")) {
				rows.push(lines[index].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
				index += 1;
			}
			const [head, ...tail] = rows.filter((r) => !r.every((c) => /^[-: ]+$/.test(c)));
			nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
				style: table,
				children: [head && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tr", { children: head.map((c, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
					style: cell,
					children: inline(c)
				}, i)) }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: tail.map((r, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tr", { children: r.map((c, j) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
					style: cell,
					children: inline(c)
				}, j)) }, i)) })]
			}, key++));
			continue;
		}
		if (line.trim() === "") {
			index += 1;
			continue;
		}
		nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
			style: { margin: "4px 0" },
			children: inline(line)
		}, key++));
		index += 1;
	}
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: nodes });
}
function MetaBody({ meta, t, onOpen, onPreview }) {
	switch (meta.kind) {
		case "domery-token": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: muted,
				children: meta.hasToken ? t("tokenReady") : t("tokenMissing")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: mono,
				children: meta.tokenFile
			}),
			!meta.hasToken && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: { marginTop: 6 },
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
					style: link,
					href: TOKEN_PAGE_URL,
					target: "_blank",
					rel: "noreferrer",
					children: t("openTokenPage")
				})
			})
		] });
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
		case "domery-error": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: muted,
				children: meta.tool
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: meta.message }),
			meta.errorKind === "auth" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: { marginTop: 8 },
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
					style: link,
					href: meta.tokenPageUrl,
					target: "_blank",
					rel: "noreferrer",
					children: t("retryToken")
				})
			})
		] });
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
	for (const key of keys) {
		const node = snapshot.nodes.get(key);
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
		const key = `${meta.conversationId}:${meta.fileName}`;
		if (seen.has(key)) continue;
		seen.add(key);
		items.push(meta);
	}
	return items;
}
/** 回答结束后汇总本轮生成的产物：预览 + 去Axirow，不受工作步骤折叠影响。 */
function ArtifactsTurnTail({ turn, useChat, openPreview, t }) {
	const items = useChat((snapshot) => artifactsOfTurn(snapshot, turn.turn));
	if (items.length === 0) return null;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Shell, {
		title: t("titleArtifacts", { total: items.length }),
		children: items.map((meta) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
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
					style: link,
					href: meta.platformUrl,
					target: "_blank",
					rel: "noreferrer",
					children: t("artifactOpenInPlatform")
				})]
			})]
		}, `${meta.conversationId}:${meta.fileName}`))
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
function ArtifactPreviewView({ target, t }) {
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
		style: {
			boxSizing: "border-box",
			height: "100%",
			display: "flex",
			flexDirection: "column"
		},
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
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
				style: outlineButton,
				href: platformUrl,
				target: "_blank",
				rel: "noreferrer",
				children: t("artifactOpenInPlatform")
			})]
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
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
		})]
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
async function domeryLoginApi(action, signal, locale) {
	const response = await fetchWithRetry("/api/ai-visual-data-report/oauth/login", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(locale ? {
			action,
			locale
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
const DASHBOARD_SHARED_STYLE_SLOT = "ai-dashboard.dashboards.shared-style";
const SHARED_REPORT_STYLE_STORAGE_KEY = "ai-dashboard.report-style.v1";
const OVERVIEW_TAB = "__overview__";
const REPORT_STYLE_STORAGE_KEY = "ai-visual-data-report.report-style.v1";
function isStoredArtifact(value) {
	if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
	const item = value;
	return typeof item.conversationId === "string" && item.conversationId !== "" && typeof item.fileName === "string" && item.fileName !== "";
}
async function fetchStoredArtifacts(signal) {
	const response = await fetchWithRetry("/api/ai-visual-data-report/artifacts", { signal });
	const payload = await response.json().catch(() => null);
	if (!response.ok) throw new Error(typeof payload?.message === "string" ? payload.message : `HTTP ${response.status}`);
	if (!Array.isArray(payload?.artifacts)) return [];
	return payload.artifacts.filter(isStoredArtifact).map((item) => ({
		conversationId: item.conversationId,
		fileName: item.fileName,
		sourcePath: typeof item.sourcePath === "string" ? item.sourcePath : "",
		platformUrl: typeof item.platformUrl === "string" ? item.platformUrl : "",
		artifactType: item.artifactType === "ppt" || item.artifactType === "illustration" ? item.artifactType : "html",
		title: typeof item.title === "string" ? item.title : "",
		createdAt: typeof item.createdAt === "string" ? item.createdAt : ""
	}));
}
async function removeStoredArtifact(item) {
	const response = await fetchWithRetry(`/api/ai-visual-data-report/artifacts?${`conversationId=${encodeURIComponent(item.conversationId)}&fileName=${encodeURIComponent(item.fileName)}`}`, { method: "DELETE" });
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
	return `${item.conversationId}:${item.fileName}`;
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
	const [activeTab, setActiveTab] = (0, react.useState)(OVERVIEW_TAB);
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
	async function remove(item) {
		setError("");
		try {
			await removeStoredArtifact(item);
			setArtifacts((current$1) => current$1.filter((entry) => !(entry.conversationId === item.conversationId && entry.fileName === item.fileName)));
		} catch (reason) {
			setError(reason instanceof Error ? reason.message : String(reason));
		}
	}
	const current = activeTab === OVERVIEW_TAB ? void 0 : artifacts.find((item) => artifactTabKey(item) === activeTab);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: {
			boxSizing: "border-box",
			height: "100%",
			display: "flex",
			flexDirection: "column",
			color: "var(--dsw-alias-label-primary, #1f2329)"
		},
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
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
				artifacts.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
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
		}), current ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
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
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h1", {
						style: {
							margin: "0 0 6px",
							fontSize: 20,
							fontWeight: 600
						},
						children: t("artifactsPageTitle")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							...muted,
							marginBottom: 14
						},
						children: [t("artifactsPageHint"), artifacts.length > 0 ? ` · ${t("artifactsCount", { total: artifacts.length })}` : ""]
					}),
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
					!loading && !error && artifacts.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: card,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: muted,
							children: t("artifactsEmpty")
						})
					}),
					artifacts.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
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
		})]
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
	try {
		await fetchWithRetry("/api/ai-visual-data-report/style", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({ style })
		});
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
function apply(ctx) {
	const sidebarRight = ctx.sidebarRight;
	const sidebarRightTabs = ctx.sidebarRightTabs;
	const locale = ctx.locale;
	ctx.effect(() => locale.register(LOCALE_NAMESPACE, {
		zh: ZH_MESSAGES,
		en: EN_MESSAGES
	}), "ai-visual-data-report.locale");
	const boundT = locale.bind(LOCALE_NAMESPACE);
	const reportLocale = () => {
		try {
			const active = (locale.getSnapshot?.() ?? locale.getLocale())?.active;
			if (!active) return;
			fetchWithRetry("/api/ai-visual-data-report/locale", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ locale: active })
			}).catch(() => void 0);
		} catch {}
	};
	ctx.effect(() => {
		const unsubscribe = locale.subscribe?.(reportLocale);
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
		openPreview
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
						return locale.getLocale().active;
					} catch {
						return;
					}
				},
				onGoConversation: openConversationWithSemanticRepo,
				onAskRecommended: openConversationWithRecommendedQuestion
			})));
			const stopSemanticSidebar = pluginSlots.inject("sidebar.panellist", () => pluginSlots.register({
				name: "sidebar.panellist",
				id: SEMANTIC_PANEL_ID,
				order: 20,
				locale: LOCALE_NAMESPACE,
				label: () => boundT("semanticPanelLabel")
			}, SemanticPanelIcon));
			const stopArtifactsMain = pluginSlots.inject("main", () => pluginSlots.register({
				name: "main",
				key: PANEL_ID,
				locale: LOCALE_NAMESPACE
			}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StandaloneArtifactsPanel, { ...props })));
			const stopArtifactsSidebar = pluginSlots.inject("sidebar.panellist", () => pluginSlots.register({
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
	}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DomeryAccountSettings, {
		t: props.t,
		getLocaleId: () => {
			try {
				return locale.getLocale().active;
			} catch {
				return;
			}
		}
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
				return locale.getLocale().active;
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