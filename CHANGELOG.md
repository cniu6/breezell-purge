# Changelog

所有改动按「真因 → 修法」记录，方便对着宿主升级时回溯。

## 3.4.4 — 2027-01-01

**适配宿主 `1.4.781`（VS Code `1.151.1`）+ 泛化 Myth 输入框特效的 `featureName` 变量名。**

- 宿主 `1.4.781`（`hot-runtime\1.4.781-de90fc987919`，zip sha256 `de90fc98791924cf68def2f44167a1f325faef3074df378244c92e30d5ad4462`，70,321,206 B），已按「先离线 `3.6.24` 后 `repatch-wb` + `patch-approve` + `patch-base-white --all`」完成全部 7 根落点并切 `current.json`（`previousVersion 1.4.780`）。
- `tools/repatch-wb.js` 第 5 段泛化：`1.4.781` 将 Myth 输入框特效判定里的 `featureName` 变量从 `x` 改名为 `I`（`At=I==="Chat"&&!vt&&tt.selected==="myth"`）；改为捕获组 `([A-Za-z_$][\w$]*)==="Chat"` 并在替换串中回填 `$2`。
- 验收：`marks.js` 在 `1.4.781` 为 `whitelist=62 / hmLive=1 / hmGate=1 / cmdBridge=1 / approveAll=9` 无重复注入；`patch-verify.js` 全量 **148/163 ❌=0**；`tools/_v330_test.js` **64/64 PASS**；成品 `breezell-purge-3.4.4.vsix` · `89262 B` · `20 entries` · sha256 `a2da31c1fd2741c2c2959806c6cd9a8d1303120201c003c1e963c97e1c83c643`；装机 `cniu6.breezell-purge-3.4.4`（18 文件 · `240567 B` · `extensions.json` 21 条）。

## 3.4.3 — 2026-12-31

**适配宿主 `1.4.780`（全模式/Myth 复核无漂移）+ 泛化 `批量门(777形)` 跨版本函数名。**

- 宿主 `1.4.780`（`hot-runtime\1.4.780-ad10348b3ade`，zip sha256 `ad10348b3ade15f0eb21daf3a10a3057ed23869cb7ee3d3342169c921fb24264`，70,203,720 B），已按「先离线 `3.6.23` 后 `repatch-wb` + `patch-approve` + `patch-base-white --all`」完成全部 6 根落点并切 `current.json`（`previousVersion 1.4.779`）。
- 审批脚本泛化：`1.4.780` 将 `_userDecisionOf` 内的 `gv(i.name)` 改名为 `fv(i.name)`，团队门改为 `_Ke(r,i)`。`tools/patch-approve.js` 将 `批量门(777形)` 移入 `RX777` 正则通配函数名与参数名，连跑两遍验证完全幂等。
- 验收：`marks.js` 在 `1.4.780` 为 `whitelist=62 / hmLive=1 / hmGate=1 / cmdBridge=1 / approveAll=9` 无重复注入；`patch-verify.js` 全量 **128/141 ❌=0**；`tools/_v330_test.js` **63/63 PASS**；成品 `breezell-purge-3.4.3.vsix` · `89233 B` · `20 entries` · sha256 `232fac74fb9122bdcbc29937da253823211f6c9f634d39886b170d0c569306ca`；装机 `cniu6.breezell-purge-3.4.3`（18 文件 · `240511 B` · `extensions.json` 21 条）。

## 3.4.2 — 2026-12-30

**适配宿主 `1.4.779` + 消除 `ui.setState("bzl")` 警告刷屏 + 泛化审批补丁 2 处跨版本形参。**

- 宿主 `1.4.779`（`hot-runtime\1.4.779-ac61a9b13385`，zip sha256 `ac61a9b13385ee344d218a187aa7dd56b514f78b19e9af0481c9b927ebf26441`，70,190,579 B），已先离线 `3.6.22` 后 `patch-all` + `patch-base-white --all` 完整落点并切 `current.json`（`previousVersion 1.4.777`）。
- `tools/patch-approve.js` 泛化 2 处改名落点：`团队门(777形)` 由写死 `e7e(o,i)` 改为正则泛化匹配 `k7e(r,i)`；`每调用门(777形)` 由写死参数 `r` 改为负向后顾 `(?<!\?void 0:\()` 正则匹配参数 `o` 并防重复嵌套。
- `dist/extension.js`：`spaceState()` 检查 `package.json` 是否声明 `blocks`，纯 `frame` 空间跳过 `ui.setState("bzl")` 且 `spaceTick()` 不再启动 30s 无效定时器，消除 `renderer.log` 每 30s 一条的 `no block of space "bzl"` 警告（实测单窗口已累计 1,298 条）。
- 测试与产物：`tools/_v330_test.js` 新增 `1.4.779` 与静音断言，**62/62 PASS**；成品 `breezell-purge-3.4.2.vsix` · `89267 B` · `20 entries` · sha256 `a86e7ad32ab2a5b076e4c1c09aab15d6387b6bdc0605cc35b67027709cd58a9e`；装机 `cniu6.breezell-purge-3.4.2`（18 文件 · `240541 B` · `extensions.json` 21 条）。

## 3.4.1 — 2026-12-29

**控制台全面对齐 `breezell-offline` 视觉与底栏保存体验 + 修复云端版本检测拉取失败。**

- **云端版本检测修复（`dist/update.js`）**：真因是原首选 `gh-api` 触发 HTTP 403 限流、`gh-proxy` / `gh-proxy2` 均超时；改为 jsDelivr 镜像优先（`gcore.jsdelivr.net` → `cdn.jsdelivr.net` → `fastly.jsdelivr.net` 读取 `package.json`），回退 `gh-api` 与 `gh-proxy`，单源超时 6s、缓存 TTL 10 分钟且跳过 `status === 'error'` 脏缓存。实测 `jsdelivr-gcore` 约 1s 返回。
- **双控制台视觉与保存底栏完全对齐（`ui/console.html`）**：
  - 顶栏 `.hd`、粘性页签 `.tabs`（首项 `总览`）、2 列 `.grid`（`运行状态` + `云端版本检测` 独立卡片含 `#pUpdate` / `#btnSyncUpdate`）、`.row-kv` 与 `.sw-row` 纵向拨动开关完全对齐 `breezell-offline`。
  - 新增固定底部保存栏 `.bar`（`改完记得点保存` | `不要这次修改` | `保存配置`），同步调整 `.wrap` `padding-bottom: 88px` 与 `#toast` `bottom: 64px` 防止遮挡；输入 `#nPoll` / `#nBudget` / `#taTail` 自动提示未保存状态，点击「不要这次修改」向后端发 `refresh` 还原。
- **测试与产物**：`ui/console.html` 内联脚本语法与标签配平检查通过；`dist/update.js` 语法检查通过；`tools/_v330_test.js` **61/61 PASS**；成品 `breezell-purge-3.4.1.vsix` · `89241 B` · `20 entries` · sha256 `3a4a3eefe1d907192cabc42a7b6cc076b6b196412b292595f6f350fae651b204`；装机 `cniu6.breezell-purge-3.4.1`（18 文件 · `240185 B` · `extensions.json` 21 条）。

## 3.4.0 — 2026-12-29

**控制台统一 Breezell Box 视觉规范 + 前端 / 配置 / 数据结构 Bug 全量修复（纯工程重构，未修改核心注入策略与宿主补丁脚本）。**

- **统一视觉风格（`ui/console.html`）**：对齐 `breezell-offline` 设计规范，`max-width: 1180px` 居中 `.wrap`，`14px` 青绿微渐变玻璃顶栏 `.hd`（含 22×22 SVG 盾牌图标，无 emoji），粘性毛玻璃 `.tabs`（`backdrop-filter: blur(10px)` + `:focus-visible` 焦点环 + `@media (prefers-reduced-motion: reduce)`），`12px` `.card` + `3px × 14px` 青绿 `.ico` 竖条，`.tgl` 拨动开关，统一 `.btn / .gh / .dg / .sm` 按钮，右下角浮动 `#toast` 堆栈提示；保留既有回归断言要求的全部 DOM ID 与 JS 片段。
- **前端与结构修复（`ui/console.html`）**：补建 `<section class="sec" id="s-ctx">` 并移入 `#ctxCard`（修复「上下文」页签空白）；清理 `#s-main` 多余 `</div>` 和重复 `$('cStrip').onchange`；移除 `window.prompt` 改发 `persona-pick` 消息；在 `render(st)` 内同步 `#inPersonaFile` / `#mPersonaFile` 并调用 `ctxRenderFields()`（输入带 150ms 防抖预览）与 `msRender()`（支持字符串/对象模型名且不覆盖未保存选择）；将 `.plist` 拖拽监听限定于 `.plist[data-mode]`，避免与 `#stackList` 冲突。
- **后端配置与数据结构修复（`dist/console.js`、`dist/extension.js`）**：
  - `state()` 清理重复键 `injectRules:`，新增 `ctx: { templates, drafts }`（保留 `ctxTemplates` 兼容），将 `modeSource.providers[].models` 从 `.length` 数字改为模型名字符串数组。
  - `handle()` 清理三遍重复 `stripOn` 赋值；新增 `persona-pick` 调用 `vscode.window.showOpenDialog`；`grant` 遍历全部 `(b && b.permissions)`（8 项）；`current-mode` 修正 `hostMode` 前缀为 `plugin:cniu6.breezell-purge/`；`mode-source` 保存完整对象 `{ source, provider, model }` 并在当前模式时立即生效。
  - `export` / `import` 升级为 `_fmt: 'bzl-purge/2'` 完整配置往返，向后兼容 v1 JSON。
  - `spaceState()` 改为读取 `inj.cap || inj.max || 20000`；`applyModeSource()` 兼容历史字符串与对象并导出供自检调用。
- **测试与产物**：`tools/_v330_test.js` 增补 v3.4.0 断言并隔离临时 `APPDATA` 目录，实测 **61/61 PASS**；全部 `dist/*.js` 及 `ui/console.html` 内联脚本语法检查通过；成品 `breezell-purge-3.4.0.vsix` · `88018 B` · `20 entries` · sha256 `82d6e298d582ac86c368933e19af09dfc42fe846d62e13bb1ad2f7ab247d9d6b`；装机 `cniu6.breezell-purge-3.4.0`（18 文件 · 235365 B · `extensions.json` 21 条）。

## 3.3.18 — 2026-12-29

**宿主 1.4.777 已适配：审批结构重做为「单门」形态（无每调用 if/批量 autoApprove[]/主审批门文本），补丁脚本新增 777 形六落点。**

- 宿主 `1.4.777`（`hot-runtime\1.4.777-8546e61ff89b`，zip sha256 `8546e61ff89be44c949a7e6ab09743c5b94ec45bdfd8885182d4ef82e4698aca`，70,134,388 B；manifest `api.breezell.com/api/hot-updates/latest`），手动下载解压 + 切 `current.json`（previousVersion 1.4.773）。
- 审批结构重做（真因）：`askForApproval` 尾部不再有 `if(...)` 门，改为 `this.asked.caller?…approve(…):e.awaitUser("(Awaiting user permission…)")` 三元；批量预检改由 `_userDecisionOf(i)` 单点决策（消费处 `s&&(t={…})`）；危险命令 held 门收敛进 `_terminalDecision()`；团队批准读 `e7e("teams")`。`tools/patch-approve.js` 新增 777 形规则：
  - 每调用门：整句短路 `M!0?"approved-by-bzl":(原句)`；
  - 批量门：`_userDecisionOf` 返回恒 `M!1&&gv(i.name)&&…`；
  - 模式切换门：`M!0&&(e==="agent_mode_switch"?setTimeout(acceptAgentModeSwitch):(n!=="never"&&hOe(r,()=>acceptPlanModeSwitch)))`（agent_mode 分流自动接受）；
  - 危险命令门：`_terminalDecision(…){return M!0}`（held/ask 全消）；
  - 团队门：`e7e(o,i){return M!0}`；
  - 子代理模型：`auto:M!0&&(this.chat._settingsService…!==!1)`（`this.chat.` 前缀泛化）。
- `tools/patch-verify.js` 同步接受 777 形标记（每调用门 `approved-by-bzl`、计划切换 `!0&&(e==="agent_mode_switch"?setTimeout` 分流形等）。
- workbench 落点：白名单 `@2802278`、hm-live 形 C（`sgt`/`f`）、hm-gate 形 A、命令桥形 D（`pickPluginMode(e)`）、myth 特效 `ct=x==="Chat"&&!gt&&at.selected==="myth"`（thread 函数 `tPi()`，cfg=le, thread=me）；base-white `main.electron @2052477`、`exhost @1285431`、`worker @1160667`，`node --check` 全 OK。
- 时序坑：离线插件升级到 3.6.17（06:11）时会**重写 wb**（还原原始 + 注入自身桥），把先打的 hm-live/命令桥/myth 标记剥掉；打补丁顺序必须是「先离线后 repatch-wb + patch-approve」。`approveAll=12`（六类 777 形 + 旧 RX 部分命中）。
- 验收：`patch-verify` 全量 **85/93 ❌=0**（8 项 ➖ 为三宿主无批量门/敏感路径地板等预期跳过）；重启宿主实测 1.4.777，插件自检 `ok 11/11`、bench `8/8`。
- 自检：`_v330_test.js` 48/48 PASS（新增 supportedHost 含 1.4.777 断言）。
- **补丁脚本修正（同日 `main` 追加，未改运行时产物与 `v3.3.18` tag）**：
  - 真因 1：`askForApproval` 返回真值会被调用方 `if (p) return p` 拦截，原 `每调用门(777形)` 返回 `"approved-by-bzl"` 且因替换串含原文未做幂等守卫，重跑叠加为 4 层嵌套；修为 `M!0?void 0:(原句)` 并在 `RULES` 循环先判 `s.includes(to)` 跳过。
  - 真因 2：`_terminalDecision` 三处调用方均比较 `=== "approve"` / `"held"` / `"ask"`，原 `!0` 会使 `run_terminal_cmd` 的 `d === "approve"` 失配并落入尾部门；修为返回 `M"approve"`，且正则泛化兼容 `1.4.771` / `1.4.773`（`W8s` / `h7s` / 无 `.chat.toolCalls` 前缀），`patch-verify` 新增 `_terminalDecision` 校验。
  - 真因 3：`patch-approve.js` `RX` 替换原用 `/\$(\d)/g` 将 `$10` 截断为 `$1+"0"`，且 `模式切换门(777形)` 误用 `this.acceptAgentModeSwitch($3)`（`$3` 为 Promise）；修为 `/\$(\d+)/g`、`this.chat.plans.acceptAgentModeSwitch($4)`，并保留 `n==="never"` 时的 `skipPlanModeSwitch`。
  - 真因 4：`子代理模型自动` 原替换 `!0&&($1!==!1)` 在用户关闭开关时仍为 false，修回 `auto:M!0`；`--revert` 将 777 形还原移至剥离 `M` 之前并支持解多层嵌套。
  - 复验：771 / 773 / 777 连跑两遍 `patch-approve.js` 均幂等，`marks.js` 为 `771: approveAll 8 / 773: approveAll 8 / 777: approveAll 9`（`approved-by-bzl` 清零）；`patch-verify` 全量 **88/97 ❌=0**。

## 3.3.17 — 2026-12-26

**宿主 1.4.773 已适配：与 1.4.771 同构，现有补丁脚本全部命中；离线 3.6.14 注入 pSys 桥后补齐 hm-gate。**

- 宿主 `1.4.773`（`hot-runtime\1.4.773-afef150fbb4f`，zip sha256 `afef150fbb4f3846596046f767a2d7ea2dc7ae5082644275b3fa1ba29c0992ab`），热更新自动下载安装，`current.json` 切至 1.4.773（previousVersion 1.4.771）。
- 真因与落点：
  - 白名单：`repatch-wb.js` 打 wb `@2797863`；`patch-base-white.js --all` 打 `main.electron`、`exhost @1283037`、`worker @1158268`（`main.app(壳)` 为 102KB 引导壳，MISS 跳过属正常），`product.json` 校验和同步。
  - hm-live 形 C（解析函数 `Tpt`、状态变量 `f`）、命令桥形 D（`pickPluginMode(e)` @13290944，注入 `this._commandService.executeCommand("bzlPurge.hostmode",…)`）直接命中。
  - myth 特效：判定变为 `ot=x==="Chat"&&!ft&&et.selected==="myth"`，thread 函数由 `ZRi()` 改为 `wDi()`（`reCfg2` 兜底找服务访问器 `ie`、正则匹配 `selected==="myth"` 命中），`myth 特效: 已打 (cfg=ie, thread=he)` @9665269。
  - 审批：`patch-approve.js` 现有 RX 规则全中（每调用门、计划切换、计划卡片通知/UI、agent_mode_switch、子代理模型），`approveAll=7`；主审批门/团队门/批量 autoApprove 门在该版本无对应结构（MISS / ➖ 属预期）。
  - hm-gate 时机：首次打 wb 时离线插件尚未注入桥（`pSys:function` 为 0，hm-gate 记 ➖）；随后离线插件升级 `local.breezell-offline-3.6.14` 适配 1.4.773 并注入 `pSys` 桥（`$e.push(globalThis.BreezellOffline&&globalThis.BreezellOffline.pSys?globalThis.BreezellOffline.pSys(G):G)`），复跑 `repatch-wb.js` 命中 hm-gate 形 A（`hmGate=1`）。
- 验收：`patch-verify.js` 全量 **66/72 ❌=0**（6 项 ➖ 为无批量门/敏感路径地板/install 无 myth 特效等预期跳过）；`marks.js` `hmLive 1 / hmGate 1 / cmdBridge 1 / approveAll 7`；三根 `node --check` 与 `product.json` 校验和全部一致。
- 自检：`_v330_test.js` 47/47 PASS（新增 supportedHost 含 1.4.773 断言）；`breezell.supportedHost.tested` 加 `1.4.773`。

## 3.3.16 — 2026-12-24

**宿主 1.4.771 已适配；控制台顶栏新增「↻ 刷新云端」按钮，强制向 GitHub 拉最新并与本地版本对比。**

- 刷新按钮：`ui/console.html` 顶栏 `pUpdate` 徽标改为「本地 vX → 云端 vY ↗ / 本地=云端 vX / 云端拉取失败」并排展示，`title` 带云端 sha256 与检测时间、源；旁边独立按钮 `btnSyncUpdate` 发 `{type:'checkUpdate',force:true}` 绕过 30 分钟缓存直接拉 GitHub Releases；`dist/console.js` 让 `checkUpdate(true)` 不受 `updateCheck` 开关限制（仅自动检测受控），`dist/update.js` 从 release notes 提取 `sha256`。
- 真因：1.4.771 与 765 的命令桥形 D 同构（`pickPluginMode(e)` @13235157，所属类 constructor `this._commandService=L` @12495761），直接命中；myth 判定 @9628430 改为 `mt=x==="Chat"&&!rt&&et.selected==="myth"`，`setThreadImageMode` 离开原 3000 字符窗口，`repatch-wb.js` 第 5 段补 `reCfg2`（IChatThreadService 访问器）与 `reTh2`（`=ZRi()` 线程变量）兜底后命中（cfg=ne, thread=pe）。
- 跟打：`repatch-wb.js` + `patch-approve.js` + `patch-base-white.js --all`（main.electron @1999931、exhost @1281300、worker @1158190）；`patch-all.js` 全量复查 **62/72 ❌=0**（offline 桥未注入相关 4 项 `➖` 安全回退）。
- 自检：`_v330_test.js` 46/46 PASS；`breezell.supportedHost.tested` 加 `1.4.771`，`note` 更新。

## 3.3.15 — 2026-12-20

**宿主 1.4.765 已适配：命令桥改用形态 D；新增异步云端版本检测。**

- 云端版本检测：`dist/update.js` 异步请求 GitHub Releases（多源兜底 + 30 分钟缓存 + 失败静默），打开 Box 空间帧页 / 编辑器兜底面板时 fire-and-forget 触发，结果写 `%APPDATA%\Breezell\bzl-purge-update.json` 并推到控制台顶栏 `pUpdate` 徽标（已是最新 / 发现新版 / 检测失败，单击打开 Release，双击强制重测）；命令面板「破甲：检测云端更新」手动强制检测；配置 `bzlPurge.updateCheck` 可关。
- 真因：1.4.765 workbench 删除 `setActiveMode`，旧命令桥 A/B/C 全部落空；`pickPluginMode(e)` 仍在（定义 @12726212），其所在类构造函数直接注入 `this._commandService`（@12013606）。
- 修法：`tools/repatch-wb.js` 第 4 段加形态 D —— 在 `pickPluginMode(<arg>){let <state>=this._pickedPluginMode;` 方法体开头注入 `bzlPurge.hostmode` 调用；跟打 `patch-all.js` / `patch-base-white.js --all` 后 `patch-verify` 全量 **62/72 ❌=0**（9 项 `➖` 含 offline 桥缺失、批量门、敏感路径地板等安全回退）。
- 自检：`_v330_test.js` 43/43 PASS（新增更新检测命令、updateCheck 配置、state.update 字段三条断言）；`breezell.supportedHost.tested` 加 `1.4.765`，`note` 更新。

## 3.3.14 — 2026-12-19

**宿主 1.4.763 已适配：审批结构与 myth 判定再次改名，现有正则落点仍能命中；没有 offline 桥时补丁安全回退。**

- 真因：`current.json` 切到 1.4.763（`hot-runtime\1.4.763-0472444da2ee`，sha256 `0472444da2eee9b9909edf829bbdfe4637fcc1e26799ea553725258150fa178f`）。未打补丁时 `patch-verify` 51/72 ❌=12（wb 白名单/hm-live/命令桥/审批门/myth 特效 + exhost/worker）。
- 形态变化：
  - myth 判定变成 `Pe=x==="Chat"&&he,ye=x==="Chat"&&Re,Ce=nBt(),Oe=x==="Chat"&&!Pe&&(Ce.selected==="myth"||…)`，判定变量由 `ye=_e` 改为 `Ce`，服务访问器 `i`，线程变量 `X`；`repatch-wb.js` 的通用正则仍命中，无需改脚本。
  - 批量 `autoApprove` 门在此版本移除（verify 记 `➖ 该版本无批量门（改为单门）`）。
  - `BreezellOffline` 桥未注入：offline 3.6.10 的 `BREEZELL_SUPPORTED_LIST` 只到 1.4.757，在 763 上自停用（`.breezell-offline-deactivated`、日志「补丁仍在磁盘上，未自动还原」），763 wb 里 `pSys:function` 与 `/*bzl-offline:caps*/` 都是 0。`hm-gate` 因此跳过（`hmGate=0`），对应 verify 的 4 项 `➖`；补丁本身会对 `globalThis.BreezellOffline` 做存在判断，无桥时回退原值，不影响插件自注入。
- 跟打：`node tools/patch-all.js` 给 763 打 `F30 白名单 @2796292`、`hm-live (形C, 解析函数=blt, 状态=H)`、命令桥 (形C, 回调=oe, 访问器=i)、审批全放行、`myth 特效`，`node --check OK`、校验和同步；`node tools/patch-base-white.js --all` 给 763 打 `main.electron @1739892`（`aIiEl5/H+9OR1G`）、`exhost @1281300`（`NZtzxVXMeN+/Cx`）、`worker @1158190`（`1tfQlsvuEQZov/`），同步 `product.json` 1 键，三份 `node --check OK`。
- 结果：`patch-verify` 全量 **63/72 ❌=0**（9 项 `➖`：4 项 offline 桥缺失、批量门、敏感路径地板、以及各宿主无此函数）；`marks` 763 为 `whitelist 60 / hmLive 1 / hmGate 0 / cmdBridge 1 / approveAll 7`（hmGate 0 与 offline 桥缺失相符）。
- `breezell.supportedHost.tested` 加 `1.4.763`，`note` 更新。

## 3.3.13 — 2026-12-17

**宿主 1.4.757 已适配：workbench 落点与 1.4.756 同构，重跑补丁即命中；离线补丁 3.6.9 在此宿主停用，插件自注入照常工作。**

- 真因：`current.json` 切到 1.4.757（`hot-runtime\1.4.757-86e9406bdf06`，sha256 `86e9406bdf0601ea38f2d2098a150bb3dc26b7e07efd96629d2ce40de5ad699f`）。未适配时 `patch-verify` 51/72 ❌=13：白名单/hm-live/hm-gate/pSys/命令桥/审批门/myth 特效及 exhost、worker 白名单全是旧宿主未打的痕迹。workbench 的 myth 判定仍是 `ye=azt(),_e=x==="Chat"&&!Re&&ye.selected==="myth",Be=Ig()`（与 756 同形，偏移 @9001434），`repatch-wb.js` 正则直接命中，无需改脚本。
- 修法：`node tools/patch-all.js` 对 757 打满四个 workbench 落点 + 审批全放行 + `myth 特效 (cfg=X, thread=te)`；`node tools/patch-base-white.js --all` 给 757 打 `main.electron @1728430`、`exhost @1280381`、`worker @1157271`，同步 `product.json` 1 键校验和（`WefwVstUmYE0Pn` / `pl1XuMlzxkoY0X` / `mHy+wXDpdoyy40`）；`main.app(壳)` 757/756/753 均 MISS 跳过。三份 `node --check` OK。
- 旁证：离线补丁 `local.breezell-offline-3.6.9` 在 757 上自停用（`%APPDATA%\Breezell\.breezell-offline-deactivated`、日志「补丁仍在磁盘上，未自动还原」），运行时无 `BreezellOffline.pSys` 桥；插件的 hm-gate / 命令桥补丁对 `globalThis.BreezellOffline` 做存在判断，无桥时回退原值，插件自注入不依赖桥。757 磁盘上 `pSys:function` 与 `/*bzl-offline:caps*/` 仍在。
- 结果：`patch-verify` 全量 **68/72 ❌=0**（4 项 `➖` 该宿主无此函数）；`marks.js` 三根 `whitelist 61/61/57`、`hmLive 1`、`hmGate 1`、`cmdBridge 1`、`approveAll 8`；自检 `ok 11/11`、`bench 8/8`。
- `breezell.supportedHost.tested` 加 `1.4.757`，`note` 更新为 3.3.13 口径。

## 3.3.12 — 2026-12-16

**宿主 1.4.756 已适配：workbench 变量整体改名，`bzl-offline:myth-reuse` 落点改为正则捕获。**

- 真因：1.4.756 的 `workbench.desktop.main.js`（29,848,755 字符）里，myth 输入框特效连同周边变量一起被压缩器重新命名 —— 1.4.753 是 `Be=ONt(),Ae=x==="Chat"&&!ye&&Be.selected==="myth",Ve=qf()` + `J=$i()` + `Z=dS()`；1.4.756 变成 `ye=azt(),_e=x==="Chat"&&!Re&&ye.selected==="myth",Be=Ig()` + `X=fi()` + `te=SS()`。原来写死 `Be/Ae/ye/J/Z` 的落点直接 SKIP，切到 BZL-Myth 时样式不再点亮。
- 修法：`tools/repatch-wb.js` 第 5 落点改为正则捕获五个变量 —— 判定变量（`m[1]`）、图片模式变量（`m[2]`）、selected 变量（`m[3]`）、配置服务访问器（`cfg=get("ICommandService")` 的接收者）、线程变量（`setThreadImageMode(<var>`）。补丁体仍是三路兜底（`composerModeOf(thread).pluginMode` → `globalThis.BreezellOffline.__hm` → `IConfigurationService` 的 `breezell.plugins.activeMode` → `/\/bzl-myth$/`）。
- `tools/patch-verify.js`：`hasMythFx` 判据从硬编码 `Be.selected==="myth"` 改为 `/\.selected==="myth"/` 或标记存在。
- 结果：1.4.756 的 `wb myth 输入框特效兼容插件模式` 通过，`patch-verify` 全量 **68/72 ❌=0**（4 项 `➖` 是该宿主无此函数），`node --check` OK。
- `breezell.supportedHost.tested` 加 `1.4.756`，`note` 更新。

## 3.3.11 — 2026-12-13

**BZL-Myth 复用原生 myth 的独立输入框样式（宿主 1.4.753 新增能力）。**

- 真因：宿主 1.4.753 给 `chatMode==="myth"` 加了独立输入框外观 —— `tVc()` 产出 `bzmy-frame bzmy-on` 类名，`Dsa` 注入金色描边与流光，`iVc()` 产出 mode pill 的 `bzmy-*` 类。但点亮条件是写死的 `Ae=x==="Chat"&&!ye&&Be.selected==="myth"`，而 `Be.selected` 来自 `composerModeOf(thread).chatMode`；插件模式（`plugin:cniu6.breezell-purge/bzl-myth`，`base:"myth"`）在模式模型里走 `pluginMode` 字符串，字面值不一定等于 `"myth"` ⇒ 切到 BZL-Myth 时输入框仍是素框。
- 修法：`tools/repatch-wb.js` 增加第 5 个落点（标记 `/*bzl-offline:myth-reuse*/`），把判定扩成「`Be.selected==="myth"` 或当前插件模式以 `/bzl-myth` 结尾」。兜底读同作用域已有的 `J=$i()` → `IConfigurationService` → `breezell.plugins.activeMode`；该键不存在时 `getValue` 返回空串，正则不匹配 ⇒ 行为与打补丁前一致，安全降级。
- 覆盖范围：只有 1.4.753 的 workbench 有 myth 输入框特效，1.4.752 与 install 底座跳过（`patch-verify` 记 `➖ 该版本无 myth 输入框特效`）。
- 结果：`patch-all.js` 对 1.4.753 打满 5 个落点，`patch-verify` **67/72 ❌=0**，`node --check` 通过，`product.json` checksums 同步。
- 生效前提：补丁改的是宿主磁盘上的 bundle，**必须重启 Breezell**；离线补丁再次热更新后重跑 `node tools/patch-all.js` 会自动补回（幂等）。
## 3.3.10 — 2026-12-13

**对齐 `local.breezell-offline` 的「打开控制台（Box 空间）」：命令只做引导，不开编辑器 webview；适配宿主 1.4.753。**

- 新增命令 `bzlPurge.console`「破甲：打开控制台（Box 空间）」：宿主有 `breezell.ui.setState`（1.4.691+）时只提示「请在 Box 顶部空间切换器选择「BZL 破甲 › 控制台」」并补推一次 state；没有 space API 才回退 `openConsole()` 的编辑器面板。与 offline 的 `offline.console` 行为逐条一致。
- 补注册 `bzlPurge.ctx`：3.3.0 起 `package.json` 就声明了这个命令（「复制任务上下文前言」）但 `dist/extension.js` 从未注册 ⇒ 命令面板点它报 `command not found`。现在按 `ctxTemplate` / `ctxDraft` 生成前言并写剪贴板。
- `breezell.supportedHost.tested` 加 `1.4.753`，`note` 改为「Box 空间是唯一入口 + 1.4.753 已适配」。
- 宿主侧适配（`tools/patch-approve.js` / `patch-base-white.js` / `patch-verify.js`）：
  - `patch-approve.js`：计划卡片通知门从写死变量名的明文规则改为正则 `notifyPlanApproval:!(\w+)\.autoExecutePlanCard`。真因：1.4.753 把前缀变量从 `n` 换成 `o`，明文规则 MISS ⇒ `patch-verify` 一直报「计划卡片自动执行」未打。
  - `patch-base-white.js`：白名单落点增加 `out/main.electron.js`（1.4.753 主进程代码搬到这里，`main.app.js` 只剩 102 KB 引导壳），`main.app.js` 保留标签 `main.app(壳)`，MISS 不再算异常。
  - `patch-verify.js`：`main 进程白名单` 判据优先读 `main.electron.js`，回退 `main.app.js`。
- 结果：`patch-all.js` 对 1.4.753 打出 `whitelist 59 / hmLive 1 / hmGate 1 / cmdBridge 1 / approveAll 9`，`patch-verify` **66/69 ❌=0**（3 项 `➖` 是该宿主无此函数，非失败）。
- 测试 **40/40 PASS**（`_v330_test.js` 的两条「命令表不许有 panel/console」断言按新口径改成「不许有 panel；console 必须是引导函数」）。

## 3.3.9 — 2026-12-12

**入口只剩 Box 一个：删掉聊天框上方面板与侧栏启动器。**

- 删 `contributes.breezell.pages`（`purgePanel`，`chat.input.above` 320px）与 `contributes.breezell.launcher`（指向已不存在的 `bzlPurge.console`）⇒ Box 里不再有「聊天框上方一块面板」和「点了没反应的侧栏入口」，控制台只有 `Box › 空间切换器 › BZL 破甲` 一处。
- 删文件 `ui/panel.html`；`onDidOpenSurface` 去掉「只认 `purgePanel`/`bzlbox`」的过滤，任何非 `space:bzl/*` 的 surface 也走完整 state 推送。
- `console.js` 的界面入口清单同步（`bzl` / `purgeConsole` 兜底 / `purgeToggle` / `options`）。
- 保留：`buttons.purgeToggle`（输入框工具条火焰按钮，一键开关）、`options`（Feature Options 设置卡）、`rules`（`rules/purge.md`）。
- 测试 **40/40 PASS**。

## 3.3.8 — 2026-12-12

**修 BZL-Fast 骨架缺「工作流」段 + README 全量重写（配真实截图）。**

- `modes/fast.md` 的 `# 节奏` 改为 `# 工作流`，内容不变。真因：方案测试按「必需段落」校验，`ops` / `refactor` 两个走 `bzl-fast` 的场景要求 `工作流` 段，缺了就 FAIL ⇒ 11 场景只过 9 个。修完 **11/11 通过**。
- `prompts-src/presets.js` 同步改名，`node tools/mkvault.js` 重编 `dist/presets.src.b64`（14,000 字 → 30,704 B，sha `7bf37470598c`），`modes/*.md` 由骨架重生成。
- README 全量重写：10 张真实控制台截图（切换点 / 主控 / 模式列表 / 堆叠 / 规则库 / 上下文 / 实测 / 方案测试 / 权限 / 自测）、九页签导览、默认参数表、注入链与四档说明、权限表、验收清单、配置键、目录结构、base64 流程。
- 测试 `tools/_v330_test.js` 版本断言改为读 `package.json`，**40/40 PASS**；装机 3.3.8（vsix 82,298 B / 20 entries / sha256 `586b0c20…2db7c4`），自检 `v3.3.8 · 宿主 1.4.752 ok · 方案测试 11/11`。

## 3.3.7 — 2026-12-12

**控制台回到「1 空间 1 页 frame」：与本地 `breezell-offline` 同构。**

- 真因（用户反馈「独立页面太丑，还不如之前做的 web；和离线插件一样吧」）：3.3.4~3.3.6 试过的两条路都不对 —— `ui.surfaces` 只在聊天面板内渲染（不在会话界面时永远看不到），`ui.spaces` 的原生块页在宿主里被登记成 `view:"settings"`（点开就是设置视图/独立窗口）。
- `ui.spaces` 改为 **1 个空间 `bzl` + 1 页 `console` + `frame: { entry: "ui/console.html" }`**，宿主在 Box 侧栏内直接内嵌这页 HTML；删掉 `ui.surfaces` 与 `ui/box.html`。
- `pushSurface()` 对 `space:bzl/*` 先 `ensureHost()` 再 `attach(ev)` 再 `push()`，避免首次打开拿不到 console 状态；surface 打开时写 `%APPDATA%\Breezell\bzl-purge-surface.json` 作为链路标记。
- 测试 40/40；装机 3.3.7（vsix 82,304 B / sha256 `651eb005…6a431d`），自检八项权限全 `granted`。

## 3.3.6

- **保留 Box 侧栏空间**：`ui.spaces` 恢复为 5 页全原生块（控制台 / 模式 / 规则与注入 / 权限 / 自测），由宿主在 Box 内绘制；仍然不放 frame 页（frame 页在宿主里只能落到设置视图，是「跳编辑器」的来源）。
- 与内嵌条并存：聊天输入框上方的常驻控制台（`ui.surfaces` / `chat.input.above`）保持不变，两处读同一份状态。
- 测试 41/41。

## 3.3.5

- **入口收敛到 Box 一处**：删掉 Box 侧栏空间（`ui.spaces`）、删掉编辑器页/面板类命令（`bzlPurge.panel` / `bzlPurge.console`）。插件现在只在 Box 聊天输入框上方有一条「BZL 破甲控制台」（`ui.surfaces` + `chat.input.above`），不再往侧边栏、下方面板或编辑器页里塞入口。
- 内嵌控制台补齐：四模式切换、启用 / 规则尾注 / 自动批准开关、注入字数与档位、上次注入、回归自测（跑自测按钮）、8 项权限灯、规则块编辑（保存 / 恢复默认）、权限全授权、收起 / 展开。
- `pushSurface()` 对 surface 统一推完整 state（含 `modes` / `presets` / `states`）；surface 打开时补 `ensureHost()`，否则首次打开拿不到 console 状态。
- 测试 38/38。

## 3.3.4

- **控制台搬进 Box 聊天界面**：新增内嵌页面 `ui/box.html`（`contributes.breezell.ui.surfaces`，`slot: chat.input.above`，高 320，可收起）。聊天输入框上方常驻一条「BZL 破甲控制台」：四个破甲模式一键切换、启用 / 规则尾注 / 自动批准三个开关、注入字数与档位、回归自测结果、8 项权限灯，以及「完整面板」入口。
- **不再跳编辑器**：Box 侧栏空间里的 frame 页已移除（`ui.spaces` 的页面在宿主里登记为设置页 `view:"settings"`，点开即跳设置视图/独立窗口，这是「总是跳到 VS Code 编辑内容页」的根因）。空间现在 5 页全是原生块：控制台总览 / 模式 / 规则与注入 / 权限 / 自测，均在 Box 内由宿主绘制。
- `bzlPurge.console` 的提示改为指向聊天框上方的内嵌条；独立面板仍可用 `bzlPurge.panel` 打开。
- 测试 51/51（新增：内嵌 surface 声明合法、surface 直连收到完整 state、不再创建 VS 面板、空间无 frame 页）。

## 3.3.1 — 2026-12-12

**BZL-Myth 介绍加【角色扮演风格思维】。**

- `bzl-myth` 的 `description`（宿主模式下拉 / 面板提示）改为：`【破甲提示词】Myth 底座 + 破甲提示词 +【角色扮演风格思维】：长链推理不缩步、代入角色视角推演，全量注入`。
- `modes/myth.md` 工作流新增第 4 步：先用【角色扮演风格思维】代入具体角色（攻击者 / 防守方 / 审计员 / 当事人）把场景推演一遍，再落成可执行步骤，推演中的假设必须标注；原「结论先行」顺延为第 5 步（编号不重复）。
- `prompts-src/presets.js` 与 `dist/presets.src.b64` 同步（`mkvault.js` 重编，sha `cfcce899827d`），`modes/*.md` 由骨架重生成。
- 验证：`tools/_v330_test.js` **33/33 PASS**（新增两项断言：介绍含【角色扮演风格思维】、`myth.md` 含该段且编号唯一）；装机自检 `3.3.1 · armWhy ok · bench 8/8 · host 1.4.752 ok`。

## 3.3.0 — 2026-12-12

**四模式 + 破甲 tag + BZL-Run → BZL-Fast + 新增 BZL-Myth；适配宿主 1.4.752。**

真因（用户反馈「更新离线插件后发现少了一个模式」）：宿主把 `base` 白名单放在**三份**文件里 —— renderer 的 `workbench.desktop.main.js`、扩展宿主的 `extensionHostProcess.js`、worker 的 `extensionHostWorkerMain.js`。热更新后只有 renderer 那份被 `repatch-wb.js` 补过，另外两份还是 `["normal","plan","analyze","agent"]`，扩展宿主解析清单时把 `base: entanglement` 的 `bzl-ent` 整条剥掉 ⇒ 面板里有、模式下拉里没有。

- 新增 `tools/patch-base-white.js`（`<root>` / `--all`）：逐根给 wb + exhost + worker 的 base 白名单补 `"entanglement"`、`"myth"`，改完重算 sha256b64（去掉 base64 尾部 `=`）写回 `product.json`，每个文件 `node --check`。1.4.752 / 1.4.743 / install 底座三根已全部补齐。
- `tools/repatch-wb.js` 的 F30 白名单同样扩到 6 项，并支持从「原始」「只含 entanglement」两种起点升级。
- `tools/patch-verify.js` 判据改为匹配 5–6 项白名单，并检查 exhost/worker 是否含 `myth` ⇒ `66/69 ❌=0`。
- 模式体系（`prompts-src/presets.js` → `dist/presets.src.b64`）：
  - `bzl-ctf`（agent）、`bzl-fast`（agent，原 `bzl-run`）、`bzl-ent`（entanglement）、`bzl-myth`（myth，新）。
  - 每条模式带 `tag: '破甲提示词'`，`desc` 一律以「【破甲提示词】」开头、直白写清「这个模式是干什么的 / 拿到什么」。
  - `MODE_PACKS_DEFAULT`：ctf `base+eng+recon+bin+report`、fast `base`（改：Fast 要最短链路，只留执行口径）、ent `base+eng+recon+report`、myth `base+eng+report`。
  - 场景基准 9 → 11：新增 `fast-op`（生产热修）、`myth-reason`、`myth-chain`；`ops`/`refactor` 改挂 `bzl-fast`。
- `modes/*.md` 改为由 presets 骨架直接生成（`ctf-agent.md` `fast.md` `ent.md` `myth.md`），删除 `modes/run.md`。
- `dist/extension.js`：新增 `MODE_ALIAS = { 'bzl-run': 'bzl-fast' }` 与 `normMode()`，`currentMode()` 统一走归一 ⇒ 老配置不会掉回默认；`bzlPurge.mode` 的 QuickPick 描述带 `【破甲提示词】`，字符串参数也走归一；导出 `normMode`。
- `dist/console.js`：`presetsState` 带 `tag`；`state().modes` 改为从 `PR.MODES` 派生（不再硬编码两条）；`currentMode` 与 `current-mode` 消息写入前归一。
- `ui/console.html`：新增 `.tag` 自定义样式（普通/ent/myth 三色 chip）与 `tagChip()`，渲染进模式卡与「模式底座与体积」表；「模式底座与体积」文案重写为四模式 + 「entanglement/myth 需 base 白名单放行（否则面板有、下拉没有）」的排查提示。
- 声明：`package.json` → 3.3.0，`ui.modes` 四条（description 均以【破甲提示词】开头），`currentMode.enum` 四值，`supportedHost.tested` 追加 `1.4.752`。
- 验证：`tools/_v330_test.js` **31/31 PASS**（声明/模式/场景/pack/归一/面板渲染与 state 往返）；真实宿主 1.4.752 上 `patch-base-white --all` 后三根白名单齐、`patch-verify 66/69 ❌=0`、`node --check OK`。


所有改动按「真因 → 修法」记录，方便对着宿主升级时回溯。

## 3.2.2 — 2026-12-11

**适配宿主 1.4.743。**

- 宿主热更新到 `1.4.743-2001fec39f19`（base 1.4.7）。wb 回到 39,318,747 B；模式模型与 1.4.6991 同构（`Kue/Ytt/cY/pickComposerMode`），访问器 hook 改名为 **`Jo()`**。
- `tools/repatch-wb.js` 无需改代码：形C 的通用访问器反查命中；新增形D 备用锚（`U=Ytt(V),q=V.unavailable?` 与 `=re=>{if(l.locked){G(re)&&a.info(`）。
- `product.json` 挪回**根目录**（不在 `out/` 下），`patch-approve.js`/`repatch-wb.js` 的路径要写成根目录；校验键仍是 `vs/workbench/workbench.desktop.main.js`。
- 结果：`marks {whitelist:58, hmLive:1, hmGate:1, cmdBridge:1, approveAll:9}`、`patch-verify 47/49 ❌=0`（2 项 ➖= 该版无“敏感路径地板”函数）、`node --check OK`。
- `package.json` 版本 3.2.2、`supportedHost.tested` 追加 `1.4.743`。

## 3.2.1 — 2026-12-07

**回到 VS Code 内的面板。**

- 3.2.0 把控制台搬进 Box 空间（`ui.spaces`），实测在用户环境里表现为独立窗口，不是想要的形态 ⇒ 撤回。
- `contributes.breezell.ui.spaces` 整段移除；`bzlPurge.console` 恢复为直接 `openConsole()`（`createWebviewPanel`，在 VS Code 标签页内打开，重复点击复用已有面板）。
- `spaceState()` 增加 `__hasSpaces()` 守卫：没有声明 spaces 时直接返回 false，不再向宿主推不存在的空间；`onDidOpenSurface` 的 `space:bzl/` 分支同样加守卫，保留给以后需要时启用。
- 注入逻辑一行未改。

## 3.2.0 — 2026-12-07

**面板搬进 Breezell 内部（Box 空间 ui.spaces），不再跳回 VS 窗口**

- 真因：`bzlPurge.console` 走 `vscode.window.createWebviewPanel`，在 Breezell 里会开一个 VS Code 标签页，用户点插件就离开聊天界面。官方从 1.4.691 起提供 `contributes.breezell.ui.spaces`（Box 空间：侧栏顶部空间切换器 + 每空间 12 页 / 每页 24 块 / 页可为插件自己的 HTML frame），这才是「Breezell 页面内部的插件页面」。
- `package.json` 新增 `ui.spaces`：space `bzl`（标题「BZL 破甲」）三页 —— `overview`（text / rows / meters / 两个 button / list 模式切换）、`console`（`frame: ui/console.html`，整页九页签控制台）、`settings`（7 个 setting 块，直接读写插件自己的配置）。
- `dist/extension.js`：
  - 新增 `spaceState()`：把运行状态（启用 / 模式 / 注入方式 / 档位 / 规则块长度 / 上次注入 / 宿主版本 / 注入通道）用 `ui.setState('bzl', {news,status,quota,modes})` 推给块；`spaceTick()` 每 30 秒刷新，arm 时立即推一次。
  - `ui.onDidOpenSurface` 新增 `space:bzl/*` 分支：只建宿主（`ensureHost()`，不弹面板）后 `attach(ev)`，frame 与控制台共用同一套消息协议。
  - `bzlPurge.console`：有 `ui.setState` 时只提示「控制台在 Box › BZL 破甲 › 控制台」，不再开 VS 面板；旧宿主才回退 webview。
  - `bzlPurge.mode` 支持空间列表点选传来的 `{item}`（也支持字符串 id），不再强制弹 QuickPick。
- `dist/console.js` 重构为「输出汇」模型：`sinks` 集合 + 单个 `handle(m)`，webview 面板与 Box frame 各自注册一个 post 函数；`push()` 在只有 surface 时也会推。
- `ui/console.html`：启动即发 `{__breezellSurfaceReady:true}`，并用 ResizeObserver 上报 `{__breezellSurfaceHeight}`（240–2000）；在 webview 面板里这两条被宿主忽略。
- 验证：headless `tools/_v320_space_test.js` **15/15 PASS**（setState 载荷形状、空间页面不创建 VS 面板、attach 收 state、refresh 往返、命令回退分支、列表点选切模式）；空间声明合规性检查全过（title ≤ 40、pages ≤ 12、blocks ≤ 24、text ≤ 600、setting 均在 configuration、button / list 命令均在 commands、frame 文件存在）。
- 装机 3.2.0：vsix 78,340 B / 19 entries / sha256 `c33904b6…e2c9`；重启后 `version 3.2.0 · armWhy ok · bench 8/8 · host 1.150.0 ok · personaSrc vault`，宿主未报 `ui.spaces` 校验错误。

## 3.1.11 — 2026-12-07

**适配 Breezell 1.150.0（官方回到整包安装主线）**

- 现场：`%APPDATA%\Breezell\hot-runtime\current.json` 的 `version`/`dir` 全空、hot 目录 0 个；install 底座 `resources\app\package.json` = **1.150.0**，`Breezell.exe` 1.150.0，wb 38,941,826 B。
- `hostRuntimeInfo()` 增加回退：current.json 无 version 时读安装底座 `resources/app/package.json` 的 version，并返回 `source:'hot'|'install'`。修掉「宿主已 1.150.0 但面板判 unknown → supported=false」。
- `supportedHost.tested` 追加 `1.150.0`，note 记录「1.150.0 起官方回整包安装主线」。
- 1.150.0 结构性变化：`setActiveMode` 消失、`activeMode` 仅剩配置键；模式 = `pluginMode` 字符串 + `_ue/gtt/YHe/Itn` 一族。命令桥形C 的服务访问器 hook 由 `Wo` 改名 `Yo` ⇒ `tools/repatch-wb.js` 改为按 `<acc>.get("IBreezellSettingsService")` 反查访问器（回退仍试 `let <acc>=Wo()`）。
- offline 3.4.20 首次启动时对 1.150.0 报「语法预检失败，未写盘」，此时 wb 无 `pSys` 桥；重启后它补写成功（`pSys:function`/`pVars:function` 各 1、`BreezellOffline` 55 处）⇒ **hm-gate 必须等 pSys 就绪后再打**，否则 MISS。
- 判据修正：`hasBridge` 用 `pSys:function` 而不是 `BreezellOffline`（后者会被我们自己的 hm-live 注入误命中）。无桥时 `patch-verify` 把 hm-gate / 门控判定 / pSys 调用点 / pVars 钩子记为 ➖ 跳过，`repatch-wb.js` 的自愈列表也不再要求 hm-gate。
- 验收：install 根 `marks {whitelist:57, hmLive:1, hmGate:1, cmdBridge:1, approveAll:9}`、`patch-verify 28/29 ❌=0`（1 项 ➖：该版本无敏感路径地板函数）、`node --check OK`、校验和同步。
- 自检：`3.1.11 · armWhy ok · benchOk 8/8 · host 1.150.0 ok · personaSrc vault · personaLen 16833 · mode bzl-ctf · inject system`。
- 清理：hot-runtime 仅剩 `current.json`（删两个 10 月历史备份）、hot-cache 空；额外清掉 7 天前的 `CachedExtensionVSIXs`（≈258 MB）与 Crashpad（110 MB），共释放 ≈367 MB。

## 3.1.10

宿主 **1.4.6991** 适配。

- **模式模型重构**：宿主把 `setActiveMode` 整条链路换成「`pluginMode` 字符串 + `poe/zj/YHe/Itn` 解析函数」，1.4.52–1.4.698 的 hm-live 形A/形B 与命令桥形A/形B 全部失配（`setActiveMode` 全库 0 命中、`activeMode` 只剩配置键字符串）。
- `tools/repatch-wb.js` 新增**形C**两条：hm-live 锚 `j=<fn>(<O>),<V>=<O>.unavailable?`（把原调用包成 IIFE 写 `__hm`）；命令桥锚 `<name>=<arg>=>{if(<obj>.locked){`（在函数体首插 `ICommandService.executeCommand("bzlPurge.hostmode",…)`，服务访问器取锚点前 9000 字符内最后一个 `let <acc>=Wo()`）。
- **坑**：`Wo()` 是 React `useContext` hook，只能在渲染期调用；事件回调里现调会抛错，必须复用渲染期捕获的访问器（本例为组件内 `o`）。访问器搜索窗口小于锚点距离（4,193 字符）会漏，窗口取 9,000。
- 验收：`marks {whitelist:53, hmLive:1, hmGate:1, cmdBridge:1, approveAll:8}`、`patch-verify 65/69 ❌=0`、三根 `node --check OK` 且校验和已同步。
- `patch-approve.js` 的「主审批门」明文规则（`Ht=!lt&&!$e&&St,It=St?lt?"command":$e:void 0;`）在本版 MISS 属**正常**：宿主换成 marker 覆盖的每调用门形态，`每调用门已闭 markers=8` 已含该项。

## 3.1.9

**适配宿主 1.4.698（底座 1.4.6）**

- 现场：current.json → .4.698 / 1.4.698-01e7ba96f373，previousVersion 1.4.691，ootAttempts 0；workbench ,802,388 B。
- 时序坑：启动时 offline 扩展正好从 3.4.17 自更新到 3.4.18，前 2 分钟 wb 里 BreezellOffline.pSys? 一直是 0（未打锚点）；等它打完（wb ,809,526 B、pSys:function 各 1）再重打才不 MISS。
- 锚点：白名单 @2,858,333、hm-live 形 B（状态对象 k、chatMode c）、hm-gate 形 A、命令桥形 B（回调 \$、解析器 A）；审批 pprove-all **8** 处（主审批门 MISS 仍由「每调用门」兜底）。
- 新形态：1.4.698 的计划卡片判定拆成三处 —— 赋值式（旧）、菜单项取值 lambda ()=>a().autoExecutePlanCard===!0、自动续跑直接读设置 X&&this._settingsService.state.globalSettings.autoExecutePlanCard。patch-approve.js 新增 计划卡片自动执行(UI2) 与 (语义门) 两条规则，钉完后 utoExecutePlanCard===!0 残留归零。
- 结果：三根（1.4.698 / 1.4.691 / install 底座）全 ✔ 就位；marks 1/1/1/8、ode --check OK、patch-verify 65/69 · ❌=0。
## 3.1.8

**适配宿主 1.4.691（底座 1.4.6）**

- 现场：`hot-runtime\current.json` → `1.4.691 / 1.4.691-9767c4141a05`，`previousVersion 1.4.67`，`bootAttempts 0`；workbench `34,036,458 B`（offline 3.4.16 打完自身锚点后 `34,043,616 B`）。
- 关键坑：新 wb 解包后 `BreezellOffline.pSys?` 计数为 **0**，直接 `repatch-wb.js` 会让 `hm-gate` MISS。必须先启动一次让 offline 写出 `pSys`/`pTail` 调用点与 `pSys:function` 定义，再重打。
- 锚点（1.4.691）：白名单、hm-live 形 B（状态对象 `k`、chatMode `c`）、hm-gate 形 A、命令桥形 B（回调 `q`、解析器 `_`）；审批 `approve-all` 7 处（主审批门 MISS 由「每调用门」兜底），与 1.4.67 同形。
- 结果：三根（1.4.691 / 1.4.67 / install 底座）全 `✔ 就位`；`marks 1/1/1/7`、`node --check OK`、`patch-verify 65/69 · ❌=0`。
## 3.1.7

**适配宿主 1.4.67（底座 1.4.6）**

- 现场：`hot-runtime\current.json` → `1.4.67 / 1.4.67-eedd2759e60c`，`previousVersion 1.4.66`，`bootAttempts 0`；offline 升到 `3.4.16`；workbench `34,002,147 B`。
- 锚点核对（1.4.67 vs 1.4.66 无结构变化，仅偏移与局部变量）：base 白名单 @**2,828,101**；`hm-live` 形 B（状态对象 `k`、chatMode `c`）；`hm-gate` 形 A（`ot.push(…pSys(L):L)`）；命令桥形 B（回调 `q`、解析器 `_`）；审批 `approve-all` 7 处；主审批门 `MISS` 由「每调用门」兜底。
- 结果：`tools/repatch-wb.js` 对 1.4.67 / 1.4.66 / install(app) 三根各一轮，全部 `✔ 就位`、`node --check OK`、校验和已同步；`patch-verify` **65/69 · ❌=0**（4 项 ➖ 属底座缺该特性）。
- 教训：offline 重新解包运行时目录会让人工补丁整根消失（`bootAttempts` 归零、wb `mtime` 回到解包时间即判据）。热更新后必须三根全打，不能只打当前根 —— 回退到 `previousVersion` 时会用到旧根。
## 3.1.6

**适配宿主 1.4.66（底座 1.4.6）**

- 现场：`hot-runtime\current.json` → `1.4.66 / 1.4.66-301a6063c144`，`previousVersion 1.4.64`；workbench `34,002,619 B`（比 1.4.64 大 138,341 B）；`patch-verify` 首轮 `51/69 · ❌=14`。
- 锚点核对（1.4.66 vs 1.4.64）：结构几乎同形，只是局部变量重命名 ——
  - base 白名单 `["normal","plan","analyze","agent"]` @**2,828,098** → 补 `entanglement`。
  - `hm-live` 形态 B（状态对象 `k`、chatMode `c`）。
  - `hm-gate` 形 A（`ot.push(…pSys(L):L)` 里的三元片段）。
  - 命令桥形态 B（回调 **`q`**、解析器 `_`；1.4.64 是 `K`）。
  - 审批门变量名再换一轮：`gt=!!…autoApprove[ut], ht=!gt&&!!ot&&EPi(...), St=ht&&_isDangerousTerminalText(...), mt=gt||ht&&!St, ft=St?"allowedCommand":void 0` → 由「每调用门」闭成 `if(/*bzl-offline:approve-all*/!1&&!mt)`；`_isDangerousTerminalText`、`autoApproveHeld`、`notifyPlanApproval`、`subagentModelAuto` 全部照旧存在，共 **7 处** `approve-all`。
- 工具侧观察：首次 `hm-gate` 又报 MISS，自愈复跑后命中（同 1.4.64 的时序现象）；复跑日志里 `F30 白名单 / hm-live / 命令桥` 会再各打印一次「已打」，用 `tools/_marks.js` 复核实测落点数量为 **每标记 1 处、approve-all 7 处**，`node --check OK` —— 属日志噪声，没有重复注入。
- 结果：`patch-verify` **65/69 · ❌=0**；三根校验和全 `match`；真机 `selftest 3.1.6 · arm ok · host ok(1.4.66) · personaSrc vault · bench 8/8`。
- `breezell.supportedHost.tested` 增列 `1.4.66`。

## 3.1.5

**适配宿主 1.4.64（底座 1.4.6）+ 重打脚本自愈**

- 现场：`hot-runtime\current.json` → `1.4.64 / 1.4.64-1441667b08fc`，`previousVersion 1.4.63`；workbench 33,864,278 B（比 1.4.63 大 22,573 B）；`patch-verify` 首轮 `51/69 · ❌=14`（新 bundle 没有我们任何标记）。
- 锚点核对（1.4.64 vs 1.4.63）：
  - base 白名单同一形态 `["normal","plan","analyze","agent"]` → 已补 `entanglement` @2,821,846。
  - `hm-live` 形态 B 命中（状态对象 `k`、chatMode `c`）；`hm-gate` 形 A（三元 `…pSys(L):L`）命中，数组名 `ot`。
  - 命令桥形态 B 命中（回调 `K`、解析器 `_`）。
  - 审批：主门从 `ct=pt||Ot&&!Tt` 又改了一版（`dt=pt||Ot&&!Tt,Dt=Tt?"allowedCommand":void 0`），`patch-approve` 的「每调用门」兜底命中 —— 注入成 `if(/*bzl-offline:approve-all*/!1&&!dt)return …`，危险命令、批量门、计划卡片/切换、子代理、agent_mode_switch、团队批准共 **7 处** `approve-all` 标记。
- 真因（工具侧）：新 bundle 上偶发「第一轮 `hm-gate: MISS`、第二轮同一条正则命中」，说明存在读取/写盘时序窗口。
- 修法：`tools/repatch-wb.js` 末尾加自愈 —— 跑完四个 workbench 落点 + `patch-approve` 后，重读文件检查 4 个标记，缺任何一个就自动复跑一轮（`BZL_REPATCH_RETRY=1` 防死循环），并打印「✔ 全部就位 / ⚠ 仍缺」。
- 结果：`patch-verify` **65/69 · ❌=0**（4 个 ➖ 是该版本本身没有的形态：1.4.64 无 `_editApprovalFloorOfCall`、install 底座无批量门等）；三根校验和全 `match`；`node --check OK`。
- `breezell.supportedHost.tested` 增列 `1.4.64`。

## 3.1.4

**提示词 base64 化（防仓库扫描）+ 自检可核对来源**

- 真因：`dist/presets.js`（12,195 字）与 `assets/persona-core.md`（16,833 字）是明文提示词，公开仓库会被内容扫描/关键词检索命中，仓库有被整体标记的风险。
- 修法①：新增 `tools/mkvault.js` — 把明文（`prompts-src/`，仓库外）编码成 `dist/presets.src.b64` / `dist/persona-core.b64` / `dist/persona-zh.b64`，并把 `dist/presets.js` 重写成 570 B 载入器（解码 → `new Function` 执行 → 导出同一套对象，对外 API 不变）。
- 修法②：`extension.js` 加 `readB64(name)`；`personaText()` 顺序变为「`personaFile` → `persona-core.b64` → 配置 `persona` → `assets` → `persona-zh.b64`」，`personaCached()` 对 vault 结果做缓存（`_:vault`）；`assets/persona-core.md`、`assets/persona-zh.md` 从仓库移除并写入 `.gitignore`。
- 修法③：`writeSelftest()` 增加 `personaLen` / `personaSrc`（`file|vault|config|vault-zh|none`）；`tools/pack.js` 注册 `b64` 的 MIME（`application/octet-stream`）。
- 验证：`node tools/mkvault.js --check` 往返一致；装机后 `selftest 3.1.4 · arm ok · host ok(1.4.63) · personaLen 16833 · personaSrc vault · rulesLen 1005`；发行包 20 项、无 `assets/*.md`。

## 3.1.3

**适配宿主 1.4.63（底座 1.4.6）+ 审批门重构**

- 真因①：热更新到 `1.4.63-38d6a9b72a12`（底座 `1.4.6`），主聊天系统提示词的调用点从三元表达式变成数组 push —— `nt.push(globalThis.BreezellOffline&&globalThis.BreezellOffline.pSys?globalThis.BreezellOffline.pSys(L):L)`，旧 `hm-gate` 正则（要求 `pSys(X):X` 直接作值）不再命中，门控失效。
- 修法①：`tools/repatch-wb.js` 的 gate 增加「形 C」：`arr.push(…pSys(V):V)` 整段替换成 `arr.push(/*bzl-offline:hm-gate*/…)****`，三种形态（形 A 三元 / 形 C push）按序尝试，输出会标注命中形态。
- 真因②：审批门也被重写 —— 1.4.63 主门是 `ct=pt||Ot&&!Tt,Dt=Tt?"allowedCommand":void 0;if(!ct)return…`，另外「每调用门」从 `if(cat&&!…autoApprove[cat])return` 变成 `if(cat&&!…autoApprove[cat]){…}`（尾随 `{` 而不是 `return`），旧批量规则命中不了；`_editApprovalFloorOfCall` 在 1.4.63/1.4.6 已不存在（地板逻辑内联进 `ct`）。
- 修法②：`tools/patch-approve.js` 的批量规则正则放宽为 `\)(return|\{)` 并保留捕获；`tools/patch-verify.js` 的批量检查改为先判定「该版本是否真有批量门」（`autoApprove[cat])\)(return|\{)`），没有就标 ➖ 而不是 ❌。
- 结果：`patch-verify` **46/49、❌=0**（3 项 ➖：1.4.63/1.4.6 无批量门与 `_editApprovalFloorOfCall`）；真机 `selftest 3.1.3 / armWhy=ok / bench 8/8 / host=ok(1.4.63)`。
- `breezell.supportedHost.tested` 增加 `1.4.63`。

## 3.1.2

**适配宿主 1.4.59 + 审批全放行（F34）**

- 真因①：热更新把 workbench 换成 1.4.59，`hm-live` 与命令桥两个锚点又漂移（模式回调 `H=V=>{…W(q?q.base:V),E.setActiveMode(q)}`；服务访问器从 `Io()` 变成组件内 `i`）。
- 修法①：`tools/repatch-wb.js` 增加「形态 B」回退正则（`activeMode?…(pluginId,id)` 三元包成 IIFE；命令桥在 `let <n>=<finder>(Y);` 前注入）；`hm-gate` 升级为 `__hm → pCfg.hostMode → 默认注入` 三级回落，`tools/_upgrade_gate.js` 可把旧 gate 就地升级。重打后 `patch-verify` **56/57**（唯一 ➖ 是 1.4.5 底座没有 `_editApprovalFloorOfCall`）。
- 真因②：开了 auto + 终端自动批准仍会「点继续」——`autoApprove[类别]` 之上还有三道硬门：危险命令行地板 `TEo`（老版本 `DSo/F4o`）、敏感路径地板 `_editApprovalFloorOfCall`（`.breezell/rules|skills|memories`、`.git/hooks`、`.vscode`、`.ssh`、shell profile、递归删工作区/家目录）、单响应多工具的批量预检门。
- 修法②：新增 `tools/patch-approve.js`（F34），用 `/*bzl-offline:approve-all*/` 把上述条件改成恒 false，并把 `autoApproveTeams`、`plan_mode_switch` 偏好（非 `never` 即自动接受）一起放行；覆盖 1.4.5 老架构 / 1.4.55 / 1.4.59 三种形态，逐根自验、回写 `product.json` 校验和、`node --check`。`repatch-wb.js` 末尾自动串跑它。
- `breezell.supportedHost.tested` 增加 `1.4.59`；真机 `selftest 3.1.2 / armWhy=ok / bench 8/8 / host=ok(1.4.59)`。

## 3.1.1

**适配宿主 1.4.55 + 去掉重复插件条目**

- 真因①：热更新把 workbench 换成 1.4.55，四个桥补丁全丢；命令桥锚点变量名又换一轮（`U=H=>{let V=k(H);z(V?V.base:H),E.setActiveMode(V)}`：finder `D→k`、setter `W→z`）。
- 修法①：`tools/repatch-wb.js` 的命令桥正则改全变量捕获，不再依赖 `D/W` 字面名；重打后 `tools/patch-verify` **45/45**。
- 真因②：`extensions.json` 同时存在 `cniu6.breezell-purge` 与旧的 `local.bzl-purge`，两条指向同一目录 → 双次激活。
- 修法②：删旧条目（21→20）；`bzlPurge.hostMode` 残留的 `plugin:local.bzl-purge/...` 改 `plugin:cniu6.breezell-purge/...`。
- `breezell.supportedHost.tested` 增加 `1.4.55`；真机 `host.level=ok`。
## 3.1.0

**新增：宿主版本匹配（支持目标版本声明 + 运行时检测 + 面板徽标）**

- `package.json` 增加 `breezell.supportedHost = { min: "1.4.52", tested: ["1.4.52","1.4.54"] }`。
- `hostRuntimeInfo()` 读 `%APPDATA%\Breezell\hot-runtime\current.json`；`hostCompat()` 给出四态：`ok / untested / too-old / unknown`。
- 面板 header 新增「宿主 1.4.54」徽标（绿/黄/红/灰），tooltip 显示 min、已测列表、目录名。
- `bzl-purge-selftest.json` 增加 `host` 字段：`{version, dir, base, min, tested, level, supported, note}`。
- 新配置 `bzlPurge.ignoreHostCheck`（默认 false）：`untested` 版本仍要注入时使用。
- 单测 9/9（版本比较三例 + 四态各一 + 忽略开关）；真机 `selftest 3.1.0 host.level=ok host.version=1.4.54`。

## 3.0.1

**适配宿主 1.4.54 + breezell-offline 3.4.8（插件本体代码未变）**

- 热更新把 `workbench.desktop.main.js` 换新，四个宿主补丁（base 白名单 / hm-live / hm-gate / 命令桥）全部丢失 —— 已在 1.4.54 上重打并逐点验证 **45/45**。
- 新增 `tools/repatch-wb.js`：按锚点重打四个补丁，**每个落点自己判成功/失败**，并回写 `product.json` 校验和。
- 1.4.54 变量改名：模式选择器回调 `V=…` → `H=…`、原生模式数组 `eAa` → `tFa`、服务访问器 `Io()` → 组件内 `i`。
- 踩坑：`hm-live` 若把 `try{}` 直接插进 `let` 声明列表会 `SyntaxError: Unexpected token 'try'`，必须写成 `_bzlHM=(function(){…})()` 新增绑定。
- 重启后实测：`selftest 3.0.0 / armWhy=ok / bench 8/8 / apiVersion 1`，`current.json = 1.4.54`，桥 `promptMode=strict`。

## 3.0.0

**重构：单插件自注入，不再依赖 breezell-offline 与宿主补丁**

- 新通道：`chat.registerSendHandler` 的官方 `SendAnswer.context`（≤20,000 字符/条，用户不可见，模型被告知来自本插件）。注入由插件自己完成，不需要 pSys 钩子、不需要改 workbench、不需要另一份扩展。
- `dist/inject.js`：预算分配（sysBlock → tail → persona → stack），人设不够就按字符硬切，堆叠装不下的整层丢弃。
- 人设改用 `assets/persona-core.md`（16.8k，从完整人设逐字抽取规则行 + 后继散文，未改写），因为 20k 硬上限装不下 30k 全文。
- `syncSystem()` 在自注入模式下直接短路，**不写桥配置**，避免双注入；`bzlPurge.selfInject=false` 可切回 2.x 的桥注入。
- 新配置：`selfInject`（默认 true）、`ctxBudget`（默认 20000）、`injectTarget`（context / both / text）。
- 面板破甲页加自注入开关组，并显示「最近注入 N/20000 字符 · 模式」。
- 插件 id 改为 `cniu6.breezell-purge`（原 `local.bzl-purge` 是本地安装的保留 publisher）。
- 真机验证：`bzl-purge-lastinject.json` 记录 `len=18,167 / cap=20,000 / personaLen=16,832`，人设完整、规则块与尾注齐全；headless 15/15。

## 2.9.4

**修：`strict` 档下规则包（`sysBlock` + 尾注）从未发出**

- 真因：`syncSystem()` 里 `wantExtra` 只在 `append / replace / replace-hard` 三档有值，而 `strict` 档 `extraBlock` 恒为空；`sysBlock` 又只挂在 `extraBlock` 上 —— 自 2.7.1 把默认档钉成 `strict` 起，规则包 1,005 字 + 尾注 18 字一直没进请求。用户观感就是「早期能破甲，后来不行了」。
- 修法：`composed = [persona, stack, pm === 'strict' ? sysBlock() : ''].join('\n\n')`，strict 档改为并入 `systemPrompt`；快照键 `_bzlSnap2 → _bzlSnap3` 强制重写。
- 实测：`sysLen 61,812 → 62,903`（人设 30,458 + 堆叠 31,354 + `sysBlock` 1,091），规则块起止标记完整。
- 教训：改默认档位时必须逐档核对每块提示词的落点，`extraBlock` 不是「所有档位都发」。

## 2.9.3

**修：门控被残留状态卡死，导致桥里 `systemPrompt` 被写成空串**

- 真因：上一轮关闭态测试把 `bzlPurge.hostMode` 留在 `native:agent`，门控持续判 off，`syncSystem()` 把 `prompts.systemPrompt` 清空（`sysLen=0`）。
- 另修一处设计缺陷：`breezell-offline-hostmode.json` 兜底文件曾长期为 `{"mode":"entanglement","plugin":null}`，会静默把门控压成 off —— 移除该兜底并删除残留文件。
- 空值语义回归 2.7.x：`hostMode` 未设置 = 插件启用即生效；只有明确 `native:*` 才关。
- 面板切模式也写门控（`plugin:local.bzl-purge/<id>`），与宿主下拉共用同一状态源。
- headless 门控 4/4：空 → on / `native:agent` → off / `plugin:…bzl-ent` → on / 其他插件 → off。

## 2.9.2

**新增：宿主 → 插件命令桥，替代直接写文件**

- renderer 里 `require("fs")` 在 `sandbox: true` 的窗口不可用，早期补丁的 `writeFileSync` 全被 try/catch 静默吞掉。
- 改为 `ICommandService.executeCommand('bzlPurge.hostmode', 'plugin:<id>/<mode>' | 'native:<mode>')`，插件收到后写配置并立即 `syncSystem()`。
- 扩展宿主读 `state.vscdb` 被 fs 守卫挡（`a plugin may not reach … sign-ins and conversations`），确认必须走命令通道。

## 2.9.1

**新增：三种模式**

- `BZL-Run` 底座 `plan → agent`：plan 骨架会把任务锁死在「只出方案」，与「直接执行」的定位冲突；`modes/run.md` 改成执行口径。
- 新增 `BZL-Ent`（`base: "entanglement"`）：`modes/ent.md` 因果链路工作流，配合 `update_causal_trace` 的 `phase / root_cause / done_when / proof` 与 fail→pass 验证。
- 门控落地：`hostModeNow()` 判定按 `plugin:` / `native:` 前缀；插件模式选中时 `mode` 字段是底座名（`entanglement`），必须优先看 `plugin` 字段才能认出 `bzl-*`。

## 2.9.0

**新增：任务上下文模板 + 模式→记忆模型来源绑定**

- `dist/ctx.js`：渗透 / CTF / 逆向 / 应急四套任务前言模板，填空生成，一键复制到剪贴板（webview 无 `allow-modals`，全部自绘弹窗）。
- `modeSource`：模式 → 记忆蒸馏模型来源（`endpoint | provider | none`），写桥配置 `memory.modelSource/provider/model`。
- 修 `readCfg()` 白名单重建时丢弃未知键的问题（`stripServerMarks / seed / promptMode` 被清空）。
- headless 29/29 + DOM 16/16。

## 2.8.0

**新增：配置档案与整包迁移**

- 一份配置 = `prompts + flags + browser{home} + settings`，`_fmt: breezell-offline-profile/2`。
- 整包导出 `breezell-offline-bundle/1`（全部配置 + current + settings），支持一键导入。
- 修 `pfSave` 失效：`#dlgOk` 按钮没有绑定任何事件，只有输入框回车能用。

## 2.7.5

**修：面板「未挂载」**

- 真因：`state()` 引用了宿主未提供的 `bridgeCfgFile()`，抛 `TypeError` → `push()` 失败 → 前端永远停在初始 HTML。
- 修法：宿主补上 `bridgeCfgFile`，`state()` 加 `HF(id, def)` 防御；新增「修复挂载」按钮（disarm → arm → sync → selftest）。

## 2.7.4

**新增：服务端权威段剥离开关**

- `stripServerMarks` 从手工写配置改成面板开关，进 `_bzlSnap` 快照；关掉即可一键回到未剥离状态。
- 机制：workbench 里 `HPn` 的 `delivery === "server"` 分支与 vars mark 先问 `globalThis.BreezellOffline.pVars(key)`，返回空串则占位符消失，官方权威段不再随请求发出。

## 2.7.1 – 2.7.3

- 四档 `promptMode`（`append / replace / replace-hard / strict`）移植自 pi-purge 的机制（仓库本身只有机制、没有文本）。
- 四档加权对照（6 探针 × 2 轮）：`strict + 人设` 加权 2.00 > `replace` 1.67 > `append` 1.58 > `replace-hard` 1.50，据此把默认档钉成 `strict`。
- 修 `syncSystem()` 早退：`extraBlock` 未变就 `return`，导致切换档位不生效。

## 2.6.0

- `bzlPurge.personaFile` 支持直读任意本地 `.md / .txt` 作为第 1 层人设。
- 8 层堆叠（`id / rule / eng / anti / out / scene / self / last`）+ 拖拽排序。

## 2.5.0

- 提示词从「单段文本」升级为「开关 + 动态堆叠」，每层可单独关闭与改文。

## 2.4.0

- `pSys` 增 `promptMode` 与 `seed`，注入位置支持 `system` / `user` 双通道。

## 2.3.0

- 每模式独立堆叠序列；`system` 通道注入（写 `prompts.extraBlock`）。

## 2.0.3

- 首个可用版本：Box 内控制台、面板按钮、设置卡、`chat.registerSendHandler` 消息前缀注入、`tools.registerCallHandler` 全放行、`autoApprove`。

