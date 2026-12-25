# 技术基线

## 前端检查与仓库迁移维护

前端仍使用 `web/package.json` 声明的 Node.js 26.x 和 pnpm。Vitest 最多并行 2 个 worker，限制共享运行机同时创建的 jsdom 实例及真实二维码编码任务；`pnpm test` 和 `pnpm test:coverage` 共用该配置，覆盖率阈值仍为四项 100%，不额外放宽超时。

当前源码仓库为 `https://github.com/TomyJans/MoeURL`，构建版本链接和 `llms.txt` 均指向该入口；当前及历史文档的仓库链接统一使用新 owner，保留原 PR、commit 和 run 标识、本机归档路径及既有 Go module 路径。仓库链接回归检查扫描受控文本，防止旧仓库 URL 回流；发现文件测试校验默认正式 Origin 下的三个已提交文件与生成器一致，提交前运行 `pnpm generate:discovery`。

## 公开发现文件基线（2026-12-02）

`pnpm build` 先运行 `node scripts/generate-discovery-files.mjs`，将确定性生成的 `robots.txt`、`sitemap.xml`、`llms.txt` 放入 `web/public/`，再由 Vite 原样复制到 `web/dist`；Go `internal/http` 对三条根路径显式提供文本/XML Content-Type。正式 Origin 默认为 `https://zi5.cc/`，自托管可通过 build-arg `MOEURL_DISCOVERY_BASE_URL` 覆盖，本地回环 HTTP 只用于开发构建覆盖；该 build-arg 不进入运行容器。Go 静态路由不对未知 URL 做 SPA fallback，除首页外的客户端私有／运行时页面通过 `X-Robots-Tag: noindex` 保持可读但不作为索引入口。

## 当前实施（2026-11-26，v0.94.0）

v0.94.0 保持 Go／Chi／SQLC／Goose／PostgreSQL 技术栈，不新增依赖。migration `00051` 建立用户到自定义补充组的 UUID 关系；Down 在存在关系数据时 fail closed。Task 2 增加 `POST /api/v1/admin/user/update-group-memberships` 完整集合 CAS，沿用 HTTP 200 + 数字业务码、no-store 和数据库 Session／审计事务；列表及 `auth/me` 保留原主组字段并返回补充组。当前 Go 验证和 SQLC 生成证据见[v0.94 验收](v0.94.0-acceptance.md)；权限 Resolver、域名、前端、目标 CI 和发布仍待对应验收，不得用当前结果替代。

## 当前实施（2026-11-23，v0.92.0）

当前 v0.92.0 采用单主组模型实现自定义组；没有多组关系表、权限合并层或新运行依赖。后端 PR #421 已 squash 合入 master，包含 migration `00050`、自定义组 API 与域名授权；down migration 在 custom group 存在时安全拒绝。前端 PR #420 已正常 squash 合入 master，合并前准确 head `8ed359ee` 的 CodeRabbit review 无 actionable comments；merge identity 与 whole-owned 归档均已独立核验。重定基后的前端全量测试、四项 coverage、typecheck／lint／build 证据及环境见[v0.92.0 验收](v0.92.0-acceptance.md)。该版本未发布或部署。

## 当前已完成实施（2026-11-20，v0.90.0）

[导出清单恢复](../product/scope-v0.90.0.md)已实现：严格接受固定 17 列管理 CSV，经当前 Cookie actor 的权限、域名、策略、配额和短码检查后，以单事务新建 1–100 条记录。保留可重建配置，访问用量从 0 开始；旧 ID、归属、时间、事件和密码不恢复。新增 `POST /api/v1/short-link/manifest/restore` 限 1 MiB；migration 00048 将幂等回执容量扩至 100，大回执存在时 Down 安全拒绝。旧八种创建协议仍限 20 条。

PR #391、#393、#394、#395 均已正常 squash 合并并经独立 SHA/tree/唯一父核验。PR #395 head `d170a843e0bdf99e68bd31ceb32148c72e1f09ae` 合并为 `b0eb53d86b0ecb96f8c32eac3164020d34399170`，tree `658eddb9600d296c24d462b141b35abfd8e041f1`，唯一 parent `6d01027db7fe2cee88f53ab59f71570f3f6dabd6`。真实 CodeRabbit 覆盖其前一 head `34dba455` 并提出两项有效 Minor，均已修正；修正后 head 因 included allowance 用尽未获复审，不冒称准确最终 head 已审。最终 whole-owned 文档归档位于 `D:/Dev/TomyJan/MoeURL/.tmp/v0900-evidence/whole-owned-delivery-20261120-docs-final/`：53,844 个成员逐项校验通过，ZIP `moeurl-v0900-delivery.zip` SHA-256 `A89F8B00A91490FE2460DCD94C04501BE249C26EF063838A1592B2E2766854F3`，独立离线恢复及 bare repo `fsck` 通过。未查 CI、未发布部署；产品显示版本仍为 0.89.0。准确验证身份及回执见[v0.90.0 验收](v0.90.0-acceptance.md)。

PR #397 文档 follow-up 合并 `e3cf8be293496bf819f551c879cf01ee499bb975`（tree `f498a58f24f1b1f1e1d1548a2a428083a7b01770`，唯一 parent `e572ad631e77b582f13b80c09ba0127ee3bb8ef3`）；其起始 head 的 1 项 CodeRabbit Minor 已修正，最终 head 未获额度复审。PR #399 将该状态同步至其他文档入口，合并 `de03f93dfe67bc3dd8fd959d806079c953f820ff`（tree `3c7276a5d9d66c9f2d9e7c0569ba3ae99787c064`，唯一 parent `e3cf8be293496bf819f551c879cf01ee499bb975`）经独立 fetch 核验；其 CodeRabbit 请求被限流，没有 review。两个 follow-up 的归档和恢复回执见[v0.90.0 验收](v0.90.0-acceptance.md)。

PR #400 将 PR #397／#399 的状态继续同步到全部入口。签名候选 `2a476aee8300b06ca707d14d095be37674d23fe1` 获真实 CodeRabbit `reviewed`，source／covered SHA 一致、有效意见 0；正常 squash merge `db7573192f3b20c8ac21a334da625dc93f900f69` 的 tree／唯一 parent 为 `189281551770008387e50d85eafe0d9a732119e7`／`de03f93dfe67bc3dd8fd959d806079c953f820ff`，经独立 fetch 核验。增量恢复归档包含已验真的 PR #399 基包，SHA-256 `45F3B69C8BC7AC9D4B609A81C1975D49FB8C4C8324813FAF6C4218DA104FB126`；离线 refs 和独立 bare `git fsck --full` 通过，详见[v0.90.0 验收](v0.90.0-acceptance.md)。未查 CI、未发布部署。

## 当前维护（2026-11-16，v0.87.1）

PR377／v0.87.0 手动 CSV 标签列映射已完成三个标准任务、完整本地验证、唯一 Sol 终审、准确候选真实 CodeRabbit、正常合并独立核验及十份工作记录可恢复归档；合并提交为 `b15349df`，已交付产品为 0.87.0。空标签数组仍受 metadata 权限限制，其他高级字段映射和历史恢复尚未交付。准确执行身份、失败归属及延期 Minor 见[前版交付补记](v0.87.0-acceptance.md)。

本轮仅做[交付文档收口](../product/scope-v0.87.1.md)，同步已交付事实和原文档措辞 Minor，产品保持 0.87.0。维护的本地核验、真实审查及交付状态以[本版验收](v0.87.1-acceptance.md)为准，不借用 PR377 审查。无 API、权限、数据库或依赖变化；不重复产品门禁，不查询 CI，不发布部署。

## v0.85.1 维护记录（历史）

PR372／v0.85.0 已完成本地验证、唯一 Sol 终审、准确候选的真实 CodeRabbit、正常合并独立核验及 12 份工作记录可恢复归档；PR372 合并提交 `be79aa00`，已交付产品为 0.85.0。当前页 1–100 项所选 CSV 已交付，原全部筛选导出保持；后端原失败与双平台／组合证据、6819 项前端及四项 100%、单轮 9 项真实浏览器、扫描和下载限制均以[85验收](v0.85.0-acceptance.md)的原准确身份记录，不重跑成功门禁。

本轮仅做[交付状态文档维护](../product/scope-v0.85.1.md)，修正四处滞后状态和一处中文措辞，保留冻结合同并独立补充原件清单审计。运行时产品保持0.85.0，无API、权限、迁移或依赖变化；本版真实审查与正常交付见[维护验收](v0.85.1-acceptance.md)，不查询CI、不发布部署。

## v0.81.1 交付前检查点（历史）

PR363／v0.81.0 已完成真实审查、正常合并独立核验及可恢复归档，master `603cda0d`，产品为 0.81.0。当前仅修复访问配置浏览器测试在业务与网络恢复同时失败时丢失首错的诊断问题；产品、API、权限、数据库和依赖保持。准确阶段见[本版验收](v0.81.1-acceptance.md)。本版 39 项 Node 脚本、lint／八份 E2E strict、7 项真实浏览器及 24 张原图已核验，用完的副本、专用镜像和 7 条缓存已清理；独立审查、CodeRabbit 与正常交付仍待。不查 CI，不发布部署。

## v0.81.0 交付前检查点（历史）

PR362／v0.80.2 已交付，master `d03cbdcf`，已交付产品仍为 0.80.1。本版已实现 [CSV 标准列顺序](../specs/2026-11-15-v0.81.0-csv-column-order-design.md)：沿用现有 Vue／严格 parser、双语帮助和原八份模板，API、数据库、权限及依赖不变。6513 项本地测试／四项 100%、类型检查／lint、八份 E2E 严格类型检查及隔离构建通过；本地产品 0.81.0 的 smoke／所选扫描、单轮 5/5 浏览器、8 原图与资源清理完成，独立终审无新增阻断，CodeRabbit 与正常交付尚待。准确阶段见[本版验收](v0.81.0-acceptance.md)。不查 CI、不发布部署。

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

PR352／v0.75.3 已完整交付。当前[CSV 最大访问次数导入](../product/scope-v0.76.0.md)已完成后端与前端本地验证：5241 项后端、6253 项前端及业务覆盖率 100%。准确 `f35a695` 产品的 smoke、所选扫描、24 项浏览器单轮通过，ROOT 查看 20 张原图，产品副本与镜像已可恢复清理；真实审查和交付尚待。准确状态见[开发进度](../product/development-status.md)。复用既有权限／额度，标准 SQLC 已核零漂移，无新依赖或迁移。

## v0.75.3 交付前检查点（历史）

本轮仅做[文档入口与执行设计维护](../product/scope-v0.75.3.md)，不改变运行时、依赖或验证约定。当前交付状态和准确历史统一见[开发进度](../product/development-status.md)。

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

PR330 已交付为 master `23bbc78ebd8c30871351e13b6a505d6ab6a01a8a`。新[精确目标 IP 资源](../specs/2026-11-13-v0.69.0-target-ip-denylist-design.md)的标准 Task1–3 complete，Task4 进行中。独立 GET／POST、900220／900221、00045 迁移和五资源锁序不变。独立终审两项 Important 修复后的 Node26.5.1 Linux／pnpm11.5.0 完整 5464 项／四项 100%、types／lint／build，Go1.26.11 Windows 完整 4647 项／业务 100%／vet，Go1.27.4 Linux／CGO1 完整 race／vet 均通过；执行身份为 9ea81b6 加 receipt 中六份源码／测试改动。clean `37e4d5f` 已新编 app／web，未变 Goose 从已核 ZIP 准确恢复、保留原 1efe144 编译身份；新产品一次 389／389 浏览器、32 张新图、smoke／所选扫描及准确恢复清理完成。Docker29.9.1、PG18.6 Linux musl、driver Node26.3.0 Windows／Playwright1.65.0／Chromium157.0.8103.51，双语双视口分别留证。真实 CodeRabbit、正常合并和交付仍待；旧产品、year0000 Minor 及扫描／未测平台边界见[验收](v0.69.0-acceptance.md)。依赖闭包／lock／workspace 不变、无安装。不查 CI，不发布部署。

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

PR314 已完整交付，master `b98bd1cbdbecaed7f30fd91bab7b5324d4463801`，原证据保留其执行身份。[账号每日创建配额](../specs/2026-11-12-v0.64.0-account-daily-create-quota-design.md)已实现独立资源、00041／SQLC 1.30 和独立前端草稿。Windows Go 1.26.10 的完整 Go／组合业务 100／vet、固定 Linux Go 1.27.3 的完整 race 与新 HTTP 补验，以及 Node 26.5.1／pnpm 11.5.0／Vitest 5.0.3 的 4857 项／四项 100%、types／lint／0.64.0 构建通过。Task1–3 标准完成。准确 b53191c 产品 Go 1.27.3／CGO0、smoke／所选扫描通过；Windows Chromium 156.0.8078.80／Playwright 1.65 的 327 身份组合浏览器及 26 张原图核准，不冒单次全绿或实体手机软键盘验证。源扫描条件公告保留；Task4 审查交付仍待，详[验收](v0.64.0-acceptance.md)。本版不安装或新增依赖；4／12／6 GiB 预算及用完精确清理继续，不查 CI、不发布部署。下方原检查点不变。

## 当前维护（2026-11-12，v0.63.1）

[v0.63.0 验收](v0.63.0-acceptance.md)保留 Windows Go 1.26.10 完整后端与后继两包、组合业务 100%、vet，固定 Linux Go 1.27.3 完整 race，以及 SQLC 1.30 的 80 份源文件／39 份生成物零漂移。Go 1.26.10 两项条件安全公告仍保留。最终前端为 209 份文件／4759 项测试／四项 100%、types／lint；旧产品完整浏览器 319／319 与准确修复产品 7／7、smoke／选定扫描及 30 张最终原图分别取证。PR313 已完整交付为 master 864a79d0，四个标准任务和恢复归档完成。当前 [v0.63.1](v0.63.1-acceptance.md)仅改测试及 Markdown，使用既有 Node 26.5.1／pnpm 11.5.0 Linux 镜像，相关 97 项与 types／lint 通过；生产、依赖、E2E、迁移和生成物不变，不重跑产品门禁，自身审查交付尚待。源只在自动移除的容器内部临时复制，不复制依赖；继续 4／12／6 GiB 预算，用完精确清理。不查 CI，不发布部署。下方保持各版原检查点。

## 当前维护（2026-11-12，v0.62.1）

[PR311](https://github.com/TomyJans/MoeURL/pull/311) 已完整交付：候选 `00422ad` 真实 CodeRabbit，master `8a9bc9ec6fe770a759e388031fc8988d80fc157c` 独立核验，三个标准任务／16 条裁决／11 份恢复文件完成。Linux Node 26.5.1／pnpm 11.5.0 的 4652 项／四 100、types／lint／build，以及产品 3c3b88c1 的 smoke／选定 HIGH+CRITICAL 0 保持原归属；后端未改不重 Go。浏览器原 311／313 与后继 29 个场景加 setup 去重覆盖 313 个身份，16 张原图见[原验收](v0.62.0-acceptance.md)，不是单次全绿。当前[文档维护](../product/scope-v0.62.1.md)只核文档和完整非 Markdown 不变，产品仍 0.62.0，自身审查交付尚待；不重产品门禁、不查 CI、不发布部署，4／12／6 GiB 预算继续。

## 当前维护（2026-11-12，v0.61.3）

[手机编辑器回归补测](../product/scope-v0.61.3.md)沿用 Windows Node 26.3.0／Playwright 1.65.0 driver、Linux Node 26.5.1 静态镜像、准确 0.61.1 产品镜像和已有缓存；只增加 E2E 断言，不重 Go／前端 suite／build／smoke／扫描。自身 types／lint 及原八场景加初始化共 9 项实际通过，审查交付仍待。大操作遵守 4 GiB／12 GiB／6 GiB 加预留，成功 trace 不留。前版 PR309 已完整交付，下方为历史检查点。

## 当前维护（2026-11-12，v0.61.2）

[临时容量检查维护](../product/scope-v0.61.2.md)采用原生 Node.js／ESM，不新增依赖或改变产品字节。活动 4 GiB、项目临时合计 12 GiB，Docker 大操作另核可回收构建缓存 6 GiB；只读预检，不自动清理。已实现并通过本地验证，审查与交付仍待完成，具体接口与验收见[设计](../specs/2026-11-12-v0.61.2-temp-budget-guard-design.md)。前版 PR308 已完整交付，下方为历史检查点。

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

## 当前进展（2026-11-10）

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

[v0.45.0](v0.45.0-plan.md)实现固定每页 20 条的本人／全站列表前后翻页，page 追加既有查询键末尾并推进共享 listRevision；筛选／身份／读权限变化回首页，页面管理及批量创建等操作中禁翻、每次切页清勾选。仅成功、非 fetching 且筛选已应用的当前响应提供总数，失败／pending 不收敛页码；冲突锁写但允许读取恢复，CSV 不接收 page／pageSize。完整前端 3011 项四项 100%、181 项浏览器、34 张相关原图及精确产品已通过，唯一终审修复完成，标准收尾与远端待各自实证；实际运行时见[验收](v0.45.0-acceptance.md)。无 API、Go、SQLC、schema、权限或依赖变化；既有单行后台刷新及 Shell 覆盖层边界保留。v0.44.0 已完整交付；下方旧阶段保留历史归属。

[v0.44.0](v0.44.0-plan.md)仅扩展现有列表／导出可选 noteStatus，精确三态空串／present／absent，不 trim。两页 query key、选择及下载代际包含该状态，确认备注写入后刷新当前列表；queued 切换重查互斥，同账号跨页面共享单调列表轮次。SQLC1.30.0 两次零漂移，完整门禁、177 项浏览器、26 张原图和精确产品检查通过。缓存镜像验证不替代标准 CI，逐运行时及原失败见[本版验收](v0.44.0-acceptance.md)，标准收尾与远端交付尚待。

当前 [v0.43.1 备注版本边界](../product/scope-v0.43.1.md)已实现，真实 HTTP／客户端回归及完整本地门禁通过，前端 2940 项与四项 100% 覆盖率通过；clean61e938d 的完整 173 项浏览器、18 张原图及精确产品检查通过，Task1 标准完成；唯一独立终审无发现；本地归档与 Task2 标准完成，Task3 已启动，远端交付尚待，见[验收](v0.43.1-acceptance.md)。不改数据库、权限、依赖或其他资源解析器。

v0.43.0 已完整交付：[PR254](https://github.com/TomyJans/MoeURL/pull/254)最终候选 fbe0fae 真实审查及有效问题闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41562059864)与合并 master646656 的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41567605713)均通过，完整原日志分别核至 EOF。标准 Task1–4、25 条完整裁决报告及全 owned ZIP／解压核验、准确 leaf 可恢复迁出完成。M2 已解决，最终仅延期 M1，本补丁接续处理；未发布部署，见[验收](v0.43.0-acceptance.md)。下方旧阶段叙述保留历史归属。

## v0.43.0 独立备注

`short_link.note`／`note_updated_at`两列，Goose00035；独立own/admin GET note与POST note/update，不扩原DTO／metadata／公开访问／CSV。1000Unicode码点、16384原始body bytes、五秒写事务；当前账号shared→当前组shared→短链update，先独立CAS后no-op、仅note单调版本与字段名审计。官方客户端捕获身份header，缓存与异步轮次隔离，冲突／未知保存结果须显式重读；无新权限／依赖。Down锁表后任何非空备注含软删安全拒绝。后端与前端已实现、本地门禁通过，浏览器与交付验证另记；完整契约以[设计](../specs/2026-11-03-v0.43.0-internal-link-notes-design.md)为准。

当前 [v0.43.0 短链内部备注](../product/scope-v0.43.0.md)本地实现、171 项浏览器、16 张原图、精确产品与唯一独立终审完成，两项 Minor 延后；远端交付尚待；旧 metadata／公开访问／CSV 不增加备注。见[验收](v0.43.0-acceptance.md)。

v0.42.0 已完整交付：[PR253](https://github.com/TomyJans/MoeURL/pull/253)最终候选2eab6cd真实审查和有效意见闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41528785613)与合并master a680b224的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41533004155)均成功，完整原日志分别核至 EOF。标准 Task1–4、25条完整裁决报告、新 whole-owned ZIP／解压全集核与准确leaf可恢复迁出完成，无延期Minor。未发布部署，见[验收](v0.42.0-acceptance.md)。下方旧阶段叙述保持历史归属。

v0.41.0／[PR249](https://github.com/TomyJans/MoeURL/pull/249)已完整交付：最终候选6829ba3真实审查和有效意见闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41496993103)与合并master9a71bea的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41505792542)均成功，完整日志分别核至 EOF；标准 Task1–4、32 条完整裁决、新 whole-owned ZIP／解压全集核与准确 leaf 可恢复迁出完成，无延期 Minor。未发布部署；见[验收](v0.41.0-acceptance.md)。下方旧阶段文字保留历史归属，不代表当前仍待交付。

v0.40.1／[PR248](https://github.com/TomyJans/MoeURL/pull/248)已完整交付：最终候选 c43e600 的真实审查／有效问题闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41423729705)与合并 master 00c893ff 的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41430855520)均成功，完整日志核至 EOF。标准 Task1–4、全部 20 条裁决、whole-owned ZIP／解压全集核和准确 leaf 可恢复迁出完成，无延期 Minor；未发布部署。详见[验收](v0.40.1-acceptance.md)。下方旧开发阶段叙述保留历史归属。

当前 [v0.40.1 CSV 格式帮助与模板](../product/scope-v0.40.1.md)已实现可折叠中英示例和固定公开模板下载。真实页面行为 RED→GREEN，78 项边界补验、完整 2690 项前端测试／四项 100%、types／lint／隔离 build 通过；下载不改草稿或文件读取，不改解析器、API、数据库、权限或依赖。clean9b14027的完整159项浏览器、精确产品及正常数据库更新的所选HIGH／CRITICAL扫描通过，原图已逐张阅读；唯一终审bc53c75无代码阻断，Task3文档与归档收尾后进入远端交付。候选自身审查／九CI、master及最终归档仍待，见[验收](v0.40.1-acceptance.md)。

v0.40.0 已完整交付：[PR247](https://github.com/TomyJans/MoeURL/pull/247) 最新候选 `e2fee88036ab9637c455bbdccc56d1d3c00bfee5` 的真实审查与全部有效意见闭环；[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41401442214) 和合并 master `b4879c0ffd1e7a2048a68479d3fd487227f0926d` 的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41408228013) 均成功，完整日志分别核至 EOF。标准 Task1–4、全部 26 条裁决报告、新 whole-owned ZIP／解压全集核与准确 leaf 可恢复迁出完成，格式示例 M1 当时延期；未发布部署。见[验收](v0.40.0-acceptance.md)，下方旧阶段文字保留历史归属。

v0.39.0 已完整交付：[PR246](https://github.com/TomyJans/MoeURL/pull/246) 最终候选 `647b013fa1b04f4eb874ceb32d8df97f375c072e` 的真实审查与全部有效意见闭环；[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41367196539) 和合并 master `7bf680b3a487e2ad364589b79d325de15cb9e1bd` 的[九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41371662994) 均成功。master 原 8 项成功，运行器失联的 E2E 单独恢复后 149 项通过；完整成功日志为保留原件的可重建组合，内容核验至 EOF，未冒九项重跑。标准 Task1–4、30 条完整裁决报告、新 whole-owned ZIP／解压全集核与准确 leaf 可恢复迁出均完成，未发布或部署。下方旧阶段保留历史归属。

v0.38.0 已完成交付：[PR245](https://github.com/TomyJans/MoeURL/pull/245) 最终候选 b2d19823c70a59d479bbc8d452f97c174c32bb1d 的真实审查／有效意见已闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41340395109) 与合并 master07d4f6c3af23c4f50cd94021d2af13fe0a889c87 的[九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41344911045) 均成功，完整日志分别核读至 EOF。标准 Task1–4、完整 41 条裁决报告与 whole-owned ZIP／解压全集核、准确 leaf 可恢复迁出完成；未发布或部署。下方旧阶段保留历史归属。

v0.38.0 边界：1–20 条、单条 1–2048 字节可打印 ASCII HTTP(S)、64KiB 严格 JSON、5 秒事务、每条 8 次随机 slug 尝试；本人／默认域名／direct，永久 SHA-256 回执不存 URL，无新增权限或依赖。Task1 已标准完成，00033、SQLC 60／28 零漂移、Windows Go1.26.10 业务 100%／vet 与 Linux race／scanner 保持原归属。前端冻结依赖镜像 05c538e5，真实 Docker Node26.5.1／pnpm11.5，完整 2534 测试和四项 100%、types／lint／隔离 build 通过，未安装 host 依赖；Task2 已在 2b2ee2a 标准完成，Task3 已标准启动；手机提示已真实 RED→GREEN，clean bfb9828 的完整 144 项浏览器、八张原图实读和标准产品／精确镜像扫描通过，唯一终审、本地归档与远端交付仍待。见[规格](../specs/2026-11-01-v0.38.0-bulk-create-design.md)和[验收](v0.38.0-acceptance.md)。v0.37.0／PR244 已交付，旧叙述为历史。

v0.37.0 本地实现边界（整版交付待完成）：InstantDetails 只消费 instant: string 和 label: string，保留原 datetime、秒／小数／offset及文本安全；账号时区仅影响父层短标签。后端、SQLC、migration、CSV、cursor、UTC 日期和 datetime-local 不变。沿用已冻结隔离前端依赖镜像，manifest 除 version、lock与workspace须全等，不安装本机依赖；本版门禁不能借旧结果。见[规格](../specs/2026-11-01-v0.37.0-precise-record-times-design.md)和[验收](v0.37.0-acceptance.md)。

2026-11-01 当前摘要：[v0.36.0 账号时区显示预设](../product/scope-v0.36.0.md)按正式[实施计划](v0.36.0-plan.md)实施：Task1–2 已分别标准完成（90674e6／070627a），完整前端 2443 测试及四项 100%、后端业务 100% 已通过。Task3 在 clean 544a0706 上完整 128 项浏览器通过，5 张原图已实读；标准产品 smoke 与同一精确镜像的正常漏洞库更新扫描通过，两次下载失败与官方镜像恢复分别保留。唯一终审已完成（Critical 0／Important 1／Minor 1），认证暂时失败后时区编辑器无法恢复的问题已真实 RED→GREEN；修复后完整 2449 项前端测试、四项 100%、types／lint／build 已通过。修复候选 b5a3dcea 的新完整 128 项浏览器（10.8 分钟）、5 张原图实读及标准产品／精确镜像扫描已通过；原重连超时失败及不变输入诊断分别留证，不称已证明其根因。本地归档／标准收尾与远端交付仍待；独立本人偏好／CAS、九固定 IANA 与身份轮次隔离，只改显示，不改 UTC 统计、CSV、到期输入或公开访问，无新依赖或权限。v0.35.0／PR239 已完成交付；其后 PR242 有界测试回滚维护已合并为 08b990d70bf30dbe54f885d0b7a3bc9490eacb89，真实审查、候选及 master 各九 CI、标准任务与可恢复归档均完成，未正式发布。下方带时间的旧待做叙述均保留其历史归属，不表示当前仍未交付，也不借旧证据给本版。

v0.35.0 后端和前端本地门禁与标准 Task1–2 已完成：最多 5 项页脚链接，label 1–40 Unicode 码点／URL 至多 2048 ASCII 字节／严格 64 KiB JSON；新900208／900209、三个独立no-store API及00031单键审计，旧settings／home／appearance不扩。Go／TS共享URL样例，所有身份和公开cache晚到守卫；当前依赖Linux隔离副本执行前端四100／静态／build，宿主旧安装不代新门禁。准确数值与范围见[规格](../specs/2026-10-30-v0.35.0-footer-links-design.md)、[矩阵](v0.35.0-test-matrix.md)与[验收](v0.35.0-acceptance.md)，后端实际运行身份和 called 0／imported 0／required 3 边界见验收；真实浏览器、精确产品与正式交付仍待。

v0.34.0 已由 [PR #237](https://github.com/TomyJans/MoeURL/pull/237) 于 2026-10-29T21:10:29Z 合并为 fc88c0e8b9192174e62b225fdc3cb0b87a253451。最终候选 99ebef5 的 [PR CI](https://github.com/TomyJans/MoeURL/actions/runs/40949991695) 与该合并的 [master CI](https://github.com/TomyJans/MoeURL/actions/runs/40955501280) 各九项成功，真实审查覆盖最终候选、全部有效意见闭环；标准 Task1–4、完整最终归档与准确 owned leaf 可恢复清理完成，未正式发布。固定 iris／ocean／forest 三预设、独立 CAS 与仅键名审计保持既有主题模式、个人偏好和公开访问；任意颜色编辑仍未开放；本次维护不改依赖、权限或 schema。原失败、逐候选运行时和当时延期三项 Minor 见[验收](v0.34.0-acceptance.md)。当前[独立验证与文档维护](2026-10-30-site-accent-closeout-plan.md)不新增业务版本；补验 Task1 已标准完成，维护自己的终审及 PR／CI／合并仍待做。

2026-10-29 最终状态：v0.33.1 已由 PR #232 合并为 `cf5d5a64`，候选 `91cf9d5` 与该合并的独立 CI 各九成功，真实最新审查／有效意见闭环、标准 Task1–3、最终归档和准确 leaf 可恢复清理完成，详见[v0.33.1 验收](v0.33.1-acceptance.md)。未正式发布。此次[文档维护](2026-10-29-delivery-status-plan.md)只同步已有交付事实，下面各阶段“待做”描述保持其历史时间归属；技术约定、本地制品身份与未修机制边界不变。

2026-10-29 v0.33.1 本地门禁补记：唯一终审的 E2E 恢复 Important 已真实 RED→GREEN，独立 request fixture teardown 恢复／读回原配置；clean `9e76e10` 定向 7 项／完整 116 项浏览器及新八原图验证通过，阶段文档 Minor 已修正。产品仍是原 clean `1bfdd2b` 的精确 smoke／metadata 与同镜像正常更新的 Trivy0.74 HIGH／CRITICAL 扫描；原 DNS 失败、受保护等待未确定机制、组偏好 pointer 覆盖取舍保留。未变产品输入另核，不重复 Go／SQLC／产品。Task2 本地归档／标准完成实际 PASS，Task3 已标准 start，远端待做。完整归属见[v0.33.1验收](v0.33.1-acceptance.md)；下段早期待做状态保持历史归属。

2026-10-29 最终交付补记：v0.33.0 已由 PR231 合并为811d6c57，最终34a的PR CI40852026042及master CI40858639758各九成功，真实审查／有效意见闭环、标准Task1–4及最终归档清理完成，三个Minor在该版延期。原运行时及候选保持[验收](v0.33.0-acceptance.md)归属。当前[v0.33.1补丁](v0.33.1-plan.md)两项行为及完整前端2100测试／四100／typeslintbuild已通过，仅清旧成功反馈、区分本次挂载与后台读取、修正文档；无新API／数据库／依赖／全局query策略，浏览器／产品／终审和远端待做。下节本地阶段表述保留历史归属，本段最终证据优先。

2026-10-29 终审修复补充：新增首页文案 update 必须先解析并要求 `Content-Type: application/json`，允许合法参数及类型大小写；拒绝简单媒体类型，保留 `900204`／HTTP 200、no-store 和旧 DTO。真实 App／Session／PostgreSQL 回归以有效 CAS、Cookie 与同站不同源 Origin 检查拒绝后内容／完整版本／审计不变，并保留正常 JSON 对照；不以 CAS 代替请求意图。唯一终审 Important 的真实 RED→GREEN、新后端全门禁及 clean `be7b304` 浏览器／产品均通过，2 项 Minor 延期；原 `7836087` 制品仍只属原候选。

## v0.33.0 本地已验证的首页文案增量

新增 `site.home_content` 单键与 `00029` 非破坏迁移、专用仅键名审计及独立三 API：公开 `system/home-content` 与管理读／update。80／200 Unicode 码点，控制字符先拒后 trim；当前账号／builtin admin 组及两权限重查，五秒事务与账号→组→配置锁序，完整精度 CAS 先于 no-op。旧 settings DTO／revision 不变，SQLC 1.30 完整 52 源／24 生成零漂移。Task1 完整 Go／race／vet、业务 100% 与符号安全检查及 Task2 的 2094 测试／四 100%、lint／types／隔离构建均已标准完成。新候选 `be7b304` 的 718 运行时选择器输入另行实核，定向 4 项／完整 113 项浏览器、五原图、18178 标准 smoke 与同镜像正常更新数据库后的 HIGH／CRITICAL 三目标均 0。原物理输入与后继运行时选择器不同；各 SHA、Go／Node、镜像和漏洞库身份分别保留，Task3 终审／归档／标准完成已通过，Task4 远端仍待完成，见[设计](../specs/2026-10-29-v0.33.0-homepage-copy-design.md)和[验收](v0.33.0-acceptance.md)。

## v0.32.0 已合并的前端增量

三个本地固定二维码深色／白底 PNG 预设，320／M／margin4，身份变化恢复黑白，全部异步状态受 generationId 保护。无新依赖、API、权限或 schema；已由 PR #230 合并为99f87709，最终28214ef与master各九 CI 成功、真实审查及全部意见闭环、标准 Task1–4 和完整最终归档完成。原单元／静态仅c671加当时dirty前端，4／110browser／七图／image仅clean7b7315b，主机中断及恢复运行独立留证；未正式发布，见[设计](../specs/2026-10-29-v0.32.0-qr-appearance-presets-design.md)与[验收](v0.32.0-acceptance.md)。

## v0.31.0 已合并前端增量

v0.31.0 已由 [PR #229](https://github.com/TomyJans/MoeURL/pull/229) 合并为 `c6712051`，最终候选 `e9c3025` 的 CI40741884841 与合并自身 CI40748005532 各九成功，真实最终 CodeRabbit 覆盖、有效意见闭环；标准 Task1–4 和最终完整 SDD 归档已完成。仅 Google／手动创建草稿，未正式发布或验收外部 Google 互通；原阶段、原失败及各候选制品保持验收记录中的执行归属。见[验收](v0.31.0-acceptance.md)。

## v0.30.0 已合并增量

独立 strict/no-store 批量改组 API、当前数据库授权、全批事务／Session 撤销／审计及前端冻结确认／身份隔离均保持既有设计，无 schema、依赖或新权限。v0.30.0 已通过 [PR #228](https://github.com/TomyJans/MoeURL/pull/228) 于 2026-10-28T13:21:25Z 合并为 `d582fba02772e62f2f3af2fe11e485728f5c0097`。最终候选 `f54567d` 的 [PR CI #40686801162](https://github.com/TomyJans/MoeURL/actions/runs/40686801162) 与该合并的 [master CI #40695791448](https://github.com/TomyJans/MoeURL/actions/runs/40695791448) 各九项成功，真实 CodeRabbit 覆盖最终候选、有效意见全部闭环；标准 Task1–4 与完整最终 SDD 归档核验已完成。未正式发布或部署。范围、逐候选验证、原失败及运行归属见[验收](v0.30.0-acceptance.md)；不将旧本地浏览器或产品制品重归属给合并提交，不扩自定义组、多组或 OIDC 映射。

## 1. 目标

本文档定义 MoeURL 的工程技术基线。所有后续实现、重构和实施计划都应以本文档为准。

v0.0.1 具体 schema、API、默认数据、标准命令和验收映射以 [v0.0.1 工程实施合同](./v0.0.1-implementation-contract.md) 为主执行入口。

技术基线服务以下目标：

- 让项目结构清晰，便于长期维护。
- 让 Go 后端、Vue 前端、数据库和部署方式有统一约定。
- 让后续 AI Agent 或开发者可以按一致规则实现功能。
- 降低技术栈不熟悉带来的理解成本。

## 2. 技术栈总览

| 层级 | 技术 |
| --- | --- |
| 后端语言 | Go 1.26.8+ |
| HTTP 路由 | Chi |
| 数据库 | PostgreSQL |
| 数据访问 | SQLC 1.30.0 |
| 数据库迁移 | Goose |
| 后端日志 | `log/slog` |
| 后端配置 | `cleanenv` 或同类库 |
| 密码哈希 | argon2id |
| 会话 | Cookie Session + 服务端会话存储 |
| 前端框架 | Vue 3 |
| 前端构建 | Vite |
| 前端包管理 | pnpm |
| 前端语言 | TypeScript |
| 前端路由 | Vue Router |
| 客户端状态 | Pinia |
| 服务端状态 | TanStack Query for Vue |
| UI 组件 | Vuetify 4 |
| 国际化 | vue-i18n |
| 表单 | vee-validate + zod |
| PWA | Web App Manifest + Service Worker |
| 后端测试 | go test + testify + testcontainers-go |
| 前端测试 | Vitest + Vue Testing Library + Playwright |
| 部署 | Docker + Docker Compose（支持裸机运行） |

当前以 Go 1.26.8+ 为最低语言版本，`go.mod` 声明为 Go 1.26.8。`Dockerfile` 的前端和后端构建阶段统一使用稳定镜像 `golang:1.27.4`，后端安全门禁使用 Go 1.26.11，修复标准库证书校验漏洞 [GO-2026-6809](https://pkg.go.dev/vuln/GO-2026-6809)；自行构建也须使用对应 Go 分支的安全修复版本。构建和扫描工具链版本不提高项目的最低语言版本。生产镜像中的 Goose 固定为 v3.28.0，并在独立构建模块中将 `golang.org/x/net` 固定为 v0.62.0，处理准确产品扫描发现的 [GO-2026-6860](https://pkg.go.dev/vuln/GO-2026-6860)。该候选仅改变迁移工具构建依赖，不改主模块；原 v0.60.0 产品扫描失败保留，新产品的实际验证状态见 [v0.51.1 验收](v0.51.1-acceptance.md)，不以版本修改本身冒扫描通过。

Go1.26.11／1.27.4另包含[GO-2026-6859](https://pkg.go.dev/vuln/GO-2026-6859)的上游修复；准确隔离runtime、完整后端组合回归、新源扫描和新产品已按[v0.67.2验收](v0.67.2-acceptance.md)分别验证，真实审查与交付仍待，不以配置版本替代实际结果。

Docker 前端构建从 Node 官方固定版本地址下载运行时，使用 HTTP/1.1、20 秒连接超时、单次 120 秒总超时和最多 2 次重试；保留 HTTPS 证书校验，不改版本、源站或基础镜像。该有界传输用于避免构建下载链路的 HTTP/2 停滞，不改变应用运行协议。

前端开发依赖安全维护同步 Vitest／coverage-v8 补丁，当前维护候选解析为 5.0.3；`@vitest/mocker` 不得保留低于 5.0.3 的受影响副本，source-map-js 至少 1.2.2、ini 至少 1.3.6。完整依赖路径、兼容子树更新及实际验收见[维护规格](../specs/2026-10-27-frontend-security-dependencies.md)和[维护验收](2026-10-27-frontend-security-dependencies-acceptance.md)。开发依赖公告与生产可达漏洞分开，registry 缺少 audit endpoint 是验证错误，不能当作零漏洞；必要时仅命令级指定官方 audit registry，不改全局配置。

`MOEURL_BUILD_COMMIT`／`MOEURL_BUILD_TAG` 的 ARG／ENV 只在复制前端源码之后、实际 `pnpm build` 之前声明，版本注入不使 Node 下载及锁文件依赖安装层随每次提交失效。构建与浏览器仍须验证实际 footer 和完整源码 URL，缓存复用不替代制品归属。

## 3. 仓库目录结构

Docker 的 web-build 保持 /workspace/web 与根共享语料 /workspace/testdata 的相对位置。标准构建在复制 web 后显式复制根 testdata，然后执行原类型检查与 Vite 构建，不排除测试或手工同步另一份语料。依赖安装层不受该输入影响；最终运行镜像仅复制 web/dist，不带测试语料。

建议采用单仓库结构：

```text
.
├─ cmd/
│  └─ server/
│     └─ main.go
├─ internal/
│  ├─ app/
│  ├─ config/
│  ├─ db/
│  ├─ http/
│  ├─ middleware/
│  ├─ auth/
│  ├─ oidc/
│  ├─ permission/
│  ├─ user/
│  ├─ usergroup/
│  ├─ domain/
│  ├─ shortlink/
│  ├─ insights/
│  ├─ system/
│  └─ event/
├─ migrations/
├─ queries/
├─ web/
│  ├─ index.html
│  ├─ package.json
│  ├─ vite.config.ts
│  └─ src/
│     ├─ app/
│     ├─ pages/
│     ├─ widgets/
│     ├─ features/
│     ├─ entities/
│     └─ shared/
├─ docs/
│  └─ deployment/
├─ docker-compose.yml
├─ docker-compose.dev.yml
├─ Dockerfile
├─ scripts/
├─ go.mod
├─ go.sum
└─ sqlc.yaml
```

目录职责：

- `cmd/server/`：应用入口，只负责组装配置、依赖和启动服务。
- `internal/app/`：应用组装、依赖注入和生命周期管理。
- `internal/config/`：配置结构和环境变量读取。
- `internal/db/`：数据库连接、事务和 SQLC 生成代码承载位置。
- `internal/http/`：HTTP 路由注册、请求响应工具和错误映射。
- `internal/middleware/`：承载请求日志、请求 ID、panic 恢复、安全响应头和请求体限制。当前用户解析位于 `internal/auth/`，权限解析位于 `internal/permission/`。
- `internal/auth/`：登录、退出、会话、密码哈希。
- `internal/loginpolicy/`：读取和事务锁定本地登录策略，校验至少保留一个可用 OIDC 登录入口。
- `internal/oidc/`：OIDC provider 管理、Discovery、登录协议、外部身份供应、敏感值加密和登录尝试清理。
- `internal/permission/`：权限常量、权限计算和权限判断。
- `internal/user/`：用户账号、用户资料和管理员用户维护业务。
- `internal/usergroup/`：内置用户组权限目录、预设、并发更新和管理 API 业务。
- `internal/domain/`：v0.8.0 短链域名规范化、组授权、管理事务及 API；系统访问域名仍只由初始化配置。
- `internal/shortlink/`：短链创建、状态、软删除和访问跳转。
- `internal/insights/`：按当前数据库权限读取全站快照、匿名访问和审计，管理有界审计保留清理；业务写入的事务审计上下文位于 `internal/db/`。
- `internal/system/`：初始化流程、系统设置和站点配置。
- `internal/event/`：访问事件和操作记录扩展点。
- `migrations/`：Goose 数据库迁移文件。
- `queries/`：SQLC 查询定义。
- `web/`：Vue 前端应用。
- `docs/deployment/`：单机 Compose 部署、备份恢复、升级和灾难演练手册。
- `scripts/compose-smoke.sh`：隔离验证 production Compose 配置、初始化和重启保留边界。

## 4. 后端分层规则

每个业务模块建议按以下结构组织：

```text
internal/<module>/
├─ handler.go
├─ service.go
├─ model.go
├─ errors.go
└─ service_test.go
```

如模块变复杂，可以拆分为：

```text
internal/<module>/
├─ handler/
├─ service/
├─ model/
└─ test/
```

v0.0.1 优先使用简单结构，不为远期复杂度提前拆过细。

### Handler 层

职责：

- 解析 HTTP 请求。
- 调用 Service。
- 返回 JSON 或重定向响应。
- 将业务结果映射为统一响应体。

不应负责：

- 直接写数据库。
- 直接计算复杂权限。
- 直接实现业务流程。

### Service 层

职责：

- 执行业务规则。
- 调用 SQLC 查询。
- 执行权限判断。
- 管理事务边界。
- 返回明确业务错误。

短链、用户和用户组管理 Service 的生产权限解析共享数据库中的 `user_group.permissions`。每次需要授权的业务调用按当前用户 `GroupKey` 读取一次并形成权限快照，调用内的权限判断必须使用同一快照；不允许用编译期内置权限替代生产校验，不允许在权限读取失败时放行，也不允许用跨请求缓存延迟数据库撤权生效。静态权限解析器仅用于隔离测试；任一 Service 缺少权限 Resolver 时必须返回错误并拒绝授权，不得降级为静态权限，短链服务同时通过注入的 logger 记录装配错误。

### SQLC 查询层

职责：

- 承载 SQL 查询。
- 由 SQLC 生成类型安全 Go 方法。
- 不写业务判断。

## 5. API 约定

### v0.29.0 域名默认模式（已合并，尚未发布）

[设计](../specs/2026-10-28-v0.29.0-domain-default-redirect-mode-design.md)定义新独立 GET /api/v1/admin/domain/redirect-default?id=...、POST /api/v1/admin/domain/set-redirect-default 和 GET /api/v1/domain/redirect-defaults，均 no-store。模式三值、domain 共享完整版本、当前 DB 身份／双管理权限、锁后授权及事务审计；本人投影按当前创建／域名／模式权限过滤。旧 available／managed／create DTO 及省略 redirectMode=direct 不变。前端独立 coordinator 与三草稿互锁、身份 epoch、自动快照及手动优先已实现。PR #227 已合并为 8af05d60，最终 PR CI #40629796924 与合并 CI #40631422772 各九成功、实际最新审查闭环；尚未正式发布。E2E override 的 127.0.0.2／3 只为真实第二域名提供同一 owned app port 的 loopback 访问，不扩生产 Compose 或外网绑定。唯一终审、root 修复、本地逐候选门禁及原失败见[计划](v0.29.0-plan.md)和[验收](v0.29.0-acceptance.md)，不将原 image 归于后继文档或 merge。

### v0.28.0 用户组默认域名（已合并，未发布）

`00027` 为 builtin user／admin 增加可空 `user_group.default_domain_id`，共享组 `updated_at`；SQLC1.30 标准生成完整模型，旧严格组 DTO／权限请求不增加字段。新增 GET `/api/v1/admin/user-group/domain-default?groupKey=...`、POST `/api/v1/admin/user-group/set-domain-default` 及 GET `/api/v1/domain/group-default`，均 `no-store`。新管理检查当前 DB actor 的双管理权限及目标组候选交集，本人不可用 UUID 必须为 null。默认写先完整精度版本比较，再当前同值 no-op；旧权限同集合仍推进版本。

新旧组写采用 5 秒 domain 共享→当前账号共享→当前 builtin admin 排他→目标组排他，锁后重新授权；删除域名在原事务中 admin 优先清个人／组引用、推进版本和独立默认字段审计。前端双草稿共享版本，身份 epoch 隔离与安全 me 发布；手动／个人／组／全局／有序候选只影响面板初选，旧省略 `domainId` 仍全局。具体严格字段、错误码、事务／HTTP 编码失败差异、测试及交付状态见[设计](../specs/2026-10-27-v0.28.0-group-default-domain-design.md)和[验收](v0.28.0-acceptance.md)。技术栈、原覆盖率阈值和排除不变，无新增权限或依赖。

### v0.27.0 域名排序（已合并，未发布）

v0.27.0 [域名排序设计](../specs/2026-10-27-v0.27.0-domain-order-design.md)／[计划](v0.27.0-plan.md) 的前后端、事务授权修复及完整本地门禁已完成，PR #225 合并为 `8c024b5035226285ea76571c8b6a50ceb2d19440`；最终 `64751e5` 的 PR CI #40486914108 与新合并 CI #40493457478 各九成功，实际 CodeRabbit 覆盖最终且有效意见闭环。各阶段源码、运行时与制品保持独立归属，详见[验收](v0.27.0-acceptance.md)，未正式发布。

### v0.26.0 个人默认域名（已合并，未发布）

本人 GET /api/v1/user/domain-preference 与 POST /api/v1/user/domain-preference/update 使用独立表／版本，Cookie 本人归属及当前数据库授权交集；域名删除同事务清偏好／推进版本，前端身份 epoch 与明确选择优先，保留旧语言主题与创建省略语义。本地独立终审及有效修复、最终 PR #224 与新合并 60b36fec 的九项 CI、真实 CodeRabbit 均已闭环；各阶段制品和运行时独立，未正式发布。完整契约见[设计](../specs/2026-10-27-v0.26.0-personal-default-domain-design.md)，证据见[验收](v0.26.0-acceptance.md)。

### v0.25.0 操作审计导出

新增 `GET /api/v1/admin/audit/export`，仅接受 days 或成对 startDate／endDate 及 actorId／resourceType／action；拒绝分页、未知、重复和空参数，日期沿用最长 90 天 UTC。`AuditExportPort` 独立于列表端口，复用 insightService；5 秒只读 repeatable-read 内重查有效账号、`admin:access`、`audit:read`、`audit:export` 和数据库时间／180 天保留截止。MATERIALIZED 候选先校验 1000 行及原文 8 MiB（完整 changed_fields JSON 计入），通过后才回读；最终编码另限精确 UTF-8 8 MiB，不 count 全表或返回部分文件。

成功 `{fileName,contentType,content}`，文件名 `moeurl-audit-{startDate}-{endDate}.csv`、MIME `text/csv;charset=utf-8`，BOM／CRLF、固定 11 列、完整十进制 bigint、UTC RFC3339Nano、JSON 数组与公式中和。业务码 100001／120001／100002，基础设施 500／900000，响应 no-store。共享 `csv_export.go` 保持 visits 的 200120。`00024_audit_export_permission.sql` 仅补 builtin admin 缺失授权、已有权限不改 updated_at；Down 只撤销本次追加且未被独立编辑部分，不跟踪 INSERT 或删除业务／审计数据。

审计页使用已加载日期和已应用三筛选，第二页仍导出全量；三种草稿、刷新／失败禁用。身份、同步 cache 授权、父级 contextRevision 和卸载抑制旧结果；120001／401／403 复用全局授权恢复，100002 提示缩小范围。双语和原生 URL／节点清理复用既有工具。详细字段及验证状态见[设计](../specs/2026-10-27-v0.25.0-audit-export-design.md)与[验收](v0.25.0-acceptance.md)。

### v0.24.0 匿名访问记录导出

新增 `GET /api/v1/short-link/visits/export` 和 `GET /api/v1/admin/short-link/visits/export`。仅 id、days 或成对起止日期、deviceType、countryCode；规范非零 UUID、最多 90 个 UTC 日、拒绝分页及重复／未知／显式空值。独立 `short_link:export_visits` 与 read_visits、个人 read_own／owner 或 admin:access／read_all 取交集；同一 5 秒只读 repeatable-read 快照重新检查数据库有效账号、组授权、时间和未删除短链。

最多 1000 行，MATERIALIZED 候选至多 1001 条 ID／排序／bigint 文本长度；原始可变长文本与最终 UTF-8 CSV 分别限 8 MiB，超预算只返回哨兵，不拉取完整文本或返回部分文件。成功 `{fileName,contentType,content}`、固定 `text/csv;charset=utf-8` 与 `moeurl-visits-{id}-{startDate}-{endDate}.csv`；BOM／CRLF、固定 11 列机器字段、UTC RFC3339Nano、空单元格及公式中和。业务码 100001／120001／200104／200120，基础设施 500／900000，响应 no-store，日志仅安全类别／类型和 request_id。无目标、账号、原始 IP／UA／完整 Referer 或秘密。完整字段见[设计](../specs/2026-10-26-v0.24.0-visit-record-export-design.md)。

`00023_visit_export_permission.sql` 仅补内置 user／admin 缺失授权，已有权限不改 updated_at；按 UPDATE 修订跟踪，Down 保留既有、迁移后新增组和移除再重授予的权限，不删除事件。默认及 standard 包含，guest／basic／restricted 不包含。SQLC 1.30.0 与权限 fixture 仍只经标准入口生成，保持原业务与前端四项 100% 阈值。记录区域仅导出已加载实际范围／已应用筛选；分页不限制文件，未应用草稿、刷新、失败或迟到上下文禁止下载。

### v0.23.0 批量标签整理

`POST /api/v1/short-link/batch-tags` 与 `POST /api/v1/admin/short-link/batch-tags` 只接受严格单一 JSON：`items:[{id,expectedUpdatedAt}]`、`operation:add|remove|replace`、显式 `tags` 数组。1–100 条互异规范非零 UUID，版本为完整非零 RFC3339Nano。add／remove 输入 1–10 个，replace 0–10 个；裁剪后的每个标签 1–32 个 Unicode 字符，无重复、控制字符或无效 UTF-8，结果任一超过 10 个则整批拒绝。成功 `{changedCount,unchangedCount}` 合计请求数。

入口与 5 秒 `WithAuditTx` 内重查当前账号和数据库权限；个人要求 update_own + set_metadata + owner，后台要求 admin:access + update_all + set_metadata。锁序为用户共享锁 → 当前组共享锁 → UUID 排序短链更新锁，全量预检后只写 tags 与严格递增 updated_at；no-op 不写版本或审计。非法输入 100001、无权 120001、缺失／归属 200104、版本 200116、结果超量 200119，基础设施 HTTP 500／900000；响应 no-store，日志仅安全类别／类型和 request_id。

个人私有列表增加完整 `updatedAt`，不得经 JavaScript Date 截断后提交；公开 Preview 不返回版本，其他个人 DTO 未赋值时省略。前端共享 Vuetify 确认框，冻结快照、清空警示、草稿与确认、账号轮次、成功失效五类缓存，冲突后必须成功读到新列表才能重开；无新依赖、migration 或权限。新服务／Handler 与前端逻辑纳入原 100% 门禁；独立 Compose 浏览器覆盖个人与后台、跨用户拒绝、筛选和 390 像素实际滚动。契约及分阶段证据见[设计](../specs/2026-10-26-v0.23.0-batch-tags-design.md)与[验收](v0.23.0-acceptance.md)。

### v0.22.0 批量短链归属转移

`POST /api/v1/admin/short-link/batch-transfer` 使用严格单一 JSON：`items:[{id,expectedUpdatedAt}]` 和 `newOwnerUsername`，1–100 条不同规范非零 UUID 及非零 RFC3339Nano 版本。复用 `admin:access`、`short_link:update_all` 和 5 秒 `WithAuditTx`，用户 UUID → 当前组 → 短链 UUID 的锁序，全量数量及版本预检通过后才写入。任一冲突／缺失／审计故障整批回滚；同 owner 不写版本或审计。仅改变 owner_id 和单调 updated_at，无 migration／新权限。成功 `{transferredCount,unchangedCount}` 合计请求数，错误码沿用单条转移；严格媒体类型、no-store、安全诊断，详见[设计](../specs/2026-10-25-v0.22.0-batch-ownership-design.md)与[实际验收](v0.22.0-acceptance.md)。

### v0.21.0 短链清单导出

新增 `GET /api/v1/short-link/export` 与 `GET /api/v1/admin/short-link/export`，只接受 `status`、`q`、`tag`。叠加 `short_link:export` 及对应读取权限，同条 SELECT 快照重查账号／组授权与 owner_id，不逐页拼接或聚合访问事件。5 秒期限；MATERIALIZED 候选集最多保留 1001 条 ID／排序／原始文本字节数元数据，同语句先检查超过 1000 条或累计原始可变长文本超过 8 MiB，超限只返回空的 limit 哨兵，通过后才读取完整字段。读取预算覆盖原域名、短码、目标 URL、标题、tag 元素、状态、模式及所属用户名，求和前转 bigint；最终 CSV 另有精确 UTF-8 8 MiB 预算，任一超限整体返回 `200118`。少数经规范化缩小的集合也可能被读取预算拒绝，不改变既有 URL 写入限制。成功为固定文件名和 MIME 的 JSON 下载描述，BOM／CRLF／CSV 转义／公式中和；包含原域名短链 URL、目标及管理配置，不包含秘密和原始事件，详见 [设计](../specs/2026-10-24-v0.21.0-link-list-export-design.md)。

### v0.20.0 短链归属转移

新增 `POST /api/v1/admin/short-link/transfer`，严格请求字段为 `id`、`newOwnerUsername` 和 `expectedUpdatedAt`，成功返回 `{id, ownerId, updatedAt}`。管理列表新增完整精度 `updatedAt`。要求 `admin:access` 与 `short_link:update_all`，5 秒事务中按 UUID 锁定 actor／接收用户，再锁操作者组并重查数据库授权，最后锁短链校验版本。只更新 owner_id 和单调版本，与既有审计原子提交；同 owner no-op。200116 为版本冲突，200117 为接收账号不可用；缺失沿用 200104，参数与权限沿用 100001／120001。无新表／migration／权限，详细契约见 [设计](../specs/2026-10-23-v0.20.0-link-ownership-design.md)。

### v0.19.0 用户组成员迁移

新增 `POST /api/v1/admin/user/change-group`，请求为 `id`、`groupKey`（user／admin）及 `expectedUpdatedAt`，成功返回 `data.user`。沿用管理权限边界，事务内锁定并重查当前操作者和目标；保护 builtin／自身，同组 no-op，真实改组撤销目标全部旧会话并与 group_id 审计原子提交。用户列表／修改结果时间改为 RFC3339Nano，保留数据库版本精度。300105 表示用户版本冲突，300106 表示不允许改自己的组；300104 仍为账号偏好冲突。只接受单个 JSON 对象及已知字段，不新增表、migration 或依赖，具体见 [设计](../specs/2026-10-23-v0.19.0-user-group-membership-design.md)。

### 路径规范

API 使用 `/api/v1` 前缀：

```text
/api/v1/init/status
/api/v1/init/setup
/api/v1/auth/login
/api/v1/auth/logout
/api/v1/auth/me
/api/v1/auth/password/status
/api/v1/auth/password/change
/api/v1/auth/methods
/api/v1/auth/oidc/{providerKey}/start
/api/v1/auth/oidc/{providerKey}/callback
/api/v1/system/public-config
/api/v1/short-link/create
/api/v1/short-link/overview
/api/v1/short-link/list
/api/v1/short-link/export
/api/v1/short-link/update
/api/v1/short-link/delete
/api/v1/short-link/batch
/api/v1/short-link/statistics
/api/v1/short-link/statistics/export
/api/v1/user/preferences
/api/v1/user/preferences/update
/api/v1/admin/short-link/list
/api/v1/admin/short-link/export
/api/v1/admin/short-link/update
/api/v1/admin/short-link/delete
/api/v1/admin/short-link/batch
/api/v1/admin/short-link/transfer
/api/v1/admin/short-link/batch-transfer
/api/v1/short-link/batch-tags
/api/v1/admin/short-link/batch-tags
/api/v1/admin/short-link/statistics
/api/v1/admin/short-link/statistics/export
/api/v1/admin/user-group/list
/api/v1/admin/user-group/update-permissions
/api/v1/admin/oidc/provider/list
/api/v1/admin/oidc/provider/create
/api/v1/admin/oidc/provider/update
/api/v1/admin/oidc/provider/delete
/api/v1/admin/system/settings
/api/v1/admin/system/settings/update
```

公开预览的规范入口为 `/go/{slug}/preview`；旧的 `/api/v1/public/short-link/preview` 仅保留为兼容入口并已弃用。

`GET /api/v1/short-link/overview` 返回当前用户拥有且未软删除短链的总数、启用数、总访问量和今日访问量。该接口使用 `short_link:read_own`，管理员调用时同样只返回个人数据；全站概览应使用后续独立的管理员接口。

短链访问路由不使用 API 前缀：

```text
/{slug}
/go/{slug}
/go/{slug}/preview
/go/{slug}/unlock
/go/{slug}/continue
```

固定前端路由、公开解锁与继续路由和 API 路由必须优先于短码路由。`/go/{slug}` 用于中间页、密码页和确认页 App Shell，`/go/{slug}/unlock` 用密码换取路径作用域授权，`/go/{slug}/continue` 在重新检查短链状态、过期时间、跳转模式和短期授权后写出最终目标跳转。Continue 的未知基础设施错误重定向到 `/go/{slug}?reason=continue-failed`，页面重新读取最小预览并等待手动重试；Open 和 Preview 的基础设施错误仍按原约定返回 HTTP 500。Vite 开发服务器只将 `/go/{slug}/preview`、`/go/{slug}/unlock` 和 `/go/{slug}/continue` 代理到后端，不能代理 `/go/{slug}` App Shell。

### API 风格

后端 API 使用语义化路径，业务动作通过路径表达，只使用 `GET` 和 `POST` 方法：

- `GET` 用于读取状态和列表。
- `POST` 用于创建、更新、删除、登录、退出和初始化等动作。
- 不使用 `PUT`、`PATCH`、`DELETE` 表达业务动作。

### JSON 响应格式

成功响应：

```json
{
  "code": 0,
  "message": "OK",
  "data": {},
  "meta": {}
}
```

业务失败响应：

```json
{
  "code": 200104,
  "message": "短链不存在",
  "data": null,
  "meta": {}
}
```

`message` 可以根据当前语言返回本地化文案。`code` 必须是稳定数字码，供前端判断。

### HTTP 状态码

- `200 OK`：应用层正常处理的业务成功和业务失败。
- `200 OK + code=120001`：`guest` 或登录用户在应用层权限判断中权限不足。
- `401 Unauthorized`：需要有效登录态但未提供、Cookie 无效或会话失效，用于前端自动跳转登录。
- `403 Forbidden`：已登录用户登录态有效，但基础访问控制失败。
- `500 Internal Server Error`：未进入应用层或未预期服务器错误。

除 `401`、`403` 和基础设施级 `500` 外，不通过 HTTP 状态码表达业务错误。

未登录访问者默认映射为内置 `guest` 身份。允许匿名进入应用层的接口应完成 `guest` 权限判断，并通过统一数字 `code` 表达权限不足。

### 错误码范围

| 范围 | 含义 |
| --- | --- |
| `0` | 成功。 |
| `100000`-`109999` | 通用请求、参数和校验错误。 |
| `110000`-`119999` | 认证和会话错误。 |
| `120000`-`129999` | 权限错误。 |
| `200000`-`299999` | 短链错误；域名管理业务错误仅使用 `210101`-`210105`。 |
| `300000`-`399999` | 用户错误。 |
| `900000`-`999999` | 系统和初始化错误。 |

v0.10.0 扩展既有短链 create、own/admin update、list 和 statistics 契约，不新增路由。创建接受可选 `maxVisits`，更新接受可选 `visitLimit`（`limited` + 整数或 `unlimited`）。管理响应统一返回 `maxVisits`、`visitsUsed`、`visitsRemaining`、`exhausted`，前端共享严格 Schema 校验其一致性。公开 Preview 不返回额度字段，Preview/Unlock 耗尽返回 HTTP `200` + `200115`，公开跳转使用 `reason=exhausted`。非法额度输入沿用 `100001`，缺少能力沿用 `120001`。

v0.14.0 的个人／管理员 statistics 支持 `days=7|30|90`（省略默认 7），或成对的 `startDate`、`endDate`。日期严格为 `YYYY-MM-DD`，按 UTC 包含首尾两天，最多 90 天且不包含未来日期；混用、缺项、重复参数和显式空值返回 `100001`。响应新增实际 `range` 与 `stats.rangeVisitCount`，趋势和来源／设备／国家维度使用该范围；全生命周期总量、今日量和最近访问时间仍保持概览含义。今日量按 UTC 日历计算。默认维度由全生命周期变为近 7 天，调用方应读取实际范围；既有列表和概览接口未改动。完整契约见 [日期范围设计](../specs/2026-10-15-v0.14.0-analytics-date-range-design.md)。

v0.15.0 增加 `user_preference`，按当前 Cookie 身份读取和更新语言／主题。读取未保存用户返回三个 null 字段；更新必须完整提供 `language`、`theme` 和 `expectedUpdatedAt`，字段可空，拒绝缺项、未知字段和尾随 JSON。`expectedUpdatedAt=null` 仅首次创建，其余版本精确比较；冲突返回 `300104`，输入／无权／基础设施沿用 `100001`／`120001`／`900000`，两端点 no-store。不存在管理员代改接口或新增权限，具体见 [账号偏好设计](../specs/2026-10-16-v0.15.0-account-preferences-design.md)。

v0.16.0 的 own／admin statistics/export 复用严格日期与统计读取逻辑，再叠加 `short_link:export_statistics`。成功返回 JSON 下载描述 `{fileName, contentType, content}`，MIME 固定 `text/csv;charset=utf-8`；失败仍用既有业务 envelope，响应 no-store。CSV 使用 BOM、CRLF、固定四列及公式注入保护，只有现有匿名聚合和公开短链 URL，不导出目标地址或原始事件。具体契约见 [导出设计](../specs/2026-10-16-v0.16.0-analytics-export-design.md)。

v0.17.0 批量管理新增个人／后台 `POST short-link/batch`，要求 `application/json` 媒体类型（允许合法参数），严格接受 1–100 个不同的非零 UUID 和 `enable`／`disable`／`delete` 动作，成功返回 `affectedCount`。缺失、错误或非 JSON 媒体类型在调用业务服务前返回 `100001`，防止同站跨源简单请求借登录 Cookie 执行批量写入。沿用现有写权限，单条 SQL 重查账号与数据库授权、按 UUID 锁定全部目标后检查数量，只有全部可操作才写入；无 schema 或权限迁移。状态赋值与软删除不改变其他访问条件、额度或元数据，详细契约见 [批量管理设计](../specs/2026-10-16-v0.17.0-bulk-link-management-design.md)。

v0.18.0 的只读 API 为 `GET /api/v1/admin/dashboard`、`GET /api/v1/{admin/}short-link/visits`、`GET /api/v1/admin/audit/list`。日期沿用上述 UTC 契约，分页默认 25、范围 1–100，cursor 最大 512 字节；拒绝未知、重复和显式空值，排序唯一且有界。仪表盘／审计分别要求 `admin:access` 加 `statistics:read_all`／`audit:read`；访问明细再叠加 `short_link:read_visits` 与原归属权限。审计 bigint ID 使用十进制字符串，UTC 时间不损失精度。所有响应 no-store，具体 DTO 见 [设计](../specs/2026-10-22-v0.18.0-analytics-audit-design.md)。

## 6. 数据库约定

### 命名规则

- 表名使用单数蛇形命名，例如 `app_user`、`short_link`。
- 字段使用蛇形命名，例如 `created_at`、`deleted_at`。
- 主键统一使用 `id`。
- 时间字段统一使用 `timestamptz`。
- 软删除字段统一使用 `deleted_at`。

### 推荐核心表

v0.0.1 至少包含：

- `app_user`
- `user_group`
- `domain`
- `short_link`
- `system_setting`
- `session`

后续版本可以预留：

- `operation_log`

后续预留表不属于 v0.0.1 必须创建的最小 schema；是否实际创建，取决于对应版本的工程计划。

v0.0.4 创建 `short_link_event` 表，用于持久化已成功写出跳转响应的短链事件，并支撑列表级基础统计。

### v0.0.1 最小 schema 摘要

v0.0.1 的字段级 schema 以 [v0.0.1 工程实施合同](./v0.0.1-implementation-contract.md#4-数据库-schema-合同) 为准。最小表结构必须覆盖：

- `system_setting`：保存站点名称、初始化状态、系统访问域名、默认短链访问域名、默认语言、默认主题、纯文本页脚、Powered by 兼容字段、本地登录策略和统一设置修订行。
- `user_group`：保存 `guest`、`user`、`admin` 用户组及其权限数组。
- `app_user`：保存本地用户、内置 `guest` 用户、主用户组、账号状态和密码哈希。
- `session`：保存加密随机会话 ID、过期时间、最近访问时间和撤销时间。
- `domain`：保存系统访问域名、短链访问域名、用途、启用状态和全局默认标记。
- `short_link`：保存创建者、域名、全系统唯一短码、目标 URL、状态和软删除时间。

关键约束：

- `user_group.key` 唯一。
- `app_user.username` 唯一。
- `domain.host` 唯一。
- `short_link.slug` 全系统唯一。
- `short_link.deleted_at` 用于软删除。
- 软删除后短码仍不释放。

### v0.0.4 schema 扩展摘要

v0.0.4 在 v0.0.1 最小 schema 之外新增：

- `short_link_event`：保存短链访问事件 ID、短链 ID、事件类型和创建时间。v0.0.4 只持久化用于基础统计的成功响应事件，不保存 IP、User-Agent、Referer 或地区信息。

v0.1.0 在 `short_link_event` 追加 `referrer_host`、`device_type` 和 `country_code`。这些字段只保存已规范化的聚合维度；原始 IP、完整 User-Agent 和完整 Referer 不进入数据库。`country_code` 仅在 `MOEURL_ANALYTICS_COUNTRY_HEADER` 配置后读取，部署者必须确保请求头来自可信反向代理。

v0.14.0 复用现有事件表和短链／时间索引，不新增 migration。统计范围转换为 UTC 半开时间区间，SQL 以原始 `created_at` 与类型化边界比较；每日序列最多 90 点并补零，不受数据库 Session 时区影响。区间访问量从每日计数求和，维度在同一日期范围内执行 top 10 与其他桶归并；仍只统计成功跳转事件。

### v0.2.0 schema 扩展摘要

v0.2.0 在 `short_link` 追加：

- `redirect_mode`：`direct` 或 `intermediate`，默认 `direct`。
- `intermediate_delay_seconds`：中间页倒计时，范围 3 至 10 秒，默认 5 秒。
- `expires_at`：可选 `timestamptz`，为空表示不设置固定过期时间。

过期是访问时根据数据库时间判断的动态状态，不复用 `disabled`，也不修改持久化状态。migration 同步为既有内置 `user`、`admin` 用户组追加 v0.2.0 权限，并在回滚时删除这些权限。

### v0.3.0 schema 扩展摘要

v0.3.0 在 `short_link` 追加 `password_hash`、`password_failed_attempts`、`password_window_started_at`、`password_blocked_until` 和 `password_updated_at`；新增 `short_link_access_grant` 保存短期授权令牌哈希。密码原文、密码哈希和授权令牌不得进入公开 API、日志、统计事件或前端状态，授权查询同时检查令牌过期时间和密码更新时间。解锁授权 Cookie 有效期为 15 分钟，必须设置 `HttpOnly` 和 `SameSite=Lax`，生产环境启用 `Secure`，并将 `Path` 限定为 `/go/{slug}`。过期授权清理由 `expires_at` 索引支撑，并由应用后台任务每分钟独立清理，每批最多删除 500 条；`short_link_id` 索引用于短链删除时的级联行定位，清理错误不影响解锁请求。`00006` 以 `NOT VALID` 添加密码失败次数约束，`00007` 在独立 migration 中验证历史数据，避免字段迁移事务扫描全部既有短链。migration 同步为既有内置 `user`、`admin` 用户组追加 `short_link:set_password`，`guest` 保持无权限。

### v0.4.0 schema 扩展摘要

v0.4.0 不新增数据列，只将 `short_link.redirect_mode` 的约束扩展为 `direct`、`intermediate`、`confirmation`。`00008 Up` 使用 `NOT VALID` 替换旧约束，并为内置 `user`、`admin` 用户组追加 `short_link:use_confirmation`；`00009 Up` 是兼容性重试步骤，正常 v8 路径已经由 `00008 Up` 完成约束替换，因此会跳过替换，只有检测到旧约束残留时才补做替换；`00010 Up` 在独立事务中验证新约束。正常回滚由 `00009 Down` 恢复 v8 状态的 `NOT VALID` 约束但不改写数据，随后由 `00008 Down` 将 confirmation 记录降级为 direct、清理 migration 实际新增的权限并恢复、验证旧约束。停在 v9 时可由 `00010 Up` 安全重试验证；停在 v8 时可安全重试 `00009 Up`（正常状态下跳过已完成的替换），再由 `00010 Up` 完成验证。权限跟踪表只移除 migration 实际新增且未被人工修改的权限。

### v0.5.0 权限管理数据约定

v0.5.0 复用 `user_group.permissions` 和 `user_group.updated_at`，不新增 schema 或 Goose migration。SQLC 增加三个内置用户组的稳定列表查询，以及按 `key`、`builtin = true`、`updated_at` 条件更新权限的查询。成功更新产生严格递增的 `updated_at`，并发请求使用旧值时返回零行，由 Service 映射为业务冲突，不能静默覆盖。

权限数组由服务端目录校验并按固定顺序编码。未知项、重复项、非内置用户组和受保护权限归属变化都不得写入数据库。更新查询只允许 `user` 和 `admin`；`guest` 在访客资源归属实现前固定为空权限并保持只读。权限预设不持久化为字段，只用于生成最终权限数组。

### v0.7.0 OIDC schema 扩展摘要

v0.7.0 新增 `oidc_provider`、`external_identity` 和 `oidc_login_attempt`。provider 保存经 Discovery 校验的端点、加密 Client Secret、精确邮箱域名白名单、启用状态、软删除时间和乐观并发时间戳；外部身份以 `(provider_id, subject)` 唯一绑定本地用户；登录尝试只保存 state/nonce 摘要、发起浏览器关联令牌的 `browser_binding_hash` 摘要、加密 PKCE verifier、受控站内返回路径和五分钟过期时间。callback 原子消费登录尝试，仅在一次性浏览器关联校验通过后继续，拒绝跨浏览器回调。

登录尝试通过 `DELETE ... RETURNING` 原子消费，过期记录每分钟执行至多 4 个 500 行批次并在短批次提前结束。首次身份供应在事务内使用 provider 与 subject 派生的 advisory lock，固定创建内置 `user` 组账号，不按邮箱自动连接既有用户。`00012 Down` 仅在不存在 external identity 时删除 OIDC schema；存在绑定时安全失败，避免不可逆丢失登录归属。

### v0.8.0 短链域名扩展摘要

`00013` 新增 `domain_user_group` 关系，并为已有默认短链域名及新初始化域名写入内置 `user`、`admin` 授权；`guest` 不获授权。升级只向原本拥有 `domain:use_default` 的组追加 `domain:use_assigned`，`domain:manage` 固定属于 `admin`。权限撤回跟踪只覆盖迁移实际新增且未被管理员后续改动的权限，Down 保留原有域名及短链。`domain.is_default` 是单一启用全局默认域名的权威来源，`system_setting` 中的地址镜像在相同事务内更新。

管理接口为 `GET /api/v1/admin/domain/list`、`POST /api/v1/admin/domain/{create,update,set-default,delete}`，登录用户的授权候选接口为 `GET /api/v1/domain/available`。创建短链可传 `domainId`；默认和显式选择分别需要对应权限与域名组授权。管理写入用 `expectedUpdatedAt` 进行乐观并发，引用过的域名不能改地址或删除，默认域名不能停用。已有短链的列表、更新和统计 URL 始终来自其保存的域名，不随默认值切换。

短链公开 `/{slug}`、公开预览、路径作用域预览、解锁和继续访问都比较请求的真实 `Host` authority 与关联域名并检查 `enabled`。错误 Host 或域名停用按短链不存在处理，恢复启用后原链接重新生效。代理必须保留外部 Host（含非默认端口），不信任 `X-Forwarded-Host`。该版本不自动管理 DNS、TLS 或现有短链迁移。

### v0.9.0 系统设置扩展摘要

`00014` 在既有 `system_setting` 中补齐 `site.footer_text`、`site.show_powered_by`、`auth.local_login_enabled` 和 `site.settings_revision` 默认值，并把受保护权限 `system:manage` 加入内置 `admin`。设置值继续使用 JSONB；`site.settings_revision.updated_at` 是管理页面完整草稿的统一乐观并发版本，单次更新在同一事务内写入全部可编辑键并推进统一时间戳。Down 保留设置键和管理员选择，只撤回 migration 实际新增且未被后续修改的权限；旧 App 不会消费保留的本地登录策略，回退必须按运维手册单独验收登录入口。v0.11.0 起页脚品牌署名固定展示，旧 `site.show_powered_by` 存储及 JSON 字段保留兼容，但服务端读取和写入都规范为 `true`，前端管理页不再提供关闭入口。

公开接口 `GET /api/v1/system/public-config` 只返回站点名称、默认语言、默认主题、页脚文本和固定为 `true` 的 Powered by 兼容字段。管理接口 `GET /api/v1/admin/system/settings` 与 `POST /api/v1/admin/system/settings/update` 同时要求 `admin:access` 和 `system:manage`；更新本地登录策略时先锁定策略行，并与 OIDC Provider 更新、停用和删除共享最终登录入口检查。本地登录关闭不撤销已有 Session，也不删除本地账号或密码；`GET /api/v1/auth/methods` 返回持久化后的真实状态。密码登录先受全局并发槽位和统一操作超时保护，再读取本地登录策略；策略关闭时在创建事务和执行 Argon2id 校验前拒绝。

### v0.11.0 标题与标签

`00016_short_link_metadata.sql` 为短链增加有界纯文本 `title` 和 `text[] tags`，默认空。标签用 GIN 索引支持精确包含过滤；不引入全局标签实体。create、own/admin update 接受可选 `metadata: {title, tags}`，省略保留、对象整体替换；管理响应返回顶层 `title`、`tags`，公开 Preview 和访问事件不返回。写入同时要求现有操作权限和 `short_link:set_metadata`。

own/admin list 的 `q` 匹配短码、目标地址、标题和标签的文字子串（最多 200 个 Unicode 字符），`tag` 区分大小写精确匹配一个标签（最多 32 个字符），与状态取交集；列表和计数共享相同条件。完整边界见 [设计](../specs/2026-10-13-v0.11.0-link-metadata-design.md)。Down 删除标题与标签，权限仅撤销本次迁移追加且未独立修改的授权；必须先备份。

### v0.10.0 访问次数额度

`00015_short_link_max_visits.sql` 添加 nullable `max_visits bigint` 与非空 `visits_used bigint default 0`。数据库约束限定 32 位正整数上限和非负用量，无限额用量必须为 0。允许降低上限后用量大于上限，剩余量派生为 `max(0, max_visits - visits_used)`；耗尽不修改 `status`。更新已有有限额保留用量，清除或重新启用重建周期；既有短链无限额且历史事件不回填。

有限额最终跳转使用最多 5 秒的事务，锁定短链行和共享锁域名行后通过第二条查询重读，重新验证 Host、状态、过期、模式和密码授权，再条件领取并提交。领取不推进 `updated_at`，也不退款；`302` 响应头可能在正文错误之前送达。默认无限额保持原只读路径和访问快照语义。异步 `redirect_response_sent` 统计仍独立且允许丢失。Down 删除额度数据，回滚影响必须由运维先确认。

### 短码规则

- v0.0.1 默认生成 6 位随机短码。
- 短码只允许小写字母和数字：`[a-z0-9]`。
- 系统生成、保存和展示的短码都使用小写。
- v0.12.0 创建接受可选 `customSlug`；省略或 `null` 保持随机生成，显式空字符串非法。先校验原始值为 3–32 位 ASCII 字母数字，再转小写，不去空格、不接受 Unicode 相似字。
- 短码唯一性、保留路径校验和访问查找都基于归一化后的小写值。

指定短码要求 `short_link:custom_slug`，创建事务在用户组共享锁下重查权限，和域名授权使用同一查询。指定值仅插入一次，slug 唯一约束冲突为 `200101`，保留路径为 `200102`，格式错误为 `100001`，缺权限为 `120001`；其他数据库错误不能伪装成占用或触发随机重试。短码跨域名唯一，软删除仍占用；不提供可用性探测、改码或复用。固定入口保留集合与完整契约见 [设计](../specs/2026-10-15-v0.12.0-custom-slugs-design.md)。

`00017_custom_slug_permission.sql` 只补权限及回滚追踪，不修改 `short_link.slug` 类型或约束。Down 仅撤销 migration 追加且之后未独立变更的授权，保留后来新增组的授权与全部短链数据；旧 App 可继续解析已保存的自定义短码。

### v0.15.0 账号偏好

`00018_user_preference.sql` 新增 `user_preference` 表，以 `user_id` 为外键主键、删除级联；`language`、`theme` 使用可空枚举约束，`updated_at` 为严格递增的并发版本。migration `00018` 不回填旧用户、不改动其资料修订时间；Down 删除账号偏好表，用户与会话不受影响，已保存偏好会丢失。

### v0.16.0 统计导出权限

`00019_analytics_export_permission.sql` 仅为内置 `user`／`admin` 追加缺失的 `short_link:export_statistics`，沿用 UPDATE 编辑追踪和修订号保护；Down 只撤销本次迁移追加且未再独立编辑的授权，不删除统计或短链数据。CSV 复用现有有界聚合查询，不新增统计表、索引或采集字段。

### 迁移规则

`00025_user_domain_preference.sql` 新增独立 `user_domain_preference`（账号主键级联删除、可空受保护域名引用及单调版本），无旧账号回填。域名删除在原事务先清偏好／推进版本再删除，保存共享同一域名锁并重查当前用户主组授权；独立本人 API 不修改 `user_preference` 或旧创建省略语义。Down 仅删除新表，个人域名偏好会丢失；镜像回退可以保留新表，但旧应用不会清理偏好外键，会拒绝删除被偏好引用的域名；不能当作完全兼容，恢复核查见[备份与恢复](../deployment/backup-and-restore.md)及[升级与回退](../deployment/upgrade-and-recovery.md)。

v0.18.0 的 `00020_insights.sql` 增加可空 browser／OS 类别、全局成功事件时间与未删除链接创建索引，以及三项真实权限和 UPDATE 编辑追踪；不回填虚构类别、不删除历史事件。`00021_audit.sql` 增加无业务级联外键的 `audit_log`、keyset／保留索引和审计白名单触发器。应用写入必须显式启用事务局部 actor 上下文，任何审计写入错误使业务一起回滚；no-op、访问额度领取、失败计数和偏好不产生审计噪音。

审计读取应用滚动 180 天截止时间，每小时清理最多 4×500 条，周期 10 秒且退出可取消。`00021 Down` 先阻止并发审计写入，再检查日志；非空时安全失败，空表可回滚／再次 Up。支持的应用回退保留兼容 schema，不提供在线清空审计的绕过步骤；备份保护和部署验收见 [升级与回退](../deployment/upgrade-and-recovery.md)。

- 每个 schema 变更都必须通过 Goose migration。
- migration 文件放在 `migrations/`。
- 查询 SQL 放在 `queries/`。
- 不允许手工修改线上数据库结构而不补 migration。

## 7. 权限约定

权限标识使用稳定字符串：

```text
short_link:create
short_link:read_own
short_link:update_own
short_link:delete_own
short_link:read_all
short_link:update_all
short_link:delete_all
domain:use_default
domain:use_assigned
domain:manage
system:manage
short_link:use_intermediate
short_link:use_confirmation
short_link:set_expiration
short_link:set_password
short_link:set_max_visits
short_link:set_metadata
short_link:custom_slug
short_link:export
short_link:export_visits
admin:access
```

权限判断必须同时覆盖：

- 前端页面展示。
- 后端 API 操作。
- 管理入口访问。

前端隐藏或置灰只用于体验，后端权限判断才是安全边界。

v0.5.0 将 `admin:access`、`short_link:read_all`、`short_link:update_all`、`short_link:delete_all` 设为权限配置写入的受保护集合；v0.8.0 增加 `domain:manage`，v0.9.0 增加 `system:manage`。这些权限必须属于 `admin`，`guest` 和 `user` 必须不拥有。该保护不替代业务授权；后台操作仍必须解析当前数据库权限快照并检查所需权限。

用户组权限管理写入必须使用乐观并发。权限更新成功后，前端刷新用户组查询和 `auth/me`；后端 Service 对后续业务请求直接读取数据库，不以刷新前端缓存作为安全保障。

### Cookie Session 安全规范

v0.13.0 新增 `GET /api/v1/auth/password/status`（`canChangePassword`）和 `POST /api/v1/auth/password/change`（当前密码、新密码，成功 `changed=true`）。接口只能作用于有效 Session 所属的启用非 guest 账号，纯 OIDC 账号不建立本地密码。两接口位于独立 no-store API 路由组，由服务直接验证 Cookie，不重复经过 CurrentUserMiddleware。修改成功在单事务中更新哈希、清除共享失败状态和撤销全部旧 Session；清除 Cookie 后重新登录。当前密码错误沿用 `110101`，限流 `110103`，无可修改凭据 `110105`；无效会话 HTTP 401，其余预期错误 HTTP 200。新密码为 8–128 个 Unicode 字符，原值处理；媒体类型、未知字段及额外 JSON 值均校验。锁序、并发和敏感数据边界见 [设计](../specs/2026-10-15-v0.13.0-password-change-design.md)。

- Cookie 名称：`moeurl_session`。
- Cookie 必须设置 `HttpOnly`。
- Cookie `SameSite` 使用 `Lax`。
- 生产环境必须设置 `Secure`。
- Cookie Path 使用 `/`。
- 登录成功后生成新的加密随机 session ID。
- 单个 Auth Service 使用容量为 8 的进程内登录事务准入槽位，并使用独立的容量为 2 的密码验证槽位；事务准入满额时不打开数据库事务，密码验证满额时不调用 Argon2id 校验器，两者均立即返回登录限流错误。
- 退出登录必须撤销服务端 session 并清理 Cookie。
- 每次授权操作必须重新检查用户状态和权限。
- 用户被禁用后，不得继续执行授权操作。
- v0.0.1 不要求单独实现 CSRF Token；默认依赖 `SameSite=Lax` 和 JSON API 边界，后续如开放跨站嵌入或第三方表单再补充 CSRF 机制。

OIDC start 和 callback 分别使用独立的进程内有界并发槽位。state、nonce 和 PKCE verifier 使用密码学安全随机源；state 仅以 SHA-256 摘要持久化且单次消费，nonce 在已验证 ID Token 后常量时间比较。外部身份登录成功后复用同一 `moeurl_session` Cookie、用户禁用检查和数据库权限解析。

本地登录策略由 `auth.local_login_enabled` 持久化。关闭本地登录要求事务内至少存在一个未删除、已启用、运行配置完整且 Client Secret 可用原始部署密钥解密的 OIDC Provider；不在持锁事务中执行 Discovery 网络请求。Provider 变更与设置更新使用同一策略行锁，防止并发移除最后登录入口；应用启动时再次校验该不变量。关闭开关只影响后续本地密码登录，不撤销现有 Session，不影响 Setup、Me、Logout 或 OIDC 登录。

## 8. 前端结构约定

前端使用轻量 Feature-Sliced Design 思路：

```text
web/src/
├─ app/
├─ pages/
├─ widgets/
├─ features/
├─ entities/
└─ shared/
```

目录职责：

- `app/`：应用启动、路由、全局 Provider、Vuetify、i18n 和 Query Client。
- `pages/`：路由页面，例如首页、登录页、我的短链页、管理页。
- `widgets/`：页面级组合组件，例如顶部导航、短链创建面板、短链列表。
- `features/`：用户操作能力，例如登录、创建短链、切换主题、切换语言。
- `entities/`：领域实体 UI 和类型，例如用户、短链、域名。
- `shared/`：通用 API 客户端、工具函数、基础组件和样式。

## 9. 前端数据约定

### API 客户端

前端应有统一 API 客户端，负责：

- 请求基础路径。
- JSON 编解码。
- 错误格式解析。
- 会话 Cookie 携带。

### 状态划分

- Pinia 保存当前用户、权限、语言、主题等客户端状态。
- TanStack Query 保存服务端查询结果和缓存。
- 表单局部状态留在组件或 vee-validate 中。

## 10. UI 和主题约定

UI 使用 Vuetify 4，并建立 MoeURL 自定义主题。

2026-10-14 视觉更新以 `app/vuetify.ts` 的浅深色 token 和 `app/theme.css` 的公共样式统一页面、控件与动效。应用只保留一个参与页面弹性布局的页脚；控制台固定侧栏不占用工作区页脚宽度。浏览器回归覆盖双语、深浅色、长站名和页脚、窄屏大数指标、导航上部创建入口、Escape 焦点恢复及减少动态效果，详见 [视觉规范](../specs/2026-10-14-ui-refresh-design.md) 和 [本地验收](2026-10-14-ui-refresh-acceptance.md)。

2026-10-15 列表调整使用 Vuetify `v-table` 展示短链、用户和最近短链，`v-list` 展示域名与 OIDC 提供商选择器，行操作使用 `v-menu`。表格保留服务端筛选与分页，窄屏只在表格容器内横向滚动，不增加当前页排序或重复分页。页脚仅 `V` 开头的构建版本文字链接到源码，`Powered by MoeURL` 保持普通文字。范围与验证见 [实施计划](2026-10-15-standard-lists-plan.md)。

当前配色以 [鸢尾蓝与薄荷青](../specs/2026-10-15-color-refresh-design.md) 为准，替代此前雾蓝石墨的色值；布局与动效保持既有规范。主色、辅助色、装饰色与语义色集中定义于 Vuetify，浅深色分别验证文字与操作对比度，PWA 默认色同步更新。验证见 [本地验收](2026-10-15-color-refresh-acceptance.md)。

应用级操作反馈由 `vue-sonner` 的单一 Toast 容器承载，可堆叠、自动消失且可单独关闭；成功、失败、冲突和表单校验摘要使用同一入口。字段错误与持久加载／重试状态保留在页面。显示文案按稳定业务码本地化，未知错误使用友好回退，不直接渲染 schema 或网络异常详情，详见 [主题与多语言](../specs/themes-and-i18n.md#操作反馈)。

主题方向：

- 接近 Material Design 3。
- 圆角柔和。
- 支持浅色和深色。
- 首页和状态页更有产品感。
- 管理页保持清晰，不做传统后台模板感。

v0.0.1 应至少定义：

- 主色。
- 辅助色。
- 背景色。
- 错误色。
- 浅色主题。
- 深色主题。
- 跟随系统模式。

默认主题应采用 Material Design 3 风格。v0.0.1 可以先写死 MoeURL 默认主题，不要求提供后台主题配置。

可验证要求：

- Vuetify 初始化配置中存在 MoeURL 自定义主题，不直接裸用 Vuetify 默认主题。
- 浅色和深色主题都定义主色、辅助色、背景色和错误色。
- 主题模式切换覆盖跟随系统、浅色模式和深色模式。
- 首页、登录页、我的短链页和短链状态页在浅色和深色模式下保持可读。

## 11. PWA 约定

前端从 v0.0.1 开始支持 PWA 基础能力。

阶段要求：

- 前端工程初始化阶段建立 `manifest`、图标、主题色和基础注册入口。
- UI 收尾阶段验证安装体验、移动端启动显示和静态资源缓存。

缓存策略：

- v0.0.1 只缓存 App Shell 和静态资源。
- 不缓存登录态 API、短链业务数据和权限相关响应。
- `/api/v1` 下经过身份解析的业务响应统一设置 `Cache-Control: no-store`；静态页面和资源不继承该响应头。
- Service Worker 更新后应能让用户获得新版本资源。

可验证要求：

- 浏览器可以识别 Web App Manifest。
- Manifest 包含应用名称、图标、启动 URL、显示模式和主题色。
- Service Worker 注册成功。
- Service Worker 不缓存 `/api/v1/*` 响应和短链跳转业务响应。
- 构建产物中的 App Shell 和静态资源可以按策略缓存。

## 12. 测试约定

### 后端测试

后端测试分为：

- 单元测试：纯业务函数，例如 URL 校验、短码生成、权限判断。
- 集成测试：数据库迁移、SQLC 查询、初始化流程、短链创建和访问。

推荐命令：

```bash
go test ./...
```

覆盖率门禁：

```bash
node --test scripts/go-coverage-threshold.test.mjs
go test -p=1 -count=1 -coverprofile="$PWD/coverage.out" ./internal/auth ./internal/db ./internal/domain ./internal/event ./internal/http ./internal/insights ./internal/loginpolicy ./internal/middleware ./internal/oidc ./internal/permission ./internal/shortlink ./internal/system ./internal/user ./internal/usergroup
node scripts/go-coverage-threshold.mjs "$PWD/coverage.out" 100 --include-from=scripts/go-coverage-targets.txt --exclude-blocks-from=scripts/go-coverage-excluded-blocks.txt
```

后端覆盖率门禁覆盖 `scripts/go-coverage-targets.txt` 中列出的业务源码文件，必须达到 100%。`scripts/go-coverage-excluded-blocks.txt` 只允许精确列出不可稳定触发或由数据模型保证不可达的代码块，例如事务中途基础设施失败、静态类型值的 JSON 编码失败。随机数失败、短码冲突重试和耗尽已有受控测试，不再排除。门禁必须拒绝未匹配的排除项，以及命中已执行代码块的排除项，避免旧坐标或多余豁免掩盖测试回退。数据库集成、进程入口和框架胶水仍通过 `go test ./...` 验证，但不作为业务源码覆盖率分母。

数据库集成测试优先使用 Testcontainers，并在同一 Go 测试进程内复用一个 PostgreSQL 容器。每个测试必须创建并在清理阶段删除独立数据库，不能复用业务数据。当前本机 Docker 不可用时，测试基础设施允许回退到本地 PostgreSQL 管理库，默认地址为 `postgres://postgres:postgres@127.0.0.1:5433/postgres?sslmode=disable`；也可通过 `MOEURL_TEST_POSTGRES_ADMIN_URL` 覆盖。需要强制验证 Docker 路径时设置 `MOEURL_TEST_REQUIRE_DOCKER=1`，Docker daemon 不可用必须直接使测试失败，不得回退。

CI 必须设置 `MOEURL_TEST_REQUIRE_DOCKER=1`。全仓普通测试执行 `go test -p=2 -count=1 ./...`，race 执行 `go test -race -p=2 -count=1 ./...`，覆盖率保持上述 `-p=1`；限制的是包级并行度，不跳过包、用例或并发行为断言，避免同时启动过多容器导致有界 Docker 探测超时。

数据库测试使用 `docker version --format '{{.Server.Version}}'` 探测服务端，避免依赖较重的 `info` 接口及其格式化输出的失败退出行为；探测使用独立的 30 秒超时，容器启动仍为 60 秒。探测失败在要求 Docker 的 CI 中必须直接失败，不能跳过测试或回退本地数据库。

SQLC 生成文件必须使用文件头声明的版本重新生成，并保持零手工漂移。当前版本使用 SQLC `1.30.0`，可通过以下命令验证：

```bash
docker run --rm -v "$PWD:/src" -w /src sqlc/sqlc:1.30.0 generate
git diff --exit-code -- internal/db/sqlc
test -z "$(git ls-files --others --exclude-standard -- internal/db/sqlc)"
```

### 前端测试

前端测试分为：

- 单元测试：工具函数、表单校验、状态处理。
- 组件测试：登录表单、短链创建表单、列表操作。
- E2E 测试：初始化、登录、创建短链、访问短链、禁用短链。

推荐命令：

```bash
cd web && pnpm test
cd web && pnpm test:coverage
cd web && pnpm build
cd web && pnpm test:e2e
```

前端单元和组件测试覆盖率门禁针对 `vitest.config.ts` 中 `coverage.include` 覆盖的应用配置、实体 API、页面组件和共享工具代码执行，必须达到 100%。`main.ts` 启动入口、类型声明和纯类型模型由构建、类型检查和 E2E 覆盖，不计入单元覆盖率门禁。

v0.2.0 将新增的短链创建、访问配置和二维码组件纳入覆盖率门禁。v0.3.0 还将密码设置、公开解锁和密码页纳入覆盖率门禁；v0.4.0 继续将确认模式权限矩阵、公开预览契约和确认页状态纳入门禁。v0.5.0 已将权限目录、预设、独立草稿、保护规则、冲突恢复和用户组管理页面纳入门禁。测试必须验证敏感数据不泄露、错误/限流/成功状态、授权失效、确认页不自动跳转和权限更新即时生效，不允许只断言 mock 调用次数。

Playwright E2E 默认通过 `web/playwright.config.ts` 启动 Docker Compose 测试环境。E2E 必须使用独立的 Compose project name，默认名称由 `MOEURL_E2E_PORT` 和每次配置加载时生成的随机后缀组成，也可通过 `MOEURL_E2E_COMPOSE_PROJECT` 显式指定；最终名称必须使用带非空后缀的 `moeurl-e2e-` 保留前缀，生产和日常开发 project 不得使用该命名空间。E2E 通过 `MOEURL_E2E_PORT` 隔离应用宿主端口，并为内部 PostgreSQL 生成本次运行专用密码；默认 Compose 不再映射 PostgreSQL 宿主端口。E2E 显式以 `MOEURL_ENV=development` 运行测试应用，避免本地 HTTP 流程受 Secure Cookie 影响。全局 teardown 只接受该保留前缀并对本次 project 执行 `down -v --remove-orphans`；不得清理日常生产或开发数据库卷。

初始化 UI 流程由 `web/e2e/initialize.setup.ts` 的 Playwright `setup` project 先执行；业务 spec 依赖该 project 后可并行运行，受保护访问 spec 仍在文件内显式串行。

当 Docker Desktop 不可用，或隔离 Compose 环境因外部镜像仓库不可用而无法拉取、构建或启动时，可先记录原始失败命令和错误，再用干净数据库、当前 Go 实现和当前 `web/dist` 启动本机服务，设置 `MOEURL_E2E_SKIP_DOCKER=1` 和对应的 `MOEURL_E2E_PORT` 执行 `pnpm test:e2e`。该回退不得用于绕过应用构建、迁移或启动错误，只跳过 Playwright 的环境拉起步骤，不跳过任何浏览器断言；执行者必须确保数据库从未初始化状态开始，并在验收记录中写明 Docker 状态、端口、环境变量和完整命令。

v0.2.0 访问体验 E2E 必须覆盖真实 `/{slug}` 入口、进入中间页前访问量为 0、继续路由目标 `302`、真实 UI 继续访问后访问量为 1，以及过期访问不增加访问量。v0.3.0 还必须覆盖真实密码页、错误密码、有效授权、密码变更吊销旧授权和访问量口径。v0.4.0 还必须覆盖无密码与受密码保护确认页、主动继续、二次访问条件检查和最终访问量。v0.5.0 还必须覆盖真实用户组页面、权限保存前后差异、后端动态撤权、基线恢复和双视口布局。v0.7.0 还必须使用本地签名测试 IdP 覆盖 provider 创建、首次与重复登录、域名拒绝、停用和本地登录回归。中间页、密码页、确认页、访问设置、二维码对话框和管理页面必须同时在 `1280 x 720` 与 `390 x 800` 视口验证控件顺序、操作区几何和横向溢出；异步流程使用条件等待，不允许使用固定 `waitForTimeout`。

v0.8.0 多域名 E2E 使用隔离 Compose 数据库和两个 loopback authority，验证授权、创建选择、错误 Host、切换默认后旧 URL 保持、停用及重新启用。只要存在短链引用（包括软删除和未产生访问记录的短链），所属域名就不能删除；全局 teardown 只清理本次独立 project。目标公网 DNS/TLS 的可达性和代理 Host 保真必须在真实部署环境另行验证。

v0.9.0 系统设置 E2E 在单个隔离场景中创建并清理专用 OIDC Provider，验证品牌、页面标题、页脚、默认语言和默认主题、本地登录关闭、最后 Provider 保护、现有 Session 保留、OIDC 首次与重复登录，以及本地登录恢复。测试不得依赖其他 spec 创建的 Provider、用户或设置状态；清理失败不得覆盖场景原始错误。公开配置解析、偏好优先级、设置草稿与冲突、权限守卫和登录方式错误状态继续纳入前端单元覆盖率门禁。

v0.12.0 自定义短码 E2E 在桌面与手机视口验证真实创建、小写预览、公开大写入口跳转、占用和保留字错误、失败草稿保留、清空后随机创建；独立撤权场景验证后端拒绝、页面隐藏与随机路径保留，并恢复原用户组权限。Compose smoke 另检查指定短码规范化、重复创建拒绝和重启后地址持久化；脚本配置通过不代表完整容器场景已执行。

### 质量检查工作流

v0.24.0 真实下载验收使用隔离 Compose 账号、链接及公开 302 写出的匿名事件，不 mock 产品 API。Playwright 的 Docker-enabled webServer 环境固定 `MOEURL_ANALYTICS_COUNTRY_HEADER=X-MoeURL-E2E-Country`，仅本 runner 的公开 fixture 请求发送该头以验证已知国家；其他请求仍未知，生产 Compose 默认值不变。定向／完整运行无需手工设置国家头环境变量。完整 E2E／runner 配置与 bundle／后端／部署输入分别冻结，构建 HEAD／tag 注入和精确 image ID 另行记录，源文件相同不证明不同提交注入的制品字节相同。

GitHub Actions 使用单个 `Check Code` 工作流文件。该工作流包含 9 个互相独立的并行任务：

- `Lint`
- `Typecheck`
- `Test`
- `Test Coverage`
- `Backend Security`
- `E2E`
- `Build`
- `Image Security`
- `Compose Smoke`

工作流支持手动触发，在提交到 `master` 和面向 `master` 的 PR 时触发。外部贡献者 PR 是否自动运行由仓库 Actions 安全策略控制，工作流本身不使用 `pull_request_target`。

## 13. 部署约定

v0.6.0 的首个生产支持边界为单机 Docker Compose + 外部 TLS 反向代理，详细步骤见 [单机 Docker Compose 部署](../deployment/single-host-compose.md)。该边界不包含内置代理、高可用、Kubernetes 或跨主机故障转移。

部署结构为：

```text
moeurl-app
moeurl-postgres
```

Go 服务负责：

- 提供 `/api/v1/*` API。
- 托管前端静态资源。
- 处理前端 SPA fallback。
- 处理短链跳转。
- 处理 `/go/{slug}` 中间页 App Shell 和 `/go/{slug}/continue` 最终跳转。

前端构建产物应复制到 Go 服务镜像中。

标准部署命令必须先按 [单机 Docker Compose 部署](../deployment/single-host-compose.md) 校验绝对 `DEPLOY_ROOT`，并初始化固定 Compose 文件、环境文件和 project 的 `production_compose` helper：

```bash
production_compose config >/dev/null
production_compose up --build -d
```

默认 Compose 要求显式提供原始 `MOEURL_POSTGRES_PASSWORD` 和完整、已编码的 `MOEURL_DATABASE_URL`，不得在 Compose 中把原始密码拼接进 URI。PostgreSQL 不映射宿主机端口；App 默认仅绑定 `127.0.0.1:8080`，以 UID/GID `10001:10001` 运行，并启用只读根文件系统、`/tmp` tmpfs、init、readiness healthcheck 和 `unless-stopped` 重启策略。App 的 `stop_grace_period` 固定为 20 秒，必须长于应用内部 15 秒统一关闭期限。production 还由应用启动校验强制要求 `MOEURL_SETUP_TOKEN`。外部 TLS 代理负责公网 HTTPS、HSTS、可信转发头和登录、初始化、公开解锁端点的来源级限流。

单机私有 Compose 网络只允许受信容器加入，默认数据库连接明确接受 `sslmode=disable`。数据库链路经过不受信网络时必须在 `MOEURL_DATABASE_URL` 中选择 `sslmode=verify-full`，并为 App 提供可验证的服务端证书信任链；默认 Compose 不管理 PostgreSQL 证书或 CA 生命周期。

默认 Compose 项目的 PostgreSQL 数据保存在命名卷 `postgres-data` 中，挂载点保持为 `/var/lib/postgresql`。普通 `up`、`down` 和再次启动不得重置数据库、管理员账号或短链数据；`down -v` 会永久删除目标 project 的数据库，执行前必须确认 project 并验证卷外备份。本地确需直连数据库时显式叠加 `docker-compose.dev.yml`，该覆盖只把 PostgreSQL 绑定到宿主机回环地址。

逻辑备份使用 PostgreSQL 自定义格式并保存到卷外；恢复必须先在隔离数据库或隔离 Compose project 验证 migration 版本、内置组、管理员登录、样例短链和访问配置。详细流程见 [备份与隔离恢复](../deployment/backup-and-restore.md) 和 [升级、回退与灾难恢复](../deployment/upgrade-and-recovery.md)。

v0.9.0 部署验收还必须核对公开品牌配置、管理设置、本地登录状态和 OIDC Provider 集合。数据库备份已包含 `system_setting` 和 provider 配置，但不包含 `.env` 中的原始 OIDC 加密密钥；恢复启用了 OIDC 或关闭本地登录的数据库时，必须同步恢复原始密钥并确认至少一个 Provider 可用，否则 App 会拒绝启动。回退到不理解 `auth.local_login_enabled` 的旧镜像前必须单独评估登录策略：旧版本可能重新开放本地密码入口，也可能无法维持 v0.9.0 的最后 Provider 保护，不能把镜像回退视为策略等价。

裸机运行时应先完成以下步骤：

- 准备 PostgreSQL 数据库。
- 使用 Goose 执行 `migrations/` 下的数据库迁移。
- 使用 pnpm 构建 `web/dist`。
- 设置 `MOEURL_ENV`（`development` 或 `production`）、`MOEURL_DATABASE_URL`、`MOEURL_HTTP_ADDR` 和 `MOEURL_STATIC_DIR`。
- 运行 `go run ./cmd/server` 或构建后的后端二进制。

## 14. 环境变量约定

当前应用实际读取的环境变量：

```text
MOEURL_ENV
MOEURL_HTTP_ADDR
MOEURL_DATABASE_URL
MOEURL_STATIC_DIR
MOEURL_ANALYTICS_COUNTRY_HEADER
MOEURL_SETUP_TOKEN
MOEURL_PUBLIC_BASE_URL
MOEURL_OIDC_ENCRYPTION_KEY
```

Compose 还读取 `MOEURL_HTTP_HOST`、`MOEURL_HTTP_PORT` 和 `MOEURL_POSTGRES_PASSWORD`，并把必填的 `MOEURL_DATABASE_URL` 原样注入 App；只有叠加开发覆盖文件时才读取 `MOEURL_POSTGRES_HOST` 与 `MOEURL_POSTGRES_PORT`。其中数据库密码是 PostgreSQL 容器初始化值，数据库 URL 是 Go 应用的完整连接配置，两者不得混为自动拼接关系。production 的 `MOEURL_SETUP_TOKEN` 至少为 32 个字符，初始化完成后仍必须保留用于后续启动校验。

OIDC 运行时配置成对出现：`MOEURL_PUBLIC_BASE_URL` 是无用户信息、路径、查询和片段的公网 HTTPS Origin，development 仅允许回环 HTTP；`MOEURL_OIDC_ENCRYPTION_KEY` 是 Base64 编码的 32 字节长期部署密钥。未使用 OIDC 时两项可同时留空；一旦数据库存在启用的 provider，缺少任一项都会使应用启动失败。加密密钥必须随生产秘密独立备份，不能只备份 PostgreSQL。

敏感配置不得提交到仓库。

## 15. 文档同步规则

修改技术栈、目录结构、API 约定、数据库约定、权限约定或部署方式时，必须同步更新：

- [技术选型决策](technical-decision.md)
- [v0.0.1 工程实施计划](v0.0.1-engineering-plan.md)
- [v0.0.1 任务级实施清单](v0.0.1-tasks.md)
- [AGENTS.md](../../AGENTS.md)

## 16. Agent 自主交付约定

当任务涉及新版本设计、跨模块功能开发、生产化交付，或用户要求 Agent 独立完成设计、文档、开发、测试和提交时，必须遵循 [Agent 自主交付规范](agent-delivery-guidelines.md)。

该规范是通用工程工作法，不承载具体版本需求。具体版本的产品范围、功能规格、实施计划、任务清单和验收记录仍按本文档的文档分层规则分别维护。
