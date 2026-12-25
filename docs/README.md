# MoeURL 文档中心

## 当前开发（2026-11-28，v0.94.0）

[v0.93.0 自定义组批量成员迁移](product/scope-v0.93.0.md)已由 PR #424 正常 squash 合并为 `ca25239d377900f2c681006425e1b27ed96196f4`；tree `af4f2bcbe113b1980d46686344fbb2a03491303e`、唯一 parent `1863adae48237883ec1d4c26ec7323d167b88267` 经 GitHub 元数据与独立 fetch 核验。准确 head `bbc2ce576132bd7cf17b8ad42d9c3172f3d85783` 的 CodeRabbit source／covered SHA 一致，结论无 actionable comments；本地门禁、Playwright fallback 和限制见[验收](implementation/v0.93.0-acceptance.md)。whole-owned 归档为 30,743,854 bytes、SHA-256 `30B220F2D506EAD3016451BF6B8D12B499E9064EAF5320073F69A2A4C3A9FA87`，41 个成员逐项 hash／长度、离线 bundle 恢复及 `git fsck --full` 均已核验；feature 分支、远端分支、专属 worktree 和 PR attachment 已清理。未查 CI、不发布部署、不触碰 PR #240/#266/#267。

当前 [v0.94.0 多组补充授权](product/scope-v0.94.0.md)已完成范围、技术设计和建造者检查。Task 1／2 已验证并合入；Task 3 权限 Resolver、账号／域名与短链 consumers 由 PR #431/#432/#433 合入，授权路径审计及 resolver-only domain SQL follow-up 由 PR #436 收口并合入 `b98de063c6f7ee2a945398b094d9e591126e9978`。PR #436 全仓 21 包本地门禁、vet 和 100.00% coverage 门槛通过，whole-owned 归档及离线恢复核验完成。Task 4 管理用户 UI 已通过重基后的本地验证及桌面／手机真实浏览器 3/3；准确 CodeRabbit review 和正常集成仍待 PR #435。详见[范围](product/scope-v0.94.0.md)、[技术设计](superpowers/specs/2026-11-26-v0.94.0-supplemental-user-groups-design.md)、[计划](superpowers/plans/2026-11-26-v0.94.0-supplemental-user-groups.md)、[任务](implementation/v0.94.0-tasks.md)和[验收](implementation/v0.94.0-acceptance.md)。目标 CI、标准构建及正式发布未验收，产品未正式发布。

v0.93.0 文档入口：[范围](product/scope-v0.93.0.md)、[设计](superpowers/specs/2026-11-25-v0.93.0-custom-group-batch-design.md)、[实施计划](superpowers/plans/2026-11-25-v0.93.0-custom-group-batch-plan.md)及[验收](implementation/v0.93.0-acceptance.md)。

## 最近完成（2026-11-25，v0.92.0）

自定义用户组 Task 1–6 已完成。后端 PR #421 已 squash 合并为 `f2d53c76` 并核验 tree／唯一 parent，core 分支的 whole-owned 归档和本地／远端清理已完成；前端 PR #420 已正常 squash 合并为 `367bfe6d`，合并前准确 head `8ed359ee`，最终差异为 53 个前端／验收文件。Node 26.3.0 下全量 coverage 为 291/291 文件、7,327/7,327 测试，四项均 100%；类型检查、全量 ESLint（0 errors、7 个既有 fixture warnings）、Vite build（1,642 modules）通过。标准 Compose 因 Docker Hub 拉取 `golang:1.27.4` 超时；本机 Go 1.26.8 静态 app 与已缓存镜像的隔离 fallback 浏览器 3/3 通过，数据库确认 8 个辅助组已清理，专属容器／卷／网络和临时镜像已删除；该结果不代表标准 Dockerfile build／CI。CodeRabbit 对准确 head `8ed359ee` 的 review 已完成，结论为无 actionable comments（请求 `7151716233`，bot 回执 `7151718099`）。PR #420 merge tree／唯一 parent 与 whole-owned 归档已核验；本地／远端 feature 分支和 worktree 已清理。未查 CI／checks、不绕过规则、不发布部署。

v0.92.0 文档入口：[范围](product/scope-v0.92.0.md)、[规格](specs/2026-11-23-v0.92.0-custom-user-groups-spec.md)、[设计](superpowers/specs/2026-11-23-v0.92.0-custom-user-groups-design.md)、[实施计划](implementation/v0.92.0-plan.md)、[任务](implementation/v0.92.0-tasks.md)及[验收](implementation/v0.92.0-acceptance.md)。

## 最近完成（2026-11-23，v0.91.0）

[短链跨页手动选择](product/scope-v0.91.0.md)已实现并由 PR #402 正常 squash 合入，随后 PR #403 补齐交付文档；测试跟进 PR #405、#406 也已正常合并并独立核验。本人／全站列表在同一筛选下保留最多 100 条手动选择，切页／更改每页条数保留选择，筛选变化清空；表头全选／半选只反映当前页。Node 26.3.0／pnpm 11.5.0 下 8 个相关单元测试文件 330/330 通过；受控全量前端测试 290 文件／7,266 项及四项 coverage 100%，生产构建和类型检查通过。真实浏览器主流程及分页历史回归共 34 项通过。另将历史 v0.25 审计导出 Compose fixture 在隔离本地 Compose app／PostgreSQL 环境定向复验为 5/5；该自建测试镜像不替代标准 Dockerfile build 或全量 E2E。QR 两个历史键盘 E2E 文件按菜单项实际可见时序修正后，完整定向测试 15/15 通过；320 px 通知测试改为等待真实布局恢复后，完整 feedback 文件 18/18 通过；v0.75 过期时间 E2E 格式与 instant 双重断言完整文件 16/16 通过。较早源码树的完整浏览器套件历史运行未通过，551 项中 453 passed、51 failed、46 因文件内首错未运行、1 skipped；这些数字不代表当前 HEAD，修正后的完整 E2E 尚未重跑。完整前端 lint 已通过；PR #407 已正常 squash 合并；PR #413 已由准确 head `151cbbad` 正常 squash 合并为 `2a8b37ed`，tree `80dce8b0`、唯一 parent `6f18b370`，CodeRabbit 最新摘要为无 actionable comments。可恢复归档 SHA-256 `A967B52194DED78FA88BAE9D788BF0156C59DEB102FB4868BA40FEE412795FE9`；详情见[v0.91 验收](implementation/v0.91.0-acceptance.md)。统一进度见[开发进度](product/development-status.md)。不查 CI、不发布部署。

2026-11-25：后续 master `733f9da1` 的全量 Playwright 是 543 passed／3 failed／6 未运行／1 skipped（553 项）。修正两个历史账号切换用例的导航驱动后，三个受影响完整文件 38/38（含 setup）通过；仍保持旧响应在新账号草稿之后释放的隔离断言。原 v0.75.2 清理登录超时未复现、原因未确认。未改产品代码、未将定向结果改写为单轮全量通过；见[v0.91 验收](implementation/v0.91.0-acceptance.md)。

## 最近完成（2026-11-18，v0.89.0）

[有限 CSV 表头匹配](product/scope-v0.89.0.md)已由 PR #386 合入，merge commit `f236951862f53e59cfedbe318e224d48fd1c902e`。准确 CodeRabbit 审查、独立合并核验、候选本地门禁与真实浏览器验收均有证据；最终 whole-owned 恢复包 3312 项已逐项解压验 hash，SHA-256 `4E5111079E7745BCE55AE758F98E51F463A416442AD848DEE5C714ABC44AF315`。证据和本地／集成边界见[验收](implementation/v0.89.0-acceptance.md)。未查 CI、未发布部署；PR #385 的扫描文档跟进也已独立完成。

## 当前已完成实施（2026-11-20，v0.90.0）

[导出清单恢复](product/scope-v0.90.0.md)已实现：严格接受固定 17 列管理 CSV，经当前 Cookie actor 的权限、域名、策略、配额和短码检查后，以单事务新建 1–100 条记录。保留可重建配置，访问用量从 0 开始；旧 ID、归属、时间、事件和密码不恢复。新增 `POST /api/v1/short-link/manifest/restore` 限 1 MiB；migration 00048 将幂等回执容量扩至 100，大回执存在时 Down 安全拒绝。旧八种创建协议仍限 20 条。

PR #391、#393、#394、#395 均已正常 squash 合并并经独立 SHA/tree/唯一父核验。PR #395 head 为 `d170a843e0bdf99e68bd31ceb32148c72e1f09ae`，merge `b0eb53d86b0ecb96f8c32eac3164020d34399170`，tree `658eddb9600d296c24d462b141b35abfd8e041f1`，唯一 parent `6d01027db7fe2cee88f53ab59f71570f3f6dabd6`。真实 CodeRabbit 覆盖了 PR #395 前一 head `34dba455` 并提出两项有效 Minor，均已修正；因 included allowance 用尽，修正后的 head 未获复审，不将其标记为已审查。whole-owned 文档归档 `D:/Dev/TomyJan/MoeURL/.tmp/v0900-evidence/whole-owned-delivery-20261120-docs-final/` 的 53,844 个成员逐项校验通过，ZIP `moeurl-v0900-delivery.zip` SHA-256 为 `A89F8B00A91490FE2460DCD94C04501BE249C26EF063838A1592B2E2766854F3`，独立离线恢复及 bare repo `fsck` 通过。未查 CI、未发布部署；产品显示版本仍为 0.89.0。准确命令、运行身份及回执见[验收](implementation/v0.90.0-acceptance.md)。

PR #397 的文档 follow-up 已正常合入 `e3cf8be293496bf819f551c879cf01ee499bb975`，tree `f498a58f24f1b1f1e1d1548a2a428083a7b01770`、唯一 parent `e572ad631e77b582f13b80c09ba0127ee3bb8ef3` 经独立核验；其 CodeRabbit 起始 head 的 1 项 Minor 已修正，最终 head `e8291a40003ae34ae2fd9a91f3cad369b8eb38a7` 未获额度复审。随后 PR #399 已从该 master 正常 squash 合入 `de03f93dfe67bc3dd8fd959d806079c953f820ff`，tree `3c7276a5d9d66c9f2d9e7c0569ba3ae99787c064`、唯一 parent `e3cf8be293496bf819f551c879cf01ee499bb975` 经独立 fetch 核验；真实 CodeRabbit 明确限流、未产生 review。两个 follow-up 的可恢复归档和 SHA-256 见[v0.90.0 验收](implementation/v0.90.0-acceptance.md)。

PR #400 将上述交付状态同步到其余入口：签名候选 `2a476aee8300b06ca707d14d095be37674d23fe1` 的真实 CodeRabbit 为 `reviewed`，source／covered SHA 一致且 actionable comments 为 0；8 份 Markdown 的链接与 `git diff --check` 本地核验通过。按 expected head 正常 squash 合并为 `db7573192f3b20c8ac21a334da625dc93f900f69`，tree `189281551770008387e50d85eafe0d9a732119e7`、唯一 parent `de03f93dfe67bc3dd8fd959d806079c953f820ff` 经独立 fetch 核验。增量 whole-owned 恢复包 SHA-256 `45F3B69C8BC7AC9D4B609A81C1975D49FB8C4C8324813FAF6C4218DA104FB126`，包含 PR #399 恢复基包，离线 candidate／merge refs 与独立 bare `git fsck --full` 通过；详细回执见[v0.90.0 验收](implementation/v0.90.0-acceptance.md)。未查 CI、未发布部署。

## v0.88.0 合并前检查点（历史）

v0.88.0 自定义 CSV 完整字段映射代码已由 PR #379 合入 `9c20f60c`。完整本地前端门禁、中英文桌面／手机真实浏览器和准确镜像 HIGH／CRITICAL 扫描通过；原 PR 最终 head 的真实 CodeRabbit 与正常合并核验已完成。扫描验收补记独立文档跟进 PR #385 的审查及集成核验已完成，恢复归档也已完成，标准合同收尾状态见验收。准确阶段统一见[开发进度](product/development-status.md)、[计划](implementation/v0.88.0-plan.md)与[验收](implementation/v0.88.0-acceptance.md)。未改后端、API、数据库、权限目录或依赖；不查 CI、不发布部署。

## 当前维护（2026-11-16，v0.87.1）

PR377／v0.87.0 手动 CSV 标签列映射已完成三个标准任务、完整本地验证、唯一 Sol 终审、准确候选真实 CodeRabbit、正常合并独立核验及十份工作记录可恢复归档；合并提交为 `b15349df`，已交付产品为 0.87.0。空标签数组仍受 metadata 权限限制，其他高级字段映射和历史恢复尚未交付。准确执行身份、失败归属及延期 Minor 见[前版交付补记](implementation/v0.87.0-acceptance.md)。

本轮仅做[交付文档收口](product/scope-v0.87.1.md)，同步已交付事实和原文档措辞 Minor，产品保持 0.87.0。维护的本地核验、真实审查及交付状态以[本版验收](implementation/v0.87.1-acceptance.md)为准，不借用 PR377 审查。无 API、权限、数据库或依赖变化；不重复产品门禁，不查询 CI，不发布部署。

## v0.85.1 维护记录（历史）

PR372／v0.85.0 已完成本地验证、唯一 Sol 终审、准确候选的真实 CodeRabbit、正常合并独立核验及 12 份工作记录可恢复归档；PR372 合并提交 `be79aa00`，已交付产品为 0.85.0。当前页 1–100 项所选 CSV 已交付，原全部筛选导出保持；后端原失败与双平台／组合证据、6819 项前端及四项 100%、单轮 9 项真实浏览器、扫描和下载限制均以[85验收](implementation/v0.85.0-acceptance.md)的原准确身份记录，不重跑成功门禁。

本轮仅做[交付状态文档维护](product/scope-v0.85.1.md)，修正四处滞后状态和一处中文措辞，保留冻结合同并独立补充原件清单审计。运行时产品保持0.85.0，无API、权限、迁移或依赖变化；本版真实审查与正常交付见[维护验收](implementation/v0.85.1-acceptance.md)，不查询CI、不发布部署。

## v0.81.1 交付前检查点（历史）

PR363／v0.81.0 已完成真实审查、正常合并独立核验及可恢复归档，master `603cda0d`，产品为 0.81.0。当前仅修复访问配置浏览器测试在业务与网络恢复同时失败时丢失首错的诊断问题；产品、API、权限、数据库和依赖保持。准确阶段见[本版验收](implementation/v0.81.1-acceptance.md)。本版 39 项 Node 脚本、lint／八份 E2E strict、7 项真实浏览器及 24 张原图已核验，用完的副本、专用镜像和 7 条缓存已清理；独立审查、CodeRabbit 与正常交付仍待。不查 CI，不发布部署。

## v0.81.0 交付前检查点（历史）

PR362／v0.80.2 已交付，master `d03cbdcf`，已交付产品仍为 0.80.1。[CSV 标准列顺序](product/scope-v0.81.0.md) 已实现：现有八种完整标准列集合可调整位置，字面值、协议、权限和模板保持；6513 项本地测试、四项 100%、类型检查／lint、八份 E2E 严格类型检查及隔离构建通过。本地准确产品 0.81.0 的 smoke／所选扫描、单轮 5/5 中英文桌面手机浏览器、8 原图和可恢复资源清理已验证；独立终审无新增阻断，CodeRabbit 与正常交付仍待。准确阶段见[本版验收](implementation/v0.81.0-acceptance.md)。不查 CI、不发布部署。

## v0.80.2 交付前检查点（历史）

PR361／v0.80.1已完整交付，master975cb171；最终6bb11ff真实CodeRabbit132765335521覆盖，完整讨论有效open0，正常合并核验及工作记录可恢复归档完成。本版测试维护已通过清理RED→GREEN／Node29项、六组strict、真实wheel负对照与正常7项；24原图／36位置及资源精确清理已核。产品保持0.80.1，标准任务收口与审查交付继续，准确阶段见[本版验收](implementation/v0.80.2-acceptance.md)。不查CI、不发布部署，不重成功套件或重新编译产品。

## v0.80.1 交付前检查点（历史）

PR360／v0.80.0 已完整交付，master533a3ce2；当前实施访问配置操作可达性，准确阶段统一见[开发进度](product/development-status.md)。本版真实几何 RED、完整6488项／四100及准确产品7项浏览器已通过；产品副本／镜像／独占缓存已可恢复清理，真实审查交付尚待；已交付产品为0.80.0；无API／迁移／权限／依赖新增，不查询CI、不发布部署。

## v0.80.0 交付前检查点（历史）

PR359／v0.79.0 已完整交付。当前实施[单条操作权限](product/scope-v0.80.0.md)，准确阶段见[开发进度](product/development-status.md)。已交付产品为 0.79.0；不查询 CI，不发布部署。

## v0.79.0 交付前检查点（历史）

PR358／v0.78.1 已完成真实审查、正常合并独立核验和恢复归档，产品仍为 0.78.0。当前设计[复制所选短链](product/scope-v0.79.0.md)：只整理当前页勾选的公开地址，允许只读选择，写权限保持，无新 API／数据库／依赖。准确阶段统一见[开发进度](product/development-status.md)；下方旧检查点保持历史归属。不查 CI，不发布部署。

## v0.78.1 交付前检查点（历史）

PR357／v0.78.0 已完成真实审查、正常合并核验和恢复归档。当前只做[状态与证据文档维护](product/scope-v0.78.1.md)，产品保持 0.78.0，无运行行为或依赖变化。准确当前状态统一见[开发进度](product/development-status.md)，本维护的验证与交付另行实证；下方旧检查点保留历史归属。不查 CI，不发布部署。


## v0.77.0 交付前检查点（历史）

PR354／v0.76.1 已完成真实审查、正常集成、实际合并补验及恢复归档；已交付产品保持 0.76.0。当前实施[CSV 中间页倒计时导入](product/scope-v0.77.0.md)：固定第八列，空默认 5、非空仅 intermediate 的规范 ASCII 3–10，旧七种协议保持。后端和前端本地门禁、准确新产品及 33 项真实浏览器验证已完成，19 张原图已查看，产品副本/镜像/cache 已可恢复清理；审查和交付尚待；不查询 CI、不发布部署。准确阶段见[开发进度](product/development-status.md)；下方旧检查点保留原执行归属。

## v0.76.1 交付前检查点（历史）

[v0.76.0](product/scope-v0.76.0.md) 已完成真实审查、正常合并独立核验及恢复归档。当前只做[文档状态维护](product/scope-v0.76.1.md)，产品保持 0.76.0；本维护验证与交付单独判定。准确状态见[开发进度](product/development-status.md)，下方保留原交付前检查点。

## v0.76.0 交付前检查点（历史）

PR352／v0.75.3 已完整交付。当前[CSV 最大访问次数导入](product/scope-v0.76.0.md)已完成后端与前端本地验证：5241 项后端、6253 项前端及业务覆盖率 100%。准确 `f35a695` 产品的 smoke、所选扫描、24 项浏览器单轮通过，ROOT 查看 20 张原图，产品副本与镜像已可恢复清理；真实审查和交付尚待。准确状态见[开发进度](product/development-status.md)。

## v0.75.3 交付前检查点（历史）

本轮仅做[文档入口与执行设计维护](product/scope-v0.75.3.md)，产品保持 0.75.2。当前交付状态和准确历史统一见[开发进度](product/development-status.md)。

## v0.75.2 交付前检查点（历史）

PR345／v0.75.1 已完成真实审查、正常合并及恢复归档；当前按[范围](product/scope-v0.75.2.md)处理批量创建错误提示的手机可达性。详细状态及原验证归属统一见[开发进度](product/development-status.md)。无新增API、权限、迁移或依赖，不查CI，不发布部署。

## v0.75.1 交付前检查点（历史）

详见[开发进度](product/development-status.md)中的“v0.75.1 交付前检查点（历史）”；该处保留完整原文。

## v0.75.0 交付前检查点（历史）

详见[开发进度](product/development-status.md)中的“v0.75.0 交付前检查点（历史）”；该处保留完整原文。

## v0.74.1 交付前检查点（历史）

详见[开发进度](product/development-status.md)中的“v0.74.1 交付前检查点（历史）”；该处保留完整原文。

## v0.74.0 交付前检查点（历史）

详见[开发进度](product/development-status.md)中的“v0.74.0 交付前检查点（历史）”；该处保留完整原文。

## v0.73.1 交付前检查点（历史）

详见[开发进度](product/development-status.md)中的“v0.73.1 交付前检查点（历史）”；该处保留完整原文。

## v0.73.0 交付前检查点（历史）

详见[开发进度](product/development-status.md)中的“v0.73.0 交付前检查点（历史）”；该处保留完整原文。


## v0.72.0 交付前检查点（历史）

详见[开发进度](product/development-status.md)中的“v0.72.0 交付前检查点（历史）”；该处保留完整原文。

## v0.71.0 交付前检查点（历史）

详见[开发进度](product/development-status.md)中的“v0.71.0 交付前检查点（历史）”；该处保留完整原文。

## 当前维护（2026-11-14，v0.70.1）

[目标 CIDR 黑名单](product/scope-v0.70.0.md)已通过 [PR336](https://github.com/TomyJans/MoeURL/pull/336) 完整交付：最终候选 `28cc2a5e` 真实 CodeRabbit，正常 squash master `247672d1681d9bab269751f1d5e5cc4652025e6d`；独立 API／fetch 核相同 tree 与唯一父。四个标准任务、23 条裁决和 12 份工作记录的可恢复归档完成。

原 Go 4730 项、前端 5649 项与准确 clean `85d8b226` 产品保持原执行归属：smoke、所选扫描和 25 项受影响浏览器单次通过，ROOT 查看 16 张原图、88 张全 hash，详见[验收](implementation/v0.70.0-acceptance.md)。产品仍为 0.70.0。[当前 v0.70.1 维护](product/scope-v0.70.1.md)只修正状态文档和延期文字，自身本地核验、真实审查和交付另行记录；不查 CI、不发布部署。

## 当前维护（2026-11-14，v0.69.1）

v0.69.0／PR331 已完整交付：最终 bf20adb 真实 CodeRabbit、正常 squash master `fc8d240800f5eb3657d49c13286aef1ca1b6f685`、独立 API／fetch 相同 tree／唯一父、四个标准任务和 12 文件恢复归档完成。28 条裁决、M1 及原门禁保持原报告归属，下方是历史检查点。

当前[策略版本年份边界维护](product/scope-v0.69.1.md)已实现并完成本地验证：后端 4667 项／业务 100%、前端 5481 项／四项 100%，types／lint／build／vet 通过。Linux 完整 race 的唯一数据库连接准备失败经同输入单用例补验通过，原失败保留；完整 vet 通过。新产品 smoke／所选扫描、21 项受影响浏览器及可恢复产品清理已完成；本版审查交付仍待，见[验收](implementation/v0.69.1-acceptance.md)。产品保持 0.69.0，无新依赖、API、权限或迁移。不查 CI，不发布部署。

## 当前开发（2026-11-13，v0.69.0）

PR330 已交付为 master `23bbc78ebd8c30871351e13b6a505d6ab6a01a8a`。当前[精确目标 IP 黑名单](product/scope-v0.69.0.md)的标准 Task1–3 complete，Task4 进行中。唯一独立终审的两项 Important 修复后，完整前端 5464 项／四项 100%、后端 4647 项／业务 100% 和 Linux race／vet 通过；clean `37e4d5f` 新产品的完整浏览器一次 389／389 通过，ROOT 核对 32 张新原图及手机操作附件。用完的容器、卷、网络、产品镜像和副本已准确清理，三份恢复包全解压核验；真实 CodeRabbit、正常合并与整版交付仍待。year0000 Minor 和历史失败保持准确归属，见[设计](specs/2026-11-13-v0.69.0-target-ip-denylist-design.md)、[计划](implementation/v0.69.0-plan.md)与[验收](implementation/v0.69.0-acceptance.md)。不查 CI，不发布部署。

## 当前维护（2026-11-13，v0.68.2）

v0.67.2／PR325已完整交付，master `5734f46d76f6e12d33998f7d4d6040d34c92c44c`；三个标准任务、最终f380b195真实CodeRabbit、正常合并独立核验和11份文件恢复归档完成。21条裁决、4项延期文案Minor及原时钟／Goose准备失败保留完整报告；实际净清2706657683B，原测试与扫描保持准确执行归属，不冒CI或发布结果。

[前端传递依赖安全维护](product/scope-v0.67.3.md)已完整交付为 PR326，正常 squash master `fe36797f3133fe963a14e05bf320c230c7f2708c`，独立 API／fetch 已核相同 tree 和唯一父。两个标准任务、唯一独立终审、最终 b69a3774 真实 CodeRabbit 和全部有效意见处置完成。完整 220 个文件／5080 项、四项 100% 及 types／lint／build 保持原实际执行身份，其他 1211 项输入准确复用。全部 19 条裁决、一组延期 Minor 及失败保留完整报告，9 份 owned 文件恢复 ZIP 已全解压逐 hash，准确 leaf 可恢复迁出。

[v0.68.0 后缀白名单](product/scope-v0.68.0.md)已通过 PR327 完整交付：最终4e763872真实CodeRabbit、四个标准任务、正常squash master `8457e3627690b31847095e8253acd0660c389c1a`、独立API／fetch相同tree与唯一父，以及12份文件的可恢复归档完成。32条裁决、原失败、原toast和新CR-M1／CR-M2延期均完整保留；原后端4586项、当前前端5191项／四项100%、原产品355项与修复产品9项浏览器保持各自执行身份，不冒新产品完整重跑。

[v0.68.1 策略保存确认维护](product/scope-v0.68.1.md)已通过 PR328 完整交付，master `ea56c08d6c3e3f2f4bd5bd4c59ca3119ca2b0915`；最终4a327bc真实CodeRabbit、三个标准任务、正常合并独立核验及10份文件恢复归档完成。17 条裁决、原失败及三组 Minor 保留原报告；5273 项前端断言与 17 个成功的唯一浏览器身份保持原执行归属，不冒单轮全绿。

[v0.68.2 窄屏页面通知布局维护](product/scope-v0.68.2.md)已通过 PR329 完整交付，master `198e36632f78e2c9504146de30ac9f5ac7189e16`；最终候选 `68a3dfe68a2b74cecbd1f1173bfe5ace1aaff7e6` 已获得真实 CodeRabbit reviewed／source=covered，全部有效问题已处置。三个标准任务、正常合并独立 SHA／tree／唯一父核验及 11 份文件的可恢复归档完成。原 Task1／2 与 I1 修复保持各自执行身份；最终 5273 项前端断言、四项覆盖率 100%、准确修复产品的 28 项浏览器检查和 13 张原图见验收。18 条裁决、原失败及三组延期文档意见保留原报告；不查 CI，不发布部署。

## 当前维护验证（2026-11-13，v0.67.2）

v0.67.1／PR324 已完整交付，master `1989e85d99ce2cdbb4ad32c4916be5316f7ea3db`；三个标准任务、最终 `90ac276d` 真实 CodeRabbit、正常合并独立核验及 11 份文件恢复归档均完成。20 条裁决、16 条文案误报和两组延期 Minor 保留原报告，原测试保持执行身份。

当前 [Go 安全补丁维护](product/scope-v0.67.2.md)的 Task1 已标准完成；主机 Go1.26.11 完整4534项／业务100／vet、新Go源扫描及Linux Go1.27.4组合race／vet已验证，原时钟回退失败及既有测试两处时间数据修复分别留证。Task2准确121dfeb产品的两个程序均新Go1.27.4编译，原Goose62项依赖不变；smoke、三个目标所选HIGH／CRITICAL扫描及9项浏览器通过，四张新警示原图已查看。完整前端5080项／四100按全部输入相同复用，产品副本和镜像已可恢复清理，标准封存及真实审查交付继续。产品仍为0.67.0，最低语言、生产源码、模块和前端不变，详见[验收](implementation/v0.67.2-acceptance.md)。不查CI、不发布部署；下方原检查点保持归属。

## 当前维护（2026-11-13，v0.67.1）

[目标 DNS 后缀黑名单](product/scope-v0.67.0.md)已通过 PR323 完整交付，master `7a4c22073c9790c9f0cdc541db3344d57c2966ca`。最终 `80e1379` 自身真实 CodeRabbit、四个标准任务、正常合并独立核验及包含13个文件的可恢复归档完成；28条裁决和五组延期Minor保留原报告。当前工具链完整5080项前端／四项100%、准确新web54a5b6ba＋原Go7b57957组合产品与347／347单次浏览器、20张当前原图分别取证；原345／2＋补3／3及22张历史组合图不重归属。条件源码风险及未装Go补丁保持，不查CI、未发布部署。

当前[后缀提示与验证维护](product/scope-v0.67.1.md)已完成宽规则双语警示、合法存储下精确取消断言及19项文案维护。完整前端220份文件／5080项、四项100%、types／lint／build及受影响Go包coverage／Linux race／vet通过，组合业务覆盖率100%。准确b16cc1b新web配原Go产品的smoke、所选HIGH／CRITICAL扫描、八后缀场景加setup共9项通过，四张警示原图已实际查看。已清545683581B私有编译缓存，产品副本扣除恢复ZIP再净清180561699B，用完产品镜像和测试容器／卷／网络已清理。自身独立审查、最终head真实CodeRabbit、正常合并及整版归档仍待；产品保持0.67.0，详见[验收](implementation/v0.67.1-acceptance.md)。下方历史检查点保持原归属。

## 当前维护（2026-11-12，v0.65.1）

PR317／v0.65.0 已完整交付为 master `a716d42474994f7ba6e9deac37371396adff4852`：四标准任务、最终 `1ac35816` 的真实 CodeRabbit、有效意见处置、正常合并独立 API／fetch／tree／唯一父和 13 成员可恢复归档均已核准。28 条完整裁决及原 Ruling25 的 Minor 延期保留原版归属；4932 项前端、335 个组合浏览器身份及条件安全风险保持各自执行身份，不冒单次全套绿或全部级别无漏洞。

当前[用量浏览器身份补测](product/scope-v0.65.1.md)已由 PR318 正常 squash 合入 master `a4c956b6f60148077c0b0d249810f3d83513d94b`。原 goto 流程由 window 标记证明会重启 JS；改为真实 UI 退出／登录 B，同 window 截留 A=1 的响应，B=0 后放行仍为 0。唯一独立终审指出 route.fulfill 返回不代表浏览器请求终结；原 29.6s 及 fulfilled 附件只保留调用返回归属。已按准确 Request 的成功／失败事件、响应完成和浏览器渲染边界修复，真实取消诊断 RED→GREEN，中英×桌面／390px 四场景加 setup 全部通过（31.1s），strict E2E types／lint 通过；最终 bce0e CodeRabbit、正常合并独立核验及 9 成员恢复归档均已核准。产品保持 0.65.0，未改生产／API／权限／DB／依赖，不查 CI、不发布部署。下方原历史检查点保持。

## 当前维护（2026-11-12，v0.64.1）

PR315／v0.64.0 已完整交付为 master `57b6c96b16405a6e1e91b0df53ffc9000eb1bb72`，四标准任务、最终 d8864ac 的真实 CodeRabbit、正常合并独立 API／fetch／tree／唯一父和 13 份恢复成员已核准；27 条裁决及 4 项 Minor 在原版完整延期，原 Go／组合覆盖率与 327 身份浏览器保持执行归属，不称最终输入单次全套。当前[配额保存结果核对维护](product/scope-v0.64.1.md)已实现：结果未知先保草稿并阻写、成功显式重载后恢复；真实 RED 后针对性 71 项通过，完整前端 4866 项／四项 100%、types／lint／0.64.1 build 和 Go context 包级补验通过，前版文档已收口。准确提交前端与原后端的组合产品 smoke、所选 HIGH／CRITICAL 扫描已通过；受影响浏览器首次 34 通过／4 定位失败，补跑 5 项通过，去重核准 38 个身份，8 张新原图已检查并可恢复清理用完副本。Task1 标准完成，Task2 本地合同已封存，审查交付尚待。不改 API／DB／权限／计量，不新增依赖、不查 CI、不发布部署。下方为历史交付前检查点，以本段和对应验收为最新状态。

## 当前实施（2026-11-12，v0.64.0）

PR314 已完整交付为 master `b98bd1cbdbecaed7f30fd91bab7b5324d4463801`。当前[账号每日创建配额](product/scope-v0.64.0.md)的后端与前端已实现：默认无限额、数据库 UTC 日原子计量、独立卡片和五入口耗尽反馈。Task1–3 标准完成；前端 4857 项／四项 100%、types／lint／0.64.0 构建通过。准确产品 smoke／所选扫描、327 身份组合浏览器和 26 张原图核验已完成；Task4 审查交付仍待，见[计划](implementation/v0.64.0-plan.md)和[验收](implementation/v0.64.0-acceptance.md)。不查 CI，不发布部署，下方为原历史检查点。

## 当前维护（2026-11-12，v0.63.1）

[目标主机白名单](product/scope-v0.63.0.md)已通过 PR313 完整交付，master `864a79d04567463130c51d4cdc822cbe04c2e3e2`；四个标准任务、最终候选 c626414 的真实 CodeRabbit、独立合并核验及 13 份文件的可恢复归档均完成。完整前端最终为 4759 项／四项 100%；旧产品完整浏览器 319／319 与最终修复产品 7／7 分别取证，30 张最终原图已检查，见[验收](implementation/v0.63.0-acceptance.md)。当前 [v0.63.1](product/scope-v0.63.1.md)只补页面保存回读测试和交付状态文档，相关 97 项及 types／lint 已通过；自身审查和交付尚待，产品保持 0.63.0，未发布部署。下方为历史检查点。

## 当前维护（2026-11-12，v0.62.1）

v0.62.0／[PR311](https://github.com/TomyJans/MoeURL/pull/311) 已完整交付，master `8a9bc9ec6fe770a759e388031fc8988d80fc157c`，最终候选 `00422ad` 已真实 CodeRabbit 覆盖；三个标准任务、16 条裁决与 11 份文件恢复归档完成。原浏览器 311／313、修复后 29 个受影响场景加 setup、去重 313 个身份及 16 张原图保持原归属，不称单次全绿。当前[交付状态文档维护](product/scope-v0.62.1.md)只拆清验收阶段和整理量词，产品保持 0.62.0；本维护审查交付尚待，见[计划](implementation/v0.62.1-plan.md)及[验收](implementation/v0.62.1-acceptance.md)。下方为历史检查点。

## 当前维护（2026-11-12，v0.61.3）

v0.61.2／[PR309](https://github.com/TomyJans/MoeURL/pull/309) 已完整交付，master 为 `d2346123a8eddcf8b667ed351a997ef77ec372a6`。当前[手机编辑器回归补测](product/scope-v0.61.3.md)两项补测及本地验证完成，审查与交付仍待；产品仍为 0.61.1。见[计划](implementation/v0.61.3-plan.md)和[验收](implementation/v0.61.3-acceptance.md)。下方为历史检查点。

## 当前维护（2026-11-12，v0.61.2）

[PR308](https://github.com/TomyJans/MoeURL/pull/308) 已完成真实审查、正常合并核验与恢复归档，master 为 `0012441aff26519ec7f98bdbfff1c9708c3a3fc3`。当前[临时容量检查维护](product/scope-v0.61.2.md)已实现并通过本地验证，审查与交付仍待完成，产品保持 0.61.1；见[计划](implementation/v0.61.2-plan.md)及[验收](implementation/v0.61.2-acceptance.md)。下方为历史检查点。

## 当前维护（2026-11-11，v0.61.1）

v0.61.0／PR307 已完整交付，正常 squash master 为 `99a1d62b5e1380c26448c5b0fef893eb24d796db`。最终 `bb38548` 真实 CodeRabbit、有效问题处置、独立合并核验、三个标准任务及可恢复归档完成；54 条裁决保留历史重复编号的勘误。原本地验证和扫描限制保持各自执行身份，不冒主分支重跑或正式发布。

当前 [v0.61.1 手机访问配置布局](product/scope-v0.61.1.md) 已完成最小手机换行修复和正式旧产品四项裁剪 RED→准确新产品 GREEN。完整 4583 项前端测试／四项 100%、types／lint／构建、27 项受影响浏览器分区及八张原图、产品 smoke／选定 HIGH／CRITICAL 扫描通过；320×568 的键盘保存和取消已核。后端完整输入与二进制不变，复用原执行证据，保留原限制。标准任务收尾、唯一独立终审、最终 head 真实 CodeRabbit、合并及归档仍待，见[验收](implementation/v0.61.1-acceptance.md)。单版本 4 GiB／临时合计 12 GiB；本版已精确清理用完的打包副本和旧实验快照，保留恢复映射。不查 CI，不发布部署。

## v0.61.0 交付前检查点（原文保留）

前版 v0.60.1／PR306 已完整交付，正常 squash master 为 `1cad579cabcd6253095eff5556adafc636662b88`；最终 `f0de7f3` 真实 CodeRabbit、独立合并核验、两个标准任务、21 条裁决和九份文件的可恢复归档均完成。产品保持 0.60.0，原执行证据不借给后继。

当前实施 [v0.61.0 目标主机精确黑名单](product/scope-v0.61.0.md)：独立管理员资源、七协议新目标检查、完整 CAS、键名审计与真实事务测试已实现。最新后端修复的 Windows Go 1.26.10 完整回归／vet／业务 100% 通过。固定镜像 Linux Go 1.27.3 的完整 race 执行返回 1：18 包成功、2 包无测试，仅 shortlink 两项出现连接／锁观测超时；同源码、同镜像定向重测这两项通过，不称一次完整执行全绿。源扫描保留条件告警。前端独立卡片／身份草稿及专用反馈已实现，修复后完整 4583 项测试／四项 100%、types／lint／0.61.0 构建通过；浏览器按原产品 294 项与准确修复产品的受影响成功分区去重覆盖 297 个身份，20 张原图已核。唯一独立审查的问题已修复验证，最终 CodeRabbit、合并及归档尚待，见[本版验收](implementation/v0.61.0-acceptance.md)。不加依赖，不查或等待 CI，不发布部署。

下方均为各版原检查点，最新状态以上述当前入口和对应验收为准。

## 当前维护（2026-11-11，v0.60.1）

[v0.60.0／PR305](implementation/v0.60.0-acceptance.md) 已完整交付，master 为 `96cab18f60ba8e2537fd81f4bd74ed79ada38985`。三个标准任务、42 条裁决及 11 份文件的可恢复归档均完成，未正式发布。

审查与执行分开记录：原独立审查范围 `a371588..b427d157`，不覆盖后继依赖集成与 E2E 同步；最终 `337c1ef` 的真实覆盖来自 CodeRabbit。准确产品归 `b07f20df`，新依赖完整浏览器原 289 项通过／1 项失败，受影响 7 项补验通过，去重 290 个成功身份，非单次完整全绿；ROOT 核 24 份选定原图。旧后端门禁、40 项／84 张图和条件性源扫描保持原执行身份，二维码定位因果仍是诊断假设。

当前 [v0.60.1 文档维护](product/scope-v0.60.1.md) 只修 CR-M4 的摘要范围与实际交付记录，产品保持 0.60.0，Task1 已标准完成，Task2 审查交付中；本维护自己的审查、合并及归档尚未完成。CR-M2 锁表风险和 CR-M3 可选行文仍延期。不改产品或重复成功门禁，不查 CI，不安装、不发布部署。

## v0.60.0 交付前检查点（原文保留）

[v0.59.1／PR304](implementation/v0.59.1-acceptance.md) 已完整交付，master 为 `a371588c8c2a43ebeedab1e8d9b7a4064891e0c6`。最新提交完成真实 CodeRabbit 审查、正常合并及独立核验；两个标准任务、28 条裁决和九个文件的可恢复归档均已完成。一项文档措辞 Minor 在原 PR 明确延期；原产品和测试结果保持各自执行身份。

当前实施 [v0.60.0 可搜索账号显示时区](product/scope-v0.60.0.md)：Task1–2 已标准完成，419 项目录搜索、选择与保存已实现；4433 项前端测试、四项覆盖率 100%、类型检查、lint 和隔离构建通过。后端完整 Go、业务 100%、vet、Linux race、SQLC 零漂移及源扫描的条件性提示保持准确执行身份。Task3 的准确产品浏览器分区去重后 40 项身份（含 setup）通过，84 张原图已逐张检查，smoke 和产品扫描通过；唯一独立终审、真实 CodeRabbit、合并和归档尚未完成。不查 CI、不安装依赖、不发布或部署。

## v0.58.0 历史检查点

v0.57.0／PR300 已完整交付，master `97fa899c477e1918898ec7e3f0c182272d6c5ea4`；最终 4ad 真实 CodeRabbit、有效意见公开处置、正常合并独立核验、标准 Task1–3、15 条裁决和 11 文件可恢复归档完成。原准确产品／271 项浏览器／19 张原图保持执行身份；量词行文 CR-M1 在原版延期，下方旧进度按历史归属保留。

当前推进 [v0.58.0 二维码纠错等级](product/scope-v0.58.0.md)：M／Q／H 本地选择，默认 M，PNG 和 SVG 同轮等级与颜色一致。15 项真实行为 RED→GREEN、原 29 项回归及最终代码 3973 项／四项 100%、types／lint 通过；准确产品 smoke／扫描、275 身份组合覆盖、全部 12 个当前 QR 场景和 31 张原图核准。375×667 额外补验证明正常滚动可达，唯一独立终审为 0 Critical／Important／Minor。候选提交时标准 Task2 收尾、最终 head 真实 CodeRabbit、合并和可恢复归档尚待，后续实际完成以本版外置交付报告为准，详见[本版验收](implementation/v0.58.0-acceptance.md)；不查询或冒称 CI，不发布部署。

## 当前进展（2026-11-10）

[v0.53.2](product/scope-v0.53.2.md) 已通过 [PR289](https://github.com/TomyJans/MoeURL/pull/289) 完整交付，master `ef47a7ba33cc405b96c3058d5183b26d849b7571`。3732 项前端／四 100%、types／lint／build、唯一独立终审、最新 head 真实 CodeRabbit、正常合并独立核验、标准任务及可恢复归档完成。完整浏览器原 241 成功／4 项 fixture 失败，同产品补验四项及初始化 1 项通过，非单次 245 绿；12 张原图和 label 动画已核，旧超时根因未证明。

[v0.54.0](product/scope-v0.54.0.md) 已通过 [PR290](https://github.com/TomyJans/MoeURL/pull/290) 完整交付，master `13749bc82b04b55d8802f626c3857fb5103a6179`。最终 f4e9ee7 真实 CodeRabbit、有效意见处置、正常合并独立 API／fetch／tree／唯一父核验、标准 Task1–4、20 条裁决和 13 文件可恢复归档均完成。完整 3813 项前端／四 100%、准确产品 251 个唯一浏览器场景的分区组合及 75 张原图保留原执行身份；最终测试小修有独立输入证明和定向验证，不冒新产品执行。

[v0.54.1 测试隔离维护](product/scope-v0.54.1.md) 已通过 [PR291](https://github.com/TomyJans/MoeURL/pull/291) 完整交付，master `f1431100332587058e8e6f248a4d2cdaa8830185`。精确 c7cbfbd1 真实 CodeRabbit、正常合并独立 API／fetch／tree／唯一父核验、标准 Task1–2、11 条完整裁决及 9 文件可恢复归档完成；产品仍为 0.54.0，未改产品、依赖或迁移，原本地执行保持准确身份。

[v0.55.0 CSV 标题与标签导入](product/scope-v0.55.0.md) 已通过 [PR292](https://github.com/TomyJans/MoeURL/pull/292) 完整交付，master `4b6f24bf7ff6d8b1f5d69f57b01871c76ece32b7`。准确转移、标准 Task1–4、0.55.0 产品／完整 257 项浏览器／52 张原图及唯一独立终审完成；最终 8d8e059 真实 CodeRabbit、正常合并独立 API／fetch／tree／唯一父、34 条裁决及 13 文件可恢复归档已核准。原执行身份不变，两项 Minor 原版明确延期，不冒原 PR 已修；不查或冒称 GitHub CI，未发布部署。

[v0.55.1 CSV 字节边界测试维护](product/scope-v0.55.1.md) 已通过 [PR293](https://github.com/TomyJans/MoeURL/pull/293) 完整交付，master `cc7d03760b1d7ca78943593fe754f68ad056fad5`。六项边界、3883 项／四 100%、五种有效故障变体及 66 项配置上下文保留原执行身份；最终 2800df63 真实 CodeRabbit、正常合并独立 API／fetch／tree／唯一父核验、标准 Task1–2、11 条完整裁决和 9 文件可恢复归档完成。CR-M1 旧验收开头状态句在原 PR 明确延期，本版接续修正，不倒填历史。

[v0.56.0 CSV 自定义短码导入](product/scope-v0.56.0.md) 已通过 [PR294](https://github.com/TomyJans/MoeURL/pull/294) 完整交付，master `35b5b2bd703a87492c1185061c81fa526cfe94f4`。标准 Task1–4、最终 5fba3ff 真实 CodeRabbit、有效意见处置、正常合并独立 API／fetch／tree／唯一父核验、24 条裁决及 13 文件可恢复归档均完成；完整 263 项浏览器与 66 张原图保留准确运行身份，两项提示及两处技术摘要 Minor 在原 PR 明确延期。本版接续维护，不倒填原 PR。

[v0.56.1 四列 CSV 提示维护](product/scope-v0.56.1.md) 已通过 [PR298](https://github.com/TomyJans/MoeURL/pull/298) 完整交付，master `735cd182a62cb680cf60d3ea62792c94a7c58717`。标准 Task1–3、最终 fcd114b 真实 CodeRabbit、有效意见公开处置、正常合并独立 API／fetch／tree／唯一父、13 条完整裁决及 11 文件可恢复归档均完成。原 267 项完整浏览器及手机补验 3 项保持准确执行身份；M1 上传等待测试风险在原 PR 明确延期，本维护接续，不倒填已修。

[v0.56.2 CSV 上传等待维护](product/scope-v0.56.2.md) 已通过 [PR299](https://github.com/TomyJans/MoeURL/pull/299) 完整交付，master `8ee773125b0e0af27b875b081c05416ca9d3b6da`。两个标准任务、最终 9fa 真实 CodeRabbit、有效意见公开处置、正常合并独立 API／fetch／tree／唯一父、10 条完整裁决及 10 文件可恢复归档均完成；产品仍 0.56.1，原验证保持执行身份。旧验收清单 Minor 在原 PR 明确延期，不冒已修。

当前实施 [v0.57.0 二维码 SVG 下载](product/scope-v0.57.0.md)：沿现有三色／白底／M 纠错／四模块静区，增加本地矢量下载并保留 PNG。独立准备 3958 项前端／四 100、types／lint 及新旧 E2E 检查通过；正式 `b3a10959…` 的准确 0.57.0 产品已完成 271 项浏览器、21 个 SVG 下载、20 组模块合同、smoke 和扫描，ROOT 已逐张检查 19 张原图，唯一独立终审无问题。Task1 已标准完成，Task2 执行与终审完成、标准关闭继续核验；最终 head 真实 CodeRabbit、正常合并与恢复归档仍待完成。不查 CI，不发布部署。

v0.52.1 已通过 [PR281](https://github.com/TomyJans/MoeURL/pull/281) 完整交付，master `82355d63e2b7111912ac2d5eb6b067a3e1c14b5a`。最新 ca1 真实 CodeRabbit 覆盖、有效问题闭环、正常合并独立 API／fetch／SHA／tree／唯一父核验、标准 Task1–3 及 20 条裁决／11 文件可恢复归档完成。完整 3642 项前端／四项 100%、228 项浏览器和 28 张原图保持原执行身份，后继测试增量另有验证，见[验收](implementation/v0.52.1-acceptance.md)。不等待或冒称 GitHub CI，未发布部署。

[v0.52.0 批量追加内部备注](product/scope-v0.52.0.md)已由[PR280](https://github.com/TomyJans/MoeURL/pull/280)正常合并为 master `22373699819e3f2514d023bb6f257fd703404e04`。最新e35真实CodeRabbit覆盖、有效工具提示处置、独立API/fetch/tree/唯一父、标准Task1–4及26条裁决／13文件whole-owned可恢复归档均完成。原3637项前端／四100、完整224项浏览器／16张原图及产品证据保持准确执行归属，两Minor在原版延期，本维护接续处理；见[验收](implementation/v0.52.0-acceptance.md)。不等待或冒称CI，未发布部署。

Go 压缩依赖安全维护已通过 [PR279](https://github.com/TomyJans/MoeURL/pull/279) 完整交付，master `636cefd6f4b38cec884f6658807044279728c0c3`；准确本地验证、最新0ef695b真实CodeRabbit覆盖、正常合并及独立API/fetch/tree/唯一父、三个标准任务和18条裁决／10文件可恢复归档均完成，见[维护验收](implementation/2026-11-09-go-compression-security-acceptance.md)。保留原执行身份、required-only与仅回退第35项的迁移边界；不等待或伪称GitHub CI，未发布部署。完整raw为本机私有原件，新克隆不含原件。

v0.51.1 已由 [PR278](https://github.com/TomyJans/MoeURL/pull/278) 正常合并为 ca0b12a26ba90c442ccb18f8d20c59a96aa69860；3509 项前端／四 100%、220 项标准浏览器及准确产品验证、最终85b真实CodeRabbit覆盖、有效问题处置、三个标准任务、46 条裁决和可恢复归档均完成，见[前版验收](implementation/v0.51.1-acceptance.md)。原两项文档 Minor 在本次维护落实访问边界和明确状态，不倒填为原 PR 修复。v0.51.0 合并事实、旧 CI 失败及原件缺失／归档缺口仍保留。不等待或伪称 CI 通过，未发布部署，下方旧阶段保持历史归属。

## 当前进展（2026-11-05）

v0.49.2 已通过 [PR268](https://github.com/TomyJans/MoeURL/pull/268) 完整交付，master `8d72dda0696d139194ebea6aaeb24605abbe8607`；最新真实审查覆盖、候选41890239146和master41894181402各九CI／完整日志、标准Task1–3、17条裁决及可恢复归档全部完成。未发布部署，详见[前版验收](implementation/v0.49.2-acceptance.md)。

v0.49.3 已通过 [PR269](https://github.com/TomyJans/MoeURL/pull/269) 完整交付，master `4b5d4dc4db6d14a430cdc3cdf7238f3d9516da77`。最新真实审查、候选41919580747与master41924031590各九CI及完整日志、标准Task1–3、23条裁决报告和可恢复归档全部完成；未发布部署，见[验收](implementation/v0.49.3-acceptance.md)。

v0.50.0 已通过 [PR270](https://github.com/TomyJans/MoeURL/pull/270) 完整交付，master `7ede77d48ff086209fd6d043a77000105d7c4870`。最新真实审查覆盖、[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41943898011)与 [master 自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41947207982)及完整日志、标准 Task1–4、22 条裁决与可恢复归档全部完成；未发布部署。首轮旧域名场景 211/212 失败根因未确认的限制保持原归属，见[验收](implementation/v0.50.0-acceptance.md)。

v0.50.1 已通过 [PR271](https://github.com/TomyJans/MoeURL/pull/271) 完整交付，master `9bcf97bfafe3fd5e1747f692dea8ce2decbb6f53`；最新真实审查、[候选九项 CI](https://github.com/TomyJans/MoeURL/actions/runs/41956791078)和 [master 自身九项 CI](https://github.com/TomyJans/MoeURL/actions/runs/41959310355)及完整日志、三个标准任务、21 条裁决与可恢复归档均完成，未发布部署，见[验收](implementation/v0.50.1-acceptance.md)。旧单元超时与前版浏览器失败根因未确认。

当前推进 [v0.51.0 当前选择标签重命名](product/scope-v0.51.0.md)：Task1–2 已标准完成。唯一终审 Important 已经真实目录 RED→GREEN 修复，3501 项前端测试、四项 100%、types／lint／双构建通过。修复候选 f32a81b 的完整 216 项浏览器、73 张相关原图和精确产品验证均通过；保存进度反馈一项 Minor 延期。13 条裁决与完整报告已整理，本地归档／标准收尾及远端交付仍待，见[验收](implementation/v0.51.0-acceptance.md)和[计划](implementation/v0.51.0-plan.md)。下方旧阶段按历史归属保留。

## 当前状态（2026-11-04）

v0.48.0 已通过 [PR262](https://github.com/TomyJans/MoeURL/pull/262) 完整交付，master `6aa7c0aa5a805446fae16e7d8453388763081f23`；最新真实审查、候选／master 各九 CI 与完整日志、标准 Task1–3、19 条裁决和可恢复归档均完成。每页 20／50／100，保持权限、私密筛选和全匹配 CSV；未发布部署，见[验收](implementation/v0.48.0-acceptance.md)。

v0.49.0 已通过 [PR264](https://github.com/TomyJans/MoeURL/pull/264) 完整交付，master `bbdc95e6cce206f217666723a22375f967643d6f`；最终候选真实审查覆盖、候选和 master 各自九 CI／完整日志、标准 Task1–4、28 条裁决报告与可恢复归档均完成，未发布或部署。原运行时与失败保持归属，见[验收](implementation/v0.49.0-acceptance.md)。

v0.49.1 已通过 [PR265](https://github.com/TomyJans/MoeURL/pull/265) 完整交付，master `81591816c6cde10c78a9f386fcec1ffc8513bc70`；候选最新真实审查覆盖、候选和 master 各九 CI／完整日志、标准 Task1–3、22 条完整裁决及可恢复归档均完成。F1 空 wrapper 间距、M5／M9 和页面鼠标入口边界按原范围保留，未发布部署。见[验收](implementation/v0.49.1-acceptance.md)。

当前推进 [v0.49.2 空通知区域间距](product/scope-v0.49.2.md)：额外 14／16 px 间距已真实 RED→GREEN，3253 项前端、203 项完整浏览器／73 张原图和精确产品验证通过；唯一独立终审无 Critical／Important。Task1 标准完成，Task2 本地收尾中；候选真实审查、候选／master 各九 CI、守卫合并和最终归档仍待，见[计划](implementation/v0.49.2-plan.md)和[验收](implementation/v0.49.2-acceptance.md)。

[前端 glob 安全维护](implementation/2026-11-04-frontend-glob-security-plan.md)已通过 [PR263](https://github.com/TomyJans/MoeURL/pull/263) 完整交付，保持 0.48.0 行为和版本号。最终候选与 master 各自九 CI 成功，最新真实审查覆盖和有效问题闭环、守卫合并、标准 Task1–3、28 条裁决完整报告及可恢复归档均已完成，见[验收](implementation/2026-11-04-frontend-glob-security-acceptance.md)。

v0.47.0 已经 [PR261](https://github.com/TomyJans/MoeURL/pull/261) 完整交付，master `5ed2939c6de3f75e3cb46dac37fcb6ffa06ad74f`；最新真实审查、候选／master 各九 CI 与完整日志、标准 Task1–3、24 条完整裁决和可恢复归档均完成。保持不变集合的确定排序，不承诺跨请求快照；未发布部署，详见[验收](implementation/v0.47.0-acceptance.md)。

PR260 文档维护已完整交付，master `47e170b455e6b2a8d02d89bcbdaef15a63b06df3`，真实覆盖、候选和 master 各九 CI、完整日志、标准 Task1–3 及可恢复归档均完成；未发布部署。下方旧阶段按原时点保留。

[v0.46.0 备注关键词筛选](product/scope-v0.46.0.md)已完整交付：[PR259](https://github.com/TomyJans/MoeURL/pull/259) 合并为 `f3beb002ca88c7f2e4e2398ef22edf1cc9eae267`。最终候选 `fedb65a` 已真实审查、有效问题闭环；[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41697764468) 与 [master 自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41701602969) 均成功，完整日志分别核至 EOF。标准 Task1–4、25 条裁决报告及可恢复归档完成，未正式发布或部署；详见[验收](implementation/v0.46.0-acceptance.md)。

## 历史阶段摘要（v0.46.0 交付前，原文保留）

当前实施 [v0.46.0 备注关键词筛选](product/scope-v0.46.0.md)：私密只读 POST 与现有筛选取交集；唯一独立终审的两项私密词问题已修复，3097 项前端四 100%、183 项完整浏览器、38 张原图及精确产品验证通过。候选真实审查、候选／master 各九 CI、守卫合并与最终归档仍待；见[计划](implementation/v0.46.0-plan.md)与[验收](implementation/v0.46.0-acceptance.md)。

v0.45.0 已通过 [PR258](https://github.com/TomyJans/MoeURL/pull/258) 完整交付，master `51003145`；最新真实审查、候选／master 各九 CI、标准任务及可恢复归档完成，未发布部署。下方原阶段记录保留历史归属，最终证据见[验收](implementation/v0.45.0-acceptance.md)。

[能力文档维护](implementation/2026-11-03-capability-status-acceptance.md)已完整交付：PR256 合并为 `254fef0f`，最新真实审查、候选和 master 各自九 CI、标准 Task1–3 与可恢复归档完成，未发布部署。两个文档 Minor 继续保留。

当前推进 [v0.45.0 短链列表分页](product/scope-v0.45.0.md)：固定每页 20 条、前后翻页与单页选择，CSV 仍导出全部已应用筛选。实现和唯一独立终审修复完成，3011 项前端四项 100%、181 项浏览器、34 张相关原图及精确产品验证通过；标准收尾与远端交付继续，见[计划](implementation/v0.45.0-plan.md)与[验收](implementation/v0.45.0-acceptance.md)。

[v0.44.0 备注状态筛选](product/scope-v0.44.0.md)已完整交付：[PR257](https://github.com/TomyJans/MoeURL/pull/257)合并为 `e0072c2`，最新真实审查、候选与 master 各九 CI、标准 Task1–4、完整 37 条裁决及可恢复归档均完成。177 项浏览器、2963 项前端四项 100% 及精确产品验证保持实际运行归属，未发布部署；见[验收](implementation/v0.44.0-acceptance.md)。下方旧阶段保持历史归属。

[v0.43.1 备注版本边界](product/scope-v0.43.1.md)已完整交付：[PR255](https://github.com/TomyJans/MoeURL/pull/255)合并为 `10d317e`，候选与 master 各自九项 CI、真实最新审查、标准任务及可恢复归档均完成，尚未发布或部署，详见[验收](implementation/v0.43.1-acceptance.md)。

当前进行[能力文档维护](implementation/2026-11-03-capability-status-plan.md)：对齐已经交付的页脚链接、时区显示、批量／CSV 创建、只读标签查找和内部备注，不增加产品行为。各版本原始失败、执行身份与未完成的生产验收保留原记录；本维护轮的审查和 CI 独立验收。

## 历史阶段摘要（原文保留）

当前 [v0.43.1 备注版本边界](product/scope-v0.43.1.md)已实现，真实 HTTP／客户端回归及完整本地门禁通过，前端 2940 项与四项 100% 覆盖率通过；clean61e938d 的完整 173 项浏览器、18 张原图及精确产品检查通过，Task1 标准完成；唯一独立终审无发现；本地归档与 Task2 标准完成，Task3 已启动，远端交付尚待，见[验收](implementation/v0.43.1-acceptance.md)。不改数据库、权限、依赖或其他资源解析器。

v0.43.0 已完整交付：[PR254](https://github.com/TomyJans/MoeURL/pull/254)最终候选 fbe0fae 真实审查及有效问题闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41562059864)与合并 master646656 的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41567605713)均通过，完整原日志分别核至 EOF。标准 Task1–4、25 条完整裁决报告及全 owned ZIP／解压核验、准确 leaf 可恢复迁出完成。M2 已解决，最终仅延期 M1，本补丁接续处理；未发布部署，见[验收](implementation/v0.43.0-acceptance.md)。下方旧阶段叙述保留历史归属。

当前 [v0.43.0 短链内部备注](product/scope-v0.43.0.md)后端、前端、完整 171 项浏览器及精确产品验证通过，16 张原图已逐张检查。唯一独立终审无阻断问题，两项 Minor 延后；远端审查、CI、合并与 master 验证尚待；旧 metadata／公开访问／CSV 不增加备注，阶段见[验收](implementation/v0.43.0-acceptance.md)。

v0.42.0 已完整交付：[PR253](https://github.com/TomyJans/MoeURL/pull/253)最终候选2eab6cd真实审查和有效意见闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41528785613)与合并master a680b224的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41533004155)均成功，完整原日志分别核至 EOF。标准 Task1–4、25条完整裁决报告、新 whole-owned ZIP／解压全集核与准确leaf可恢复迁出完成，无延期Minor。未发布部署，见[验收](implementation/v0.42.0-acceptance.md)。下方旧阶段叙述保持历史归属。

v0.41.0／[PR249](https://github.com/TomyJans/MoeURL/pull/249)已完整交付：最终候选6829ba3真实审查和有效意见闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41496993103)与合并master9a71bea的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41505792542)均成功，完整日志分别核至 EOF；标准 Task1–4、32 条完整裁决、新 whole-owned ZIP／解压全集核与准确 leaf 可恢复迁出完成，无延期 Minor。未发布部署；见[验收](implementation/v0.41.0-acceptance.md)。下方旧阶段文字保留历史归属，不代表当前仍待交付。

v0.40.1／[PR248](https://github.com/TomyJans/MoeURL/pull/248)已完整交付：最终候选 c43e600 的真实审查／有效问题闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41423729705)与合并 master 00c893ff 的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41430855520)均成功，完整日志核至 EOF。标准 Task1–4、全部 20 条裁决、whole-owned ZIP／解压全集核和准确 leaf 可恢复迁出完成，无延期 Minor；未发布部署。详见[验收](implementation/v0.40.1-acceptance.md)。下方旧开发阶段叙述保留历史归属。

历史阶段记录（后续交付结论见上段）：[v0.40.1 CSV 格式帮助与模板](product/scope-v0.40.1.md)已实现可折叠中英示例和固定公开模板下载。真实页面行为已由 RED 转为 GREEN；78 项边界补验通过，2690 项前端测试全部通过，四项覆盖率指标均为 100%；types、lint 和隔离 build 均通过。下载不改草稿或文件读取，不改解析器、API、数据库、权限或依赖。工作区干净的提交 `9b14027` 的完整 159 项浏览器测试通过；精确产品检查及正常数据库更新后的所选 HIGH／CRITICAL 扫描通过，原图已逐张阅读。唯一终审 `bc53c75` 无代码阻断；该阶段仍需完成 Task3 文档与本地归档收尾，随后进入 Task4 远端交付。当时尚待候选真实审查与候选自身九项 CI；合并、合并后 master 自身九项 CI 和最终归档也未完成。后续完成证据见[验收](implementation/v0.40.1-acceptance.md)。

v0.40.0 已完整交付：[PR247](https://github.com/TomyJans/MoeURL/pull/247) 最新候选 `e2fee88036ab9637c455bbdccc56d1d3c00bfee5` 的真实审查与全部有效意见闭环；[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41401442214) 和合并 master `b4879c0ffd1e7a2048a68479d3fd487227f0926d` 的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41408228013) 均成功，完整日志分别核至 EOF。标准 Task1–4、全部 26 条裁决报告、新 whole-owned ZIP／解压全集核与准确 leaf 可恢复迁出完成，格式示例 M1 当时延期；未发布部署。见[验收](implementation/v0.40.0-acceptance.md)，下方旧阶段文字保留历史归属。

v0.39.0 已完整交付：[PR246](https://github.com/TomyJans/MoeURL/pull/246) 最终候选 `647b013fa1b04f4eb874ceb32d8df97f375c072e` 的真实审查与全部有效意见闭环；[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41367196539) 和合并 master `7bf680b3a487e2ad364589b79d325de15cb9e1bd` 的[九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41371662994) 均成功。master 原 8 项成功，运行器失联的 E2E 单独恢复后 149 项通过；完整成功日志为保留原件的可重建组合，内容核验至 EOF，未冒九项重跑。标准 Task1–4、30 条完整裁决报告、新 whole-owned ZIP／解压全集核与准确 leaf 可恢复迁出均完成，未发布或部署。下方旧阶段保留历史归属。

v0.38.0 已完成交付：[PR245](https://github.com/TomyJans/MoeURL/pull/245) 最终候选 b2d19823c70a59d479bbc8d452f97c174c32bb1d 的真实审查／有效意见已闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41340395109) 与合并 master07d4f6c3af23c4f50cd94021d2af13fe0a889c87 的[九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41344911045) 均成功，完整日志分别核读至 EOF。标准 Task1–4、完整 41 条裁决报告与 whole-owned ZIP／解压全集核、准确 leaf 可恢复迁出完成；未发布或部署。下方旧阶段保留历史归属。

2026-11-01 最新：v0.37.0／PR244 已合并为 master617c12cc8cb07c2ea3173b8d0cc65239aec4f49c；候选与 master 各九 CI、真实审查、标准任务和可恢复归档已完成，未发布部署。当前 [v0.38.0 有界批量创建](product/scope-v0.38.0.md)Task1 已标准完成，前端完整 2534 测试、四项 100%、types／lint／隔离 build 通过；Task2 已在 2b2ee2a 标准完成，Task3 已标准启动；手机提示已真实 RED→GREEN，clean bfb9828 的完整 144 项浏览器、八张原图实读和标准产品／精确镜像扫描通过，唯一终审、本地归档与远端交付仍待。见[规格](specs/2026-11-01-v0.38.0-bulk-create-design.md)、[计划](implementation/v0.38.0-plan.md)与[验收](implementation/v0.38.0-acceptance.md)。下方旧阶段文字保留历史归属。

2026-11-01 当前入口：[v0.36.0 账号时区](product/scope-v0.36.0.md)已经 PR243 合并为 5dc1c8aa34bbc9ba66576efd1ec41d1ce2025e43，候选及 master 各九 CI、真实审查、标准 Task1–4 与完整可恢复归档完成，未发布部署。下一有界阶段为 [v0.37.0 精确记录时间](product/scope-v0.37.0.md)，已完成两表详情和手机提示的本地实现及定向验证，整版交付仍待；见[规格](specs/2026-11-01-v0.37.0-precise-record-times-design.md)、[计划](implementation/v0.37.0-plan.md)、[任务](implementation/v0.37.0-tasks.md)及[验收](implementation/v0.37.0-acceptance.md)。下方旧阶段叙述保持历史归属。

2026-11-01 当前摘要：[v0.36.0 账号时区显示预设](product/scope-v0.36.0.md)按正式[实施计划](implementation/v0.36.0-plan.md)实施：Task1–2 已分别标准完成（90674e6／070627a），完整前端 2443 测试及四项 100%、后端业务 100% 已通过。Task3 在 clean 544a0706 上完整 128 项浏览器通过，5 张原图已实读；标准产品 smoke 与同一精确镜像的正常漏洞库更新扫描通过，两次下载失败与官方镜像恢复分别保留。唯一终审已完成（Critical 0／Important 1／Minor 1），认证暂时失败后时区编辑器无法恢复的问题已真实 RED→GREEN；修复后完整 2449 项前端测试、四项 100%、types／lint／build 已通过。修复候选 b5a3dcea 的新完整 128 项浏览器（10.8 分钟）、5 张原图实读及标准产品／精确镜像扫描已通过；原重连超时失败及不变输入诊断分别留证，不称已证明其根因。本地归档／标准收尾与远端交付仍待；独立本人偏好／CAS、九固定 IANA 与身份轮次隔离，只改显示，不改 UTC 统计、CSV、到期输入或公开访问，无新依赖或权限。v0.35.0／PR239 已完成交付；其后 PR242 有界测试回滚维护已合并为 08b990d70bf30dbe54f885d0b7a3bc9490eacb89，真实审查、候选及 master 各九 CI、标准任务与可恢复归档均完成，未正式发布。下方带时间的旧待做叙述均保留其历史归属，不表示当前仍未交付，也不借旧证据给本版。

2026-10-30 19:06 UTC 文档状态同步（远端状态只据 2026-10-30 18:13:09 UTC 只读快照，非本次实时查询）：Task1–3 已标准完成，Task4 进行中且仅步骤 1 已完成。既有 [PR #239](https://github.com/TomyJans/MoeURL/pull/239) 已推送候选 `c44d23c0c7fe9ff41c52c19bd92dbe3c45636b08`；其自身 [CI run41097109781](https://github.com/TomyJans/MoeURL/actions/runs/41097109781) 九项 SUCCESS，完整 7331 行原始日志现已 ROOT 连续读至 EOF。真实 CodeRabbit review5716229915 的 kind=reviewed、sourceCommitId=coveredCommitId=该候选完整 SHA，review 与 overview 已全文读回；快照 effective open 为 0，但两条新增 outside 文档 Minor 仍须本次字段／状态同步及一次公开处置闭环，不与原五类延期 Minor 混合。本次文档后继的自身 CI、完整原始日志与真实 exact-head 审查仍待，不借 c44 证据；尚未合并、未完成 master 自身 CI／标准 Task4／最终归档清理，未 tag／release／deploy。以下旧阶段与失败记录均为历史，保留实际提交、输入、运行时和证据归属。

历史记录（原文保留）：2026-10-30 12:07 UTC 标准状态：Task1–3 均已实际标准完成，Task3 范围 d7e071f..1e177c5 的 evidence-only gate actual 0；完整 owned 15 文件／933437 bytes 已 ZIP／extract 全集合核（ZIP 313107 bytes），原 12 文件／845867 bytes dispatch 与合同、失败原件保持冻结，live leaf 保留。Task4 已从 1e177c5 标准启动，当前仅准备远端交付；尚无 push／PR／候选 CI／远端审查／merge／master CI／最终档案清理／tag／release／deploy。下方 11:50 的浏览器与精确产品成功仍只归 clean 6e3cd9b，不借给后继文档 SHA，不重复成功 suite、生成器、产品或原图。

2026-10-30 11:50 UTC 当前本地结论：clean 6e3cd9ba7c5df30656af864c132d99f0870966af 的完整浏览器 actual 0／125 passed（12.0m），标准 18178 smoke、精确 image binary／static V0.35.0-6e3cd9b 与完整 sourceURL、同 image Trivy 0.74 正常 DB 下载及 HIGH／CRITICAL（ignore-unfixed=false）三目标均实际通过。完整 777 非 Markdown／769 runtime 路径与 hash／bytes 稳定，准确 owned 资源已收尾；唯一终审 Important 已真实修复并完成受影响门禁，五类旧 Minor 继续延期。Task1–2 标准完成，Task3 仅余本地档案和标准完成，Task4 全部远端待做，无 push／PR／merge／tag／release／deploy。下文带时间的旧 pending／失败为原执行历史，不代当前结论，也不把本地门禁冒候选或 master CI。

2026-10-30 11:11 UTC 最新：clean bc60c4e 的完整 125 项 actual 1，122 passed／3 failed；三个页脚场景、通知回归及 v0.26 双视口均通过，失败为旧 v0.28 双视口通知按钮 detach 与 v0.29 桌面实际未提交目标域名。真实 trace 已逐项核，不据此认定后端或页脚回归。仅两旧 E2E 复用已验证通知 helper／同步真实 pointer 选择并断言实际值后，初始化及两场景双视口共 5 项 actual 0（2.5m），当前隔离 types／lint actual 0；777／769 完整输入稳定、准确 owned 三空。门禁仍归 bc60c4e 加当时两测试 dirty，产品运行时未变；新 clean 完整门禁及精确产品仍待。Task3 in_progress／Task4 pending，无 push／PR／merge；旧执行保持原归属。

2026-10-30 后继浏览器读回：clean 10e0e7a 的通知集成定向 7 项通过；其唯一完整 125 项 actual 1，124 passed／1 failed，三个新页脚场景及旧 v0.29 双视口均通过。失败是旧 v0.26 手机场景未提交预期系统选择，真实 trace 的 POST 仍为 Personal，服务端正确返回 300104，不据此认定页脚或持久化回归。仅同步旧测试的真实 pointer 选择并加精确冲突 payload 断言后，初始化与双视口共 3 项 actual 0，当前隔离 types／lint actual 0；产品运行时不改。新 clean 完整门禁及精确产品仍待，Task3 in_progress／Task4 pending，无 push／PR／merge。下文旧执行保持原提交与环境归属。

历史候选快照（632c619，原文保留）：[v0.35.0 有界页脚链接](product/scope-v0.35.0.md) 已实现最多 5 项有序导航、独立当前权限／完整 CAS／仅键名审计，保留旧纯文本与固定署名。Task1–3 标准完成，后端、前端、完整浏览器和精确产品本地证据保持各自输入归属；Task4 的 [PR #239](https://github.com/TomyJans/MoeURL/pull/239) 候选 632c619 的 [CI](https://github.com/TomyJans/MoeURL/actions/runs/41054453846) 有三项失败，ACE 校验及旧 E2E 选择同步窄修中，当前不可合并、未发布。[规格](specs/2026-10-30-v0.35.0-footer-links-design.md)、[计划](implementation/v0.35.0-plan.md)、[矩阵](implementation/v0.35.0-test-matrix.md)、[任务](implementation/v0.35.0-tasks.md)和[验收](implementation/v0.35.0-acceptance.md)为当前入口；带时间的旧阶段记录不代新候选及 master 门禁。

2026-10-30 09:26 UTC 最新：唯一 fresh 整分支终审已完成（Critical 0／Important 1／新 Minor 0）。ROOT 真实共享语料与已登录 App/session/PG 复现普通 ASCII 双连字符主机前后端分歧；仅 Go 改为逐 ACE 标签 IDNA 校验，92 项同源语料、真实保存和原 API／HTTP 协议已局部 GREEN。原 clean afed568 的 121 项浏览器和精确产品／扫描仍仅属历史，不借给新运行时；当前完整 Go、vet、canonical 业务 100% 与 checker 10 项均 actual 0，隔离 types／lint 已通过；完整 775 非 Markdown 输入逐项稳定，Linux 完整 race／scanner 也已 actual 0；scanner called 0／imported 0／required 3，不冒零公告，新 clean 浏览器及精确产品仍待。Task1–2 标准完成、Task3 in_progress／Task4 pending，原五类 Minor 延期，无 push／PR／merge。

[v0.34.0 站点强调色预设](product/scope-v0.34.0.md) 已由 [PR #237](https://github.com/TomyJans/MoeURL/pull/237) 于 2026-10-29T21:10:29Z 合并为 fc88c0e8b9192174e62b225fdc3cb0b87a253451。最终候选 99ebef5 的 [PR CI](https://github.com/TomyJans/MoeURL/actions/runs/40949991695) 与该合并的 [master CI](https://github.com/TomyJans/MoeURL/actions/runs/40955501280) 各九项成功，真实审查覆盖最终候选、全部有效意见闭环；标准 Task1–4、完整最终归档与准确 owned leaf 可恢复清理完成，未正式发布。固定 iris／ocean／forest 三预设、独立 CAS 与仅键名审计保持既有主题模式、个人偏好和公开访问；任意颜色编辑仍未开放；本次维护不改依赖、权限或 schema。原失败、逐候选运行时和当时延期三项 Minor 见[验收](implementation/v0.34.0-acceptance.md)。当前[独立验证与文档维护](implementation/2026-10-30-site-accent-closeout-plan.md)不新增业务版本；补验 Task1 已标准完成，维护自己的终审及 PR／CI／合并仍待做。

[v0.33.1 首页文案反馈补丁](product/scope-v0.33.1.md) 已由 [PR #232](https://github.com/TomyJans/MoeURL/pull/232) 合并为 `cf5d5a64`。最终候选 `91cf9d5` 的 [PR CI](https://github.com/TomyJans/MoeURL/actions/runs/40885738492) 与该合并的 [master CI](https://github.com/TomyJans/MoeURL/actions/runs/40892523382) 各九成功，真实最新 CodeRabbit 覆盖最终候选、有效意见闭环；标准 Task1–3、完整最终归档及准确 leaf 可恢复清理完成。原本地执行 SHA、失败、42 项裁决和限制保持[验收](implementation/v0.33.1-acceptance.md)归属；未正式发布。当前文档同步属于独立[维护轮](implementation/2026-10-29-delivery-status-plan.md)，不将上述 CI 归属本轮文档提交。

[v0.33.0 首页文案](product/scope-v0.33.0.md) 已通过 [PR #231](https://github.com/TomyJans/MoeURL/pull/231) 合并为 `811d6c57`。最终 `34a520b` 的 [PR CI](https://github.com/TomyJans/MoeURL/actions/runs/40852026042) 与合并 [master CI](https://github.com/TomyJans/MoeURL/actions/runs/40858639758) 各九成功，真实最新审查／全部有效意见闭环，标准 Task1–4、完整最终归档与准确 owned leaf 可恢复清理完成。三个 Minor 在该版延期，原候选／运行时及失败保持[验收](implementation/v0.33.0-acceptance.md)归属，未正式发布。

[v0.32.0 二维码外观预设](product/scope-v0.32.0.md) 已由 [PR #230](https://github.com/TomyJans/MoeURL/pull/230) 合并为 `99f87709`。最终候选 `28214ef` 的 [PR CI](https://github.com/TomyJans/MoeURL/actions/runs/40816638924) 与合并 [master CI](https://github.com/TomyJans/MoeURL/actions/runs/40821882951) 各九成功，真实最新审查／有效意见闭环；标准 Task1–4 与最终完整归档均完成。原单元、各候选浏览器／七图与精确产品仍按[验收](implementation/v0.32.0-acceptance.md)归属，未正式发布。

v0.31.0 已通过 [PR #229](https://github.com/TomyJans/MoeURL/pull/229) 于 2026-10-28T18:44:58Z 合并为 `c671205182f92d7a5396ebf4e3589d85d155dd2b`。最终候选 `e9c3025` 的 [PR CI](https://github.com/TomyJans/MoeURL/actions/runs/40741884841) 与该合并的 [master CI](https://github.com/TomyJans/MoeURL/actions/runs/40748005532) 各九项成功，真实 CodeRabbit 覆盖最终候选，全部有效意见闭环；标准 Task1–4 和完整最终 SDD 归档核验已完成。仅 Google／手动创建草稿，无正式发布或外部 Google 互通验收。逐候选及原失败见[验收](implementation/v0.31.0-acceptance.md)。

v0.30.0 已通过 [PR #228](https://github.com/TomyJans/MoeURL/pull/228) 于 2026-10-28T13:21:25Z 合并为 `d582fba02772e62f2f3af2fe11e485728f5c0097`。最终候选 `f54567d` 的 [PR CI #40686801162](https://github.com/TomyJans/MoeURL/actions/runs/40686801162) 与该合并的 [master CI #40695791448](https://github.com/TomyJans/MoeURL/actions/runs/40695791448) 各九项成功，真实 CodeRabbit 覆盖最终候选、有效意见全部闭环；标准 Task1–4 与完整最终 SDD 归档核验已完成。未正式发布或部署。范围、逐候选验证、原失败及运行归属见[验收](implementation/v0.30.0-acceptance.md)；不将旧本地浏览器或产品制品重归属给合并提交，不扩自定义组、多组或 OIDC 映射。

[v0.29.0 每域名默认跳转方式](product/scope-v0.29.0.md) 已通过 [PR #227](https://github.com/TomyJans/MoeURL/pull/227) 于 2026-10-28T04:16:45Z 合并为 `8af05d60fb89769f7aaabf4da4906ed411fdad48`。最终 `4dfa4d43` 的 [PR CI](https://github.com/TomyJans/MoeURL/actions/runs/40629796924) 与合并 [master CI](https://github.com/TomyJans/MoeURL/actions/runs/40631422772) 各九成功，实际 CodeRabbit 覆盖最终且有效意见全部闭环。旧 API 省略 redirectMode 仍 direct，默认只用于新面板初选，不改已有短链；唯一独立终审、root 修复、原失败及逐候选制品见[任务](implementation/v0.29.0-tasks.md)和[验收](implementation/v0.29.0-acceptance.md)。尚未正式发布。

此前功能 [v0.25.0 操作审计 CSV](product/scope-v0.25.0.md) 已由 PR #222 合并，其旧合并 CI 的手机 E2E 失败保持历史归属。后继[维护 PR #223](https://github.com/TomyJans/MoeURL/pull/223) 已合并为 `cafacf15`，精确最终 head 的 [PR CI](https://github.com/TomyJans/MoeURL/actions/runs/40415038034) 与新合并的 [master CI](https://github.com/TomyJans/MoeURL/actions/runs/40421454231) 各 9 成功，实际 CodeRabbit 已覆盖最终变更，无有效未解决问题。恢复证据见[维护验收](implementation/2026-10-27-frontend-security-dependencies-acceptance.md)；尚未正式发布。

v0.26.0 个人默认已由 PR #224 合并，逐候选证据见[验收](implementation/v0.26.0-acceptance.md)。[v0.27.0 域名排序](product/scope-v0.27.0.md) 已通过 [PR #225](https://github.com/TomyJans/MoeURL/pull/225) 合并为 `8c024b5035226285ea76571c8b6a50ceb2d19440`，最终 `64751e5` 的 [PR CI](https://github.com/TomyJans/MoeURL/actions/runs/40486914108) 与合并 [master CI](https://github.com/TomyJans/MoeURL/actions/runs/40493457478) 各 9 成功，真实 CodeRabbit 覆盖最终且有效意见闭环，尚未发布；原始候选／制品和失败仍按[验收](implementation/v0.27.0-acceptance.md)独立归属。

[v0.28.0 用户组默认域名](product/scope-v0.28.0.md) 已通过 [PR #226](https://github.com/TomyJans/MoeURL/pull/226) 于 2026-10-27T21:21:01Z 合并为 `b1b1e4112ba92708becf59c875cff8bff109c3ec`。最终 `028008114edda315cfaef0f2effbc0c6c127ae7c` 的 [PR CI #40575287235](https://github.com/TomyJans/MoeURL/actions/runs/40575287235) 与该合并的 [master CI #40586040807](https://github.com/TomyJans/MoeURL/actions/runs/40586040807) 各九项成功；真实 CodeRabbit 覆盖最终候选，全部有效意见闭环。设计、唯一独立终审、集中修复、原失败和逐候选制品归属见[验收](implementation/v0.28.0-acceptance.md)。尚未正式发布。

[v0.25.0 操作审计 CSV 导出](product/scope-v0.25.0.md) 已合并按 UTC 日期与操作者／资源／动作筛选的完整元数据下载，最多 1000 条／8 MiB，新增受保护管理员权限并保持业务值与秘密隔离。设计与逐候选证据见[规格](specs/2026-10-27-v0.25.0-audit-export-design.md)、[计划](implementation/v0.25.0-plan.md)、[任务](implementation/v0.25.0-tasks.md)及[验收](implementation/v0.25.0-acceptance.md)。当前[开发依赖安全维护](implementation/2026-10-27-frontend-security-dependencies-plan.md) 同时处理 4 条工具链公告及上述 E2E 提示关闭同步，不新增产品版本；进度见[维护验收](implementation/2026-10-27-frontend-security-dependencies-acceptance.md)。

v0.24.0 整分支终审已完成，统一修复候选 `7cd277b2` 补齐真实父页授权恢复、服务端日期权威及固定 E2E 分类／已加载页面撤权回归；新门禁、工作树生成物隔离偏差及已通过的独立定向复审结论见本版验收。

主分支已合并 [全站统计、匿名访问明细与操作审计](product/scope-v0.18.0.md)。管理页为 `/admin/dashboard`、`/admin/audit`，访问明细保留在单短链分析页中；权限、隐私、事务与保留边界见 [设计](specs/2026-10-22-v0.18.0-analytics-audit-design.md)。分阶段本地门禁、候选树及剩余远端／发布验证分别记录在 [验收](implementation/v0.18.0-acceptance.md)，功能已通过 PR #208 合并为 `0f01a2e5`，尚未正式发布。

整分支终审的统一修复已通过定向复审，范围往返、卸载重建、跨 UTC 午夜与父聚合身份隔离均有回归。原完整门禁候选 `721206c` 的前端、68 项 E2E、production smoke、精确镜像扫描及证据 ZIP 另行保留；原分支最后实现候选 `e476f87d` 包含权限集合审计修复，已重跑后端门禁，尚未重跑前端、完整浏览器及镜像门禁，详见 v0.18.0 验收。

MoeURL 文档按实施导向组织，目标是让产品规划、功能规格、技术基线和实施计划各自边界清晰，便于后续按阶段开发。

## 阅读顺序

先阅读 [开发进度与能力清单](product/development-status.md)：按模块查看已实现、部分实现、待开发和待验证事项；再阅读 [产品总览](product/overview.md) 与 [路线图](product/roadmap.md)。进度清单集中维护当前状态，scope 定义版本边界，acceptance 保留指定提交和环境的证据。

此前 [v0.11.0 短链标题与标签](product/scope-v0.11.0.md) 的设计见 [元数据规格](specs/2026-10-13-v0.11.0-link-metadata-design.md)，执行与证据见 [实施计划](implementation/v0.11.0-plan.md)、[任务清单](implementation/v0.11.0-tasks.md) 和 [验收清单](implementation/v0.11.0-acceptance.md)。[v0.10.0 最大访问次数](product/scope-v0.10.0.md) 已实现，其 [验证记录](implementation/v0.10.0-acceptance.md) 与其他版本保持独立。

[v0.12.0 自定义短码](product/scope-v0.12.0.md) 已通过 PR #185 合并为 `17e1f766`。只允许创建时指定短码，不修改已发布地址；规则见 [设计](specs/2026-10-15-v0.12.0-custom-slugs-design.md)，原分支本地门禁与独立审查见 [验收清单](implementation/v0.12.0-acceptance.md)，不据此声称正式发布。

[v0.13.0 个人密码修改](product/scope-v0.13.0.md) 已通过 PR #186 合并为 `a52733cc`；校验当前密码后原子更新并撤销旧会话。见 [设计](specs/2026-10-15-v0.13.0-password-change-design.md)、[实施计划](implementation/v0.13.0-plan.md)、[任务清单](implementation/v0.13.0-tasks.md) 和 [验收记录](implementation/v0.13.0-acceptance.md)。合并不替代目标 CI 或生产验收证据。

[v0.14.0 统计日期范围](product/scope-v0.14.0.md) 已通过 PR #187 合并为 `c864ce3a`，支持近 7／30／90 天和有界自定义 UTC 区间；见 [设计](specs/2026-10-15-v0.14.0-analytics-date-range-design.md)、[实施计划](implementation/v0.14.0-plan.md)、[任务清单](implementation/v0.14.0-tasks.md) 与 [原分支验收记录](implementation/v0.14.0-acceptance.md)。

[v0.15.0 账号语言与主题偏好](product/scope-v0.15.0.md) 已通过 PR #190 合并为 `2ec7eaa4`；显式账号保存、登录加载和浏览器偏好隔离的原分支证据见 [验收记录](implementation/v0.15.0-acceptance.md)，不替代合并提交或发布验证。

[v0.16.0 聚合统计 CSV 导出](product/scope-v0.16.0.md) 已通过 PR #191 合并为 `bd4c2625`，未正式发布；仅导出单短链已应用 UTC 区间的匿名聚合。见 [设计](specs/2026-10-16-v0.16.0-analytics-export-design.md)、[实施计划](implementation/v0.16.0-plan.md)、[任务清单](implementation/v0.16.0-tasks.md) 与 [原分支验收记录](implementation/v0.16.0-acceptance.md)。

[v0.17.0 短链批量管理](product/scope-v0.17.0.md) 已通过 PR #198 合并为 `3eda85de`，支持当前列表多选与最多 100 条的原子批量启停／软删除。历史主分支候选 `c4928a85` 包含当时的依赖与 Go 证书安全修复，其完整目标 CI 9 项通过；功能合并和历史 CI 不等于当前候选或正式发布通过。范围与实际证据见 [设计](specs/2026-10-16-v0.17.0-bulk-link-management-design.md)、[计划](implementation/v0.17.0-plan.md)、[任务清单](implementation/v0.17.0-tasks.md) 和 [验收记录](implementation/v0.17.0-acceptance.md)。

2026-10-14 全站前端视觉更新沿用既有业务范围，设计见 [视觉与交互规范](specs/2026-10-14-ui-refresh-design.md)，执行与证据见 [实施计划](implementation/2026-10-14-ui-refresh-plan.md) 和 [本地验收](implementation/2026-10-14-ui-refresh-acceptance.md)。

2026-10-15 配色更新为 [鸢尾蓝与薄荷青](specs/2026-10-15-color-refresh-design.md)，替代前述灰蓝配色，保留标准列表与布局；执行与证据见 [实施计划](implementation/2026-10-15-color-refresh-plan.md) 和 [本地验收](implementation/2026-10-15-color-refresh-acceptance.md)。

需要了解既有模块的设计和实施过程时，继续按以下索引阅读；列表中的早期版本范围不代表当前全部能力：

1. [产品总览](product/overview.md)：了解 MoeURL 的定位、目标和核心原则。
2. [v0.9.0 范围](product/scope-v0.9.0.md)：确认已实现的系统设置、站点品牌和本地登录开关边界，以及仍待补齐的目标环境证据。
   详细技术设计见 [v0.9.0 系统设置与站点品牌基础闭环设计](superpowers/specs/2026-10-09-v0.9.0-system-settings-design.md)。
   工程推进参见 [v0.9.0 实施计划](implementation/v0.9.0-plan.md)、[详细实现计划](implementation/v0.9.0-detailed-plan.md)、[任务清单](implementation/v0.9.0-tasks.md) 与 [验收清单](implementation/v0.9.0-acceptance.md)。
3. [v0.8.0 范围](product/scope-v0.8.0.md)：确认多域名管理范围、升级边界及历史合并提交的 CI 与容器验证记录。
   工程推进参见 [v0.8.0 实施计划](implementation/v0.8.0-plan.md)、[任务清单](implementation/v0.8.0-tasks.md) 与 [验收清单](implementation/v0.8.0-acceptance.md)。
4. [v0.7.0 范围](product/scope-v0.7.0.md)：确认多提供商 OIDC 登录的范围、账号供应规则和非目标。
5. [v0.7.0 OIDC 登录设计](specs/2026-09-11-v0.7.0-oidc-login-design.md)：确认协议、密钥、外部身份、并发和回滚设计。
6. [v0.7.0 详细实现计划](implementation/v0.7.0-detailed-plan.md)：查看 OIDC 的 TDD 切片，并在 [v0.7.0 验收清单](implementation/v0.7.0-acceptance.md) 跟踪真实证据。
7. [v0.6.0 范围](product/scope-v0.6.0.md)：回看生产就绪版本的边界、部署目标和仍待补齐的目标环境证据。
8. [v0.6.0 生产就绪设计](specs/2026-08-29-v0.6.0-production-readiness-design.md)：确认单机 Compose、外部 TLS 反向代理、安全、生命周期和运维设计。
9. [v0.5.0 范围](product/scope-v0.5.0.md)：回看已完成的内置用户组权限管理边界。
10. [v0.5.0 功能设计](specs/2026-08-20-v0.5.0-user-group-permission-management-design.md)：回看权限目录、预设、保护规则、并发和页面状态。
11. [v0.4.0 范围](product/scope-v0.4.0.md)：回看已完成的确认页访问边界。
12. [v0.4.0 功能设计](specs/2026-08-13-v0.4.0-confirmation-page-access-design.md)：回看模式、权限、访问状态机和统计口径。
13. [v0.3.0 范围](product/scope-v0.3.0.md)：回看受保护短链访问的实现边界。
14. [v0.3.0 功能设计](specs/2026-08-04-v0.3.0-protected-link-access-design.md)：回看密码、限流、授权和访问流程设计。
15. [v0.2.0 范围](product/scope-v0.2.0.md)：回看短链访问体验与生命周期的实现边界。
16. [v0.2.0 功能设计](specs/2026-08-02-v0.2.0-link-experience-design.md)：回看中间页、过期时间、二维码和事件设计。
17. [统计与事件](specs/statistics-and-events.md)：确认短链访问事件、基础统计和维度统计口径。
18. [短链](specs/short-links.md)：确认短链访问、状态和事件记录调用点。
19. [跳转模式](specs/redirect-modes.md)：确认直接跳转、中间页和确认页边界。
20. [功能规格](specs/)：按模块查看权限、短链、用户、域名、页面、跳转、统计、主题和后台设计。
21. [技术选型决策](implementation/technical-decision.md)：确认 Go + Vue 技术栈和选型理由。
22. [技术基线](implementation/technical-baseline.md)：确认仓库结构、模块边界、API、数据库、测试和部署约定。
23. [Agent 自主交付规范](implementation/agent-delivery-guidelines.md)：确认新版本、跨模块、review 修复、CI 门禁和生产化任务的统一执行约定。
24. [实施文档](implementation/)：查看工程计划、阶段任务和验收记录。

## 此前合并：v0.19.0

[用户组成员迁移](product/scope-v0.19.0.md) 已通过 PR #211 合并为 `c08b67b2`，尚未正式发布。原候选和后续 CI 修复证据见 [验收](implementation/v0.19.0-acceptance.md)，不替代新合并提交目标 CI。

## 此前合并：v0.18.0

[全站统计、匿名访问明细与操作审计](product/scope-v0.18.0.md) 已通过 PR #208 合并为 `0f01a2e5`，尚未正式发布。原分支统一终审修复与本地验证保持原候选归属。查询权限、隐私和事务原子性见 [设计](specs/2026-10-22-v0.18.0-analytics-audit-design.md)，执行与证据见 [计划](implementation/v0.18.0-plan.md)、[任务](implementation/v0.18.0-tasks.md) 和 [验收](implementation/v0.18.0-acceptance.md)。

## 部署与运维

- [单机 Docker Compose 部署](deployment/single-host-compose.md)：准备秘密、首次启动、Caddy/Nginx TLS 和来源级限流。
- [PostgreSQL 备份与隔离恢复](deployment/backup-and-restore.md)：创建自定义格式备份并在隔离 project 验证恢复。
- [升级、回退与灾难恢复](deployment/upgrade-and-recovery.md)：执行升级前检查、显式 migration、失败回退和主机丢失演练。

## 文档分层

### 产品层

产品层文档位于 [product](product/) 目录，用于描述产品方向、版本边界和路线图。

- [产品总览](product/overview.md)
- [开发进度与能力清单](product/development-status.md)
- [v0.24.0 匿名访问记录导出范围](product/scope-v0.24.0.md)
- [v0.25.0 操作审计导出范围](product/scope-v0.25.0.md)
- [v0.0.1 范围](product/scope-v0.0.1.md)
- [v0.0.2 范围](product/scope-v0.0.2.md)
- [v0.0.3 范围](product/scope-v0.0.3.md)
- [v0.0.4 范围](product/scope-v0.0.4.md)
- [v0.1.0 范围](product/scope-v0.1.0.md)
- [v0.1.1 范围](product/scope-v0.1.1.md)
- [v0.1.2 范围](product/scope-v0.1.2.md)
- [v0.2.0 范围](product/scope-v0.2.0.md)
- [v0.3.0 范围](product/scope-v0.3.0.md)
- [v0.4.0 范围](product/scope-v0.4.0.md)
- [v0.5.0 范围](product/scope-v0.5.0.md)
- [v0.6.0 范围](product/scope-v0.6.0.md)
- [v0.7.0 范围](product/scope-v0.7.0.md)
- [v0.8.0 范围](product/scope-v0.8.0.md)
- [v0.9.0 范围](product/scope-v0.9.0.md)
- [v0.10.0 范围](product/scope-v0.10.0.md)
- [v0.11.0 范围](product/scope-v0.11.0.md)
- [v0.12.0 范围](product/scope-v0.12.0.md)
- [v0.13.0 范围](product/scope-v0.13.0.md)
- [v0.14.0 范围](product/scope-v0.14.0.md)
- [v0.15.0 范围](product/scope-v0.15.0.md)
- [v0.90.0 导出清单恢复范围](product/scope-v0.90.0.md)
- [路线图](product/roadmap.md)

### 功能规格层

功能规格层文档位于 [specs](specs/) 目录，用于描述各模块的稳定产品规格。实施计划应引用这些文档，而不是在计划中重复定义产品规则。

- [权限模型](specs/permissions.md)
- [v0.9.0 系统设置与站点品牌基础闭环设计](superpowers/specs/2026-10-09-v0.9.0-system-settings-design.md)
- [v0.7.0 多提供商 OIDC 登录设计](specs/2026-09-11-v0.7.0-oidc-login-design.md)
- [v0.6.0 生产就绪设计](specs/2026-08-29-v0.6.0-production-readiness-design.md)
- [v0.5.0 用户组权限管理设计](specs/2026-08-20-v0.5.0-user-group-permission-management-design.md)
- [v0.4.0 确认页访问设计](specs/2026-08-13-v0.4.0-confirmation-page-access-design.md)
- [v0.3.0 受保护短链访问设计](specs/2026-08-04-v0.3.0-protected-link-access-design.md)
- [用户与认证](specs/users-and-auth.md)
- [个人密码修改设计](specs/2026-10-15-v0.13.0-password-change-design.md)
- [短链](specs/short-links.md)
- [v0.11.0 短链标题与标签设计](specs/2026-10-13-v0.11.0-link-metadata-design.md)
- [v0.12.0 自定义短码设计](specs/2026-10-15-v0.12.0-custom-slugs-design.md)
- [域名](specs/domains.md)
- [跳转模式](specs/redirect-modes.md)
- [统计与事件](specs/statistics-and-events.md)
- [v0.24.0 匿名访问记录导出设计](specs/2026-10-26-v0.24.0-visit-record-export-design.md)
- [v0.25.0 操作审计导出设计](specs/2026-10-27-v0.25.0-audit-export-design.md)
- [v0.14.0 统计日期范围设计](specs/2026-10-15-v0.14.0-analytics-date-range-design.md)
- [v0.15.0 账号语言与主题偏好设计](specs/2026-10-16-v0.15.0-account-preferences-design.md)
- [导航与页面](specs/navigation-and-pages.md)
- [主题与多语言](specs/themes-and-i18n.md)
- [管理后台](specs/admin.md)

### 实施层

实施层文档位于 [implementation](implementation/) 目录，用于承载技术决策、技术基线、工程计划、任务拆分和验收记录。

v0.9.0 系统设置与站点品牌基础闭环的功能实现已经完成；功能提交 `900037d` 的 Go、前端单元覆盖率、静态检查、构建、SQLC 和 Compose 配置门禁已完成复验，该提交的全量 Playwright、目标 Node.js 26、完整 Compose smoke、目标 CI、Linux race、安全扫描、外部真实 OIDC 和生产发布验收仍待补齐。v0.8.0 多域名管理的功能实现已完成；合并提交 `f818a7e8` 对应的 PR 合并验证已通过全量 CI、Linux race、安全扫描、Playwright 与 Compose smoke。真实 DNS/TLS、隔离恢复和生产发布验收仍待目标环境证据，不能视为已发布能力。v0.7.0 多提供商 OIDC 登录的功能实现与本地门禁已完成，外部互操作和发布验收仍待证据；v0.6.0 生产就绪闭环的代码实现已完成、生产验收仍待目标环境证据。涉及认证扩展时先阅读 v0.9.0 与 v0.7.0 范围、设计、实施计划和验收清单；涉及生产部署时继续阅读 v0.6.0 对应文档。

当前实施层文档包括：

- [Agent 自主交付规范](implementation/agent-delivery-guidelines.md)
- [当前 v0.90.0 实施计划](superpowers/plans/2026-11-18-v0.90.0-export-manifest-restore.md)
- [v0.90.0 任务清单](implementation/v0.90.0-tasks.md)
- [v0.90.0 验收记录](implementation/v0.90.0-acceptance.md)
- [v0.77.0 历史实施计划](implementation/v0.77.0-plan.md)
- [v0.77.0 历史验收](implementation/v0.77.0-acceptance.md)
- [最近维护交付 v0.76.1 验收](implementation/v0.76.1-acceptance.md)
- [已交付产品 v0.76.0 验收](implementation/v0.76.0-acceptance.md)
- [历史 v0.75.3 验收](implementation/v0.75.3-acceptance.md)
- [v0.24.0 计划](implementation/v0.24.0-plan.md)
- [v0.24.0 任务](implementation/v0.24.0-tasks.md)
- [v0.24.0 验收](implementation/v0.24.0-acceptance.md)
- [v0.25.0 计划](implementation/v0.25.0-plan.md)
- [v0.25.0 任务](implementation/v0.25.0-tasks.md)
- [v0.25.0 验收](implementation/v0.25.0-acceptance.md)
- [技术选型决策](implementation/technical-decision.md)
- [技术基线](implementation/technical-baseline.md)
- [初始化、密码与操作反馈本地验证记录](implementation/2026-10-14-auth-feedback-acceptance.md)
- [控制台导航、版本标识与界面细节计划](implementation/2026-10-14-ui-details-plan.md)
- [控制台导航、版本标识与界面细节本地验收](implementation/2026-10-14-ui-details-acceptance.md)
- [标准列表与页脚链接调整](implementation/2026-10-15-standard-lists-plan.md)
- [标准列表与页脚链接本地验收](implementation/2026-10-15-standard-lists-acceptance.md)
- [v0.11.0 实施计划](implementation/v0.11.0-plan.md)
- [v0.12.0 实施计划](implementation/v0.12.0-plan.md)
- [v0.13.0 实施计划](implementation/v0.13.0-plan.md)
- [v0.13.0 任务清单](implementation/v0.13.0-tasks.md)
- [v0.13.0 验收记录](implementation/v0.13.0-acceptance.md)
- [v0.14.0 实施计划](implementation/v0.14.0-plan.md)
- [v0.14.0 任务清单](implementation/v0.14.0-tasks.md)
- [v0.14.0 验收记录](implementation/v0.14.0-acceptance.md)
- [v0.12.0 任务清单](implementation/v0.12.0-tasks.md)
- [v0.12.0 验收清单](implementation/v0.12.0-acceptance.md)
- [v0.11.0 任务清单](implementation/v0.11.0-tasks.md)
- [v0.11.0 验收清单](implementation/v0.11.0-acceptance.md)
- [v0.9.0 实施计划](implementation/v0.9.0-plan.md)
- [v0.9.0 任务级实施清单](implementation/v0.9.0-tasks.md)
- [v0.9.0 验收清单](implementation/v0.9.0-acceptance.md)
- [v0.9.0 详细实现计划](implementation/v0.9.0-detailed-plan.md)
- [v0.8.0 实施计划](implementation/v0.8.0-plan.md)
- [v0.8.0 任务级实施清单](implementation/v0.8.0-tasks.md)
- [v0.8.0 验收清单](implementation/v0.8.0-acceptance.md)
- [v0.7.0 实施计划](implementation/v0.7.0-plan.md)
- [v0.7.0 详细实现计划](implementation/v0.7.0-detailed-plan.md)
- [v0.7.0 任务级实施清单](implementation/v0.7.0-tasks.md)
- [v0.7.0 验收清单](implementation/v0.7.0-acceptance.md)
- [v0.6.0 实施计划](implementation/v0.6.0-plan.md)
- [v0.6.0 详细实现计划](implementation/v0.6.0-detailed-plan.md)
- [v0.6.0 任务级实施清单](implementation/v0.6.0-tasks.md)
- [v0.6.0 验收清单](implementation/v0.6.0-acceptance.md)
- [v0.2.0 实施计划](implementation/v0.2.0-plan.md)
- [v0.2.0 详细实现计划](implementation/v0.2.0-detailed-plan.md)
- [v0.2.0 任务级实施清单](implementation/v0.2.0-tasks.md)
- [v0.2.0 验收清单](implementation/v0.2.0-acceptance.md)
- [v0.3.0 实施计划](implementation/v0.3.0-plan.md)
- [v0.3.0 详细实现计划](implementation/v0.3.0-detailed-plan.md)
- [v0.3.0 任务级实施清单](implementation/v0.3.0-tasks.md)
- [v0.3.0 验收清单](implementation/v0.3.0-acceptance.md)
- [v0.4.0 实施计划](implementation/v0.4.0-plan.md)
- [v0.4.0 详细实现计划](implementation/v0.4.0-detailed-plan.md)
- [v0.4.0 任务级实施清单](implementation/v0.4.0-tasks.md)
- [v0.4.0 验收清单](implementation/v0.4.0-acceptance.md)
- [v0.5.0 实施计划](implementation/v0.5.0-plan.md)
- [v0.5.0 详细实现计划](implementation/v0.5.0-detailed-plan.md)
- [v0.5.0 任务级实施清单](implementation/v0.5.0-tasks.md)
- [v0.5.0 验收清单](implementation/v0.5.0-acceptance.md)
- [v0.0.1 工程实施合同](implementation/v0.0.1-implementation-contract.md)
- [v0.0.1 实施规划](implementation/v0.0.1-plan.md)
- [v0.0.1 工程实施计划](implementation/v0.0.1-engineering-plan.md)
- [v0.0.1 任务级实施清单](implementation/v0.0.1-tasks.md)
- [v0.0.1 验收清单](implementation/v0.0.1-acceptance.md)
- [v0.0.2 实施计划](implementation/v0.0.2-plan.md)
- [v0.0.2 任务级实施清单](implementation/v0.0.2-tasks.md)
- [v0.0.2 验收清单](implementation/v0.0.2-acceptance.md)
- [v0.0.3 实施计划](implementation/v0.0.3-plan.md)
- [v0.0.3 任务级实施清单](implementation/v0.0.3-tasks.md)
- [v0.0.3 验收清单](implementation/v0.0.3-acceptance.md)
- [v0.0.4 实施计划](implementation/v0.0.4-plan.md)
- [v0.0.4 任务级实施清单](implementation/v0.0.4-tasks.md)
- [v0.0.4 验收清单](implementation/v0.0.4-acceptance.md)
- [v0.1.0 实施计划](implementation/v0.1.0-plan.md)
- [v0.1.0 任务级实施清单](implementation/v0.1.0-tasks.md)
- [v0.1.0 验收清单](implementation/v0.1.0-acceptance.md)
- [v0.1.1 实施计划](implementation/v0.1.1-plan.md)
- [v0.1.1 任务级实施清单](implementation/v0.1.1-tasks.md)
- [v0.1.1 验收清单](implementation/v0.1.1-acceptance.md)
- [v0.1.2 实施计划](implementation/v0.1.2-plan.md)
- [v0.1.2 任务级实施清单](implementation/v0.1.2-tasks.md)
- [v0.1.2 验收清单](implementation/v0.1.2-acceptance.md)
