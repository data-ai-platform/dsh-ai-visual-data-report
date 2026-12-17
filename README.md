# dsh-ai-visual-data-report

把 Domery 数据分析能力接入 DeepSeek Harness（dsh）：OAuth2 登录、查询知识库、发起分析会话、轮询结果、获取会话产物文件、把分析结论生成 PPT / HTML / 插画报告并在 DSH 里预览，渲染结果卡片。

## 能力

| 组成 | 内容 |
| --- | --- |
| 工具 | `set_token`、`oauth_login`、`oauth_login_wait`、`list_repos`、`ask`、`make_ppt`、`make_html`、`make_illustration_report`、`poll`、`fetch_artifact`、`workspace_files` |
| 技能 | `domery-analysis`：列知识库 → 推荐确认 → 发起分析 → 轮询 → 展示 Markdown 结论 → 追问；可选 OAuth 登录、把结论生成 PPT / HTML / 插画报告、获取产物文件 |
| 系统提示 | `tool:domery`，引导模型何时调用工具与技能 |
| 浏览器端 | 插件页账号状态与登录按钮、Token 状态、OAuth 授权卡片、知识库列表、会话卡片、Markdown 结果卡片、PPT / HTML / 插画报告生成与产物卡片（原地预览 + 去 Domery 查看/编辑）、回答下方产物区、产物文件列表、知识库列表右侧栏预览 |

完整结构化数据写入 `presentationMeta`（`block.meta`），模型只接收精简文本，浏览器端负责渲染。

## 界面语言

- 客户端会把 DSH 当前语言（zh / en）上报给 Host：`POST /api/dsh-ai-visual-data-report/locale`。
- 英文界面下，`make_ppt` / `make_html` / `make_illustration_report` 的工具描述、参数说明、追加到结论里的指令、以及返回给模型的提示文本都会切换成英文；其他语言回退英文。
- 中文界面沿用中文文案；已经包含指令的结论不会重复追加（中英文都会识别）。

## 命名约定

- 包名 / 插件名：`dsh-ai-visual-data-report`，插件条目 id：`dsh-ai-visual-data-report-plugin`
- 工具名保持 `domery_*`，技能名保持 `domery-analysis`，OAuth 回调固定 `/domery/oauth/callback`：这些是模型提示词、已注册 redirect_uri 和既有会话依赖的稳定标识
- token 文件：`~/.dsh/dsh-ai-visual-data-report/token`，与原测试插件隔离
- 默认域名：`https://domery.ai`

## 插件介绍（插件管理页）

- 标题与介绍文案来自 `locale/zh.json`、`locale/en.json` 的 `meta.title` / `meta.description`。
- `meta.detail` 指向 `docs/DETAIL.zh.md` / `docs/DETAIL.md`，两份文档共用一张 GIF 动图 `docs/preview.gif`（1280×720，来自 `Data-Visualization.gif`）：数据可视化效果展示；本地化说明放在图片 alt 文案和 `meta.description`。
- 打包时需要同时带上 `locale/` 与 `docs/` 目录（已写入 `package.json` 的 `files` 和 `scripts/pack_env.sh`）。

## 国际化

- 客户端通过 `ctx.locale` 注册 `dsh-ai-visual-data-report` 命名空间的 `zh` / `en` 字典，字典放在 `locale/zh.json`、`locale/en.json` 的 `messages` 中。
- 所有 slot 注册都声明 `locale: 'dsh-ai-visual-data-report'`，组件通过框架注入的 `t` 实时响应语言切换；其他内置语言会回退到英文。
- 从插件页发起登录时，OAuth 回调结果页也跟随当前语言（zh / en）；从对话工具发起的登录结果页默认中文。
- 工具返回里的服务端错误详情按服务端原文显示，不在客户端翻译。

## 环境

- Node.js 22+
- dsh 0.3+（知识库 `turnTail` 持久卡片依赖该版本）
- pnpm（dsh 用它管理 profile 依赖）

## 安装

```bash
dsh plugin --profile web add -w dsh-ai-visual-data-report
dsh --profile web --dump-config | grep -A2 dsh-ai-visual-data-report
```

组装结果中出现下面这行即安装成功：

```yml
- id: dsh-ai-visual-data-report-plugin
  name: 'dsh-ai-visual-data-report'
```

`-w` 对应 profile 自带的 `pnpm-workspace.yaml`。升级与卸载：

```bash
dsh plugin --profile web update -w dsh-ai-visual-data-report
dsh plugin --profile web remove -w dsh-ai-visual-data-report
```

从源码打包的 tarball 也可以直接安装：

```bash
npm run pack:tarball
dsh plugin --profile web add -w "file:$(pwd)/$(ls dist/dsh-ai-visual-data-report-*.tgz | tail -1)"
```

## 使用

1. 需要登录时，助手调用 `oauth_login` 返回授权链接，用户完成 OAuth2 授权后调用 `oauth_login_wait` 保存 token。也可以打开 token 页面复制个人 token，交给助手调用 `set_token` 保存到 `~/.dsh/dsh-ai-visual-data-report/token`（权限 600）。
2. 提出数据问题，助手列出可用知识库并推荐选择。
3. 确认后发起分析（`ask` 返回 `conversation_id` 和 `message_id`）、轮询结果（`poll` 可传 `message_id`），web 端展示 Markdown 结论卡片与平台会话链接。
4. 可以继续追问，复用同一会话。
5. 需要图表、Excel 等其他分析产物文件时，助手按会话获取产物文件与下载链接（链接默认 20 分钟有效，使用前重新获取）；PPT / HTML / 插画报告等生成产物不下载，统一引导到 Domery 查看。

### 把分析结论做成 PPT / HTML / 插画报告

用户要把分析结论做成视觉产物时，助手按下面的流程执行：

1. 按目标类型调用 `make_ppt` / `make_html` / `make_illustration_report`，传入 `conclusion`；如有原分析会话可同时传入 `conversation_id`，需要关联知识库时可传 `repo_ids` / `item_ids`。工具会在结论末尾追加对应指令（PPT / HTML 为「请使用这个结论生成ppt / html，并将产物的详细路径写到结论中」，插画报告为「请使用这个结论生成插画报告（使用画图工具），并将产物的详细路径写到结论中」）并调用 `new`，返回 `conversation_id`、`message_id` 和 `artifact_type`。
2. 调用 `poll`，传入 `conversation_id` 和 `message_id` 等待生成完成。HTML / 插画报告可能需要几分钟，`poll` 返回 `pending` / `timeout` 时继续调用。
3. 调用 `fetch_artifact`，传入 `conversation_id`、`artifact_type` 和 `poll` 返回的结论。工具会调用 `workspace_files`，按结论里写出的产物路径定位对应文件，返回产物卡片和 Domery 会话链接。
4. 把用户引导到 Domery 查看/编辑该产物。插件不下载文件、不调用 `present`，也不向用户提供 `fileUrl` / 预签名下载链接。

`conversation_id`、`repo_ids`、`item_ids` 都是可选的：原分析会话可以直接复用 `conversation_id` 做追问；不传上下文时也可以仅凭结论新建会话发起生成。`poll` 的 `message_id` 参数用于只等待此次生成请求的 system 消息，避免在追问会话中取到旧结论。

产物卡片的按钮会打开 Domery 会话链接，平台会自动进入产物区。当前 `workspace_files` 只返回文件名和预签名链接，没有工作台 `dashboardId` / 编辑 URL，因此插件暂时不能直接拼出 `/workspace/slide/<id>?isEdit=true` 这类编辑页；如果后端在产物接口中增加编辑链接或 `dashboardId`，可以直接把按钮切换到编辑页。

### 产物预览（产物区）

生成的 PPT / HTML / 插画报告会在回答下方汇总成「Domery 产物」卡片（`conversation.chat.turnTail`），每项都有「预览」和「去 Domery 查看/编辑」两个入口；产物卡片本身也有同样的按钮。预览在右侧栏标签页中打开，同一会话复用同一个标签：

- HTML / 插画报告：Host 端取回产物 HTML 原文，通过同源路由 `GET /api/dsh-ai-visual-data-report/artifact/html` 返回，右侧栏用沙箱 iframe 渲染，产物页面里的内联脚本和 CDN 资源可以正常加载。
- PPT：Host 端取回 `.pptx` 字节，调用 DSH 的 `officeKit.renderImages` 用 LibreOffice 渲染每页 PNG，右侧栏按页纵向展示；渲染结果缓存 10 分钟。若当前 Host 没有 `officeKit`，会提示到 Domery 查看。
- 预览请求走 `POST /api/dsh-ai-visual-data-report/artifact/preview`，Host 每次都用 token 重新调用 `workspace_files` 取最新链接，因此不会把预签名地址暴露给浏览器，也不需要用户下载文件。

### OAuth2 登录

- 客户端：公开客户端 `deepseek-harness`，授权码模式 + PKCE S256，`scope=skills`。
- 授权页：`/connect/authorize`；token：`/external/abi_shakespeare/oauth/token`。
- DSH 回调路由固定为 `/domery/oauth/callback`，默认地址由当前 DSH Web 地址推导，需要在 OAuth client 的 `redirect_uris` 中登记。例如当前测试会话的 DSH 地址是 `http://127.0.0.1:63164` 时，对应回调是 `http://127.0.0.1:63164/domery/oauth/callback`。
- 回调来自跨站浏览器跳转；插件在 WebServer 路由认证前通过 `webserver/request` 中间件处理，避免 `Sec-Fetch-Site: cross-site` 被 403 拒绝；回调中的 `state` 和 PKCE 仍由插件校验。
- 登录成功后 access token 写入现有 `tokenFile`，后续工具直接使用。
- 卡片和工具文案只展示「打开 Domery 授权页面」按钮，不显示回调地址或链接参数。
- 插件页面（`plugins.bundle.config`）展示 Domery 账号状态和「登录 Domery / 重新登录 Domery」按钮，登录后按钮自动变为已登录状态。
- 注意：如果网关对 `/oauth/**` 要求平台登录，token 端点可能返回 `401 Login credential is missing`；需要网关把 token 端点加入匿名白名单，或把 `oauthTokenUrl` 指向允许匿名访问的地址。

### 知识库列表卡片与右侧预览

DSH 0.3 默认在回答结束后折叠本轮工作步骤，工具调用卡片会被收进“已完成 / 工作步骤”。插件额外注册了 `conversation.chat.turnTail`：本轮如果调用过 `list_repos`，会在最终回答下方再渲染知识库列表卡片，不受工作步骤折叠影响。

回答下方的 `turnTail` 卡片只显示摘要和“在右侧查看”按钮，不再展开具体条目；完整列表在右侧栏标签页中展示。点击按钮后在右侧栏打开列表标签页，同一会话内重复打开会复用并更新该标签。标签数据会按会话保存在本机 `localStorage`，刷新页面后仍可恢复。

右侧栏知识库列表标签页顶部提供“去 Domery 查看你的知识库”按钮，跳转到当前环境的 `/knowledge` 页面（默认 `https://domery.ai/knowledge`）。

想查看所有工具调用细节，可在 `设置 → 通用设置 → 会话偏好 → 工作步骤展示` 选择“完全展开”。

支持的 `action`：`new`、`list`、`repo_list`、`workspace_files`。

Web 端默认地址 `http://127.0.0.1:3080`，插件客户端资源位于 `/plugins/dsh-ai-visual-data-report/client.js`。

## 配置

在 profile / 补丁层覆盖 `cordis.patch.yml` 中 `dsh-ai-visual-data-report` 行的 `config`：

| 配置 | 默认值 | 说明 |
| --- | --- | --- |
| `apiUrl` | `https://domery.ai/external/abi_shakespeare/openapi/open/skills` | 业务 API endpoint |
| `fileUploadUrl` | `https://domery.ai/external/abi_shakespeare/openapi/open/file_upload` | 文件上传 endpoint |
| `oauthAuthorizeUrl` | `https://domery.ai/connect/authorize` | OAuth 授权页 |
| `oauthTokenUrl` | `https://domery.ai/external/abi_shakespeare/oauth/token` | OAuth token 端点 |
| `oauthClientId` | `deepseek-harness` | OAuth 客户端 ID |
| `oauthScope` | `skills` | OAuth scope |
| `oauthRedirectUri` | 空（按当前 DSH 地址推导 `/domery/oauth/callback`） | OAuth 回调地址；必须是 DSH 能接收的地址 |
| `tokenFile` | `~/.dsh/dsh-ai-visual-data-report/token` | token 落盘位置 |
| `tokenPageUrl` | `https://domery.ai/skills-token` | 取 token 页面 |
| `knowledgeUrl` | `https://domery.ai/knowledge` | 创建知识库页面 |
| `platformUrlPrefix` | `https://domery.ai/ai-chat?conversation=` | 会话查看链接前缀 |
| `pollIntervalMs` | `5000` | 轮询间隔 |
| `maxWaitMs` | `1800000` | 单次 `poll` 最长等待（30 分钟） |
| `requestTimeoutMs` | `30000` | 单次 HTTP 超时 |
| `fileUploadTimeoutMs` | `120000` | 文件上传单次请求超时 |
| `repoPreviewLimit` | `20` | 模型可见的知识库行数 |
| `workspaceFilePreviewLimit` | `30` | 模型可见的产物文件行数 |

## 环境与打包

插件内所有 URL 都基于同一个环境域名生成：API、Token 页面、知识库页面、会话查看链接、技能正文和浏览器端链接。构建时可用 `DOMERY_BASE_URL` 注入域名，默认是生产域名 `https://domery.ai`。

生产包：

```bash
npm run pack:prod
```

产物为 `dist/dsh-ai-visual-data-report-1.0.10.tgz`。

需要回归测试环境（域名 `https://testdomery.woa.com`）时：

```bash
npm run pack:test
```

产物为 `dist/dsh-ai-visual-data-report-1.0.10-test.1.tgz`，打包后会把工作区 `lib/` 恢复为生产构建。也可以直接指定其他环境域名：

```bash
DOMERY_BASE_URL=https://testdomery.woa.com npm run build
```

## 开发

```bash
DSH_HOST_MODULES=<dsh 安装目录>/node_modules npm run build
npm run typecheck
npm test
```

构建脚本会安装依赖、链接与宿主同版本的 `@deepseek-ai/*`、用 tsdown 双端打包，并自检浏览器端产物（单文件 CJS、无动态 import、依赖白名单）。

| 路径 | 内容 |
| --- | --- |
| `src/index.ts` | `apply` / `Config` / `inject` / 系统提示 |
| `src/config.ts` | schemastery 配置 schema |
| `src/api.ts` | Domery OpenAPI 客户端（fetch 可注入） |
| `src/fragment.ts` | Node / 浏览器 / 测试共用的数据契约 |
| `src/tools.ts` | 7 个 `defineTool` |
| `src/skill.ts` | SkillProvider 与技能正文 |
| `src/client/index.tsx` | keyed Toolview |
| `lib/index.js` | Node 端 ESM 产物 |
| `lib/client.js` | 浏览器端 CJS 单文件，带 `__ModuleLoader__` 包装 |
| `scripts/` | 依赖链接、构建、产物自检、profile 同步 |
| `test/` | 契约、API 客户端、工具全链路与注册集成测试 |
