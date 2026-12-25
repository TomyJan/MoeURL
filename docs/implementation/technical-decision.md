# 技术选型决策

## 前端检查资源边界

Vitest 将 worker 上限固定为 2，保持测试隔离和真实二维码编码断言，避免大量 jsdom 实例并发争用共享运行机资源。默认测试与覆盖率命令使用同一配置，不通过提高等待时间或降低覆盖率阈值绕过失败。公开发现文件继续使用既有生成器，并以回归测试防止已提交产物漂移；仓库迁移更新远端和用户可见源码链接，包含历史验收文档中的仓库 URL，但不改变原证据标识、本机归档路径或 Go module 身份。

## 公开发现文件与索引边界（2026-12-02）

沿用 Vite `public/` 原文件名复制能力和 Go 静态路由，构建前由 `web/scripts/generate-discovery-files.mjs` 确定性生成 `/robots.txt`、`/sitemap.xml` 与 `/llms.txt`；不新增运行依赖或请求链。正式 Origin 默认为 `https://zi5.cc/`，自托管构建可用独立 `MOEURL_DISCOVERY_BASE_URL` 覆盖，未设置时才复用 `MOEURL_PUBLIC_BASE_URL`，避免改变 OIDC 运行时成对配置语义。首页 canonical 与三份文件使用同一 Origin。sitemap 仅收录首页，私有客户端路由和运行时短链由 `X-Robots-Tag: noindex` 或索引边界排除；未知路径继续返回 404，不回退到 SPA HTML。

## v0.94.0 多组补充授权决策（实施中）

保留 `app_user.group_id` 作为兼容主组，并以 migration `00051` 的 `app_user_group_membership` 表保存自定义补充组关系。新增 CAS 完整集合更新 API；真实变化以同一 PostgreSQL 事务推进用户 `updated_at`、替换关系、撤销 Session 并记录一条不含前后集合的审计，准确 no-op 不产生这些副作用。用户列表与 `auth/me` 增加稳定排序的补充组字段，同时保留主组 `group`。Task 1–2 的本地实现和验证边界见[v0.94 验收](v0.94.0-acceptance.md)；权限并集和域名语义仍由 Task 3 实施，登录态补充组字段不是最终授权来源。

## v0.92.0 自定义用户组决策（已完成集成，未发布）

在现有 `user_group.permissions`、`app_user.group_id`、domain grant 和共享 `updated_at` 上增加单主组 custom groups。服务端创建 UUID 不透明 key；不引入多组／权限合并表、新权限或依赖。新组权限与域名授权 fail-closed，protected 权限仍仅属于 admin；custom key 不作为权限本身。Migration 00050 的 Down 遇到自定义数据时拒绝回滚，不转换或丢弃数据。后端 Task 1–4 已通过 PR #421 squash 合并；前端 Task 5 已通过 PR #420 squash 合并，准确 head `8ed359ee` 的 CodeRabbit review 无 actionable comments。此版本已完成代码集成和可恢复归档，但未发布。详细约束见[v0.92 spec](../specs/2026-11-23-v0.92.0-custom-user-groups-spec.md)和[验收](v0.92.0-acceptance.md)。

## 当前已完成实施（2026-11-20，v0.90.0）

[导出清单恢复](../product/scope-v0.90.0.md)已实现：严格接受固定 17 列管理 CSV，经当前 Cookie actor 的权限、域名、策略、配额和短码检查后，以单事务新建 1–100 条记录。保留可重建配置，访问用量从 0 开始；旧 ID、归属、时间、事件和密码不恢复。新增 `POST /api/v1/short-link/manifest/restore` 限 1 MiB；migration 00048 将幂等回执容量扩至 100，大回执存在时 Down 安全拒绝。旧八种创建协议仍限 20 条。

PR #391、#393、#394、#395 均已正常 squash 合并并经独立 SHA/tree/唯一父核验。PR #395 head `d170a843e0bdf99e68bd31ceb32148c72e1f09ae` 合并为 `b0eb53d86b0ecb96f8c32eac3164020d34399170`，tree `658eddb9600d296c24d462b141b35abfd8e041f1`，唯一 parent `6d01027db7fe2cee88f53ab59f71570f3f6dabd6`。真实 CodeRabbit 覆盖其前一 head `34dba455` 并提出两项有效 Minor，均已修正；修正后的 head 因 included allowance 用尽未获复审，不声称准确最终 head 已审查。whole-owned 文档归档 `D:/Dev/TomyJan/MoeURL/.tmp/v0900-evidence/whole-owned-delivery-20261120-docs-final/` 共 53,844 个成员逐项校验通过；ZIP SHA-256 为 `A89F8B00A91490FE2460DCD94C04501BE249C26EF063838A1592B2E2766854F3`，独立离线恢复与 bare `fsck` 通过。未查 CI、未发布部署；产品显示版本仍为 0.89.0。准确身份和回执见[v0.90.0 验收](v0.90.0-acceptance.md)。

PR #397 文档 follow-up 正常合入 `e3cf8be293496bf819f551c879cf01ee499bb975`（tree `f498a58f24f1b1f1e1d1548a2a428083a7b01770`，唯一 parent `e572ad631e77b582f13b80c09ba0127ee3bb8ef3`）；起始 head 的 1 项 CodeRabbit Minor 已修正，但最终 head 未获额度复审。PR #399 将状态同步至其他入口，正常合入 `de03f93dfe67bc3dd8fd959d806079c953f820ff`（tree `3c7276a5d9d66c9f2d9e7c0569ba3ae99787c064`，唯一 parent `e3cf8be293496bf819f551c879cf01ee499bb975`）并经独立 fetch 核验；真实 CodeRabbit 明确限流，未产生 review。两个 follow-up 的可恢复归档回执见[v0.90.0 验收](v0.90.0-acceptance.md)。

PR #400 从 PR #399 的准确 master 正常 squash 合并为 `db7573192f3b20c8ac21a334da625dc93f900f69`（tree `189281551770008387e50d85eafe0d9a732119e7`，唯一 parent `de03f93dfe67bc3dd8fd959d806079c953f820ff`）；准确签名候选获真实 CodeRabbit `reviewed`，source／covered SHA 一致、有效意见 0。增量 whole-owned ZIP 包含 PR #399 恢复基包；逐项哈希、离线 candidate／merge refs 和独立 bare `git fsck --full` 通过，SHA-256 `45F3B69C8BC7AC9D4B609A81C1975D49FB8C4C8324813FAF6C4218DA104FB126`，回执见[v0.90.0 验收](v0.90.0-acceptance.md)。未查 CI、未发布部署。

## 当前维护（2026-11-16，v0.87.1）

PR377／v0.87.0 手动 CSV 标签列映射已完成三个标准任务、完整本地验证、唯一 Sol 终审、准确候选真实 CodeRabbit、正常合并独立核验及十份工作记录可恢复归档；合并提交为 `b15349df`，已交付产品为 0.87.0。空标签数组仍受 metadata 权限限制，其他高级字段映射和历史恢复尚未交付。准确执行身份、失败归属及延期 Minor 见[前版交付补记](v0.87.0-acceptance.md)。

本轮仅做[交付文档收口](../product/scope-v0.87.1.md)，同步已交付事实和原文档措辞 Minor，产品保持 0.87.0。维护的本地核验、真实审查及交付状态以[本版验收](v0.87.1-acceptance.md)为准，不借用 PR377 审查。无 API、权限、数据库或依赖变化；不重复产品门禁，不查询 CI，不发布部署。

## v0.85.1 维护记录（历史）

PR372／v0.85.0 已完成本地验证、唯一 Sol 终审、准确候选的真实 CodeRabbit、正常合并独立核验及 12 份工作记录可恢复归档；PR372 合并提交 `be79aa00`，已交付产品为 0.85.0。当前页 1–100 项所选 CSV 已交付，原全部筛选导出保持；后端原失败与双平台／组合证据、6819 项前端及四项 100%、单轮 9 项真实浏览器、扫描和下载限制均以[85验收](v0.85.0-acceptance.md)的原准确身份记录，不重跑成功门禁。

本轮仅做[交付状态文档维护](../product/scope-v0.85.1.md)，修正四处滞后状态和一处中文措辞，保留冻结合同并独立补充原件清单审计。运行时产品保持0.85.0，无API、权限、迁移或依赖变化；本版真实审查与正常交付见[维护验收](v0.85.1-acceptance.md)，不查询CI、不发布部署。

## v0.81.1 交付前检查点（历史）

PR363／v0.81.0 已完成真实审查、正常合并独立核验及可恢复归档，master `603cda0d`，产品为 0.81.0。当前仅修复访问配置浏览器测试在业务与网络恢复同时失败时丢失首错的诊断问题；产品、API、权限、数据库和依赖保持。准确阶段见[本版验收](v0.81.1-acceptance.md)。本版 39 项 Node 脚本、lint／八份 E2E strict、7 项真实浏览器及 24 张原图已核验，用完的副本、专用镜像和 7 条缓存已清理；独立审查、CodeRabbit 与正常交付仍待。不查 CI，不发布部署。

## v0.81.0 交付前检查点（历史）

PR362／v0.80.2 已交付，master `d03cbdcf`，已交付产品仍为 0.80.1。本版已实现 [CSV 标准列顺序](../specs/2026-11-15-v0.81.0-csv-column-order-design.md)：统一校验完整标准列集合，再按原始位置取值，复用既有 schema、协议和权限，无新依赖。6513 项本地测试／四项 100%、类型检查／lint、八份 E2E 严格类型检查及隔离构建通过；本地产品 0.81.0 的 smoke／所选扫描、单轮 5/5 浏览器、8 原图与资源清理完成，独立终审无新增阻断，CodeRabbit 与正常交付尚待。准确阶段见[本版验收](v0.81.0-acceptance.md)。不查 CI、不发布部署。

## v0.80.2 交付前检查点（历史）

PR361／v0.80.1已完整交付，master975cb171；最终6bb11ff真实CodeRabbit132765335521覆盖，完整讨论有效open0，正常合并核验及工作记录可恢复归档完成。本版测试维护已通过清理RED→GREEN／Node29项、六组strict、真实wheel负对照与正常7项；24原图／36位置及资源精确清理已核。产品保持0.80.1，标准任务收口与审查交付继续，准确阶段见[本版验收](v0.80.2-acceptance.md)。不查CI、不发布部署，不重成功套件或重新编译产品。

## v0.80.1 交付前检查点（历史）

PR360／v0.80.0 已完整交付，master533a3ce2；当前实施访问配置操作可达性，准确阶段统一见[开发进度](../product/development-status.md)。本版真实几何 RED、完整6488项／四100及准确产品7项浏览器已通过；产品副本／镜像／独占缓存已可恢复清理，真实审查交付尚待；已交付产品为0.80.0；无API／迁移／权限／依赖新增，不查询CI、不发布部署。

## v0.80.0 交付前检查点（历史）

当前实施[单条操作权限](../product/scope-v0.80.0.md)，沿用既有能力与缓存边界，无后端／依赖变化。准确阶段见[开发进度](../product/development-status.md)，不查询 CI，不发布部署。

## v0.79.0 交付前检查点（历史）

PR358／v0.78.1 已完成真实审查、正常合并独立核验和恢复归档，产品仍为 0.78.0。当前设计[复制所选短链](../product/scope-v0.79.0.md)：只整理当前页勾选的公开地址，允许只读选择，写权限保持，无新 API／数据库／依赖。准确阶段统一见[开发进度](../product/development-status.md)；下方旧检查点保持历史归属。不查 CI，不发布部署。

## v0.78.1 交付前检查点（历史）

PR357／v0.78.0 已完成真实审查、正常合并核验和恢复归档。当前只做[状态与证据文档维护](../product/scope-v0.78.1.md)，产品保持 0.78.0，无运行行为或依赖变化。准确当前状态统一见[开发进度](../product/development-status.md)，本维护的验证与交付另行实证；下方旧检查点保留历史归属。不查 CI，不发布部署。


## v0.77.0 交付前检查点（历史）

PR354／v0.76.1 已完成真实审查、正常集成、实际合并补验及恢复归档；已交付产品保持 0.76.0。当前实施[CSV 中间页倒计时导入](../product/scope-v0.77.0.md)：固定第八列，空默认 5、非空仅 intermediate 的规范 ASCII 3–10，旧七种协议保持。后端和前端本地门禁、准确新产品及 33 项真实浏览器验证已完成，19 张原图已查看，产品副本/镜像/cache 已可恢复清理；审查和交付尚待；不查询 CI、不发布部署。准确阶段见[开发进度](../product/development-status.md)；下方旧检查点保留原执行归属。

## v0.76.1 交付前检查点（历史）

[v0.76.0](../product/scope-v0.76.0.md) 已完成真实审查、正常合并独立核验及恢复归档。当前只做[文档状态维护](../product/scope-v0.76.1.md)，产品保持 0.76.0，无技术栈或运行输入变化；本维护验证与交付单独判定。准确状态见[开发进度](../product/development-status.md)，下方保留原交付前检查点。

## v0.76.0 交付前检查点（历史）

PR352／v0.75.3 已完整交付。当前[CSV 最大访问次数导入](../product/scope-v0.76.0.md)已完成后端与前端本地验证：5241 项后端、6253 项前端及业务覆盖率 100%。准确 `f35a695` 产品的 smoke、所选扫描、24 项浏览器单轮通过，ROOT 查看 20 张原图，产品副本与镜像已可恢复清理；真实审查和交付尚待。准确状态见[开发进度](../product/development-status.md)。沿既有技术栈扩独立协议，不新增依赖、权限或迁移。

## v0.75.3 交付前检查点（历史）

本轮仅做[文档入口与执行设计维护](../product/scope-v0.75.3.md)，不改变技术栈或产品行为。当前交付状态和准确历史统一见[开发进度](../product/development-status.md)。

## v0.75.2 交付前检查点（历史）

PR345／v0.75.1 已完成真实审查、正常合并及恢复归档；当前按[范围](../product/scope-v0.75.2.md)处理批量创建错误提示的手机可达性。详细状态及原验证归属统一见[开发进度](../product/development-status.md)。无新增API、权限、迁移或依赖，不查CI，不发布部署。

## v0.75.1 交付前检查点（历史）

详见[开发进度](../product/development-status.md)中的“v0.75.1 交付前检查点（历史）”；该处保留完整原文。

## v0.75.0 交付前检查点（历史）

详见[开发进度](../product/development-status.md)中的“v0.75.0 交付前检查点（历史）”；该处保留完整原文。

## v0.74.1 交付前检查点（历史）

详见[开发进度](../product/development-status.md)中的“v0.74.1 交付前检查点（历史）”；该处保留完整原文。

## v0.74.0 交付前检查点（历史）

详见[开发进度](../product/development-status.md)中的“v0.74.0 交付前检查点（历史）”；该处保留完整原文。

## v0.73.1 交付前检查点（历史）

详见[开发进度](../product/development-status.md)中的“v0.73.1 交付前检查点（历史）”；该处保留完整原文。

## v0.73.0 交付前检查点（历史）

详见[开发进度](../product/development-status.md)中的“v0.73.0 交付前检查点（历史）”；该处保留完整原文。


## v0.72.0 交付前检查点（历史）

详见[开发进度](../product/development-status.md)中的“v0.72.0 交付前检查点（历史）”；该处保留完整原文。

## v0.71.0 交付前检查点（历史）

详见[开发进度](../product/development-status.md)中的“v0.71.0 交付前检查点（历史）”；该处保留完整原文。

## 当前维护（2026-11-14，v0.70.1）

[目标 CIDR 黑名单](../product/scope-v0.70.0.md)已通过 [PR336](https://github.com/TomyJans/MoeURL/pull/336) 完整交付：最终候选 `28cc2a5e` 真实 CodeRabbit，正常 squash master `247672d1681d9bab269751f1d5e5cc4652025e6d`；独立 API／fetch 核相同 tree 与唯一父。四个标准任务、23 条裁决和 12 份工作记录的可恢复归档完成。

原 Go 4730 项、前端 5649 项与准确 clean `85d8b226` 产品保持原执行归属：smoke、所选扫描和 25 项受影响浏览器单次通过，ROOT 查看 16 张原图、88 张全 hash，详见[验收](v0.70.0-acceptance.md)。产品仍为 0.70.0。[当前 v0.70.1 维护](../product/scope-v0.70.1.md)只修正状态文档和延期文字，自身本地核验、真实审查和交付另行记录；不查 CI、不发布部署。

## 当前维护（2026-11-14，v0.69.1）

v0.69.0／PR331 已完整交付：最终 bf20adb 真实 CodeRabbit、正常 squash master `fc8d240800f5eb3657d49c13286aef1ca1b6f685`、独立 API／fetch 相同 tree／唯一父、四个标准任务和 12 文件恢复归档完成。28 条裁决、M1 及原门禁保持原报告归属，下方是历史检查点。

当前[策略版本年份边界维护](../product/scope-v0.69.1.md)已实现并完成本地验证：后端 4667 项／业务 100%、前端 5481 项／四项 100%，types／lint／build／vet 通过。Linux 完整 race 的唯一数据库连接准备失败经同输入单用例补验通过，原失败保留；完整 vet 通过。新产品 smoke／所选扫描、21 项受影响浏览器及可恢复产品清理已完成；本版审查交付仍待，见[验收](v0.69.1-acceptance.md)。产品保持 0.69.0，无新依赖、API、权限或迁移。不查 CI，不发布部署。

## 当前开发（2026-11-13，v0.69.0）

当前[精确目标 IP 设计](../specs/2026-11-13-v0.69.0-target-ip-denylist-design.md)的标准 Task1–3 complete，Task4 进行中：标准库 netip、独立 strict 资源，复用 gate／身份／CAS／键名审计；五存储先验证、拒绝优先。唯一独立终审后，新增 IP URL 分支在浏览器规范化前拒绝原文数字别名，保留旧 DNS 分支与目标字节；基础地址检查先 Unmap，再执行原网段限制。两项 Important 已真实 RED→GREEN，当前前端 5464 项／四项 100%、host 后端 4647 项／业务 100% 及 Linux race／vet 通过；clean `37e4d5f` 新 app／web 产品的一次完整 389／389 浏览器、32 张新图、所选扫描及准确恢复清理完成。真实 CodeRabbit、正常合并与整版交付仍待，旧产品证据不改归属。year0000 坏存储版本差异作为 Minor 延期；无新依赖、权限、DNS 请求或 SSRF 承诺，详见[验收](v0.69.0-acceptance.md)。

## 当前维护（2026-11-13，v0.68.2）

v0.67.2／PR325已完整交付，master `5734f46d76f6e12d33998f7d4d6040d34c92c44c`；三个标准任务、最终f380b195真实CodeRabbit、正常合并独立核验和11份文件恢复归档完成。21条裁决、4项延期文案Minor及原时钟／Goose准备失败保留完整报告；实际净清2706657683B，原测试与扫描保持准确执行归属，不冒CI或发布结果。

[前端传递依赖安全维护](../product/scope-v0.67.3.md)已完整交付为 PR326，正常 squash master `fe36797f3133fe963a14e05bf320c230c7f2708c`，独立 API／fetch 已核相同 tree 和唯一父。两个标准任务、唯一独立终审、最终 b69a3774 真实 CodeRabbit 和全部有效意见处置完成。完整 220 个文件／5080 项、四项 100% 及 types／lint／build 保持原实际执行身份，其他 1211 项输入准确复用。全部 19 条裁决、一组延期 Minor 及失败保留完整报告，9 份 owned 文件恢复 ZIP 已全解压逐 hash，准确 leaf 可恢复迁出。

[v0.68.0 后缀白名单](../product/scope-v0.68.0.md)已通过 PR327 完整交付：最终4e763872真实CodeRabbit、四个标准任务、正常squash master `8457e3627690b31847095e8253acd0660c389c1a`、独立API／fetch相同tree与唯一父，以及12份文件的可恢复归档完成。32条裁决、原失败、原toast和新CR-M1／CR-M2延期均完整保留；原后端4586项、当前前端5191项／四项100%、原产品355项与修复产品9项浏览器保持各自执行身份，不冒新产品完整重跑。

[v0.68.1 策略保存确认维护](../product/scope-v0.68.1.md)已通过 PR328 完整交付，master `ea56c08d6c3e3f2f4bd5bd4c59ca3119ca2b0915`；最终4a327bc真实CodeRabbit、三个标准任务、正常合并独立核验及10份文件恢复归档完成。17 条裁决、原失败及三组 Minor 保留原报告；5273 项前端断言与 17 个成功的唯一浏览器身份保持原执行归属，不冒单轮全绿。

[v0.68.2 窄屏页面通知布局维护](../product/scope-v0.68.2.md)已通过 PR329 完整交付，master `198e36632f78e2c9504146de30ac9f5ac7189e16`；最终候选 `68a3dfe68a2b74cecbd1f1173bfe5ace1aaff7e6` 已获得真实 CodeRabbit reviewed／source=covered，全部有效问题已处置。三个标准任务、正常合并独立 SHA／tree／唯一父核验及 11 份文件的可恢复归档完成。原 Task1／2 与 I1 修复保持各自执行身份；最终 5273 项前端断言、四项覆盖率 100%、准确修复产品的 28 项浏览器检查和 13 张原图见验收。18 条裁决、原失败及三组延期文档意见保留原报告；不查 CI，不发布部署。

## 当前维护验证（2026-11-13，v0.67.2）

v0.67.1／PR324 已完整交付，master `1989e85d99ce2cdbb4ad32c4916be5316f7ea3db`；三个标准任务、最终 `90ac276d` 真实 CodeRabbit、正常合并独立核验及 11 份文件恢复归档均完成。20 条裁决、16 条文案误报和两组延期 Minor 保留原报告，原测试保持执行身份。

当前 [Go 安全补丁维护](../product/scope-v0.67.2.md)的 Task1 已标准完成；主机 Go1.26.11 完整4534项／业务100／vet、新Go源扫描及Linux Go1.27.4组合race／vet已验证，原时钟回退失败及既有测试两处时间数据修复分别留证。Task2准确121dfeb产品的两个程序均新Go1.27.4编译，原Goose62项依赖不变；smoke、三个目标所选HIGH／CRITICAL扫描及9项浏览器通过，四张新警示原图已查看。完整前端5080项／四100按全部输入相同复用，产品副本和镜像已可恢复清理，标准封存及真实审查交付继续。产品仍为0.67.0，最低语言、生产源码、模块和前端不变，详见[验收](v0.67.2-acceptance.md)。不查CI、不发布部署；下方原检查点保持归属。

## 当前维护（2026-11-13，v0.67.1）

[目标 DNS 后缀黑名单](../product/scope-v0.67.0.md)已通过 PR323 完整交付，master `7a4c22073c9790c9f0cdc541db3344d57c2966ca`。最终 `80e1379` 自身真实 CodeRabbit、四个标准任务、正常合并独立核验及包含13个文件的可恢复归档完成；28条裁决和五组延期Minor保留原报告。当前工具链完整5080项前端／四项100%、准确新web54a5b6ba＋原Go7b57957组合产品与347／347单次浏览器、20张当前原图分别取证；原345／2＋补3／3及22张历史组合图不重归属。条件源码风险及未装Go补丁保持，不查CI、未发布部署。

当前[后缀提示与验证维护](../product/scope-v0.67.1.md)已完成宽规则双语警示、合法存储下精确取消断言及19项文案维护。完整前端220份文件／5080项、四项100%、types／lint／build及受影响Go包coverage／Linux race／vet通过，组合业务覆盖率100%。准确b16cc1b新web配原Go产品的smoke、所选HIGH／CRITICAL扫描、八后缀场景加setup共9项通过，四张警示原图已实际查看。已清545683581B私有编译缓存，产品副本扣除恢复ZIP再净清180561699B，用完产品镜像和测试容器／卷／网络已清理。自身独立审查、最终head真实CodeRabbit、正常合并及整版归档仍待；产品保持0.67.0，详见[验收](v0.67.1-acceptance.md)。下方历史检查点保持原归属。

## 当前维护（2026-11-12，v0.65.1）

PR317／v0.65.0 已完整交付为 master `a716d42474994f7ba6e9deac37371396adff4852`：四标准任务、最终 `1ac35816` 的真实 CodeRabbit、有效意见处置、正常合并独立 API／fetch／tree／唯一父和 13 成员可恢复归档均已核准。28 条完整裁决及原 Ruling25 的 Minor 延期保留原版归属；4932 项前端、335 个组合浏览器身份及条件安全风险保持各自执行身份，不冒单次全套绿或全部级别无漏洞。

当前[用量浏览器身份补测](../product/scope-v0.65.1.md)已由 PR318 正常 squash 合入 master `a4c956b6f60148077c0b0d249810f3d83513d94b`。原 goto 流程由 window 标记证明会重启 JS；改为真实 UI 退出／登录 B，同 window 截留 A=1 的响应，B=0 后放行仍为 0。唯一独立终审指出 route.fulfill 返回不代表浏览器请求终结；原 29.6s 及 fulfilled 附件只保留调用返回归属。已按准确 Request 的成功／失败事件、响应完成和浏览器渲染边界修复，真实取消诊断 RED→GREEN，中英×桌面／390px 四场景加 setup 全部通过（31.1s），strict E2E types／lint 通过；最终 bce0e CodeRabbit、正常合并独立核验及 9 成员恢复归档均已核准。产品保持 0.65.0，未改生产／API／权限／DB／依赖，不查 CI、不发布部署。下方原历史检查点保持。

## 当前维护（2026-11-12，v0.64.1）

PR315／v0.64.0 已完整交付为 master `57b6c96b16405a6e1e91b0df53ffc9000eb1bb72`，四标准任务、最终 d8864ac 的真实 CodeRabbit、正常合并独立 API／fetch／tree／唯一父和 13 份恢复成员已核准；27 条裁决及 4 项 Minor 在原版完整延期，原 Go／组合覆盖率与 327 身份浏览器保持执行归属，不称最终输入单次全套。当前[配额保存结果核对维护](../product/scope-v0.64.1.md)已实现：结果未知先保草稿并阻写、成功显式重载后恢复；真实 RED 后针对性 71 项通过，完整前端 4866 项／四项 100%、types／lint／0.64.1 build 和 Go context 包级补验通过，前版文档已收口。准确提交前端与原后端的组合产品 smoke、所选 HIGH／CRITICAL 扫描已通过；受影响浏览器首次 34 通过／4 定位失败，补跑 5 项通过，去重核准 38 个身份，8 张新原图已检查并可恢复清理用完副本。Task1 标准完成，Task2 本地合同已封存，审查交付尚待。不改 API／DB／权限／计量，不新增依赖、不查 CI、不发布部署。下方为历史交付前检查点，以本段和对应验收为最新状态。

## 当前实施（2026-11-12，v0.64.0）

PR314 已完整交付为 master `b98bd1cbdbecaed7f30fd91bab7b5324d4463801`。当前[配额设计](../specs/2026-11-12-v0.64.0-account-daily-create-quota-design.md)已实现独立 `security.account_daily_create_quota`、统一每账号上限、shared／exclusive gate、锁后数据库 UTC 日和原事务计量；默认 null，管理员同样受限，回执不重扣，00041 Down 对当日／未来非零用量安全拒绝。前端采用独立严格资源和身份草稿，保存仅采信服务端字段与完整版本；首次明确 200122 可编辑，先 unknown 后拒绝仍保留原批次。Task1–3 标准完成，本地后端／前端及准确产品 smoke／所选扫描已通过；327 身份分区浏览器与 26 张原图已核，首次测试误判和补验分开保留。Task4 审查交付仍待，见[验收](v0.64.0-acceptance.md)。不引入依赖，不查 CI、不发布部署，下方历史原文保留。

## 当前维护（2026-11-12，v0.63.1）

[v0.63.0](../product/scope-v0.63.0.md)的独立 security.target_host_allowlist 资源与管理 API 已通过 PR313 完整交付为 master 864a79d0。复用 targetpolicy 规范化、双 int32 shared／exclusive gate 和当前身份双权限；同一事务读取两策略，黑名单优先，无缓存或新依赖。迁移 00040 Down 保留内容、完整版本及审计，旧应用回退不执行白名单。最终前端 4759 项／四项 100%，旧产品完整浏览器 319／319 与准确修复产品 7／7 分别取证；四个标准任务、最终 c626414 的真实 CodeRabbit、独立合并及可恢复归档完成，详见[验收](v0.63.0-acceptance.md)。当前 [v0.63.1](../product/scope-v0.63.1.md)只补页面保存回读、二次完整版本断言及状态文字，相关 97 项与 types／lint 已通过，自身审查交付尚待；产品仍为 0.63.0，不改变生产技术决策。下方保持各版原检查点。

## 当前维护（2026-11-12，v0.62.1）

[PR311](https://github.com/TomyJans/MoeURL/pull/311) 已完整交付：最终候选 `00422ad` 真实 CodeRabbit、master `8a9bc9ec6fe770a759e388031fc8988d80fc157c` 独立核验、三个标准任务／16 条裁决／11 份文件恢复归档完成。二维码 margin 固定 4／8、同轮快照和最小相对 epsilon 方案不变。浏览器原 311／313、后继 29 个受影响场景加 setup 去重覆盖 313 个身份，16 张原图及原失败保留，不冒单次全绿。当前[文档维护](../product/scope-v0.62.1.md)拆清执行清理、source 恢复和最终归档，以减少误读和重复操作；无产品变化，自身审查交付尚待。下方为历史检查点。

## 当前维护（2026-11-12，v0.61.3）

[手机编辑器回归补测](../product/scope-v0.61.3.md)直接扩展既有八场景，不复制 fixture 或重建产品；真实几何和真实列表重开比模拟布局更能证明两个缺口。首次静态和 9 项浏览器验证通过，审查交付仍待；产品仍为 0.61.1，无 API／依赖变化。前版 PR309 已完整交付，下方为历史检查点。

## 当前维护（2026-11-12，v0.61.2）

[临时容量检查维护](../product/scope-v0.61.2.md)采用已有 Node.js 的原生文件系统与子进程接口，替代逐版本复制私有检查；无新依赖。拒绝不完整盘点和超预算，清理仍由执行者对准确归属逐项决定，避免自动 prune 的数据风险。已实现并通过本地验证，审查与交付仍待完成，产品保持 0.61.1。前版 PR308 已完整交付，下方为历史检查点。

## 当前维护（2026-11-11，v0.61.1）

v0.61.0／PR307 已完整交付，正常 squash master 为 `99a1d62b5e1380c26448c5b0fef893eb24d796db`。最终 `bb38548` 真实 CodeRabbit、有效问题处置、独立合并核验、三个标准任务及可恢复归档完成；54 条裁决保留历史重复编号的勘误。原本地验证和扫描限制保持各自执行身份，不冒主分支重跑或正式发布。

当前 [v0.61.1 手机访问配置布局](../product/scope-v0.61.1.md) 已完成最小手机换行修复和正式旧产品四项裁剪 RED→准确新产品 GREEN。完整 4583 项前端测试／四项 100%、types／lint／构建、27 项受影响浏览器分区及八张原图、产品 smoke／选定 HIGH／CRITICAL 扫描通过；320×568 的键盘保存和取消已核。后端完整输入与二进制不变，复用原执行证据，保留原限制。标准任务收尾、唯一独立终审、最终 head 真实 CodeRabbit、合并及归档仍待，见[验收](v0.61.1-acceptance.md)。单版本 4 GiB／临时合计 12 GiB；本版已精确清理用完的打包副本和旧实验快照，保留恢复映射。不查 CI，不发布部署。

## v0.61.0 交付前检查点（原文保留）

前版 v0.60.1／PR306 已完整交付，正常 squash master 为 `1cad579cabcd6253095eff5556adafc636662b88`；最终 `f0de7f3` 真实 CodeRabbit、独立合并核验、两个标准任务、21 条裁决和九份文件的可恢复归档均完成。产品保持 0.60.0，原执行证据不借给后继。

当前实施 [v0.61.0 目标主机精确黑名单](../product/scope-v0.61.0.md)：独立管理员资源、七协议新目标检查、完整 CAS、键名审计与真实事务测试已实现。最新后端修复的 Windows Go 1.26.10 完整回归／vet／业务 100% 通过。固定镜像 Linux Go 1.27.3 的完整 race 执行返回 1：18 包成功、2 包无测试，仅 shortlink 两项出现连接／锁观测超时；同源码、同镜像定向重测这两项通过，不称一次完整执行全绿。源扫描保留条件告警。前端独立卡片／身份草稿及专用反馈已实现，修复后完整 4583 项测试／四项 100%、types／lint／0.61.0 构建通过；浏览器按原产品 294 项与准确修复产品的受影响成功分区去重覆盖 297 个身份，20 张原图已核。唯一独立审查的问题已修复验证，最终 CodeRabbit、合并及归档尚待，见[本版验收](v0.61.0-acceptance.md)。不加依赖，不查或等待 CI，不发布部署。

下方均为各版原检查点，最新状态以上述当前入口和对应验收为准。

## 当前维护（2026-11-11，v0.60.1）

[v0.60.0／PR305](v0.60.0-acceptance.md) 已完整交付，master 为 `96cab18f60ba8e2537fd81f4bd74ed79ada38985`。三个标准任务、42 条裁决及 11 份文件的可恢复归档均完成，未正式发布。

审查与执行分开记录：原独立审查范围 `a371588..b427d157`，不覆盖后继依赖集成与 E2E 同步；最终 `337c1ef` 的真实覆盖来自 CodeRabbit。准确产品归 `b07f20df`，新依赖完整浏览器原 289 项通过／1 项失败，受影响 7 项补验通过，去重 290 个成功身份，非单次完整全绿；ROOT 核 24 份选定原图。旧后端门禁、40 项／84 张图和条件性源扫描保持原执行身份，二维码定位因果仍是诊断假设。

当前 [v0.60.1 文档维护](../product/scope-v0.60.1.md) 只修 CR-M4 的摘要范围与实际交付记录，产品保持 0.60.0，Task1 已标准完成，Task2 审查交付中；本维护自己的审查、合并及归档尚未完成。CR-M2 锁表风险和 CR-M3 可选行文仍延期。不改产品或重复成功门禁，不查 CI，不安装、不发布部署。

## v0.60.0 交付前检查点（原文保留）

[v0.59.1／PR304](v0.59.1-acceptance.md) 已完整交付，master 为 `a371588c8c2a43ebeedab1e8d9b7a4064891e0c6`。最新提交完成真实 CodeRabbit 审查、正常合并及独立核验；两个标准任务、28 条裁决和九个文件的可恢复归档均已完成。一项文档措辞 Minor 在原 PR 明确延期；原产品和测试结果保持各自执行身份。

当前实施 [v0.60.0 可搜索账号显示时区](v0.60.0-plan.md)：Task1–2 标准完成，419 项可搜索目录、CAS 与身份隔离已实现，唯一独立终审完成。正常合入外部 Vuetify4.3.2／Vite8.3.6／Vue Query5.107.1 更新后，新完整4433项前端测试、四100、types／lint／构建通过；准确产品完整浏览器289通过／1项焦点同步失败，修测试后完整受影响7项通过，去重290个成功身份，非单次全绿。ROOT核24份选定原图，smoke／产品扫描通过；旧后端门禁、40项／84图及源扫描提示保持原执行身份。最新提交真实 CodeRabbit、正常合并及归档仍待。不查 CI；已有依赖按锁隔离更新，新增依赖须审慎，不发布部署。

## v0.58.0 历史检查点

前版 PR300 已完整交付为 master `97fa899c477e1918898ec7e3f0c182272d6c5ea4`，原 15 条裁决、CR-M1 和恢复归档保留历史归属。当前 [v0.58.0](v0.58.0-plan.md) 在原共享二维码弹窗增加固定 M／Q／H；默认 M、不持久化，同一 generation 快照向 PNG 和 SVG 传递等级与颜色，原异步守卫及独立 SVG 不阻塞 PNG 保留。完整 URL、三深色／白底／320／四模块静区和文件名不变，编码失败不截断或默降等级；无 API／权限／Go／DB／依赖变更。

独立准备实际 Node 26.5.1 Linux／pnpm 11.5.0，15 项行为 RED→GREEN、44 项相关回归；最终代码 fab61a70 的 3973 项／四 100%、types／lint 与四 QR E2E 严格检查通过。准确产品 431fe9e2 的 smoke／更新数据库后三目标 HIGH／CRITICAL 为 0；275 唯一浏览器身份由原 262 个非 QR 成功、当前 12 个 QR 和 setup 组成，不是最新产品单次全量全绿。ROOT 核 31 图，额外 375×667 英文补验明确正常滚动可达，唯一独立终审无发现。原运行、失败和警告分别冻结；pnpm 使用进程级 `pnpm_config_verify_deps_before_run=false`，原旧前缀失效诊断保留。候选提交时最终 head CodeRabbit、正常合并及恢复归档仍待；不查询 CI、不发布部署。

## 当前维护（2026-11-11）

PR299／v0.56.2 已完整交付，master `8ee773125b0e0af27b875b081c05416ca9d3b6da`，真实最终审查、正常合并独立核验、两个标准任务及恢复归档均完成。当前 [v0.57.0](v0.57.0-plan.md) 仅为现有共享二维码弹窗增加本地 SVG 下载：复用 qrcode、完整公开 URL、三固定深色／白底／320 像素／M 纠错／四模块静区；PNG 与 SVG 异步状态独立，同一 generation 守卫成功／失败／finally 及卸载，SVG 编码为 data URL 下载，不注入 DOM。无新 API／权限／Go／迁移／生成物／依赖，准确 `b3a10959…` 的 0.57.0 产品已完成 271 项完整浏览器、smoke 和同镜像 HIGH／CRITICAL 扫描；ROOT 逐张检查 19 张原图，唯一独立终审无 Critical／Important／Minor。准备 3958 项／四项 100% 保持原执行身份，后继仅同步状态文档；最终 head 真实 CodeRabbit、正常合并与恢复归档仍待完成。不查 CI、不发布部署。

## 当前进展（2026-11-09）

[v0.53.2](../product/scope-v0.53.2.md) 已通过 [PR289](https://github.com/TomyJans/MoeURL/pull/289) 完整交付，master `ef47a7ba33cc405b96c3058d5183b26d849b7571`。3732 项前端／四 100%、types／lint／build、唯一独立终审、最新 head 真实 CodeRabbit、正常合并独立核验、标准任务及可恢复归档完成。完整浏览器原 241 成功／4 项 fixture 失败，同产品补验四项及初始化 1 项通过，非单次 245 绿；12 张原图和 label 动画已核，旧超时根因未证明。

[v0.54.0](../product/scope-v0.54.0.md) 已通过 [PR290](https://github.com/TomyJans/MoeURL/pull/290) 完整交付，master `13749bc82b04b55d8802f626c3857fb5103a6179`。最终 f4e9ee7 真实 CodeRabbit、有效意见处置、正常合并独立 API／fetch／tree／唯一父核验、标准 Task1–4、20 条裁决和 13 文件可恢复归档均完成。完整 3813 项前端／四 100%、准确产品 251 个唯一浏览器场景的分区组合及 75 张原图保留原执行身份；最终测试小修有独立输入证明和定向验证，不冒新产品执行。

[v0.54.1 测试隔离维护](../product/scope-v0.54.1.md) 已通过 [PR291](https://github.com/TomyJans/MoeURL/pull/291) 完整交付，master `f1431100332587058e8e6f248a4d2cdaa8830185`。精确 c7cbfbd1 真实 CodeRabbit、正常合并独立 API／fetch／tree／唯一父核验、标准 Task1–2、11 条完整裁决及 9 文件可恢复归档完成；产品仍为 0.54.0，未改产品、依赖或迁移，原本地执行保持准确身份。

[v0.55.0 CSV 标题与标签导入](../product/scope-v0.55.0.md) 已通过 [PR292](https://github.com/TomyJans/MoeURL/pull/292) 完整交付，master `4b6f24bf7ff6d8b1f5d69f57b01871c76ece32b7`。准确转移、标准 Task1–4、0.55.0 产品／完整 257 项浏览器／52 张原图及唯一独立终审完成；最终 8d8e059 真实 CodeRabbit、正常合并独立 API／fetch／tree／唯一父、34 条裁决及 13 文件可恢复归档已核准。原执行身份不变，两项 Minor 原版明确延期，不冒原 PR 已修；不查或冒称 GitHub CI，未发布部署。

[v0.55.1 CSV 字节边界测试维护](../product/scope-v0.55.1.md) 已通过 [PR293](https://github.com/TomyJans/MoeURL/pull/293) 完整交付，master `cc7d03760b1d7ca78943593fe754f68ad056fad5`。六项边界、3883 项／四 100%、五种有效故障变体及 66 项配置上下文保留原执行身份；最终 2800df63 真实 CodeRabbit、正常合并独立 API／fetch／tree／唯一父核验、标准 Task1–2、11 条完整裁决和 9 文件可恢复归档完成。CR-M1 旧验收开头状态句在原 PR 明确延期，本版接续修正，不倒填历史。

[v0.56.0 CSV 自定义短码导入](../product/scope-v0.56.0.md) 已通过 PR294 完整交付，master `35b5b2bd703a87492c1185061c81fa526cfe94f4`；标准任务、准确产品与完整 263 项浏览器／66 张原图、唯一终审、最终真实 CodeRabbit、正常合并独立核验与可恢复归档完成。原执行身份保留，延期提示由 [v0.56.1](../product/scope-v0.56.1.md) 接续，不倒填原 PR。不查 CI，不发布部署。

v0.52.1 已通过 [PR281](https://github.com/TomyJans/MoeURL/pull/281) 完整交付，master `82355d63e2b7111912ac2d5eb6b067a3e1c14b5a`。最新 ca1 真实 CodeRabbit 覆盖、有效问题闭环、正常合并独立 API／fetch／SHA／tree／唯一父核验、标准 Task1–3 及 20 条裁决／11 文件可恢复归档完成。完整 3642 项前端／四项 100%、228 项浏览器和 28 张原图保持原执行身份，后继测试增量另有验证，见[验收](v0.52.1-acceptance.md)。不等待或冒称 GitHub CI，未发布部署。

[v0.52.0 批量追加内部备注](../product/scope-v0.52.0.md)已由[PR280](https://github.com/TomyJans/MoeURL/pull/280)正常合并为 master `22373699819e3f2514d023bb6f257fd703404e04`。最新e35真实CodeRabbit覆盖、有效工具提示处置、独立API/fetch/tree/唯一父、标准Task1–4及26条裁决／13文件whole-owned可恢复归档均完成。原3637项前端／四100、完整224项浏览器／16张原图及产品证据保持准确执行归属，两Minor在原版延期，本维护接续处理；见[验收](v0.52.0-acceptance.md)。不等待或冒称CI，未发布部署。

Go 压缩依赖安全维护已通过 [PR279](https://github.com/TomyJans/MoeURL/pull/279) 完整交付，master `636cefd6f4b38cec884f6658807044279728c0c3`；准确本地验证、最新0ef695b真实CodeRabbit覆盖、正常合并及独立API/fetch/tree/唯一父、三个标准任务和18条裁决／10文件可恢复归档均完成，见[维护验收](2026-11-09-go-compression-security-acceptance.md)。保留原执行身份、required-only与仅回退第35项的迁移边界；不等待或伪称GitHub CI，未发布部署。完整raw为本机私有原件，新克隆不含原件。

v0.51.1 已由 [PR278](https://github.com/TomyJans/MoeURL/pull/278) 正常合并为 ca0b12a26ba90c442ccb18f8d20c59a96aa69860；3509 项前端／四 100%、220 项标准浏览器及准确产品验证、最终85b真实CodeRabbit覆盖、有效问题处置、三个标准任务、46 条裁决和可恢复归档均完成，见[前版验收](v0.51.1-acceptance.md)。原两项文档 Minor 在本次维护落实访问边界和明确状态，不倒填为原 PR 修复。v0.51.0 合并事实、旧 CI 失败及原件缺失／归档缺口仍保留。不等待或伪称 CI 通过，未发布部署，下方旧阶段保持历史归属。

## 当前进展（2026-11-05）

v0.49.2 已通过 [PR268](https://github.com/TomyJans/MoeURL/pull/268) 完整交付，master `8d72dda0696d139194ebea6aaeb24605abbe8607`；最新真实审查覆盖、候选41890239146和master41894181402各九CI／完整日志、标准Task1–3、17条裁决及可恢复归档全部完成。未发布部署，详见[前版验收](v0.49.2-acceptance.md)。

v0.49.3 已通过 [PR269](https://github.com/TomyJans/MoeURL/pull/269) 完整交付，master `4b5d4dc4db6d14a430cdc3cdf7238f3d9516da77`。最新真实审查、候选41919580747与master41924031590各九CI及完整日志、标准Task1–3、23条裁决报告和可恢复归档全部完成；未发布部署，见[验收](v0.49.3-acceptance.md)。

v0.50.0 批量替换内部备注已通过 [PR270](https://github.com/TomyJans/MoeURL/pull/270) 完整交付，master `7ede77d48ff086209fd6d043a77000105d7c4870`。最新真实审查、候选41943898011及master41947207982各九 CI／完整日志、标准 Task1–4、22 条裁决和可恢复归档均完成；当前页 1–100 条、完整双 CAS、原子字段名审计及草稿代际隔离不变。首轮旧域名场景 211/212 失败根因未确认，保持原[验收](v0.50.0-acceptance.md)归属；未发布部署。

v0.50.1 已通过 [PR271](https://github.com/TomyJans/MoeURL/pull/271) 完整交付，master `9bcf97bfafe3fd5e1747f692dea8ce2decbb6f53`；最新真实审查、[候选九项 CI](https://github.com/TomyJans/MoeURL/actions/runs/41956791078)和 [master 自身九项 CI](https://github.com/TomyJans/MoeURL/actions/runs/41959310355)及完整日志、三个标准任务、21 条裁决与可恢复归档均完成，未发布部署，见[验收](v0.50.1-acceptance.md)。旧单元超时与前版浏览器失败根因未确认。

当前推进 [v0.51.0 当前选择标签重命名](../product/scope-v0.51.0.md)：两个独立 POST、原子权限／主版本检查和固定预览确认；Task1–2 标准完成。终审目录刷新 Important 已真实 RED→GREEN 修复，完整 3501 项前端／四项 100%、types／lint／隔离双构建，以及 clean f32a81b 的 216 项浏览器／73 张相关原图和精确产品均通过；一项保存进度 Minor 延期，本地归档与远端交付仍待，见[验收](v0.51.0-acceptance.md)和[计划](v0.51.0-plan.md)。基线包含外部合入的 vue-query5.105.1／vue-i18n11.4.17，独立验证，不借前版前端结果。下方旧阶段按历史归属保留。

[v0.49.2 空通知区域设计](../specs/2026-11-04-v0.49.2-empty-toast-gap-design.md)已实现实际无 toast DOM 的 modal wrapper 绝对定位、零尺寸并脱离 flex／grid 流；有退出节点继续原布局，下一消息恢复 30dvh。保留单一 Toaster、队列、六秒／五条、焦点和原生滚动，不隐藏或卸载 live region、不改父 gap；3253 项前端、203 项完整浏览器／73 张原图、精确产品和唯一独立终审已完成，远端交付仍待，见[验收](v0.49.2-acceptance.md)。无 API、schema、权限、依赖或生成物变化。

v0.49.1 已通过 [PR265](https://github.com/TomyJans/MoeURL/pull/265) 完整交付，master `81591816c6cde10c78a9f386fcec1ffc8513bc70`；候选最新真实审查覆盖、候选和 master 各九 CI／完整日志、标准 Task1–3、22 条完整裁决及可恢复归档均完成。F1 空 wrapper 间距、M5／M9 和页面鼠标入口边界按原范围保留，未发布部署。前版运行身份与全部原始失败保持[验收](v0.49.1-acceptance.md)归属。

[v0.49.0 批量清空内部备注](../specs/2026-11-04-v0.49.0-batch-note-clear-design.md)采用四个固定 POST、当前页 1–100 条、64 KiB／五秒限制、完整纳秒双版本、全批事务及既有字段名审计。PR264 已完整交付，候选／master 各自九 CI、最新真实审查、标准 Task1–4 和可恢复归档完成；原执行身份及失败保留，无新依赖、权限或 migration，见[验收](v0.49.0-acceptance.md)。

[glob 安全维护](../specs/2026-11-04-frontend-glob-security.md)采用五条精确父版本 override，标准 pnpm 11.5 生成锁文件；Docker 首次 frozen 安装同时读取 workspace。新依赖完整门禁、新产品和唯一独立终审已完成，兼容结论限于当前实际父调用与工具链；PR263 已完整交付，候选与 master 各自九 CI、标准完成及可恢复归档均完成，详见[验收](2026-11-04-frontend-glob-security-acceptance.md)。

[v0.48.0 设计](../specs/2026-11-04-v0.48.0-list-page-size-design.md)采用挂载内 20／50／100，有界大小追加查询 key 槽 10，改大小推进单调代际并清选择；身份／读授权变化恢复默认 20。CSV 仍全匹配，不改后端协议／schema／权限／依赖；已经实现，本地门禁及唯一独立终审完成，当前交付状态和实际执行归属见[验收](v0.48.0-acceptance.md)。

[v0.47.0 设计](../specs/2026-11-04-v0.47.0-stable-list-order-design.md)选用既有唯一 UUID 作为列表创建时间的次级倒序键，与 CSV 顺序一致；仅强化不变集合的确定顺序，不扩大跨请求快照、普通 GET 的事务或生产规模性能保证。PR261 已完整交付，真实审查、候选／master 各九 CI、标准 Task1–3 和可恢复归档均完成，本版验证见[验收](v0.47.0-acceptance.md)。PR260 已完整交付，以下原开发阶段保持历史归属。

[v0.46.0 设计](../specs/2026-11-04-v0.46.0-note-content-filter-design.md)采用严格只读 POST、五秒授权快照和字面子串，导出先筛选再原预算；关键词追加 key 槽 9、500ms 应用。身份变化清空私密词，仅私密 POST 消费取消 signal 以退休挂起缓存；普通 GET 保留旧语义。3097 项前端四 100%、183 项浏览器、38 张原图与精确产品通过，唯一独立终审两项修复完成；远端仍待，实际证据见[验收](v0.46.0-acceptance.md)。无 schema／权限／依赖变化；v0.45.0 已完整交付，下方开发阶段保留原归属。

[v0.45.0 列表分页](../specs/2026-11-03-v0.45.0-link-list-pagination-design.md)复用现有 page／pageSize／total 协议，仅前端固定 20 条的前后翻页。页面负责当前授权、操作互斥和单调列表代际，展示组件不持有业务状态；CSV 继续全部已应用筛选。批量冲突锁写而不锁读取恢复，无效／未应用筛选隐藏旧总数。完整 3011 项四项 100%、181 项浏览器及精确产品通过，唯一终审修复完成，远端仍待；见[验收](v0.45.0-acceptance.md)。不改变后端、生成物或依赖，不统一扩展旧单行后台刷新锁或 Shell 单条创建锁。下方旧阶段按原执行归属保留；v0.44.0 已经 PR257 完成真实审查、候选／master 各九 CI 及可恢复归档。

新增 [v0.44.0 备注状态筛选](../specs/2026-11-03-v0.44.0-note-status-design.md)：只判断存储空串；非空筛选采用五秒只读 repeatable-read 事务核当前账号／组并同 snapshot Count／List。导出沿用单 SELECT 授权快照和原预算；不扩正文响应，不改 schema、依赖、CAS 或默认旧路径。完整本地门禁、177 项浏览器、26 张原图和精确产品检查通过；缓存镜像验证及逐运行时边界见[验收](v0.44.0-acceptance.md)，标准收尾与远端交付尚待。

当前 [v0.43.1 备注版本边界](../product/scope-v0.43.1.md)已实现，真实 HTTP／客户端回归及完整本地门禁通过，前端 2940 项与四项 100% 覆盖率通过；clean61e938d 的完整 173 项浏览器、18 张原图及精确产品检查通过，Task1 标准完成；唯一独立终审无发现；本地归档与 Task2 标准完成，Task3 已启动，远端交付尚待，见[验收](v0.43.1-acceptance.md)。不改数据库、权限、依赖或其他资源解析器。

v0.43.0 已完整交付：[PR254](https://github.com/TomyJans/MoeURL/pull/254)最终候选 fbe0fae 真实审查及有效问题闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41562059864)与合并 master646656 的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41567605713)均通过，完整原日志分别核至 EOF。标准 Task1–4、25 条完整裁决报告及全 owned ZIP／解压核验、准确 leaf 可恢复迁出完成。M2 已解决，最终仅延期 M1，本补丁接续处理；未发布部署，见[验收](v0.43.0-acceptance.md)。下方旧阶段叙述保留历史归属。

## v0.43.0 备注版本隔离决策

独立note／note_updated_at避免旧metadata整体替换误清备注，独立端点避免主列表预加载正文；不为单段纯文本新建实体表。旧写入时钟策略并非统一单调，本版不扩大改动旧updated_at，备注只比较自己的版本、事务内仍重查当前owner与权限。纯文本不加依赖，保存结果未知不自动重放写入。后端与前端已实现、本地门禁通过，浏览器与交付验证另记；见[规格](../specs/2026-11-03-v0.43.0-internal-link-notes-design.md)。

当前 [v0.43.0 短链内部备注](../product/scope-v0.43.0.md)本地实现、171 项浏览器、16 张原图、精确产品与唯一独立终审完成，两项 Minor 延后；远端交付尚待；旧 metadata／公开访问／CSV 不增加备注。见[验收](v0.43.0-acceptance.md)。

v0.42.0 已完整交付：[PR253](https://github.com/TomyJans/MoeURL/pull/253)最终候选2eab6cd真实审查和有效意见闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41528785613)与合并master a680b224的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41533004155)均成功，完整原日志分别核至 EOF。标准 Task1–4、25条完整裁决报告、新 whole-owned ZIP／解压全集核与准确leaf可恢复迁出完成，无延期Minor。未发布部署，见[验收](v0.42.0-acceptance.md)。下方旧阶段叙述保持历史归属。

v0.41.0／[PR249](https://github.com/TomyJans/MoeURL/pull/249)已完整交付：最终候选6829ba3真实审查和有效意见闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41496993103)与合并master9a71bea的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41505792542)均成功，完整日志分别核至 EOF；标准 Task1–4、32 条完整裁决、新 whole-owned ZIP／解压全集核与准确 leaf 可恢复迁出完成，无延期 Minor。未发布部署；见[验收](v0.41.0-acceptance.md)。下方旧阶段文字保留历史归属，不代表当前仍待交付。

v0.40.1／[PR248](https://github.com/TomyJans/MoeURL/pull/248)已完整交付：最终 c43e600 真实审查及有效问题闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41423729705)与 master 00c893ff 的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41430855520)全部成功，完整 raw 到 EOF；标准 Task1–4、全部 20 条裁决及可恢复归档完成，无延期 Minor，未发布部署。详见[验收](v0.40.1-acceptance.md)，下方旧阶段保持历史归属。

当前 [v0.40.1 CSV 格式帮助与模板](../product/scope-v0.40.1.md)已实现可折叠中英示例和固定公开模板下载。真实页面行为 RED→GREEN，78 项边界补验、完整 2690 项前端测试／四项 100%、types／lint／隔离 build 通过；下载不改草稿或文件读取，不改解析器、API、数据库、权限或依赖。clean9b14027的完整159项浏览器、精确产品及正常数据库更新的所选HIGH／CRITICAL扫描通过，原图已逐张阅读；唯一终审bc53c75无代码阻断，Task3文档与归档收尾后进入远端交付。候选自身审查／九CI、master及最终归档仍待，见[验收](v0.40.1-acceptance.md)。

v0.40.0 已完整交付：[PR247](https://github.com/TomyJans/MoeURL/pull/247) 最新候选 `e2fee88036ab9637c455bbdccc56d1d3c00bfee5` 的真实审查与全部有效意见闭环；[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41401442214) 和合并 master `b4879c0ffd1e7a2048a68479d3fd487227f0926d` 的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41408228013) 均成功，完整日志分别核至 EOF。标准 Task1–4、全部 26 条裁决报告、新 whole-owned ZIP／解压全集核与准确 leaf 可恢复迁出完成，格式示例 M1 当时延期；未发布部署。见[验收](v0.40.0-acceptance.md)，下方旧阶段文字保留历史归属。

v0.39.0 已完整交付：[PR246](https://github.com/TomyJans/MoeURL/pull/246) 最终候选 `647b013fa1b04f4eb874ceb32d8df97f375c072e` 的真实审查与全部有效意见闭环；[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41367196539) 和合并 master `7bf680b3a487e2ad364589b79d325de15cb9e1bd` 的[九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41371662994) 均成功。master 原 8 项成功，运行器失联的 E2E 单独恢复后 149 项通过；完整成功日志为保留原件的可重建组合，内容核验至 EOF，未冒九项重跑。标准 Task1–4、30 条完整裁决报告、新 whole-owned ZIP／解压全集核与准确 leaf 可恢复迁出均完成，未发布或部署。下方旧阶段保留历史归属。

v0.38.0 已完成交付：[PR245](https://github.com/TomyJans/MoeURL/pull/245) 最终候选 b2d19823c70a59d479bbc8d452f97c174c32bb1d 的真实审查／有效意见已闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41340395109) 与合并 master07d4f6c3af23c4f50cd94021d2af13fe0a889c87 的[九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41344911045) 均成功，完整日志分别核读至 EOF。标准 Task1–4、完整 41 条裁决报告与 whole-owned ZIP／解压全集核、准确 leaf 可恢复迁出完成；未发布或部署。下方旧阶段保留历史归属。

v0.38.0 设计选择：小批量单事务创建＋永久轻量幂等回执，不循环旧单条事务，也不实现旧 CSV 恢复；当前账号→组授权在域名创建 shared 锁后重查，回执不存 URL，Down 有已用回执时安全失败。仅默认域名／direct，旧单条高级创建不改。Task1 已标准完成；前端未知结果冻结同 key／payload、仅手动重试，身份／权限轮次隔离晚到结果、不持久化网址，完整 2534 测试及四项 100%、types／lint／隔离 build 通过。Task2 已在 2b2ee2a 标准完成，Task3 已标准启动；手机提示已真实 RED→GREEN，clean bfb9828 的完整 144 项浏览器、八张原图实读和标准产品／精确镜像扫描通过，唯一终审、本地归档与远端交付仍待。见[设计](../specs/2026-11-01-v0.38.0-bulk-create-design.md)与[计划](v0.38.0-plan.md)。v0.37.0 已由 PR244 交付，旧叙述为历史。

v0.37.0 本地实现选择（整版交付待完成）：审计／访问精确时间采用原生 details／summary，复用父层现有显示标签，只把原始 instant 作为文本展示。不采用仅 title（键盘访问不足）或全局秒格式（扩大旧显示约定）。不解析／重序列化原始时间、不新增 HTTP 或身份观察者。具体范围及验证见[设计](../specs/2026-11-01-v0.37.0-precise-record-times-design.md)与[计划](v0.37.0-plan.md)。

2026-11-01 当前摘要：[v0.36.0 账号时区显示预设](../product/scope-v0.36.0.md)按正式[实施计划](v0.36.0-plan.md)实施：Task1–2 已分别标准完成（90674e6／070627a），完整前端 2443 测试及四项 100%、后端业务 100% 已通过。Task3 在 clean 544a0706 上完整 128 项浏览器通过，5 张原图已实读；标准产品 smoke 与同一精确镜像的正常漏洞库更新扫描通过，两次下载失败与官方镜像恢复分别保留。唯一终审已完成（Critical 0／Important 1／Minor 1），认证暂时失败后时区编辑器无法恢复的问题已真实 RED→GREEN；修复后完整 2449 项前端测试、四项 100%、types／lint／build 已通过。修复候选 b5a3dcea 的新完整 128 项浏览器（10.8 分钟）、5 张原图实读及标准产品／精确镜像扫描已通过；原重连超时失败及不变输入诊断分别留证，不称已证明其根因。本地归档／标准收尾与远端交付仍待；独立本人偏好／CAS、九固定 IANA 与身份轮次隔离，只改显示，不改 UTC 统计、CSV、到期输入或公开访问，无新依赖或权限。v0.35.0／PR239 已完成交付；其后 PR242 有界测试回滚维护已合并为 08b990d70bf30dbe54f885d0b7a3bc9490eacb89，真实审查、候选及 master 各九 CI、标准任务与可恢复归档均完成，未正式发布。下方带时间的旧待做叙述均保留其历史归属，不表示当前仍未交付，也不借旧证据给本版。

v0.35.0 设计决定采用独立 site.footer_links 单键／三 API／完整 CAS／五秒当前数据库双权限与账号→组→配置锁序、仅键名事务审计，00031 Down 保值与历史；仅本版局部严格 JSON／URL helper 与 Go／TS 同源语料，不扩旧 DTO 或通用 decoder。前端独立公共轮次／管理草稿／安全文本 nav，无依赖或权限新增；隔离当前 frozen 依赖门禁不使用旧 host 安装。后端和前端本地门禁与标准 Task1–2 已完成；真实浏览器、精确产品与完整交付仍待，见[设计](../specs/2026-10-30-v0.35.0-footer-links-design.md)、[计划](v0.35.0-plan.md)与[验收](v0.35.0-acceptance.md)。

v0.34.0 已由 [PR #237](https://github.com/TomyJans/MoeURL/pull/237) 于 2026-10-29T21:10:29Z 合并为 fc88c0e8b9192174e62b225fdc3cb0b87a253451。最终候选 99ebef5 的 [PR CI](https://github.com/TomyJans/MoeURL/actions/runs/40949991695) 与该合并的 [master CI](https://github.com/TomyJans/MoeURL/actions/runs/40955501280) 各九项成功，真实审查覆盖最终候选、全部有效意见闭环；标准 Task1–4、完整最终归档与准确 owned leaf 可恢复清理完成，未正式发布。固定 iris／ocean／forest 三预设、独立 CAS 与仅键名审计保持既有主题模式、个人偏好和公开访问；任意颜色编辑仍未开放；本次维护不改依赖、权限或 schema。原失败、逐候选运行时和当时延期三项 Minor 见[验收](v0.34.0-acceptance.md)。当前[独立验证与文档维护](2026-10-30-site-accent-closeout-plan.md)不新增业务版本；补验 Task1 已标准完成，维护自己的终审及 PR／CI／合并仍待做。

2026-10-29 最终状态：v0.33.1 已由 PR #232 合并为 `cf5d5a64`，候选 `91cf9d5` 与该合并的独立 CI 各九成功，真实最新审查／有效意见闭环、标准 Task1–3、最终归档和准确 leaf 可恢复清理完成，详见[v0.33.1 验收](v0.33.1-acceptance.md)。未正式发布。此次[文档维护](2026-10-29-delivery-status-plan.md)只同步已有交付事实，不改变技术栈、API、数据库、权限、测试或部署约定；下面各阶段“待做”描述保持其历史时间归属，不表示当前交付未完成。

2026-10-29 v0.33.1 本地门禁补记：唯一终审恢复 Important 以两负向真实 RED→GREEN、独立 request fixture 恢复及 clean `9e76e10` 定向 7 项／完整 116 项浏览器处置，阶段 Minor 已修正。原 `1bfdd2b` 精确产品／DNS 恢复扫描保持原身份，本轮只变 E2E，未变产品输入另核，不重复无关门禁。技术栈／API／DB／权限／依赖无变更；旧 pointer 组合未证实修复，受保护间歇超时仍未确定。Task2 本地归档／标准完成实际 PASS，Task3 已标准 start，远端待做，见[v0.33.1验收](v0.33.1-acceptance.md)；下段早期待做状态保持历史归属。

2026-10-29 最终交付补记：v0.33.0 PR231／master811d6c57的最终候选及合并各九CI成功、真实审查／意见闭环、标准Task1–4和最终可恢复归档完成，三个Minor当时延期；原事实见[验收](v0.33.0-acceptance.md)。当前[v0.33.1补丁](v0.33.1-plan.md)仅修本次挂载／后台读取和编辑反馈及当前文档，不改变技术栈、服务器契约或依赖；真实组件与完整前端2100测试／四100／typeslintbuild已通过，浏览器／产品／终审和远端待做。旧段落中的Task4pending为当时阶段记录，不覆盖此最终补记。

2026-10-29 终审修复补充：新增首页文案写接口在 JSON 解码前使用标准媒体类型解析，只接受 `application/json`（允许合法参数及大小写），缺失／纯文本／表单／畸形类型返回业务 `900204`；当前授权与 CAS 不代替请求意图边界。唯一终审 1 项 Important 已真实 RED→GREEN 并通过新完整后端门禁及 clean `be7b304` 浏览器／产品验证；2 项 Minor 延期披露。旧 `7836087` 证据保持原归属，未扩大为旧接口的全局 CSRF 保证。

v0.33.0 采用独立首页文案资源，不扩旧严格 settings DTO／revision；单键、完整精度 CAS、当前身份及两权限重查、五秒事务和仅键名审计，Down 保留内容历史。前端独立表单、身份／权限 generation 与编辑轮次守卫，公开逐字段回退及纯文本渲染；无新依赖或权限。Task1–3 已标准完成；新候选 `be7b304` 的定向 4 项／完整 113 项浏览器、五原图、标准 Compose smoke 与同精确镜像正常更新数据库后的 HIGH／CRITICAL 扫描通过，完整本地归档已提取核验。Task4 远端交付仍待完成；原始 SHA、输入、运行时与失败见[设计](../specs/2026-10-29-v0.33.0-homepage-copy-design.md)和[验收](v0.33.0-acceptance.md)。

v0.32.0 设计采用现有 qrcode 与共享对话框的本地固定外观目录：320 像素／M／4 模块静区、不透明白底，三个深色预设；只改变 PNG 渲染，不新增依赖、API、权限、数据库或持久偏好。身份变化恢复黑白，全部异步写入保留 generationId 守卫。已由 PR #230 合并为99f87709，最终28214ef与master各九 CI 成功、真实审查及标准 Task1–4／完整最终归档完成。原单元／静态与clean7b7315b的4／110浏览器、七图／产品分别归属；未正式发布，见[设计](../specs/2026-10-29-v0.32.0-qr-appearance-presets-design.md)与[验收](v0.32.0-acceptance.md)。

v0.31.0 已合并 `c6712051`：本地 Google／手动创建模板、明确应用与 dirty 替换确认，清旧凭据／域名，不放宽 verified-email，无新依赖或 schema。最终候选与合并各九 CI 成功、真实最终审查及标准 Task1–4／完整归档已完成；原阶段与未验收的外部互通见[验收](v0.31.0-acceptance.md)。

v0.30.0 已通过 [PR #228](https://github.com/TomyJans/MoeURL/pull/228) 于 2026-10-28T13:21:25Z 合并为 `d582fba02772e62f2f3af2fe11e485728f5c0097`。最终候选 `f54567d` 的 [PR CI #40686801162](https://github.com/TomyJans/MoeURL/actions/runs/40686801162) 与该合并的 [master CI #40695791448](https://github.com/TomyJans/MoeURL/actions/runs/40695791448) 各九项成功，真实 CodeRabbit 覆盖最终候选、有效意见全部闭环；标准 Task1–4 与完整最终 SDD 归档核验已完成。未正式发布或部署。范围、逐候选验证、原失败及运行归属见[验收](v0.30.0-acceptance.md)；不将旧本地浏览器或产品制品重归属给合并提交，不扩自定义组、多组或 OIDC 映射。

v0.29.0 [域名默认模式设计](../specs/2026-10-28-v0.29.0-domain-default-redirect-mode-design.md)采用 domain 非空三值列／共享版本、独立严格配置 API 和本人有效投影，不扩旧严格 DTO，不改变旧创建省略模式。面板自动默认绑定本草稿／实际域名快照，明确手动优先，后台配置变化不无声改写草稿；配置与模式使用权限分离。已由 PR #227 合并为 8af05d60，最终 PR 与合并 CI 各九成功、真实最新审查闭环，尚未正式发布。唯一实现终审 C0／I2／M1、root 修复、逐候选制品及原失败见[验收](v0.29.0-acceptance.md)，无新依赖。

v0.27.0 [域名排序](../specs/2026-10-27-v0.27.0-domain-order-design.md) 已通过 PR #225 合并为 `8c024b5035226285ea76571c8b6a50ceb2d19440`。最终 `64751e5` 的 PR CI #40486914108 与合并 CI #40493457478 各九成功，真实 CodeRabbit 覆盖最终且有效意见闭环；本地独立审查、锁后授权集中修复、各候选制品与运行时分别见[验收](v0.27.0-acceptance.md)，尚未正式发布。

## 1. 决策结论

MoeURL 采用以下技术栈作为 v0.0.1 及后续演进的技术基线：

```text
后端：Go 1.26.8+ + Chi + SQLC 1.30.0 + Goose + PostgreSQL
前端：Vue 3 + Vite + TypeScript + Vuetify 4
前端包管理： pnpm
状态：Pinia + TanStack Query for Vue
国际化：vue-i18n
表单校验：vee-validate + zod
PWA：Web App Manifest + Service Worker
测试：go test + testify + testcontainers-go + Vitest + Playwright
部署：Docker + Docker Compose + 单 Go 服务托管前端静态产物
```

这套技术栈的目标是：稳定、现代、低魔法、易自托管、便于长期维护，并能支撑 MoeURL 后续权限、统计、多域名、跳转页模板和外部登录等扩展能力。

2026-10-27 的[开发依赖安全维护](2026-10-27-frontend-security-dependencies-plan.md) 选择同主版本 Vitest／coverage 补丁，以及原 testing-library 版本下的兼容子树刷新，清除 mocker／source-map-js／ini 公告；不新增 override 或手改锁文件，也不提高业务版本。传递 test-utils／beautifier 的升级和完整门禁单独留证，不把开发工具公告说成生产 HTTP 可达漏洞；生产镜像在新依赖冻结后重新构建和扫描。

## 2. 选型原则

v0.28.0 [组默认域名设计](../specs/2026-10-27-v0.28.0-group-default-domain-design.md) 采用组可空列及共享版本，避免扩旧严格 DTO 和旧完整请求误清配置，也不为两个内置组引入多版本策略表。新旧管理写在有界事务内采用 domain→账号→builtin admin→目标组锁序并重查当前数据库授权；默认独立审计 trigger 保留旧权限动作语义，域名删除按 admin 优先清引用防反序。前端两个草稿共享 CAS，显式选择与身份 epoch 优先，保留旧后端创建省略语义。合同已在分支实现，具体本地／远端／发布状态见[验收](v0.28.0-acceptance.md)，没有新增技术依赖或权限。

v0.26.0 的[个人默认域名设计](../specs/2026-10-27-v0.26.0-personal-default-domain-design.md) 采用独立账号资源和版本，保留旧语言／主题完整保存与后端省略域名语义。原事务清偏好／推进版本，前端身份 epoch 与明确选择优先；无新权限或依赖。已通过 PR #224 合并为 60b36fec，最终 PR 和合并 CI 各 9 成功、真实审查闭环，尚未发布；逐候选证据见[验收](v0.26.0-acceptance.md)。

技术选型遵循以下原则：

- **稳定优先：** 优先选择成熟、社区活跃、长期维护风险低的技术。
- **现代但不猎奇：** 使用现代开发体验和工程工具，但避免小众、不稳定或维护不确定的方案。
- **自托管友好：** 部署应尽量简单，适合个人和小团队维护。
- **低魔法：** 后端数据访问、权限判断和业务流程应清晰可审查。
- **长期可演进：** v0.0.1 不实现所有远期能力，但技术基线应能承接后续扩展。
- **UI 有设计感：** 前端避免通用后台模板感，优先贴近 Material Design 3 方向。

## 3. 后端技术栈

### Go

最低 Go 版本为 Go 1.26.8+；当前 `go.mod` 声明为 Go 1.26.8。

Go 作为后端语言，适合 MoeURL 的 API、认证、权限、短链跳转和后台任务场景。

选择原因：

- 单二进制部署友好。
- 运行稳定，资源占用低。
- 并发能力好。
- 标准库和服务端生态成熟。
- 适合自托管产品长期维护。

### Chi

Chi 作为 HTTP 路由和中间件框架。

选择原因：

- 轻量，贴近 `net/http`。
- 中间件模型清晰。
- 适合语义化 HTTP API。
- 不强加复杂框架结构。
- 便于在项目内部保持清晰模块边界。

### PostgreSQL

v0.22.0 批量归属转移沿用单条转移的模型、当前参与者校验和事务审计，不新增权限或表。最多 100 条在同一事务中按 UUID 顺序锁定，先检查全部数量及版本，再更新实际 owner 变化；选择全批成功或全批失败，避免离职移交时留下无法判断的部分结果。同 owner 仍校验版本，不制造审计；原地址、访问配置和全部历史事件不变。

v0.23.0 采用专用批量标签 API，复用内联 tags、元数据权限、当前列表选择和审计事务，不扩展通用批量编辑或集中标签库。用户及用户组共享锁后按 UUID 锁定短链，持锁重查权限、归属、完整版本与全部结果标签上限；仅实际 tags 变化写入单调版本和审计。个人私有列表 additive 返回完整 `updatedAt`，公开预览不增加版本。前端以冻结快照、显式确认、冲突刷新门闩和登录轮次隔离写入，不重试 mutation；无新 schema、权限或依赖。详细契约与证据见 [设计](../specs/2026-10-26-v0.23.0-batch-tags-design.md) 和 [验收](v0.23.0-acceptance.md)。

v0.20.0 单条短链归属转移复用 owner_id 与审计白名单，不新增 schema／权限。按用户 UUID、操作者组、短链的锁序在同一事务中重查授权及接收账号，完整精度 updated_at 防止陈旧移交；仅改变归属及单调版本，既有匿名统计随短链接管，公开地址和访问配置保持原值。同 owner no-op 避免无变化审计。

v0.19.0 用户组成员迁移复用 app_user.group_id 与既有审计触发器，不增加成员关系表或新授权层。按 UUID 顺序锁定操作者／目标，再从事务内数据库组读取管理权限；实际变更同时撤销所有旧 Session。选择完整精度 updated_at 乐观并发与同组 no-op，避免静默覆盖或无变化时强制退出。自定义组、多组和批量迁移仍单独规划。

PostgreSQL 作为主数据库。

选择原因：

- 关系模型成熟，适合用户、用户组、权限、域名和短链等核心数据。
- JSONB 能承载模板元数据、扩展配置和后续灵活字段。
- 统计查询能力强，适合后续访问数据分析。
- 自托管生态成熟。

v0.0.4 开始使用 PostgreSQL 持久化 `short_link_event` 访问事件表，用于支撑短链列表的总访问量、今日访问量和最近访问时间。v0.1.0 在事件表中追加 Referer 主机名、归类后的设备类型和可选国家代码，用于聚合统计；不保存 IP、完整 User-Agent 或完整 Referer。国家代码仅从部署者配置且由可信代理处理的请求头读取，不参与鉴权或安全决策。

v0.14.0 在既有匿名事件上增加有界 UTC 日期范围，复用 SQLC 聚合与现有索引，不引入统计仓库、预聚合表或新数据采集。选择最多 90 个连续日点，先范围过滤再维度聚合；保留全生命周期概览，单独返回区间总量，避免改变总访问量含义。日期范围不改变访问额度和最终跳转流程。

v0.2.0 在 `short_link` 增加跳转模式、中间页倒计时和可选过期时间。既有记录通过数据库默认值继续使用直接跳转，过期状态在访问时动态计算，不写回短链状态字段。

v0.3.0 在 `short_link` 增加 Argon2id 密码哈希、数据库失败窗口和密码更新时间，并新增短期访问授权表。授权令牌只以 SHA-256 哈希存储，公开访问通过 `HttpOnly`、`SameSite=Lax` 的 Cookie 传递，生产环境启用 `Secure`，TTL 为 15 分钟，并按短链限定为 `Path=/go/{slug}`；不使用 JWT 或登录 session 代替访客授权。解锁使用同源 `POST /go/{slug}/unlock`，短码由路径提供，请求体只传密码，使授权签发与后续预览、继续访问处于同一路径作用域。授权表分别按 `expires_at` 和 `short_link_id` 建立索引，支撑分批过期清理和短链删除时的级联行定位。失败窗口按短链行锁保护，保证多实例部署的一致性。密码失败次数约束先由 `00006` 以 `NOT VALID` 添加，再由 `00007` 独立验证，避免升级大表时在字段迁移事务中扫描全部历史数据。

v0.4.0 将确认页建模为第三种 `confirmation` 跳转模式，而不是独立布尔访问条件或确认令牌。该模式复用 `/go/{slug}`、同源预览和 `/go/{slug}/continue`，公开预览显式返回 `redirectMode`；前端状态机在 `intermediate` 模式进入自动倒计时，在 `confirmation` 模式等待访问者主动确认，在 `direct` 模式的密码解锁成功后立即进入 Continue 流程。三种模式遇到 `reason=continue-failed` 时均等待手动重试，不自动再次调用 Continue。migration 只扩展 `redirect_mode` 约束并追加 `short_link:use_confirmation` 权限，不新增确认状态字段；正常路径由 `00008 Up` 以 `NOT VALID` 完成约束替换，`00009 Up` 仅在旧约束仍残留时执行兼容性重试，`00010` 在独立 Goose 事务中验证，正常回滚仍在各阶段事务内保持原子性。确认点击属于非统计事件，最终访问量仍只统计成功写出的 `redirect_response_sent`。短链和用户管理生产 Service 共享数据库权限 Resolver，每次业务操作从 `user_group.permissions` 解析当前 `GroupKey` 的权限快照，不缓存跨请求权限，保证数据库撤权立即成为后端安全边界；任一 Service 缺少 Resolver 时均拒绝授权，不降级为静态权限。Continue 的未知基础设施错误通过 `reason=continue-failed` 回流到公共页面并重新读取最小预览，避免顶层导航落入纯文本 500，同时不把目标 URL 暴露给客户端。

v0.5.0 在现有 `user_group.permissions` 上实现内置用户组权限管理，不增加新的授权层或 schema 字段。服务端维护覆盖当前权限常量的稳定目录和三个静态预设，数据库仍只保存最终权限数组；`admin:access` 与三项全站短链管理权限固定属于 `admin`，防止管理员自锁和把依赖后台入口的无效组合授予其他内置组。匿名 `guest` 缺少可持久化所有者 ID，因此在访客短链归属和滥用防护实现前保持只读空权限，只允许编辑 `user` 和 `admin`。权限更新使用 `updated_at` 条件写入实现乐观并发，冲突拒绝覆盖；成功更新后的业务请求继续通过无跨请求缓存的数据库 Resolver 立即读取新权限。自定义用户组、成员迁移、多用户组和审计日志不进入 v0.5.0。

v0.8.0 在原有 `domain` 和 `short_link.domain_id` 上增加 `domain_user_group` 授权关系，不为个人或用户组引入默认域名字段。默认创建需要 `domain:use_default`，显式选择需要 `domain:use_assigned`；两者均与内置用户组对目标域名的授权取交集。管理员域名写入另需受保护的 `domain:manage` 和 `admin:access`。域名地址输入规范化为根 Origin，旧裸 authority 原样保留；同义地址冲突、乐观并发、默认切换和引用保护在事务中检查。公开访问从短链保存的域名构造 URL，并在每个访问入口按真实请求 `Host` 与启用状态重新校验，不以转发头扩大访问范围。`00013` 回填旧默认域名授权，不改写已发布短链；DNS/TLS 仍由外部代理提供。

v0.9.0 继续使用 `system_setting` 承载站点名称、默认语言、默认主题、纯文本页脚、Powered by 开关和本地登录策略，不引入第二张通用配置表。完整设置表单以 `site.settings_revision.updated_at` 作为统一乐观并发版本，并在单一事务中更新全部可编辑键。公开配置接口只暴露渲染所需的非敏感字段；本地登录状态只通过认证方式接口和受保护管理接口返回。

品牌署名在 v0.11.0 开发基线中固定展示；为兼容既有客户端和数据库，`site.show_powered_by` 及 API 字段继续保留，但读取和更新统一规范为 `true`，管理页不再提供开关。前端页脚的静态版本标识由构建时 Git 提交和精确匹配的语义化 tag 生成；Docker 构建通过 `MOEURL_BUILD_COMMIT` 与可选 `MOEURL_BUILD_TAG` 显式注入，不把 `.git` 历史放进镜像上下文，缺少完整提交时拒绝构建。

本地登录关闭与 OIDC Provider 变更共享数据库策略行锁。关闭本地登录、停用或删除 Provider 前，事务内必须确认最终集合仍至少包含一个运行配置完整且 Secret 可解密的 Provider；Discovery 等网络调用在加锁前完成，避免持锁等待外部服务。`system:manage` 与 `admin:access` 共同保护系统设置和 Provider 管理，前端路由与导航遵循同一权限组合。关闭开关不删除密码或撤销现有 Session，使管理员可以在保留已登录恢复通道的同时验证 OIDC；应用启动仍执行最终不变量校验，拒绝进入无登录入口状态。

v0.11.0 采用每条短链内的有界标题和 `text[]` 标签，不提前建立标签实体、用户标签库或额外服务。精确筛选使用 PostgreSQL 数组包含及 GIN 索引，关键词继续使用有界 SQL 文字匹配。元数据与原更新同事务写入，公开访问查询与返回模型保持独立，避免将管理分类信息暴露给访客。

v0.12.0 自定义短码沿用 `short_link.slug` 的全局唯一约束，在创建时一次性提交指定值，不增加可用性探测、额外预留表或短码修改接口。先验证原始 ASCII 再转小写，随机与指定值共用保留路由集合；冲突只依据 slug 唯一约束。独立权限与创建、域名授权在同一数据库事务中重查，权限 migration 使用 UPDATE 编辑追踪，只回收本次追加且未再修改的授权，不删除任何自定义短链。

v0.15.0 将账号语言与主题保存在专用 `user_preference` 表，使用受约束的可空字段表达未设置，不回填浏览器偏好。SQLC 条件写入以 `updated_at` 实现乐观并发；账号设置通过个人页明确保存，顶部切换继续属于浏览器即时选择。账号覆盖层不写入访客存储，身份改变时清除，避免跨账号继承。完整边界见 [账号偏好设计](../specs/2026-10-16-v0.15.0-account-preferences-design.md)。

### 聚合统计导出

v0.16.0 聚合统计导出采用服务端重新授权和同步 JSON 下载描述，复用现有最多 90 天的匿名聚合；浏览器只执行保存，不把旧缓存当作当前授权结果。标准库 CSV 负责转义，独立文本中和负责公式注入，固定字段名保持跨语言可分析。数据量已被趋势和维度上限约束，不增加队列、文件存储或第三方 CSV 依赖。

### 短链清单导出

v0.21.0 选择服务端同步、有界清单 CSV，复用既有下载描述与标准库 CSV，独立 `short_link:export` 叠加读取授权。单 SELECT 同时读取当前账号／组权限与清单，避免入口快照和多页拼接产生授权或归属漂移；不锁短链，也不追溯撤销已授权的在途读取。1000 条、累计原始可变长文本与最终 CSV 各 8 MiB 的双预算及 5 秒期限将成本保持有界。MATERIALIZED 候选集只保留最多 1001 条 ID／排序／字节数元数据，同语句检查条数和读取预算后才投影大文本，避免 SQLC 在最终 CSV 限制生效前累积不限长 URL。预算包含各 tag 元素及所属用户名，求和前转 bigint；极少规范化后缩小的集合也可能先被拒绝，不收紧既有 URL 写入兼容范围。超限要求缩小筛选，不静默截断或引入后台队列。

`00022` 沿用权限追加记录与 UPDATE-only 修订跟踪；Down 只撤销本次追加且未再独立修改的权限，保留既有授权与后续新组。不输出密码、哈希、授权令牌或原始访问事件，不改变统计导出的范围。

### 匿名访问记录导出

v0.24.0 采用单链、同步、有界 CSV，复用匿名成功事件和既有过滤／权限解析；独立导出能力叠加原读取与归属。同一 5 秒只读 repeatable-read 快照覆盖有效账号、当前组授权、未删除链接、数据库日期与查询，保持一份文件只有一个授权时刻。MATERIALIZED 候选最多 1001 条 ID／排序／bigint 文本长度，超过 1000 行或原文 8 MiB 时只返回无文本哨兵，通过预算才按候选 ID 回读；最终编码另限精确 UTF-8 8 MiB。避免浏览器拼页、全量 count、offset、N+1 和后台任务。

标准 CSV、BOM／CRLF、逐文本公式中和和严格 JSON 下载描述复用既有工具；机器字段、完整 UTC 时间与匿名空值不本地化。前端冻结已应用实际范围和过滤，以账号轮次、同步 cache 授权修订及父查询上下文阻止迟到下载，临时 Blob URL／节点始终释放。`00023` 只补内置组缺失导出权限并保留迁移后人工授权，无新事件字段、采集、索引或业务审计写入。规格和证据见[设计](../specs/2026-10-26-v0.24.0-visit-record-export-design.md)与[验收](v0.24.0-acceptance.md)。

### 操作审计导出

v0.25.0 选择管理员同步、有界 CSV，复用 audit_log 和列表过滤，不在浏览器拼分页、不新增采集或后台框架。独立受保护 `audit:export` 与 `admin:access`、`audit:read` 在同一 5 秒只读 repeatable-read 事务内重新授权；数据库时间和 180 天保留截止属于同一快照。MATERIALIZED 候选最多 1001 条，bigint 文本预算包含 changed_fields 的完整 JSON（含空元素、引号和分隔符），两级 8 MiB 限制在回读大文本及最终编码时分别执行，超过 1000 行或任一预算整体拒绝。

共享抽取仅限已有访问导出的有界 CSV buffer／公式中和，访问错误码 200120 不变，审计超限使用 100002。固定 11 列保留 bigint 字符串、UTC RFC3339Nano、空值与 JSON 数组；没有业务值或新索引。`00024` 只给 builtin admin 补缺失授权，以 UPDATE-only 修订追踪保留先有和独立编辑授权。前端复用原生下载、身份轮次和全局授权恢复；同步父级 contextRevision 覆盖全部草稿、范围／分页往返及查询状态。规格与精确证据见[设计](../specs/2026-10-27-v0.25.0-audit-export-design.md)及[验收](v0.25.0-acceptance.md)。

### 短链批量管理

v0.17.0 采用最多 100 条的同步、整批原子写入，复用现有个人／全站更新与删除权限，不增加后台作业或独立授权。单条 SQL 按稳定顺序锁定目标、重查当前账号与组授权，并用匹配数量保护全有或全无语义；避免客户端循环单条请求造成部分成功。前端只选择当前列表，删除确认保存快照，身份改变后不应用迟到结果。

批量写接口复用密码修改接口的 JSON 媒体类型校验，在解码前拒绝非 `application/json` 请求，封闭同站跨源简单请求携带 Cookie 的写入口；不引入新依赖或改变会话与权限模型。

### SQLC

v0.10.0 选择独立的有限额计数，拒绝使用异步统计事件作为额度权威，避免丢失事件和并发超发。有限额最终跳转在数据库短事务内持锁重检并领取；默认无限额保持原读路径。同一短链的领取串行，不同短链独立，域名共享锁允许并行读取。领取提交后不退款，优先保证严格上限；网络失败下额度用量可以高于成功记录的统计数。清除限额结束当前周期，不新增周期历史、后台任务或外部依赖。

SQLC 用于根据 SQL 生成类型安全的 Go 数据访问代码。自 v0.4.0 起统一使用 SQLC `1.30.0` 生成并校验代码。

选择原因：

- 查询明确，没有 ORM 隐式行为。
- 生成类型安全代码。
- 复杂查询可控，适合权限和统计场景。
- 与 PostgreSQL 和 Goose 配合自然。
- 更便于审查 SQL 性能和数据边界。

### Goose

Goose 用于数据库迁移。

选择原因：

- 简单、稳定、成熟。
- 支持 SQL migration。
- 与 SQLC 的 SQL 优先方式一致。
- 迁移文件易于审查和回滚。

### 认证与会话

v0.0.1 使用 Cookie Session + 服务端会话存储。

选择原因：

- 自托管 Web 系统更适合 Cookie Session。
- 服务端可主动撤销会话。
- 用户禁用、退出登录、权限变更后更容易生效。
- OIDC 外部身份登录继续绑定本地用户并签发现有服务端会话。

JWT 不作为 v0.0.1 的主会话方案。

v0.7.0 在该会话模型上实现多提供商 OIDC Authorization Code Flow。标准协议处理使用 `coreos/go-oidc` 与 `x/oauth2`，包括 Discovery、PKCE S256、签名、Issuer、Audience 和时间声明校验；业务层额外负责一次性 state、nonce、邮箱域名策略、外部身份绑定和本地用户状态。共享 OIDC HTTP Client 使用有界连接与响应超时，并拒绝自动跟随重定向，确保 Discovery、Token 和 JWKS 请求停留在已校验端点。Client Secret 与 PKCE verifier 使用部署级 AES-256-GCM 密钥加密，成功后仍签发 `moeurl_session`，不建立第二套会话或权限系统。

v0.13.0 的个人改密沿用 Auth Service 的 Argon2id、数据库失败窗口与两层并发槽位。用户行排他锁与 Login 的共享行锁使旧密码验证和 Session 提交同改密互斥；改密重新检查请求 Session 后，在同一事务更新哈希并撤销全部旧 Session。采用重新登录，避免第二套会话轮换协议；不新增权限、schema 或 OIDC 账号本地凭据，细节见 [设计](../specs/2026-10-15-v0.13.0-password-change-design.md)。

### 后端辅助库

v0.18.0 增加独立 `internal/insights`，使用现有 SQLC／PostgreSQL 快照提供全站聚合、匿名访问和审计查询，不引入外部统计平台。访问事件仅新增有界浏览器／系统类别，不保存原始 UA。全站多查询采用带 5 秒期限的只读 repeatable-read，分页使用 `(created_at,id)` 稳定 keyset，不增加全量 count 或无限区间。

关键变更审计采用应用显式 actor 上下文与事务局部 GUC、精确白名单触发器：同一事务保证业务与审计一起成功／回滚，避免跨服务遗漏字段快照及 best-effort 造成的不一致。手工改密事务保留错误计数提交协议；域名授权改为集合差量消除无变化噪音。审计不保存敏感值、不声明抵抗数据库管理员篡改；在线滚动保留 180 天，非空 Down 安全拒绝。备份与兼容 schema 回退独立于在线保留，设计见 [v0.18.0](../specs/2026-10-22-v0.18.0-analytics-audit-design.md)。

建议使用：

- `log/slog`：结构化日志。
- `cleanenv` 或同类库：配置读取。
- `argon2id`：密码哈希。
- `testify`：测试断言。
- `testcontainers-go`：PostgreSQL 集成测试。

## 4. 前端技术栈

### Vue 3

Vue 3 作为前端框架。

选择原因：

- 适合表单、列表、设置页和管理页。
- 组件模型清晰。
- TypeScript 支持成熟。
- 与 Vuetify 4、vue-i18n、Pinia 等生态配合自然。

操作反馈使用 `vue-sonner`，复用其通知堆叠、关闭、超时及可访问性支持。应用只挂载一个容器，页面级适配组件接入现有本地化消息；保留字段校验和持久重试区域，避免把可恢复状态仅放入短暂通知。

### Vite

Vite 作为前端构建工具。

选择原因：

- 开发启动快。
- Vue 支持成熟。
- 配置简洁。
- 现代前端项目主流选择。

### pnpm

pnpm 作为前端包管理器。

选择原因：

- 依赖安装快，磁盘占用低。
- 锁文件稳定，适合多人协作和 CI。
- 对 monorepo 和后续拆分扩展友好。
- 与 Vite、Vue 3 和 Playwright 生态配合自然。

### TypeScript

前端统一使用 TypeScript。

选择原因：

- 约束 API 响应结构。
- 降低权限、状态和表单字段错误。
- 便于长期维护。

### Vuetify 4

Vuetify 4 作为 UI 组件库。

选择原因：

- Vue 生态中成熟的 Material Design 组件库。
- 表单、导航、列表、弹窗、菜单和主题能力完整。
- 支持暗色模式和主题定制。
- 能避免 Ant Design 式通用后台风格。

使用约束：

- 不直接裸用默认主题。
- 应从前端初始化阶段建立 MoeURL 自定义主题，包括色彩、圆角、密度和暗色模式。
- 默认主题采用 Material Design 3 风格。
- 首页和短链访问页应更有产品感，避免做成传统后台页面。

2026-10-14 视觉更新继续使用 Vuetify 主题系统，集中维护雾蓝石墨配色、圆角和短时动效，不引入新的 UI 组件库。页脚归入唯一应用框架，避免各页独立占满视口后额外叠加页脚；视觉验证使用实际浏览器几何与颜色对比度，不保留镜像 CSS 字面值的脆弱测试。设计见 [视觉与交互规范](../specs/2026-10-14-ui-refresh-design.md)。

### PWA

v0.0.1 从前端工程初始化阶段支持 PWA 基础能力。

选择原因：

- 自托管短链系统常被移动端重复打开，PWA 可以改善启动和安装体验。
- Web App Manifest、图标和主题色属于低成本基础设施。
- Service Worker 可先用于 App Shell 和静态资源缓存，不影响业务数据一致性。

使用约束：

- v0.0.1 不缓存登录态 API、短链业务数据和权限相关响应。
- v0.0.1 不要求完整离线业务流程。

### 状态管理

v0.18.0 私有统计／日志继续使用 TanStack Query；query key 包含登录轮次、权限变化、资源、已应用日期、筛选和游标。访问记录与审计保留本地游标历史；切换后返回同一资源也启动新读取上下文，避免缓存和迟到响应恢复旧页。导航与路由使用相同权限交集。三个模块共用日期选择器并复用 Chart.js／Vuetify 标准表格，不引入新依赖；前端校验无效 envelope／DTO 时沿用数字 `ApiClientError` 契约。

前端状态分为两类：

- **客户端状态：** 使用 Pinia，例如当前用户、权限、主题、语言和全局 UI 状态。
- **服务端状态：** 使用 TanStack Query for Vue，例如短链列表、当前用户信息和管理列表。

不要把服务端列表数据长期塞进 Pinia。

### 表单和校验

使用 vee-validate + zod。

职责划分：

- zod 定义前端表单校验规则和类型。
- vee-validate 负责表单状态、错误展示和提交流程。
- 后端仍必须执行权威校验，前端校验只用于体验。

### 国际化

使用 vue-i18n。

v0.0.1 至少支持：

- 简体中文。
- 英语。

### 二维码

v0.2.0 使用前端 `qrcode` 库按短链公开 URL 即时生成 PNG Data URL。二维码不由后端生成或存储，不新增图片表、对象存储或二维码业务 API。

选择原因：

- 二维码是公开短链 URL 的确定性派生结果，无需服务端状态。
- 浏览器生成可以避免图片缓存、清理和部署存储配置。
- 成熟库负责二维码编码规则，项目只维护预览、下载和错误状态。

## 5. 测试技术栈

### 后端测试

后端测试使用：

- `go test`：标准测试入口。
- `testify`：断言和测试辅助。
- `testcontainers-go`：需要真实 PostgreSQL 的集成测试。

同一 Go 测试进程复用一个 PostgreSQL 容器；每个测试仍创建并清理独立数据库，兼顾隔离性与启动成本。

CI 的全仓普通测试与 race 测试使用 `-p=2` 限制同时运行的测试包，覆盖率保持 `-p=1`，避免多个 PostgreSQL 容器及 Docker 探测争用 runner。CI 设置 `MOEURL_TEST_REQUIRE_DOCKER=1`，Docker 失败直接报错，不回退到不存在的本地 PostgreSQL；不缩减测试范围或改变断言。

Docker 可用性探测采用轻量的服务端版本接口，并给予独立的 30 秒预算，避免冷启动时 `docker info` 的 10 秒超时使整包测试失败。使用真实 CLI 对受控 HTTP 端点回归成功与服务端失败，确保格式化输出不会将不可用服务端误判为可用；不增加自动重试或放宽覆盖率门禁。

测试重点：

- URL 校验。
- 短码生成和保留路径校验。
- 权限判断。
- 初始化流程。
- 登录和会话。
- 短链创建、禁用、软删除和访问。

### 前端测试

前端测试使用：

- Vitest：单元测试。
- Vue Testing Library：组件测试。
- Playwright：端到端测试。

Playwright 通过独立的 `setup` project 先完成一次初始化 UI 流程，再让业务 spec 并行执行；需要共享状态的受保护访问 spec 在文件内显式串行。

Playwright 默认使用隔离的 Docker Compose 环境。仅当 Docker Desktop 或外部镜像仓库不可用，且已保留原始失败证据时，才允许改用干净数据库、当前 Go 实现和当前前端产物运行同一套浏览器断言；回退不得掩盖应用构建、迁移或启动错误。

测试重点：

- 首页创建区域权限状态。
- 登录流程。
- 我的短链列表操作。
- 管理员全站短链入口。
- 多语言切换。
- 主题切换。

## 6. 部署技术栈

v0.0.1 推荐部署形态：

```text
浏览器
  ↓
Go 服务
  ├─ /api/v1/*       后端 API
  ├─ /assets/*       前端静态资源
  ├─ 固定前端路由     SPA fallback
  └─ /:slug          短链跳转
  ↓
PostgreSQL
```

生产环境优先提供 Docker 和 Docker Compose。

`Dockerfile` 的前端和后端构建阶段统一使用稳定镜像 `golang:1.27.4`，后端安全门禁使用 Go 1.26.11，消除标准库证书校验漏洞 [GO-2026-6809](https://pkg.go.dev/vuln/GO-2026-6809)。工具链补丁版本与最低语言版本分开管理，不改变 Go 1.26.8+ 的语言基线，但自行构建须使用对应 Go 分支的安全修复版本。生产镜像中的 Goose 使用独立临时 Go 模块构建，在固定 Goose v3.28.0 的同时固定 `golang.org/x/net` v0.62.0，使迁移工具与应用二进制遵循相同的已修复网络库下限。

Go1.26.11／1.27.4另包含[GO-2026-6859](https://pkg.go.dev/vuln/GO-2026-6859)的上游修复；准确隔离runtime已核，当前维护的完整回归、源扫描与产品结果仍须按[v0.67.2验收](v0.67.2-acceptance.md)逐项验证，不以配置版本替代实际结果。

Node 固定版本 tar 包继续从官方 HTTPS 地址取得，curl 使用 HTTP/1.1 和有界连接／传输超时及重试。此选择针对同一构建环境中默认 HTTP/2 完整下载停滞而 HTTP/1.1 完整传输成功的实际证据，避免无界等待；不采用镜像源、跳过证书校验或替代版本，应用运行时协议不受影响。

提交与 tag 注入仅由实际前端编译消费，将对应 ARG／ENV 放在依赖安装及源码复制之后、`pnpm build` 之前。依赖层不依赖提交标识，可跨原子提交复用；实际 bundle 仍按新提交生成并核对 footer，避免版本更新无谓重触发网络下载。

推荐方式：

标准 Dockerfile 的 web-build 阶段保留仓库相对结构，将根 testdata 复制到 /workspace/testdata，供前端类型检查读取与 Go 共用的字面 URL 语料。不复制第二份测试期望，不排除导入该语料的测试文件，也不改变 frozen 依赖或类型检查入口；最终运行镜像仍只从此阶段复制 web/dist，不发布测试语料。该输入在依赖安装之后、版本注入和实际构建之前复制。

- 前端使用 Vite 构建为静态资源。
- Go 服务在生产环境托管前端静态产物。
- API、前端页面和短链跳转由同一个 Go 服务处理。
- PostgreSQL 作为独立服务运行。

这种方式适合自托管用户，部署简单，也保留未来前后端分离部署的可能。

v0.6.0 将首个生产支持边界收敛为单机 Docker Compose + 外部 TLS 反向代理。默认 Compose 强制部署者提供数据库密码，PostgreSQL 不开放宿主端口，App 只绑定宿主回环地址并使用非 root、只读根文件系统、`tmpfs`、init、healthcheck 和重启策略。显式开发覆盖文件只恢复本机 PostgreSQL 直连，不弱化生产文件。反向代理负责 TLS、HSTS 和来源级限流；MoeURL 负责应用级请求防护、健康检查、优雅退出、初始化与登录保护。业务 API 统一返回 `Cache-Control: no-store`，静态资源保持独立缓存策略；单个 Auth Service 通过容量为 8 的进程内槽位限制登录事务，通过独立的容量为 2 的槽位只限制 Argon2id 密码验证，各层满额时复用登录限流错误并立即拒绝。该边界不承诺高可用、Kubernetes、内置证书管理或完整可观测平台，详细设计见 [v0.6.0 生产就绪设计](../specs/2026-08-29-v0.6.0-production-readiness-design.md)，运维入口见 [单机 Docker Compose 部署](../deployment/single-host-compose.md)。

## 7. 不采用的方案

### 不采用 Gin 作为首选路由框架

Gin 成熟且流行，但 MoeURL 不需要较重的框架式结构。Chi 更轻量，也更贴近 Go 标准库风格。

### 不采用 GORM 作为首选数据访问方案

GORM 使用广泛，但隐式行为较多。MoeURL 的权限、短链、统计和审计查询需要清晰 SQL，SQLC 更可控。

### 不采用 JWT 作为主会话方案

JWT 适合开放 API 和多服务认证场景。MoeURL 是自托管 Web 系统，Cookie Session 更适合用户禁用、登出、权限变更和已经实现的 OIDC 外部身份接入。

### 不采用 Ant Design 系 UI

MoeURL 需要更现代、更有产品感的界面。Vuetify 4 更贴近 Material Design 3 方向，符合项目视觉偏好。

### 不优先采用 SQLite

SQLite 对个人部署友好，但 MoeURL 后续会涉及访问事件、统计聚合、多用户管理和后台查询。PostgreSQL 更适合作为长期主数据库。

## 8. 后续文档影响

确认本技术选型后，以下文档应以此为准：

- [技术基线](technical-baseline.md)
- [v0.0.1 工程实施计划](v0.0.1-engineering-plan.md)
- [v0.0.1 任务级实施清单](v0.0.1-tasks.md)
- [v0.0.1 验收清单](v0.0.1-acceptance.md)

如后续调整核心技术栈，应先更新本文档，再同步更新相关实施文档。
