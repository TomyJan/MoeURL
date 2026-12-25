# 路线图

## 当前开发（2026-11-28，v0.94.0）

v0.93.0 [自定义组批量成员迁移](scope-v0.93.0.md)已由 PR #424 squash 合并为 `ca25239d377900f2c681006425e1b27ed96196f4`，tree／唯一 parent 与准确 CodeRabbit 无 actionable 结果均已核实；whole-owned ZIP、逐项校验、离线恢复、`git fsck --full` 及专属 worktree／分支清理完成。隔离 PostgreSQL fallback 不代表 Goose CLI、标准 Compose／Dockerfile 或 CI；产品未正式发布，见[验收](../implementation/v0.93.0-acceptance.md)。

当前推进 [v0.94.0 多组补充授权](scope-v0.94.0.md)交付：主组保持唯一，补充自定义组叠加现有权限与域名授权，默认域名继续由主组确定。Task 1–4 的实现与本地验收已完成；Task 3 由 PR #431/#432/#433/#436 合并。PR #437 已完成准确 CodeRabbit review、正常 squash 合并及 whole-owned 可恢复归档；PR #435 的 UI 准确审查及集成仍待。详细代码、coverage、桌面／手机真实浏览器和合并身份边界见[验收](../implementation/v0.94.0-acceptance.md)。目标 CI、标准构建、正式发布与整版最终验收未完成。

## 最近完成（2026-11-25，v0.92.0）

[自定义用户组](scope-v0.92.0.md) Task 1–6 已完成。PR #421 已正常 squash 合并为 `f2d53c76`，tree／唯一 parent 已独立核验，core 分支归档及本地／远端清理已完成；PR #420 已以准确 head `8ed359ee` 正常 squash 合并为 `367bfe6d`，最终差异为 53 个前端／验收文件。CodeRabbit 对准确 head 的 review 结论为无 actionable comments；请求 `7151716233`，bot 回执 `7151718099`。PR #420 merge identity、whole-owned 归档与 feature 分支／worktree 清理均已核验。前端 coverage、typecheck、lint、build 与隔离 fallback 浏览器结果均按原执行身份记录，fallback 不代表标准 Dockerfile build／CI。不查 CI、不发布部署。

2026-11-25：master `733f9da1` 的完整浏览器运行是 543 passed／3 failed／6 未运行／1 skipped（553 项）。两个账号切换历史 E2E 的路由驱动已修正，保留迟到响应隔离检查；三个受影响完整文件 38/38（含 setup）通过。v0.75.2 原清理登录超时未复现，原因仍未确认。单轮全量 suite、标准 Dockerfile build／CI 与发布结果继续分别记录，见[v0.91 验收](../implementation/v0.91.0-acceptance.md)。

## 最近完成（2026-11-22，v0.91.0）

[短链跨页手动选择](scope-v0.91.0.md)：本人和全站列表保留同一筛选下最多 100 条手动勾选；切页／更改每页条数保留选择，筛选变化清空；表头全选／半选只反映当前页。不提供跨页全选，不新增 API、数据库、权限或依赖。实现 PR #402、文档 PR #403、E2E 跟进 PR #405/#406 已正常 squash 合并，merge 身份均经 API 与独立 fetch 核验。主流程及历史分页回归共 34 项真实浏览器测试通过；较早源码树的完整 `test:e2e` 历史运行未通过（551 项：453 passed、51 failed、46 未运行、1 skipped），不是当前 HEAD 结果；修正后的全量套件尚未重跑。feedback 标准复测曾为 17/18，最新完整文件为 18/18；完整前端 lint 已通过。PR #407 已正常合并；PR #413 已经 CodeRabbit 准确 head 审查（最新摘要为无 actionable comments）并 squash 合并为 `2a8b37ed`。目标 CI 和正式验收状态见[开发进度](development-status.md)与[验收](../implementation/v0.91.0-acceptance.md)。不查 CI、不发布部署。

## 最近完成（2026-11-18，v0.89.0）

[有限 CSV 表头匹配](scope-v0.89.0.md)采用主动点击填空，避免上传时自动选择、模糊推断与历史恢复；保留八协议和手动应用，不新增后端、权限、数据库或依赖。PR #386 已获准确 head 的真实 CodeRabbit reviewed 并正常 squash 合入，API 与独立 fetch 核验完成；候选完整本地门禁和中英桌面／390 px 浏览器 5/5 已通过。whole-owned 恢复归档与本版验收已闭合，PR #385 的文档跟进也已完成。见[验收](../implementation/v0.89.0-acceptance.md)；不查 CI、不发布部署。

## 当前已完成实施（2026-11-20，v0.90.0）

[导出清单恢复](scope-v0.90.0.md)已实现：严格接受固定 17 列管理 CSV，经当前 Cookie actor 的权限、域名、策略、配额和短码检查后，以单事务新建 1–100 条记录。保留可重建配置，访问用量从 0 开始；旧 ID、归属、时间、事件和密码不恢复。新增 `POST /api/v1/short-link/manifest/restore` 限 1 MiB；migration 00048 将幂等回执容量扩至 100，大回执存在时 Down 安全拒绝。旧八种创建协议仍限 20 条。

PR #391、#393、#394、#395 均已正常 squash 合并并经独立 SHA/tree/唯一父核验。PR #395 head `d170a843e0bdf99e68bd31ceb32148c72e1f09ae` 合并为 `b0eb53d86b0ecb96f8c32eac3164020d34399170`，tree `658eddb9600d296c24d462b141b35abfd8e041f1`，唯一 parent `6d01027db7fe2cee88f53ab59f71570f3f6dabd6`。真实 CodeRabbit 对前一 head `34dba455` 提出的两项有效 Minor 均已修正；修正后 head 未获复审，不冒称最终 head 已覆盖。whole-owned 文档归档 `D:/Dev/TomyJan/MoeURL/.tmp/v0900-evidence/whole-owned-delivery-20261120-docs-final/` 的 53,844 个成员逐项校验通过，ZIP SHA-256 `A89F8B00A91490FE2460DCD94C04501BE249C26EF063838A1592B2E2766854F3`，独立离线恢复及 bare `fsck` 通过。未查 CI、未发布部署；产品显示版本仍为 0.89.0。准确身份和回执见[v0.90.0 验收](../implementation/v0.90.0-acceptance.md)。

文档状态随后由 PR #397 和 PR #399 同步到其他入口。PR #397 合并 `e3cf8be293496bf819f551c879cf01ee499bb975` 的 tree／唯一 parent 为 `f498a58f24f1b1f1e1d1548a2a428083a7b01770`／`e572ad631e77b582f13b80c09ba0127ee3bb8ef3`；起始 head 的 1 项 CodeRabbit Minor 已修正，最终 head 未获额度复审。PR #399 合并 `de03f93dfe67bc3dd8fd959d806079c953f820ff` 的 tree／唯一 parent 为 `3c7276a5d9d66c9f2d9e7c0569ba3ae99787c064`／`e3cf8be293496bf819f551c879cf01ee499bb975`，经独立 fetch 核验；其 CodeRabbit 请求被限流，没有 review。两次 follow-up 的归档回执见[v0.90.0 验收](../implementation/v0.90.0-acceptance.md)。

PR #400 继续完成入口同步：准确签名候选 `2a476aee8300b06ca707d14d095be37674d23fe1` 经真实 CodeRabbit `reviewed`（source／covered SHA 一致、有效意见 0），正常 squash 合并 `db7573192f3b20c8ac21a334da625dc93f900f69`，tree `189281551770008387e50d85eafe0d9a732119e7`、唯一 parent `de03f93dfe67bc3dd8fd959d806079c953f820ff` 经独立 fetch 核验。恢复归档的 ZIP／逐项 hash／离线 refs 与 bare `fsck` 回执见[v0.90.0 验收](../implementation/v0.90.0-acceptance.md)。未查 CI、未发布部署。

## v0.88.0 合并前检查点（历史）

当前增量[自定义 CSV 完整字段映射](scope-v0.88.0.md)的代码已由 PR #379 合入 `9c20f60c`。完整本地前端门禁、准确产品浏览器及 HIGH／CRITICAL 扫描通过；原 PR 的真实审查和合并独立核验已完成。扫描验收文档跟进 PR #385 的自身审查和集成核验已完成，恢复归档也已完成，标准合同收尾状态见验收，详见[开发进度](development-status.md)与[验收](../implementation/v0.88.0-acceptance.md)。不做别名猜测、历史恢复或后端扩展，不查询 CI、不发布部署。

## 当前维护（2026-11-16，v0.87.1）

PR377／v0.87.0 手动 CSV 标签列映射已完成三个标准任务、完整本地验证、唯一 Sol 终审、准确候选真实 CodeRabbit、正常合并独立核验及十份工作记录可恢复归档；合并提交为 `b15349df`，已交付产品为 0.87.0。空标签数组仍受 metadata 权限限制，其他高级字段映射和历史恢复尚未交付。准确执行身份、失败归属及延期 Minor 见[前版交付补记](../implementation/v0.87.0-acceptance.md)。

本轮仅做[交付文档收口](scope-v0.87.1.md)，同步已交付事实和原文档措辞 Minor，产品保持 0.87.0。维护的本地核验、真实审查及交付状态以[本版验收](../implementation/v0.87.1-acceptance.md)为准，不借用 PR377 审查。无 API、权限、数据库或依赖变化；不重复产品门禁，不查询 CI，不发布部署。

## v0.85.1 维护记录（历史）

PR372／v0.85.0 已完成本地验证、唯一 Sol 终审、准确候选的真实 CodeRabbit、正常合并独立核验及 12 份工作记录可恢复归档；PR372 合并提交 `be79aa00`，已交付产品为 0.85.0。当前页 1–100 项所选 CSV 已交付，原全部筛选导出保持；后端原失败与双平台／组合证据、6819 项前端及四项 100%、单轮 9 项真实浏览器、扫描和下载限制均以[85验收](../implementation/v0.85.0-acceptance.md)的原准确身份记录，不重跑成功门禁。

本轮仅做[交付状态文档维护](scope-v0.85.1.md)，修正四处滞后状态和一处中文措辞，保留冻结合同并独立补充原件清单审计。运行时产品保持0.85.0，无API、权限、迁移或依赖变化；本版真实审查与正常交付见[维护验收](../implementation/v0.85.1-acceptance.md)，不查询CI、不发布部署。

## v0.81.1 交付前检查点（历史）

PR363／v0.81.0 已完成真实审查、正常合并独立核验及可恢复归档，master `603cda0d`，产品为 0.81.0。当前仅修复访问配置浏览器测试在业务与网络恢复同时失败时丢失首错的诊断问题；产品、API、权限、数据库和依赖保持。准确阶段见[本版验收](../implementation/v0.81.1-acceptance.md)。本版 39 项 Node 脚本、lint／八份 E2E strict、7 项真实浏览器及 24 张原图已核验，用完的副本、专用镜像和 7 条缓存已清理；独立审查、CodeRabbit 与正常交付仍待。不查 CI，不发布部署。

## v0.81.0 交付前检查点（历史）

PR362／v0.80.2 已交付，master `d03cbdcf`，已交付产品仍为 0.80.1。[CSV 标准列顺序](scope-v0.81.0.md) 已实现：现有八种完整标准列集合可调整位置，字面值、协议、权限和模板保持；6513 项本地测试、四项 100%、类型检查／lint、八份 E2E 严格类型检查及隔离构建通过。本地准确产品 0.81.0 的 smoke／所选扫描、单轮 5/5 中英文桌面手机浏览器、8 原图和可恢复资源清理已验证；独立终审无新增阻断，CodeRabbit 与正常交付仍待；别名、任意字段子集和完整恢复仍未实现。准确阶段见[本版验收](../implementation/v0.81.0-acceptance.md)。不查 CI、不发布部署。

## v0.80.2 交付前检查点（历史）

PR361／v0.80.1已完整交付，master975cb171；最终6bb11ff真实CodeRabbit132765335521覆盖，完整讨论有效open0，正常合并核验及工作记录可恢复归档完成。本版测试维护已通过清理RED→GREEN／Node29项、六组strict、真实wheel负对照与正常7项；24原图／36位置及资源精确清理已核。产品保持0.80.1，标准任务收口与审查交付继续，准确阶段见[本版验收](../implementation/v0.80.2-acceptance.md)。不查CI、不发布部署，不重成功套件或重新编译产品。

## v0.80.1 交付前检查点（历史）

PR360／v0.80.0 已完整交付，master533a3ce2；当前实施访问配置操作可达性，准确阶段统一见[开发进度](development-status.md)。本版真实几何 RED、完整6488项／四100及准确产品7项浏览器已通过；产品副本／镜像／独占缓存已可恢复清理，真实审查交付尚待；已交付产品为0.80.0；无API／迁移／权限／依赖新增，不查询CI、不发布部署。

## v0.80.0 交付前检查点（历史）

PR359／v0.79.0 已完整交付。当前实施[单条操作权限](scope-v0.80.0.md)，准确阶段见[开发进度](development-status.md)。已交付产品为 0.79.0；不查询 CI，不发布部署。

## v0.79.0 交付前检查点（历史）

PR358／v0.78.1 已完成真实审查、正常合并独立核验和恢复归档，产品仍为 0.78.0。当前设计[复制所选短链](scope-v0.79.0.md)：只整理当前页勾选的公开地址，允许只读选择，写权限保持，无新 API／数据库／依赖。准确阶段统一见[开发进度](development-status.md)；下方旧检查点保持历史归属。不查 CI，不发布部署。

## v0.78.1 交付前检查点（历史）

PR357／v0.78.0 已完成真实审查、正常合并核验和恢复归档。当前只做[状态与证据文档维护](scope-v0.78.1.md)，产品保持 0.78.0，无运行行为或依赖变化。准确当前状态统一见[开发进度](development-status.md)，本维护的验证与交付另行实证；下方旧检查点保留历史归属。不查 CI，不发布部署。


## v0.77.0 交付前检查点（历史）

PR354／v0.76.1 已完成真实审查、正常集成、实际合并补验及恢复归档；已交付产品保持 0.76.0。当前实施[CSV 中间页倒计时导入](scope-v0.77.0.md)：固定第八列，空默认 5、非空仅 intermediate 的规范 ASCII 3–10，旧七种协议保持。后端和前端本地门禁、准确新产品及 33 项真实浏览器验证已完成，19 张原图已查看，产品副本/镜像/cache 已可恢复清理；审查和交付尚待；不查询 CI、不发布部署。准确阶段见[开发进度](development-status.md)；下方旧检查点保留原执行归属。

## v0.76.1 交付前检查点（历史）

[v0.76.0](scope-v0.76.0.md) 已完成真实审查、正常合并独立核验及恢复归档。当前只做[文档状态维护](scope-v0.76.1.md)，产品保持 0.76.0；本维护验证与交付单独判定。准确状态见[开发进度](development-status.md)，其余方向按下方路线图独立收敛。

## v0.76.0 交付前检查点（历史）

PR352／v0.75.3 已完整交付。当前[CSV 最大访问次数导入](scope-v0.76.0.md)已完成后端与前端本地验证：5241 项后端、6253 项前端及业务覆盖率 100%。准确 `f35a695` 产品的 smoke、所选扫描、24 项浏览器单轮通过，ROOT 查看 20 张原图，产品副本与镜像已可恢复清理；真实审查和交付尚待。准确状态见[开发进度](development-status.md)，其余方向按下方路线图独立收敛。

## v0.75.3 交付前检查点（历史）

本轮仅做[文档入口与执行设计维护](scope-v0.75.3.md)，产品保持 0.75.2。当前交付状态和准确历史统一见[开发进度](development-status.md)；后续能力仍按本页原路线图分批收敛范围。

## v0.75.2 交付前检查点（历史）

PR345／v0.75.1 已完成真实审查、正常合并及恢复归档；当前按[范围](scope-v0.75.2.md)处理批量创建错误提示的手机可达性。详细状态及原验证归属统一见[开发进度](development-status.md)。无新增API、权限、迁移或依赖，不查CI，不发布部署。

## v0.75.1 交付前检查点（历史）

详见[开发进度](development-status.md)中的“v0.75.1 交付前检查点（历史）”；该处保留完整原文。

## v0.75.0 交付前检查点（历史）

详见[开发进度](development-status.md)中的“v0.75.0 交付前检查点（历史）”；该处保留完整原文。

## v0.74.1 交付前检查点（历史）

详见[开发进度](development-status.md)中的“v0.74.1 交付前检查点（历史）”；该处保留完整原文。

## v0.74.0 交付前检查点（历史）

详见[开发进度](development-status.md)中的“v0.74.0 交付前检查点（历史）”；该处保留完整原文。

## v0.73.1 交付前检查点（历史）

详见[开发进度](development-status.md)中的“v0.73.1 交付前检查点（历史）”；该处保留完整原文。

## v0.73.0 交付前检查点（历史）

详见[开发进度](development-status.md)中的“v0.73.0 交付前检查点（历史）”；该处保留完整原文。


## v0.72.0 交付前检查点（历史）

详见[开发进度](development-status.md)中的“v0.72.0 交付前检查点（历史）”；该处保留完整原文。

## v0.71.0 交付前检查点（历史）

详见[开发进度](development-status.md)中的“v0.71.0 交付前检查点（历史）”；该处保留完整原文。

## 当前维护（2026-11-14，v0.70.1）

[目标 CIDR 黑名单](scope-v0.70.0.md)已通过 [PR336](https://github.com/TomyJans/MoeURL/pull/336) 完整交付：最终候选 `28cc2a5e` 真实 CodeRabbit，正常 squash master `247672d1681d9bab269751f1d5e5cc4652025e6d`；独立 API／fetch 核相同 tree 与唯一父。四个标准任务、23 条裁决和 12 份工作记录的可恢复归档完成。

原 Go 4730 项、前端 5649 项与准确 clean `85d8b226` 产品保持原执行归属：smoke、所选扫描和 25 项受影响浏览器单次通过，ROOT 查看 16 张原图、88 张全 hash，详见[验收](../implementation/v0.70.0-acceptance.md)。产品仍为 0.70.0。[当前 v0.70.1 维护](scope-v0.70.1.md)只修正状态文档和延期文字，自身本地核验、真实审查和交付另行记录；不查 CI、不发布部署。

## 当前维护（2026-11-14，v0.69.1）

v0.69.0／PR331 已完整交付：最终 bf20adb 真实 CodeRabbit、正常 squash master `fc8d240800f5eb3657d49c13286aef1ca1b6f685`、独立 API／fetch 相同 tree／唯一父、四个标准任务和 12 文件恢复归档完成。28 条裁决、M1 及原门禁保持原报告归属，下方是历史检查点。

当前[策略版本年份边界维护](scope-v0.69.1.md)已实现并完成本地验证：后端 4667 项／业务 100%、前端 5481 项／四项 100%，types／lint／build／vet 通过。Linux 完整 race 的唯一数据库连接准备失败经同输入单用例补验通过，原失败保留；完整 vet 通过。新产品 smoke／所选扫描、21 项受影响浏览器及可恢复产品清理已完成；本版审查交付仍待，见[验收](../implementation/v0.69.1-acceptance.md)。产品保持 0.69.0，无新依赖、API、权限或迁移。不查 CI，不发布部署。

## 当前开发（2026-11-13，v0.69.0）

PR330 已交付为 master `23bbc78ebd8c30871351e13b6a505d6ab6a01a8a`。当前[精确目标 IP 黑名单](scope-v0.69.0.md)的标准 Task1–3 complete，Task4 进行中。唯一独立终审两项 Important 修复后，完整前端 5464 项／四项 100%、后端 4647 项／业务 100%、Linux race／vet 及新产品一次 389／389 浏览器通过，32 张新图与准确恢复清理完成；真实 CodeRabbit、正常合并与整版交付仍待，不提前列为已交付。year0000 Minor 和历史执行边界见[验收](../implementation/v0.69.0-acceptance.md)。只检查 URL 直接地址，不混 CIDR、DNS 探测、SSRF 或历史访问追溯封禁。不查 CI，不发布部署。

## 当前维护（2026-11-13，v0.68.2）

v0.67.2／PR325已完整交付，master `5734f46d76f6e12d33998f7d4d6040d34c92c44c`；三个标准任务、最终f380b195真实CodeRabbit、正常合并独立核验和11份文件恢复归档完成。21条裁决、4项延期文案Minor及原时钟／Goose准备失败保留完整报告；实际净清2706657683B，原测试与扫描保持准确执行归属，不冒CI或发布结果。

[前端传递依赖安全维护](scope-v0.67.3.md)已完整交付为 PR326，正常 squash master `fe36797f3133fe963a14e05bf320c230c7f2708c`，独立 API／fetch 已核相同 tree 和唯一父。两个标准任务、唯一独立终审、最终 b69a3774 真实 CodeRabbit 和全部有效意见处置完成。完整 220 个文件／5080 项、四项 100% 及 types／lint／build 保持原实际执行身份，其他 1211 项输入准确复用。全部 19 条裁决、一组延期 Minor 及失败保留完整报告，9 份 owned 文件恢复 ZIP 已全解压逐 hash，准确 leaf 可恢复迁出。

[v0.68.0 后缀白名单](scope-v0.68.0.md)已通过 PR327 完整交付：最终4e763872真实CodeRabbit、四个标准任务、正常squash master `8457e3627690b31847095e8253acd0660c389c1a`、独立API／fetch相同tree与唯一父，以及12份文件的可恢复归档完成。32条裁决、原失败、原toast和新CR-M1／CR-M2延期均完整保留；原后端4586项、当前前端5191项／四项100%、原产品355项与修复产品9项浏览器保持各自执行身份，不冒新产品完整重跑。

[v0.68.1 策略保存确认维护](scope-v0.68.1.md)已通过 PR328 完整交付，master `ea56c08d6c3e3f2f4bd5bd4c59ca3119ca2b0915`；最终4a327bc真实CodeRabbit、三个标准任务、正常合并独立核验及10份文件恢复归档完成。17 条裁决、原失败及三组 Minor 保留原报告；5273 项前端断言与 17 个成功的唯一浏览器身份保持原执行归属，不冒单轮全绿。

[v0.68.2 窄屏页面通知布局维护](scope-v0.68.2.md)已通过 PR329 完整交付，master `198e36632f78e2c9504146de30ac9f5ac7189e16`；最终候选 `68a3dfe68a2b74cecbd1f1173bfe5ace1aaff7e6` 已获得真实 CodeRabbit reviewed／source=covered，全部有效问题已处置。三个标准任务、正常合并独立 SHA／tree／唯一父核验及 11 份文件的可恢复归档完成。原 Task1／2 与 I1 修复保持各自执行身份；最终 5273 项前端断言、四项覆盖率 100%、准确修复产品的 28 项浏览器检查和 13 张原图见验收。18 条裁决、原失败及三组延期文档意见保留原报告；不查 CI，不发布部署。

## 当前维护验证（2026-11-13，v0.67.2）

v0.67.1／PR324 已完整交付，master `1989e85d99ce2cdbb4ad32c4916be5316f7ea3db`；三个标准任务、最终 `90ac276d` 真实 CodeRabbit、正常合并独立核验及 11 份文件恢复归档均完成。20 条裁决、16 条文案误报和两组延期 Minor 保留原报告，原测试保持执行身份。

当前 [Go 安全补丁维护](scope-v0.67.2.md)的 Task1 已标准完成；主机 Go1.26.11 完整4534项／业务100／vet、新Go源扫描及Linux Go1.27.4组合race／vet已验证，原时钟回退失败及既有测试两处时间数据修复分别留证。Task2准确121dfeb产品的两个程序均新Go1.27.4编译，原Goose62项依赖不变；smoke、三个目标所选HIGH／CRITICAL扫描及9项浏览器通过，四张新警示原图已查看。完整前端5080项／四100按全部输入相同复用，产品副本和镜像已可恢复清理，标准封存及真实审查交付继续。产品仍为0.67.0，最低语言、生产源码、模块和前端不变，详见[验收](../implementation/v0.67.2-acceptance.md)。不查CI、不发布部署；下方原检查点保持归属。

## 当前维护（2026-11-13，v0.67.1）

[目标 DNS 后缀黑名单](scope-v0.67.0.md)已通过 PR323 完整交付，master `7a4c22073c9790c9f0cdc541db3344d57c2966ca`。最终 `80e1379` 自身真实 CodeRabbit、四个标准任务、正常合并独立核验及包含13个文件的可恢复归档完成；28条裁决和五组延期Minor保留原报告。当前工具链完整5080项前端／四项100%、准确新web54a5b6ba＋原Go7b57957组合产品与347／347单次浏览器、20张当前原图分别取证；原345／2＋补3／3及22张历史组合图不重归属。条件源码风险及未装Go补丁保持，不查CI、未发布部署。

当前[后缀提示与验证维护](scope-v0.67.1.md)已完成宽规则双语警示、合法存储下精确取消断言及19项文案维护。完整前端220份文件／5080项、四项100%、types／lint／build及受影响Go包coverage／Linux race／vet通过，组合业务覆盖率100%。准确b16cc1b新web配原Go产品的smoke、所选HIGH／CRITICAL扫描、八后缀场景加setup共9项通过，四张警示原图已实际查看。已清545683581B私有编译缓存，产品副本扣除恢复ZIP再净清180561699B，用完产品镜像和测试容器／卷／网络已清理。自身独立审查、最终head真实CodeRabbit、正常合并及整版归档仍待；产品保持0.67.0，详见[验收](../implementation/v0.67.1-acceptance.md)。下方历史检查点保持原归属。

## 当前维护（2026-11-12，v0.65.1）

PR317／v0.65.0 已完整交付为 master `a716d42474994f7ba6e9deac37371396adff4852`：四标准任务、最终 `1ac35816` 的真实 CodeRabbit、有效意见处置、正常合并独立 API／fetch／tree／唯一父和 13 成员可恢复归档均已核准。28 条完整裁决及原 Ruling25 的 Minor 延期保留原版归属；4932 项前端、335 个组合浏览器身份及条件安全风险保持各自执行身份，不冒单次全套绿或全部级别无漏洞。

当前[用量浏览器身份补测](scope-v0.65.1.md)已由 PR318 正常 squash 合入 master `a4c956b6f60148077c0b0d249810f3d83513d94b`。原 goto 流程由 window 标记证明会重启 JS；改为真实 UI 退出／登录 B，同 window 截留 A=1 的响应，B=0 后放行仍为 0。唯一独立终审指出 route.fulfill 返回不代表浏览器请求终结；原 29.6s 及 fulfilled 附件只保留调用返回归属。已按准确 Request 的成功／失败事件、响应完成和浏览器渲染边界修复，真实取消诊断 RED→GREEN，中英×桌面／390px 四场景加 setup 全部通过（31.1s），strict E2E types／lint 通过；最终 bce0e CodeRabbit、正常合并独立核验及 9 成员恢复归档均已核准。产品保持 0.65.0，未改生产／API／权限／DB／依赖，不查 CI、不发布部署。下方原历史检查点保持。

## 当前维护（2026-11-12，v0.64.1）

PR315／v0.64.0 已完整交付为 master `57b6c96b16405a6e1e91b0df53ffc9000eb1bb72`，四标准任务、最终 d8864ac 的真实 CodeRabbit、正常合并独立 API／fetch／tree／唯一父和 13 份恢复成员已核准；27 条裁决及 4 项 Minor 在原版完整延期，原 Go／组合覆盖率与 327 身份浏览器保持执行归属，不称最终输入单次全套。当前[配额保存结果核对维护](scope-v0.64.1.md)已实现：结果未知先保草稿并阻写、成功显式重载后恢复；真实 RED 后针对性 71 项通过，完整前端 4866 项／四项 100%、types／lint／0.64.1 build 和 Go context 包级补验通过，前版文档已收口。准确提交前端与原后端的组合产品 smoke、所选 HIGH／CRITICAL 扫描已通过；受影响浏览器首次 34 通过／4 定位失败，补跑 5 项通过，去重核准 38 个身份，8 张新原图已检查并可恢复清理用完副本。Task1 标准完成，Task2 本地合同已封存，审查交付尚待。不改 API／DB／权限／计量，不新增依赖、不查 CI、不发布部署。下方为历史交付前检查点，以本段和对应验收为最新状态。

## 当前实施（2026-11-12，v0.64.0）

保存回读维护 PR314 已完整交付为 master `b98bd1cbdbecaed7f30fd91bab7b5324d4463801`。当前[账号每日创建配额](scope-v0.64.0.md)处于实施：统一每账号 UTC 日上限、事务计量、独立卡片和创建反馈已实现，Task1–3 标准完成，完整本地后端／前端门禁通过；准确产品 smoke／所选扫描、327 身份组合浏览器和 26 张原图核验完成。Task4 真实审查交付仍待，不扩套餐、组覆盖或访客能力，未列为已交付。不查 CI、不发布部署；下方历史不重写。

## 当前维护（2026-11-12，v0.63.1）

[v0.63.0](scope-v0.63.0.md)的精确 DNS 白名单已通过 PR313 完整交付，master `864a79d04567463130c51d4cdc822cbe04c2e3e2`；四个标准任务、最终 c626414 的真实 CodeRabbit、独立合并核验及可恢复归档均完成。最终前端 4759 项／四项 100%；旧产品完整浏览器 319／319 与最终产品 7／7、30 张最终原图分开取证，见[验收](../implementation/v0.63.0-acceptance.md)。当前 [v0.63.1](scope-v0.63.1.md)收口保存回读测试及状态文字，相关 97 项和 types／lint 已通过，自身审查交付尚待。后缀、通配、IP／CIDR、DNS 探测、SSRF 防护及信誉服务仍未实现；媒体上传及持久模板另行设计。下方历史检查点保持原样，待开发表只更新精确白名单这一项。

## 当前维护（2026-11-12，v0.62.1）

[PR311](https://github.com/TomyJans/MoeURL/pull/311) 已完整交付，最终候选 `00422ad` 真实 CodeRabbit，master `8a9bc9ec6fe770a759e388031fc8988d80fc157c` 已独立核验；三个标准任务、16 条裁决和 11 份文件恢复归档完成。二维码固定留白已实现；原浏览器 311／313、后继 29 个场景加 setup、去重 313 个身份及 16 张原图保持原归属，不称单次全绿。当前[交付状态文档维护](scope-v0.62.1.md)先收口阶段描述，产品保持 0.62.0，本维护审查交付尚待；Logo、任意参数、持久模板等仍须单独设计。下方为历史检查点。

## 当前维护（2026-11-12，v0.61.3）

临时容量检查维护 v0.61.2／[PR309](https://github.com/TomyJans/MoeURL/pull/309) 已完整交付。[手机编辑器两项回归补测](scope-v0.61.3.md)的 group 四边裁剪与取消 direct 后重开状态已通过本地验证，审查交付仍待；不扩产品范围，其他已公开延期保留各自归属。下方为历史检查点。

## 当前维护（2026-11-12，v0.61.2）

v0.61.1／[PR308](https://github.com/TomyJans/MoeURL/pull/308)已完成交付，master 为 `0012441aff26519ec7f98bdbfff1c9708c3a3fc3`。当前[临时容量检查维护](scope-v0.61.2.md)已实现可复用只读预算脚本并通过本地验证；审查与交付仍待完成，不扩展产品功能。手机布局的两项非阻塞补测独立后续安排。下方为历史检查点。

## 当前维护（2026-11-11，v0.61.1）

v0.61.0／PR307 已完整交付，正常 squash master 为 `99a1d62b5e1380c26448c5b0fef893eb24d796db`。最终 `bb38548` 真实 CodeRabbit、有效问题处置、独立合并核验、三个标准任务及可恢复归档完成；54 条裁决保留历史重复编号的勘误。原本地验证和扫描限制保持各自执行身份，不冒主分支重跑或正式发布。

当前 [v0.61.1 手机访问配置布局](scope-v0.61.1.md) 已完成最小手机换行修复和正式旧产品四项裁剪 RED→准确新产品 GREEN。完整 4583 项前端测试／四项 100%、types／lint／构建、27 项受影响浏览器分区及八张原图、产品 smoke／选定 HIGH／CRITICAL 扫描通过；320×568 的键盘保存和取消已核。后端完整输入与二进制不变，复用原执行证据，保留原限制。标准任务收尾、唯一独立终审、最终 head 真实 CodeRabbit、合并及归档仍待，见[验收](../implementation/v0.61.1-acceptance.md)。单版本 4 GiB／临时合计 12 GiB；本版已精确清理用完的打包副本和旧实验快照，保留恢复映射。不查 CI，不发布部署。

## v0.61.0 交付前检查点（原文保留）

前版 v0.60.1／PR306 已完整交付，正常 squash master 为 `1cad579cabcd6253095eff5556adafc636662b88`；最终 `f0de7f3` 真实 CodeRabbit、独立合并核验、两个标准任务、21 条裁决和九份文件的可恢复归档均完成。产品保持 0.60.0，原执行证据不借给后继。

当前实施 [v0.61.0 目标主机精确黑名单](scope-v0.61.0.md)：独立管理员资源、七协议新目标检查、完整 CAS、键名审计与真实事务测试已实现。最新后端修复的 Windows Go 1.26.10 完整回归／vet／业务 100% 通过。固定镜像 Linux Go 1.27.3 的完整 race 执行返回 1：18 包成功、2 包无测试，仅 shortlink 两项出现连接／锁观测超时；同源码、同镜像定向重测这两项通过，不称一次完整执行全绿。源扫描保留条件告警。前端独立卡片／身份草稿及专用反馈已实现，修复后完整 4583 项测试／四项 100%、types／lint／0.61.0 构建通过；浏览器按原产品 294 项与准确修复产品的受影响成功分区去重覆盖 297 个身份，20 张原图已核。唯一独立审查的问题已修复验证，最终 CodeRabbit、合并及归档尚待，见[本版验收](../implementation/v0.61.0-acceptance.md)。不加依赖，不查或等待 CI，不发布部署。

下方均为各版原检查点，最新状态以上述当前入口和对应验收为准。

## 当前维护（2026-11-11，v0.60.1）

[v0.60.0／PR305](../implementation/v0.60.0-acceptance.md) 已完整交付，master 为 `96cab18f60ba8e2537fd81f4bd74ed79ada38985`。三个标准任务、42 条裁决及 11 份文件的可恢复归档均完成，未正式发布。

审查与执行分开记录：原独立审查范围 `a371588..b427d157`，不覆盖后继依赖集成与 E2E 同步；最终 `337c1ef` 的真实覆盖来自 CodeRabbit。准确产品归 `b07f20df`，新依赖完整浏览器原 289 项通过／1 项失败，受影响 7 项补验通过，去重 290 个成功身份，非单次完整全绿；ROOT 核 24 份选定原图。旧后端门禁、40 项／84 张图和条件性源扫描保持原执行身份，二维码定位因果仍是诊断假设。

当前 [v0.60.1 文档维护](scope-v0.60.1.md) 只修 CR-M4 的摘要范围与实际交付记录，产品保持 0.60.0，Task1 已标准完成，Task2 审查交付中；本维护自己的审查、合并及归档尚未完成。CR-M2 锁表风险和 CR-M3 可选行文仍延期。不改产品或重复成功门禁，不查 CI，不安装、不发布部署。

## v0.60.0 交付前检查点（原文保留）

[v0.59.1／PR304](../implementation/v0.59.1-acceptance.md) 已完整交付，master 为 `a371588c8c2a43ebeedab1e8d9b7a4064891e0c6`。最新提交完成真实 CodeRabbit 审查、正常合并及独立核验；两个标准任务、28 条裁决和九个文件的可恢复归档均已完成。一项文档措辞 Minor 在原 PR 明确延期；原产品和测试结果保持各自执行身份。

当前实施 [v0.60.0 可搜索账号显示时区](scope-v0.60.0.md)：Task1–2 标准完成，419 项可搜索目录、CAS 与身份隔离已实现，唯一独立终审完成。正常合入外部 Vuetify4.3.2／Vite8.3.6／Vue Query5.107.1 更新后，新完整4433项前端测试、四100、types／lint／构建通过；准确产品完整浏览器289通过／1项焦点同步失败，修测试后完整受影响7项通过，去重290个成功身份，非单次全绿。ROOT核24份选定原图，smoke／产品扫描通过；旧后端门禁、40项／84图及源扫描提示保持原执行身份。最新提交真实 CodeRabbit、正常合并及归档仍待。不查 CI；已有依赖按锁隔离更新，新增依赖须审慎，不发布部署。

## v0.58.0 历史检查点

v0.57.0／PR300 已完整交付，master `97fa899c477e1918898ec7e3f0c182272d6c5ea4`；最终 4ad 真实 CodeRabbit、有效意见公开处置、正常合并独立核验、标准 Task1–3、15 条裁决和 11 文件可恢复归档完成。原准确产品／271 项浏览器／19 张原图保持执行身份；量词行文 CR-M1 在原版延期，下方旧进度按历史归属保留。

当前推进 [v0.58.0 二维码纠错等级](scope-v0.58.0.md)：M／Q／H 本地选择，默认 M，PNG 和 SVG 同轮等级与颜色一致。15 项真实行为 RED→GREEN、原 29 项回归及最终代码 3973 项／四项 100%、types／lint 通过；准确产品 smoke／扫描、275 身份组合覆盖、全部 12 个当前 QR 场景和 31 张原图核准。375×667 额外补验证明正常滚动可达，唯一独立终审为 0 Critical／Important／Minor。候选提交时标准 Task2 收尾、最终 head 真实 CodeRabbit、合并和可恢复归档尚待，后续实际完成以本版外置交付报告为准，详见[本版验收](../implementation/v0.58.0-acceptance.md)；不查询或冒称 CI，不发布部署。

## 当前进展（2026-11-10）

[v0.53.2](scope-v0.53.2.md) 已通过 [PR289](https://github.com/TomyJans/MoeURL/pull/289) 完整交付，master `ef47a7ba33cc405b96c3058d5183b26d849b7571`。3732 项前端／四 100%、types／lint／build、唯一独立终审、最新 head 真实 CodeRabbit、正常合并独立核验、标准任务及可恢复归档完成。完整浏览器原 241 成功／4 项 fixture 失败，同产品补验四项及初始化 1 项通过，非单次 245 绿；12 张原图和 label 动画已核，旧超时根因未证明。

[v0.54.0](scope-v0.54.0.md) 已通过 [PR290](https://github.com/TomyJans/MoeURL/pull/290) 完整交付，master `13749bc82b04b55d8802f626c3857fb5103a6179`。最终 f4e9ee7 真实 CodeRabbit、有效意见处置、正常合并独立 API／fetch／tree／唯一父核验、标准 Task1–4、20 条裁决和 13 文件可恢复归档均完成。完整 3813 项前端／四 100%、准确产品 251 个唯一浏览器场景的分区组合及 75 张原图保留原执行身份；最终测试小修有独立输入证明和定向验证，不冒新产品执行。

[v0.54.1 测试隔离维护](scope-v0.54.1.md) 已通过 [PR291](https://github.com/TomyJans/MoeURL/pull/291) 完整交付，master `f1431100332587058e8e6f248a4d2cdaa8830185`。精确 c7cbfbd1 真实 CodeRabbit、正常合并独立 API／fetch／tree／唯一父核验、标准 Task1–2、11 条完整裁决及 9 文件可恢复归档完成；产品仍为 0.54.0，未改产品、依赖或迁移，原本地执行保持准确身份。

[v0.55.0 CSV 标题与标签导入](scope-v0.55.0.md) 已通过 [PR292](https://github.com/TomyJans/MoeURL/pull/292) 完整交付，master `4b6f24bf7ff6d8b1f5d69f57b01871c76ece32b7`。准确转移、标准 Task1–4、0.55.0 产品／完整 257 项浏览器／52 张原图及唯一独立终审完成；最终 8d8e059 真实 CodeRabbit、正常合并独立 API／fetch／tree／唯一父、34 条裁决及 13 文件可恢复归档已核准。原执行身份不变，两项 Minor 原版明确延期，不冒原 PR 已修；不查或冒称 GitHub CI，未发布部署。

[v0.55.1 CSV 字节边界测试维护](scope-v0.55.1.md) 已通过 [PR293](https://github.com/TomyJans/MoeURL/pull/293) 完整交付，master `cc7d03760b1d7ca78943593fe754f68ad056fad5`。六项边界、3883 项／四 100%、五种有效故障变体及 66 项配置上下文保留原执行身份；最终 2800df63 真实 CodeRabbit、正常合并独立 API／fetch／tree／唯一父核验、标准 Task1–2、11 条完整裁决和 9 文件可恢复归档完成。CR-M1 旧验收开头状态句在原 PR 明确延期，本版接续修正，不倒填历史。

[v0.56.0 CSV 自定义短码导入](scope-v0.56.0.md) 已通过 [PR294](https://github.com/TomyJans/MoeURL/pull/294) 完整交付，master `35b5b2bd703a87492c1185061c81fa526cfe94f4`。标准 Task1–4、最终 5fba3ff 真实 CodeRabbit、有效意见处置、正常合并独立 API／fetch／tree／唯一父核验、24 条裁决及 13 文件可恢复归档均完成；完整 263 项浏览器与 66 张原图保留准确运行身份，两项提示及两处技术摘要 Minor 在原 PR 明确延期。本版接续维护，不倒填原 PR。

[v0.56.1 四列 CSV 提示维护](scope-v0.56.1.md) 已通过 [PR298](https://github.com/TomyJans/MoeURL/pull/298) 完整交付，master `735cd182a62cb680cf60d3ea62792c94a7c58717`。标准 Task1–3、最终 fcd114b 真实 CodeRabbit、有效意见公开处置、正常合并独立 API／fetch／tree／唯一父、13 条完整裁决及 11 文件可恢复归档均完成。原 267 项完整浏览器及手机补验 3 项保持准确执行身份；M1 上传等待测试风险在原 PR 明确延期，本维护接续，不倒填已修。

[v0.56.2 CSV 上传等待维护](scope-v0.56.2.md) 已通过 [PR299](https://github.com/TomyJans/MoeURL/pull/299) 完整交付，master `8ee773125b0e0af27b875b081c05416ca9d3b6da`。两个标准任务、最终 9fa 真实 CodeRabbit、有效意见公开处置、正常合并独立 API／fetch／tree／唯一父、10 条完整裁决及 10 文件可恢复归档均完成；产品仍 0.56.1，原验证保持执行身份。旧验收清单 Minor 在原 PR 明确延期，不冒已修。

当前实施 [v0.57.0 二维码 SVG 下载](scope-v0.57.0.md)：沿现有三色／白底／M 纠错／四模块静区，增加本地矢量下载并保留 PNG。独立准备 3958 项前端／四 100、types／lint 及新旧 E2E 检查通过；正式 `b3a10959…` 的准确 0.57.0 产品已完成 271 项浏览器、21 个 SVG 下载、20 组模块合同、smoke 和扫描，ROOT 已逐张检查 19 张原图，唯一独立终审无问题。Task1 已标准完成，Task2 执行与终审完成、标准关闭继续核验；最终 head 真实 CodeRabbit、正常合并与恢复归档仍待完成。不查 CI，不发布部署。

v0.52.1 已通过 [PR281](https://github.com/TomyJans/MoeURL/pull/281) 完整交付，master `82355d63e2b7111912ac2d5eb6b067a3e1c14b5a`。最新 ca1 真实 CodeRabbit 覆盖、有效问题闭环、正常合并独立 API／fetch／SHA／tree／唯一父核验、标准 Task1–3 及 20 条裁决／11 文件可恢复归档完成。完整 3642 项前端／四项 100%、228 项浏览器和 28 张原图保持原执行身份，后继测试增量另有验证，见[验收](../implementation/v0.52.1-acceptance.md)。不等待或冒称 GitHub CI，未发布部署。

[v0.52.0 批量追加内部备注](scope-v0.52.0.md)已由[PR280](https://github.com/TomyJans/MoeURL/pull/280)正常合并为 master `22373699819e3f2514d023bb6f257fd703404e04`。最新e35真实CodeRabbit覆盖、有效工具提示处置、独立API/fetch/tree/唯一父、标准Task1–4及26条裁决／13文件whole-owned可恢复归档均完成。原3637项前端／四100、完整224项浏览器／16张原图及产品证据保持准确执行归属，两Minor在原版延期，本维护接续处理；见[验收](../implementation/v0.52.0-acceptance.md)。不等待或冒称CI，未发布部署。

Go 压缩依赖安全维护已通过 [PR279](https://github.com/TomyJans/MoeURL/pull/279) 完整交付，master `636cefd6f4b38cec884f6658807044279728c0c3`；准确本地验证、最新0ef695b真实CodeRabbit覆盖、正常合并及独立API/fetch/tree/唯一父、三个标准任务和18条裁决／10文件可恢复归档均完成，见[维护验收](../implementation/2026-11-09-go-compression-security-acceptance.md)。保留原执行身份、required-only与仅回退第35项的迁移边界；不等待或伪称GitHub CI，未发布部署。完整raw为本机私有原件，新克隆不含原件。

v0.51.1 已由 [PR278](https://github.com/TomyJans/MoeURL/pull/278) 正常合并为 ca0b12a26ba90c442ccb18f8d20c59a96aa69860；3509 项前端／四 100%、220 项标准浏览器及准确产品验证、最终85b真实CodeRabbit覆盖、有效问题处置、三个标准任务、46 条裁决和可恢复归档均完成，见[前版验收](../implementation/v0.51.1-acceptance.md)。原两项文档 Minor 在本次维护落实访问边界和明确状态，不倒填为原 PR 修复。v0.51.0 合并事实、旧 CI 失败及原件缺失／归档缺口仍保留。不等待或伪称 CI 通过，未发布部署，下方旧阶段保持历史归属。

## 当前进展（2026-11-05）

v0.49.2 已通过 [PR268](https://github.com/TomyJans/MoeURL/pull/268) 完整交付，master `8d72dda0696d139194ebea6aaeb24605abbe8607`；最新真实审查覆盖、候选41890239146和master41894181402各九CI／完整日志、标准Task1–3、17条裁决及可恢复归档全部完成。未发布部署，详见[前版验收](../implementation/v0.49.2-acceptance.md)。

v0.49.3 已通过 [PR269](https://github.com/TomyJans/MoeURL/pull/269) 完整交付，master `4b5d4dc4db6d14a430cdc3cdf7238f3d9516da77`。最新真实审查、候选41919580747与master41924031590各九CI及完整日志、标准Task1–3、23条裁决报告和可恢复归档全部完成；未发布部署，见[验收](../implementation/v0.49.3-acceptance.md)。

v0.50.0 已通过 [PR270](https://github.com/TomyJans/MoeURL/pull/270) 完整交付，master `7ede77d48ff086209fd6d043a77000105d7c4870`。最新真实审查覆盖、[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41943898011)与 [master 自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41947207982)及完整日志、标准 Task1–4、22 条裁决与可恢复归档全部完成；未发布部署。首轮旧域名场景 211/212 失败根因未确认的限制保持原归属，见[验收](../implementation/v0.50.0-acceptance.md)。

v0.50.1 已通过 [PR271](https://github.com/TomyJans/MoeURL/pull/271) 完整交付，master `9bcf97bfafe3fd5e1747f692dea8ce2decbb6f53`；最新真实审查、[候选九项 CI](https://github.com/TomyJans/MoeURL/actions/runs/41956791078)和 [master 自身九项 CI](https://github.com/TomyJans/MoeURL/actions/runs/41959310355)及完整日志、三个标准任务、21 条裁决与可恢复归档均完成，未发布部署，见[验收](../implementation/v0.50.1-acceptance.md)。旧单元超时与前版浏览器失败根因未确认。

当前推进 [v0.51.0 当前选择标签重命名](scope-v0.51.0.md)：Task1–2 已标准完成。唯一终审 Important 已经真实目录 RED→GREEN 修复，3501 项前端测试、四项 100%、types／lint／双构建通过。修复候选 f32a81b 的完整 216 项浏览器、73 张相关原图和精确产品验证均通过；保存进度反馈一项 Minor 延期。13 条裁决与完整报告已整理，本地归档／标准收尾及远端交付仍待，见[验收](../implementation/v0.51.0-acceptance.md)和[计划](../implementation/v0.51.0-plan.md)。下方旧阶段按历史归属保留。

## 当前状态（2026-11-04）

v0.48.0 已通过 [PR262](https://github.com/TomyJans/MoeURL/pull/262) 完整交付，master `6aa7c0aa5a805446fae16e7d8453388763081f23`；最新真实审查、候选／master 各九 CI 与完整日志、标准 Task1–3、19 条裁决和可恢复归档均完成。每页 20／50／100，保持权限、私密筛选和全匹配 CSV；未发布部署，见[验收](../implementation/v0.48.0-acceptance.md)。

v0.49.0 已通过 [PR264](https://github.com/TomyJans/MoeURL/pull/264) 完整交付，master `bbdc95e6cce206f217666723a22375f967643d6f`；最终候选真实审查覆盖、候选和 master 各自九 CI／完整日志、标准 Task1–4、28 条裁决报告与可恢复归档均完成，未发布或部署。原运行时与失败保持归属，见[验收](../implementation/v0.49.0-acceptance.md)。

v0.49.1 已通过 [PR265](https://github.com/TomyJans/MoeURL/pull/265) 完整交付，master `81591816c6cde10c78a9f386fcec1ffc8513bc70`；候选最新真实审查覆盖、候选和 master 各九 CI／完整日志、标准 Task1–3、22 条完整裁决及可恢复归档均完成。F1 空 wrapper 间距、M5／M9 和页面鼠标入口边界按原范围保留，未发布部署。见[验收](../implementation/v0.49.1-acceptance.md)。

当前推进 [v0.49.2 空通知区域间距](scope-v0.49.2.md)：额外 14／16 px 间距已真实 RED→GREEN，3253 项前端、203 项完整浏览器／73 张原图和精确产品验证通过；唯一独立终审无 Critical／Important。Task1 标准完成，Task2 本地收尾中；候选真实审查、候选／master 各九 CI、守卫合并和最终归档仍待，见[计划](../implementation/v0.49.2-plan.md)和[验收](../implementation/v0.49.2-acceptance.md)。

[前端 glob 安全维护](../implementation/2026-11-04-frontend-glob-security-plan.md)已通过 [PR263](https://github.com/TomyJans/MoeURL/pull/263) 完整交付，保持 0.48.0 行为和版本号。最终候选与 master 各自九 CI 成功，最新真实审查覆盖和有效问题闭环、守卫合并、标准 Task1–3、28 条裁决完整报告及可恢复归档均已完成，见[验收](../implementation/2026-11-04-frontend-glob-security-acceptance.md)。

v0.47.0 已经 [PR261](https://github.com/TomyJans/MoeURL/pull/261) 完整交付，master `5ed2939c6de3f75e3cb46dac37fcb6ffa06ad74f`；最新真实审查、候选／master 各九 CI 与完整日志、标准 Task1–3、24 条完整裁决和可恢复归档均完成。保持不变集合的确定排序，不承诺跨请求快照；未发布部署，详见[验收](../implementation/v0.47.0-acceptance.md)。

PR260 文档维护已完整交付，master `47e170b455e6b2a8d02d89bcbdaef15a63b06df3`，真实覆盖、候选和 master 各九 CI、完整日志、标准 Task1–3 及可恢复归档均完成；未发布部署。下方旧阶段按原时点保留。

[v0.46.0 备注关键词筛选](scope-v0.46.0.md)已完整交付：[PR259](https://github.com/TomyJans/MoeURL/pull/259) 合并为 `f3beb002ca88c7f2e4e2398ef22edf1cc9eae267`。最终候选 `fedb65a` 已真实审查、有效问题闭环；[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41697764468) 与 [master 自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41701602969) 均成功，完整日志分别核至 EOF。标准 Task1–4、25 条裁决报告及可恢复归档完成，未正式发布或部署；详见[验收](../implementation/v0.46.0-acceptance.md)。

## 历史阶段摘要（v0.46.0 交付前，原文保留）

当前实施 [v0.46.0 备注关键词筛选](scope-v0.46.0.md)：私密只读 POST 与现有筛选取交集；唯一独立终审的两项私密词问题已修复，3097 项前端四 100%、183 项完整浏览器、38 张原图及精确产品验证通过。候选真实审查、候选／master 各九 CI、守卫合并与最终归档仍待；见[计划](../implementation/v0.46.0-plan.md)与[验收](../implementation/v0.46.0-acceptance.md)。

v0.45.0 已通过 [PR258](https://github.com/TomyJans/MoeURL/pull/258) 完整交付，master `51003145`；最新真实审查、候选／master 各九 CI、标准任务及可恢复归档完成，未发布部署。下方原阶段记录保留历史归属，最终证据见[验收](../implementation/v0.45.0-acceptance.md)。

[能力文档维护](../implementation/2026-11-03-capability-status-acceptance.md)已完整交付：PR256 合并为 `254fef0f`，最新真实审查、候选和 master 各自九 CI、标准 Task1–3 与可恢复归档完成，未发布部署。两个文档 Minor 继续保留。

当前推进 [v0.45.0 短链列表分页](scope-v0.45.0.md)：固定每页 20 条、前后翻页与单页选择，CSV 仍导出全部已应用筛选。实现和唯一独立终审修复完成，3011 项前端四项 100%、181 项浏览器、34 张相关原图及精确产品验证通过；标准收尾与远端交付继续，见[计划](../implementation/v0.45.0-plan.md)与[验收](../implementation/v0.45.0-acceptance.md)。

[v0.44.0 备注状态筛选](scope-v0.44.0.md)已完整交付：[PR257](https://github.com/TomyJans/MoeURL/pull/257)合并为 `e0072c2`，最新真实审查、候选与 master 各九 CI、标准 Task1–4、完整 37 条裁决及可恢复归档均完成。177 项浏览器、2963 项前端四项 100% 及精确产品验证保持实际运行归属，未发布部署；见[验收](../implementation/v0.44.0-acceptance.md)。下方旧阶段保持历史归属。

[v0.43.1 备注版本边界](scope-v0.43.1.md)已完整交付：[PR255](https://github.com/TomyJans/MoeURL/pull/255)合并为 `10d317e`，候选与 master 各自九项 CI、真实最新审查、标准任务及可恢复归档均完成，尚未发布或部署，详见[验收](../implementation/v0.43.1-acceptance.md)。

当前进行[能力文档维护](../implementation/2026-11-03-capability-status-plan.md)：对齐已经交付的页脚链接、时区显示、批量／CSV 创建、只读标签查找和内部备注，不增加产品行为。各版本原始失败、执行身份与未完成的生产验收保留原记录；本维护轮的审查和 CI 独立验收。

## 历史阶段摘要（原文保留）

当前 [v0.43.1 备注版本边界](scope-v0.43.1.md)已实现，真实 HTTP／客户端回归及完整本地门禁通过，前端 2940 项与四项 100% 覆盖率通过；clean61e938d 的完整 173 项浏览器、18 张原图及精确产品检查通过，Task1 标准完成；唯一独立终审无发现；本地归档与 Task2 标准完成，Task3 已启动，远端交付尚待，见[验收](../implementation/v0.43.1-acceptance.md)。不改数据库、权限、依赖或其他资源解析器。

v0.43.0 已完整交付：[PR254](https://github.com/TomyJans/MoeURL/pull/254)最终候选 fbe0fae 真实审查及有效问题闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41562059864)与合并 master646656 的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41567605713)均通过，完整原日志分别核至 EOF。标准 Task1–4、25 条完整裁决报告及全 owned ZIP／解压核验、准确 leaf 可恢复迁出完成。M2 已解决，最终仅延期 M1，本补丁接续处理；未发布部署，见[验收](../implementation/v0.43.0-acceptance.md)。下方旧阶段叙述保留历史归属。

当前 [v0.43.0 短链内部备注](scope-v0.43.0.md)后端、前端、完整 171 项浏览器及精确产品验证通过，16 张原图已逐张检查。唯一独立终审无阻断问题；远端审查、CI、合并与 master 验证尚待；旧 metadata／公开访问／CSV 不增加备注，阶段见[验收](../implementation/v0.43.0-acceptance.md)。

v0.42.0 已完整交付：[PR253](https://github.com/TomyJans/MoeURL/pull/253)最终候选2eab6cd真实审查和有效意见闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41528785613)与合并master a680b224的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41533004155)均成功，完整原日志分别核至 EOF。标准 Task1–4、25条完整裁决报告、新 whole-owned ZIP／解压全集核与准确leaf可恢复迁出完成，无延期Minor。未发布部署，见[验收](../implementation/v0.42.0-acceptance.md)。下方旧阶段叙述保持历史归属。

v0.41.0／[PR249](https://github.com/TomyJans/MoeURL/pull/249)已完整交付：最终候选6829ba3真实审查和有效意见闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41496993103)与合并master9a71bea的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41505792542)均成功，完整日志分别核至 EOF；标准 Task1–4、32 条完整裁决、新 whole-owned ZIP／解压全集核与准确 leaf 可恢复迁出完成，无延期 Minor。未发布部署；见[验收](../implementation/v0.41.0-acceptance.md)。下方旧阶段文字保留历史归属，不代表当前仍待交付。

v0.40.1／[PR248](https://github.com/TomyJans/MoeURL/pull/248)已完整交付：最终候选 c43e600 的真实审查／有效问题闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41423729705)与合并 master 00c893ff 的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41430855520)均成功，完整日志核至 EOF。标准 Task1–4、全部 20 条裁决、whole-owned ZIP／解压全集核和准确 leaf 可恢复迁出完成，无延期 Minor；未发布部署。详见[验收](../implementation/v0.40.1-acceptance.md)。下方旧开发阶段叙述保留历史归属。

当前 [v0.40.1 CSV 格式帮助与模板](scope-v0.40.1.md)已实现可折叠中英示例和固定公开模板下载。真实页面行为 RED→GREEN，78 项边界补验、完整 2690 项前端测试／四项 100%、types／lint／隔离 build 通过；下载不改草稿或文件读取，不改解析器、API、数据库、权限或依赖。clean9b14027的完整159项浏览器、精确产品及正常数据库更新的所选HIGH／CRITICAL扫描通过，原图已逐张阅读；唯一终审bc53c75无代码阻断，Task3文档与归档收尾后进入远端交付。候选自身审查／九CI、master及最终归档仍待，见[验收](../implementation/v0.40.1-acceptance.md)。

v0.40.0 已完整交付：[PR247](https://github.com/TomyJans/MoeURL/pull/247) 最新候选 `e2fee88036ab9637c455bbdccc56d1d3c00bfee5` 的真实审查与全部有效意见闭环；[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41401442214) 和合并 master `b4879c0ffd1e7a2048a68479d3fd487227f0926d` 的[自身九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41408228013) 均成功，完整日志分别核至 EOF。标准 Task1–4、全部 26 条裁决报告、新 whole-owned ZIP／解压全集核与准确 leaf 可恢复迁出完成，格式示例 M1 当时延期；未发布部署。见[验收](../implementation/v0.40.0-acceptance.md)，下方旧阶段文字保留历史归属。

v0.39.0 已完整交付：[PR246](https://github.com/TomyJans/MoeURL/pull/246) 最终候选 `647b013fa1b04f4eb874ceb32d8df97f375c072e` 的真实审查与全部有效意见闭环；[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41367196539) 和合并 master `7bf680b3a487e2ad364589b79d325de15cb9e1bd` 的[九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41371662994) 均成功。master 原 8 项成功，运行器失联的 E2E 单独恢复后 149 项通过；完整成功日志为保留原件的可重建组合，内容核验至 EOF，未冒九项重跑。标准 Task1–4、30 条完整裁决报告、新 whole-owned ZIP／解压全集核与准确 leaf 可恢复迁出均完成，未发布或部署。下方旧阶段保留历史归属。

v0.38.0 已完成交付：[PR245](https://github.com/TomyJans/MoeURL/pull/245) 最终候选 b2d19823c70a59d479bbc8d452f97c174c32bb1d 的真实审查／有效意见已闭环，[候选九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41340395109) 与合并 master07d4f6c3af23c4f50cd94021d2af13fe0a889c87 的[九 CI](https://github.com/TomyJans/MoeURL/actions/runs/41344911045) 均成功，完整日志分别核读至 EOF。标准 Task1–4、完整 41 条裁决报告与 whole-owned ZIP／解压全集核、准确 leaf 可恢复迁出完成；未发布或部署。下方旧阶段保留历史归属。

当前迭代：v0.37.0／PR244 已完整交付，未正式发布；[v0.38.0 有界批量创建](scope-v0.38.0.md)后端 Task1 已标准完成，前端完整 2534 测试、四项 100%、types／lint／隔离 build 通过，Task2 已在 2b2ee2a 标准完成，Task3 已标准启动；手机提示已真实 RED→GREEN，clean bfb9828 的完整 144 项浏览器、八张原图实读和标准产品／精确镜像扫描通过，唯一终审、本地归档与远端交付仍待。它是最多 20 条网址的本人原子创建，不是 CSV 导出恢复。账号固定时区、精确时间、三个强调色预设与有界页脚均已交付；下方旧规划保持历史边界。

2026-11-01 下一阶段为 [v0.37.0 精确记录时间](scope-v0.37.0.md)：在已经交付的 v0.36.0 上解决两项显示问题，保持原协议、权限和数据；不据此扩展后台能力或宣称发布。当前已完成本地实现及定向验证，[正式计划](../implementation/v0.37.0-plan.md)按本地实现、独立终审、PR 与 master 自身验证分阶段推进。

2026-11-01 当前摘要：[v0.36.0 账号时区显示预设](scope-v0.36.0.md)按正式[实施计划](../implementation/v0.36.0-plan.md)实施：Task1–2 已分别标准完成（90674e6／070627a），完整前端 2443 测试及四项 100%、后端业务 100% 已通过。Task3 在 clean 544a0706 上完整 128 项浏览器通过，5 张原图已实读；标准产品 smoke 与同一精确镜像的正常漏洞库更新扫描通过，两次下载失败与官方镜像恢复分别保留。唯一终审已完成（Critical 0／Important 1／Minor 1），认证暂时失败后时区编辑器无法恢复的问题已真实 RED→GREEN；修复后完整 2449 项前端测试、四项 100%、types／lint／build 已通过。修复候选 b5a3dcea 的新完整 128 项浏览器（10.8 分钟）、5 张原图实读及标准产品／精确镜像扫描已通过；原重连超时失败及不变输入诊断分别留证，不称已证明其根因。本地归档／标准收尾与远端交付仍待；独立本人偏好／CAS、九固定 IANA 与身份轮次隔离，只改显示，不改 UTC 统计、CSV、到期输入或公开访问，无新依赖或权限。v0.35.0／PR239 已完成交付；其后 PR242 有界测试回滚维护已合并为 08b990d70bf30dbe54f885d0b7a3bc9490eacb89，真实审查、候选及 master 各九 CI、标准任务与可恢复归档均完成，未正式发布。下方带时间的旧待做叙述均保留其历史归属，不表示当前仍未交付，也不借旧证据给本版。

2026-10-30 19:06 UTC 文档状态同步（远端状态只据 2026-10-30 18:13:09 UTC 只读快照，非本次实时查询）：Task1–3 已标准完成，Task4 进行中且仅步骤 1 已完成。既有 [PR #239](https://github.com/TomyJans/MoeURL/pull/239) 已推送候选 `c44d23c0c7fe9ff41c52c19bd92dbe3c45636b08`；其自身 [CI run41097109781](https://github.com/TomyJans/MoeURL/actions/runs/41097109781) 九项 SUCCESS，完整 7331 行原始日志现已 ROOT 连续读至 EOF。真实 CodeRabbit review5716229915 的 kind=reviewed、sourceCommitId=coveredCommitId=该候选完整 SHA，review 与 overview 已全文读回；快照 effective open 为 0，但两条新增 outside 文档 Minor 仍须本次字段／状态同步及一次公开处置闭环，不与原五类延期 Minor 混合。本次文档后继的自身 CI、完整原始日志与真实 exact-head 审查仍待，不借 c44 证据；尚未合并、未完成 master 自身 CI／标准 Task4／最终归档清理，未 tag／release／deploy。以下旧阶段与失败记录均为历史，保留实际提交、输入、运行时和证据归属。

历史记录（原文保留）：当前有界迭代为 [v0.35.0 页脚链接](scope-v0.35.0.md)，落实已有自定义链接规划：最多 5 项有序文本／HTTP(S) URI、独立当前授权／CAS／审计，无抓取或上传。正式[规格](../specs/2026-10-30-v0.35.0-footer-links-design.md)与[计划](../implementation/v0.35.0-plan.md)对应的后端、前端和浏览器已实现，Task1–3 标准完成；[PR #239](https://github.com/TomyJans/MoeURL/pull/239) 的候选 CI 有三项失败，ACE 校验及旧 E2E 选择同步窄修中，未合并、未发布。Logo／Favicon、任意主题色与全站访问合并导出不混入本版；旧五类延期 Minor 不顺手修复。

[v0.34.0 站点强调色预设](scope-v0.34.0.md) 已由 [PR #237](https://github.com/TomyJans/MoeURL/pull/237) 于 2026-10-29T21:10:29Z 合并为 fc88c0e8b9192174e62b225fdc3cb0b87a253451。最终候选 99ebef5 的 [PR CI](https://github.com/TomyJans/MoeURL/actions/runs/40949991695) 与该合并的 [master CI](https://github.com/TomyJans/MoeURL/actions/runs/40955501280) 各九项成功，真实审查覆盖最终候选、全部有效意见闭环；标准 Task1–4、完整最终归档与准确 owned leaf 可恢复清理完成，未正式发布。固定 iris／ocean／forest 三预设、独立 CAS 与仅键名审计保持既有主题模式、个人偏好和公开访问；任意颜色编辑仍未开放；本次维护不改依赖、权限或 schema。原失败、逐候选运行时和当时延期三项 Minor 见[验收](../implementation/v0.34.0-acceptance.md)。当前[独立验证与文档维护](../implementation/2026-10-30-site-accent-closeout-plan.md)不新增业务版本；补验 Task1 已标准完成，维护自己的终审及 PR／CI／合并仍待做。

品牌方向中的 [v0.33.0 首屏标题与简介](scope-v0.33.0.md) 已由 [PR #231](https://github.com/TomyJans/MoeURL/pull/231) 合并为 `811d6c57`；[v0.33.1 反馈补丁](scope-v0.33.1.md) 已由 [PR #232](https://github.com/TomyJans/MoeURL/pull/232) 合并为 `cf5d5a64`。补丁最终 `91cf9d5` 的 [PR CI](https://github.com/TomyJans/MoeURL/actions/runs/40885738492) 与该合并的 [master CI](https://github.com/TomyJans/MoeURL/actions/runs/40892523382) 各九成功、真实审查／有效意见闭环、标准 Task1–3 及最终可恢复归档完成；未正式发布。纯文本、逐字段留空回退、独立资源与版本保持，不扩展 Logo、主题色、HTML、翻译管理或 CMS。原失败、执行归属与限制见[验收](../implementation/v0.33.1-acceptance.md)。

二维码样式的 [v0.32.0 三个固定外观预设](scope-v0.32.0.md) 已通过 [PR #230](https://github.com/TomyJans/MoeURL/pull/230) 合并为 `99f87709`，最终 PR CI40816638924 与合并 master CI40821882951 各九成功，真实最新审查／有效意见闭环，标准 Task1–4 和最终完整归档完成。未正式发布；原候选制品保持[验收](../implementation/v0.32.0-acceptance.md)归属，任意编辑、Logo 和持久模板仍未开发。

OIDC 创建模板 [v0.31.0](scope-v0.31.0.md) 已由 [PR #229](https://github.com/TomyJans/MoeURL/pull/229) 合并为 `c6712051`，最终 `e9c3025` 的 PR CI40741884841 与合并 master CI40748005532 各九成功，真实最终审查、有效意见闭环，标准 Task1–4 及完整最终归档完成。仅 Google／手动草稿，未正式发布；主动绑定、组映射、多租户与自定义模板继续未开发。原执行身份见[验收](../implementation/v0.31.0-acceptance.md)。

v0.30.0 已通过 [PR #228](https://github.com/TomyJans/MoeURL/pull/228) 于 2026-10-28T13:21:25Z 合并为 `d582fba02772e62f2f3af2fe11e485728f5c0097`。最终候选 `f54567d` 的 [PR CI #40686801162](https://github.com/TomyJans/MoeURL/actions/runs/40686801162) 与该合并的 [master CI #40695791448](https://github.com/TomyJans/MoeURL/actions/runs/40695791448) 各九项成功，真实 CodeRabbit 覆盖最终候选、有效意见全部闭环；标准 Task1–4 与完整最终 SDD 归档核验已完成。未正式发布或部署。范围、逐候选验证、原失败及运行归属见[验收](../implementation/v0.30.0-acceptance.md)；不将旧本地浏览器或产品制品重归属给合并提交，不扩自定义组、多组或 OIDC 映射。

[v0.29.0 每域名默认跳转方式](scope-v0.29.0.md) 已由 [PR #227](https://github.com/TomyJans/MoeURL/pull/227) 合并为 `8af05d60fb89769f7aaabf4da4906ed411fdad48`。最终 `4dfa4d43` 的 [PR CI](https://github.com/TomyJans/MoeURL/actions/runs/40629796924) 与合并 [master CI](https://github.com/TomyJans/MoeURL/actions/runs/40631422772) 各九成功、真实最新审查闭环，尚未正式发布。只做域名级模式配置和当前有权创建初选，不扩模板、DNS/TLS、个人／组跳转偏好或旧 API 省略语义；唯一终审、root 修复、原失败及逐候选见[验收](../implementation/v0.29.0-acceptance.md)。

MoeURL 按「基础可用闭环 → 发布质量补强 → 产品体验精细化 → MVP 增强闭环 → 统计分析闭环 → 增强能力」逐步推进。

截至 2026-10-28（Asia/Singapore），v0.26 个人默认、v0.27 域名排序、[v0.28 用户组默认](scope-v0.28.0.md)及 v0.29 每域名默认方式均已合并，各自最终 PR 与合并 CI 各九成功、真实审查闭环。v0.28 的逐候选和原失败仍见[验收](../implementation/v0.28.0-acceptance.md)，不以 v0.29 结果代替。旧 API 省略字段、已有短链及公开访问语义保持；旧手机 E2E 故障及恢复保留原归属，正式生产验收与发布独立记录。

## v0.26.0 个人默认短链域名

在个人设置显式保存当前可用域名，跨浏览器作为创建面板初始选择；独立版本、授权回退及身份隔离，保留后端省略语义。v0.26.0 已通过 [PR #224](https://github.com/TomyJans/MoeURL/pull/224) 合并为 `60b36fec2d063785a8c97855d5a6d38a950c4ad3`，最终候选 `0305c016` 的 [PR CI #40438886293](https://github.com/TomyJans/MoeURL/actions/runs/40438886293) 与合并提交的 [master CI #40444537045](https://github.com/TomyJans/MoeURL/actions/runs/40444537045) 各 9 项成功，实际 CodeRabbit 首审及最终增量覆盖最新变更，全部有效意见已处理；尚未正式发布。逐候选证据见[验收](../implementation/v0.26.0-acceptance.md)，边界见[范围](scope-v0.26.0.md)和[设计](../specs/2026-10-27-v0.26.0-personal-default-domain-design.md)，不包含组默认、排序管理或绑定。

## v0.25.0 操作审计 CSV 导出

管理员按已应用 UTC 日期与操作者／资源／动作筛选下载完整审计元数据，最多 1000 条，原文与最终 CSV 各 8 MiB，受保护 `audit:export` 叠加既有读取权限；同一只读快照重查当前账号、数据库权限和 180 天保留截止。保留完整 bigint、UTC 时间和字段数组，不包含业务值或秘密，不新增采集、归档、全站访问合并或后台任务。已通过 PR #222 合并，尚未正式发布；逐阶段验证及合并后 CI 修复跟进见[范围](scope-v0.25.0.md)、[设计](../specs/2026-10-27-v0.25.0-audit-export-design.md)与[验收](../implementation/v0.25.0-acceptance.md)。

## v0.24.0 匿名访问记录 CSV 导出

个人与管理单链分析的访问记录区域，按当前已应用的最多 90 天 UTC 日期及设备／国家筛选下载完整匿名成功事件，最多 1000 条、原始文本与最终 CSV 各 8 MiB；超限整体拒绝。独立导出权限叠加既有读取与归属，同一只读快照重查数据库授权；本版无新增采集、审计导出、全站合并或后台任务。已通过 PR #219 合并为 `5c3fee5c`，最终 PR 与合并提交 CI 各 9 项成功，尚未正式发布；逐候选证据见[范围](scope-v0.24.0.md)、[规格](../specs/2026-10-26-v0.24.0-visit-record-export-design.md)和[验收](../implementation/v0.24.0-acceptance.md)。

## v0.23.0 批量标签整理

补足原“批量整理”方向，在个人与全站当前列表对最多 100 条短链添加、移除或替换标签。逐条完整版本、事务内权限／归属重查、全量预检和全批回滚；只改实际变化的标签和版本，保留标题、访问配置与历史。无集中标签库、跨页选择或后台作业。已通过 PR #218 合并为 `5f6702d9`，最终 head `635b53ae` 的[目标 CI](https://github.com/TomyJans/MoeURL/actions/runs/40300323879)及[合并后 CI](https://github.com/TomyJans/MoeURL/actions/runs/40306786126)各 9 项成功；实际完整复审覆盖最终 44 文件且无有效意见，尚未正式发布。范围与证据见[范围](scope-v0.23.0.md)、[设计](../specs/2026-10-26-v0.23.0-batch-tags-design.md)、[验收](../implementation/v0.23.0-acceptance.md)。

## v0.22.0 批量短链归属转移

补足原后台规划：管理员对当前列表最多100条指定一个接收账号，每条固定完整精度版本；任一不存在／软删／陈旧版本／审计故障整批回滚。同owner不写版本或审计，保留原地址、访问条件、用量和历史统计。复用现有权限与模型，无跨页选择、个人赠送或部分成功。设计与执行见[范围](scope-v0.22.0.md)、[规格](../specs/2026-10-25-v0.22.0-batch-ownership-design.md)、[计划](../implementation/v0.22.0-plan.md)。

## v0.21.0 短链清单 CSV 导出

个人与全站列表按当前关键词、状态和标签筛选导出清单，新增独立导出权限，服务端同语句重查账号、权限与归属。最多 1000 条，累计原始文本读取与最终 CSV 各有独立 8 MiB 预算，超限拒绝，空结果可导出表头；UTF-8 BOM、标准转义与公式中和，保留原短链域名，不输出密码、令牌或原始访问记录。不含导入、无限量后台作业或访问明细／审计导出。设计与实施状态见 [范围](scope-v0.21.0.md)、[规格](../specs/2026-10-24-v0.21.0-link-list-export-design.md) 和 [验收](../implementation/v0.21.0-acceptance.md)。

## v0.20.0 短链归属转移

已通过 PR #214 合并为 `2d23dcfd`，尚未正式发布。补齐原管理规格中的单条短链所属用户调整：管理员准确指定接收账号，事务内重查授权和接收人状态，完整精度版本防止覆盖，owner_id 与审计原子提交。公开地址、访问条件及历史统计保留，新所有者接管个人管理和统计权限。不含批量转移、个人赠送、域名迁移或导入导出。详见 [范围](scope-v0.20.0.md)、[设计](../specs/2026-10-23-v0.20.0-link-ownership-design.md) 和 [验收](../implementation/v0.20.0-acceptance.md)。

## v0.0.1 基础可用闭环

v0.0.1 聚焦初始化、本地登录、创建短链、访问短链、基础权限和基础界面能力。

详细范围见 [v0.0.1 范围](scope-v0.0.1.md)。

## v0.0.2 发布后质量补强闭环

v0.0.2 聚焦 v0.0.1 合并后的发布质量、管理体验和验证闭环。

详细范围见 [v0.0.2 范围](scope-v0.0.2.md)。

v0.0.2 阶段范围：

- v0.0.1 验收记录闭环。
- 管理员用户列表。
- 管理员启用、禁用、修改昵称和重置普通用户密码。
- 我的短链状态筛选。
- 管理员全站短链状态筛选和关键词搜索。
- E2E、覆盖率和 Docker Compose 验证补强。
- README 和部署验证说明补强。

## v0.0.3 UI/UX 精细化重设计

v0.0.3 聚焦 MoeURL 的第一轮产品体验精细化，让已有功能从「能用」推进到「体验稳定、视觉完整、后续页面可扩展」。

详细范围见 [v0.0.3 范围](scope-v0.0.3.md)。

v0.0.3 阶段范围：

- 新浅色主题，采用「雾蓝石墨」方向下的冷白、雾蓝和石墨文字。
- 新深色主题，采用「雾蓝石墨」方向下的蓝黑、钢蓝表面和冰蓝主操作。
- 大圆角视觉系统和全局表面规则。
- 首页融合式顶部导航。
- 首页首屏短链快速生成。
- 首页轻量下翻介绍区。
- 可复用短链生成组件。
- 控制台「新建短链」浮窗。
- 桌面端控制台左侧导航。
- 移动端控制台汉堡菜单和抽屉导航。
- 控制台账号入口策略。
- 我的短链、全站短链、用户管理和创建用户页面迁移到统一控制台框架。

v0.0.3 当时不补充统计、访问密码、短链过期时间、中间页跳转、确认页跳转和二维码能力。上述业务能力已由后续版本实现；当前配色已由 [2026-10-15 配色规范](../specs/2026-10-15-color-refresh-design.md) 替代本节历史配色。

## v0.0.4 基础统计前置

v0.0.4 聚焦短链访问基础统计，让已有短链列表可以展示访问表现，并为 v0.1.0 的统计页打下数据基础。

详细范围见 [v0.0.4 范围](scope-v0.0.4.md)。

v0.0.4 阶段范围：

- 已成功写出跳转响应的短链事件持久化。
- 我的短链列表展示总访问量、今日访问量和最近访问时间。
- 管理员全站短链列表展示总访问量、今日访问量和最近访问时间。
- 统计查询和 API 响应测试。
- 控制台列表统计展示测试。

v0.0.4 不补充独立统计分析页、短链详情页、近 7 天趋势图、来源/设备/地区维度、访问明细、统计导出、访问密码、短链过期时间、中间页跳转、确认页跳转和二维码能力。

## v0.1.0 统计分析闭环

v0.1.0 在 v0.0.4 列表基础统计之上，补充独立统计分析页、近 7 天访问趋势，以及来源、设备和地区维度聚合统计。

该版本不保存访问 IP、完整 User-Agent、完整 Referer 或单次访问明细；不实现导出和任意日期范围。

v0.1.0 统计最低完成标准：

- 复用 v0.0.4 已提供的总访问量、今日访问量和最近访问时间。
- 每条短链展示近 7 天访问趋势。
- 支持按来源、设备类型、地区查看聚合统计。
- 不要求展示单次访问明细。
- 不要求导出统计数据。

## v0.1.1 控制台个人概览

v0.1.1 在既有控制台 Shell、短链列表统计和单短链分析之上，将 `/console` 从规划中占位页升级为当前用户的真实工作台。

详细范围见 [v0.1.1 范围](scope-v0.1.1.md)。

v0.1.1 最低完成标准：

- 展示当前用户的短链总数、启用数、总访问量和今日访问量。
- 展示最近创建的 5 条短链，并衔接我的短链和访问分析。
- 不通过当前分页推算全量统计，不展示伪造趋势。
- 不扩展为系统级管理员仪表盘。

## v0.1.2 个人设置基础闭环

v0.1.2 在既有控制台 Shell、登录态和前端偏好系统之上，补齐个人设置页与当前用户昵称自助修改，让用户中心从「可查看」推进到「可编辑」。

详细范围见 [v0.1.2 范围](scope-v0.1.2.md)。

v0.1.2 最低完成标准：

- 提供个人设置页，可查看当前账号信息并修改昵称。
- 首页账号入口和控制台账号入口可以进入个人设置页。
- 保留语言和主题偏好入口，并继续使用前端本地存储保存偏好。
- 不引入头像上传、密码修改、服务端偏好同步或系统设置表单。

## v0.2.0 短链访问体验与生命周期

v0.2.0 在既有直接跳转、短链管理和统计链路之上，补齐中间页跳转、可选过期时间、二维码和访问配置编辑。

详细范围见 [v0.2.0 范围](scope-v0.2.0.md)。

v0.2.0 最低完成标准：

- 既有短链继续默认直接跳转，中间页模式由权限控制并可配置 3 至 10 秒倒计时。
- 过期短链被访问流程拦截，不计入成功访问量。
- 创建结果、我的短链和全站短链可以生成二维码并维护访问配置。
- 中间页、继续跳转和访问统计使用一致的事件口径。
- 访问密码、确认页、二维码样式和完整权限管理不混入当前范围。

## v0.3.0 受保护短链访问

v0.3.0 在 v0.2.0 访问配置和中间页基础上交付访问密码的完整安全闭环。

详细范围见 [v0.3.0 范围](scope-v0.3.0.md)。

v0.3.0 最低完成标准：

- 有权限用户可以设置、修改和清除访问密码。
- 密码只保存 Argon2id 哈希；同一短链在 15 分钟内连续失败 5 次后限流 15 分钟。
- 正确密码签发 15 分钟短期授权；修改或清除密码后，现有授权立即失效。
- 受密码保护且无有效授权、禁用、软删除或过期短链不跳转、不增加访问量；无密码的 direct 和 intermediate 短链无需访问授权即可跳转。
- 创建、设置和公共密码页覆盖桌面与移动端 E2E。

## v0.4.0 确认页访问

v0.4.0 在 v0.3.0 公共访问页和密码授权基础上增加确认页跳转，让访问者查看目标主机名并主动确认后再进入目标地址。

详细范围见 [v0.4.0 范围](scope-v0.4.0.md)。

v0.4.0 最低完成标准：

- 有权限用户可以创建和编辑 `confirmation` 模式短链，并可切回 direct 或 intermediate。
- 无密码确认页不自动跳转；受密码保护确认页在解锁后仍要求主动继续。
- 公开预览只返回短码、目标主机名、跳转模式、可选倒计时和过期时间，不返回完整目标 URL、密码状态或授权状态。
- 确认页进入和点击不增加访问量，只有最终目标 `302` 成功写出后计量。
- 桌面与移动端 E2E 覆盖真实确认页、密码组合、二次访问条件检查和统计口径。

## v0.5.0 用户组权限管理

v0.5.0 在现有 `user_group.permissions` 动态权限数据源之上，将控制台用户组占位入口升级为真实管理闭环，并交付权限预设模型的第一个可用版本。

状态：已于 2026-08-29 完成版本验收，发布证据见 [v0.5.0 验收清单](../implementation/v0.5.0-acceptance.md)。

详细范围见 [v0.5.0 范围](scope-v0.5.0.md)。

v0.5.0 最低完成标准：

- 管理员可以查看 `guest`、`user`、`admin` 三个内置用户组的真实权限。
- `guest` 在访客资源归属与滥用防护实现前保持只读空权限，只编辑 `user` 和 `admin`。
- 权限按稳定目录和能力分类展示，支持逐项编辑以及 `restricted`、`basic`、`standard` 三个预设。
- 受保护管理权限不能从 `admin` 移除或授予其他内置组，避免管理员自锁和无效权限组合。
- 写入使用乐观并发，冲突不能静默覆盖；权限更新对后续 `auth/me` 和业务请求立即生效。
- 不实现自定义用户组、成员迁移、多用户组、域名授权、配额或审计日志。

## v0.6.0 生产就绪闭环

v0.6.0 不新增短链产品能力，聚焦把 v0.5.0 功能基线交付为可验证的单机生产部署。目标拓扑为 Docker Compose + 外部 TLS 反向代理。

当前代码实现已经完成；目标运行时、安全扫描、真实容器 smoke、隔离恢复和远程 CI 证据仍待补齐，版本尚未完成生产验收。

详细范围见 [v0.6.0 范围](scope-v0.6.0.md)。

v0.6.0 最低完成标准：

- 应用支持有界优雅退出、完整 HTTP 超时、请求 ID、panic 恢复、安全响应头和请求体限制。
- liveness 与 PostgreSQL readiness 分离，Compose 使用应用 readiness 健康检查。
- PostgreSQL 不默认暴露宿主机端口，应用默认只绑定回环地址，生产数据库密码和初始化 Token 必须显式配置。
- 登录具备数据库一致失败限流和未知用户等价密码校验路径，过期或撤销 Session 可以分批清理。
- 提供外部 TLS 反向代理、备份、隔离恢复、升级和灾难恢复演练说明。
- race、Go 漏洞、镜像扫描、Compose smoke test 和既有全部质量门禁通过。

v0.6.0 不实现高可用、Kubernetes、内置 TLS、完整指标/追踪平台、事件归档或新的产品管理页面。

## v0.7.0 多提供商 OIDC 登录

v0.7.0 在既有本地账号、数据库权限和 Cookie Session 之上增加可管理的多提供商 OIDC 登录，不建立第二套用户或权限模型。

状态：功能实现与本地可执行门禁已完成；目标 CI、race、外部 OIDC 互操作和生产发布验收待补。

详细范围见 [v0.7.0 范围](scope-v0.7.0.md)。

v0.7.0 最低完成标准：

- 管理员可以新增、编辑、启停和软删除多个标准 OIDC 提供商，Client Secret 加密保存且不回传。
- 登录使用 Authorization Code + PKCE，并完整校验 state、nonce、Issuer、Audience、签名和时间声明。
- 符合邮箱域名策略的新外部身份创建本地 `user`，重复登录复用既有身份和 Session 体系。
- 不按邮箱自动连接既有账号，不自动授予管理员权限。
- 登录页、身份认证管理页、migration、清理任务和端到端测试形成完整闭环。

v0.7.0 不实现禁用本地登录、账号主动绑定、提供商模板、组织同步、系统品牌和通用系统设置。

## v0.8.0 多域名管理

v0.8.0 已完成管理员管理多个短链域名、内置用户组授权、全局默认域名切换和用户创建选择的功能实现，公开访问限定在短链所属的启用域名。合并提交 `f818a7e8` 对应的 PR 合并验证已通过全量 CI、Linux race、安全扫描、Playwright 与 Compose smoke；域名 DNS/TLS 由部署者配置，不自动迁移旧链接或扩展个人、用户组默认域名，真实 DNS/TLS、隔离恢复和生产发布验收仍待证据。

详细范围见 [v0.8.0 范围](scope-v0.8.0.md)。功能与目标环境验收状态以该范围和对应验收清单为准。

## v0.9.0 系统设置与站点品牌基础闭环

v0.9.0 复用现有 `system_setting`、前端偏好和 OIDC Provider 管理，补齐站点名称、系统默认语言、系统默认主题、简单页脚和本地登录开关。关闭本地登录必须保留至少一个可用 OIDC Provider，并与 Provider 更新、停用和删除使用同一事务锁边界，避免管理员自锁。

状态：功能实现完成；本地可执行门禁已有阶段性证据，目标运行时、完整 Compose smoke、外部互操作和生产发布验收待补。

详细范围见 [v0.9.0 范围](scope-v0.9.0.md)。本版本不实现媒体上传、主题编辑器、自定义 CSS、OIDC 模板、审计日志或部署配置在线修改。

## v0.10.0 短链最大访问次数

补齐既有访问条件中的最大访问次数：有权限用户可设置、调整和清除限额，最终跳转通过数据库原子领取额度，公开访问在耗尽后统一拒绝。默认无限额不增加同步写入；额度用量与匿名访问统计独立，不从历史事件回填。

范围见 [v0.10.0](scope-v0.10.0.md)，实现与门禁证据见 [验收清单](../implementation/v0.10.0-acceptance.md)。不包含自动重置、手动清零、额度历史或告警。

## v0.11.0 短链标题与标签

已实现创建、编辑、清空、列表展示、关键词与精确标签筛选，并保持管理权限和公开响应隔离。范围见 [v0.11.0](scope-v0.11.0.md)，本地门禁及未完成的容器、CI、发布证据见 [验收清单](../implementation/v0.11.0-acceptance.md)。独立标签库、颜色、层级和批量整理不混入该版本。

## v0.12.0 自定义短码

已合并创建时指定 3–32 位 ASCII 字母数字短码，大写规范化为小写。默认仍随机生成；指定值受独立权限控制，禁止固定路由、全局重复及软删除短码复用。既有短链地址不可编辑，不增加在线可用性探测。范围见 [v0.12.0](scope-v0.12.0.md)，本地验证、独立审查与待补齐的目标环境证据见 [验收清单](../implementation/v0.12.0-acceptance.md)；未据此声明正式发布。

## v0.13.0 个人密码修改

已通过 PR #186 合并已有本地账号的密码修改：证明当前密码，原值提交新密码，事务内撤销全部旧 Session 后重新登录。复用登录失败窗口与并发限制，纯 OIDC 账号不通过此入口建立本地密码。不包含找回密码、会话列表或账号绑定。范围见 [v0.13.0](scope-v0.13.0.md)，本地验证与尚缺的目标环境证据见 [验收记录](../implementation/v0.13.0-acceptance.md)。

## v0.14.0 统计日期范围

已通过 PR #187 合并近 7／30／90 天与最多 90 天的自定义 UTC 日期范围，尚未据此声明发布。趋势、区间访问量和三类维度统一按区间计算，保留全生命周期概览；不增加事件采集、详细统计、导出或全局仪表盘。范围见 [v0.14.0](scope-v0.14.0.md)，执行与原分支证据见 [实施计划](../implementation/v0.14.0-plan.md) 和 [验收记录](../implementation/v0.14.0-acceptance.md)。

## v0.15.0 账号语言与主题偏好

已通过 PR #190 合并为 `2ec7eaa4`，完成个人设置的账号保存与登录加载，语言和主题可分别沿用浏览器设置；原分支门禁不替代合并或发布验证。浏览器即时切换保持本地行为，账号覆盖层在退出时清除；保存通过版本检查避免静默覆盖。不包含头像、时区、默认域名或后台代改。范围见 [v0.15.0](scope-v0.15.0.md)，执行与实际证据见 [实施计划](../implementation/v0.15.0-plan.md) 和 [验收记录](../implementation/v0.15.0-acceptance.md)。

## v0.16.0 聚合统计 CSV 导出

已通过 PR #191 合并为 `bd4c2625`，未正式发布。复用既有分析结果并新增导出权限；只包含匿名聚合，不实现原始访问记录、全站批量导出或后台任务。范围见 [v0.16.0](scope-v0.16.0.md)，原分支执行与实际证据见 [实施计划](../implementation/v0.16.0-plan.md) 和 [验收记录](../implementation/v0.16.0-acceptance.md)。

## v0.17.0 短链批量管理

已通过 PR #198 合并为 `3eda85de`，实现个人／全站列表的多选、批量启用、停用和软删除。历史主分支候选 `c4928a85` 包含当时的依赖与 Go 安全修复，完整目标 CI 9 项通过；当前提交的 CI 与生产验收另行记录。每次最多 100 条，服务端重新核验当前授权并原子执行，删除前确认；不包含跨页全选、批量导入或归属转移。边界见 [范围](scope-v0.17.0.md)，原分支历史结果和主分支证据分别见 [计划](../implementation/v0.17.0-plan.md) 和 [验收记录](../implementation/v0.17.0-acceptance.md)。

## v0.18.0 全站统计、访问明细与操作审计

已通过 PR #208 合并为 `0f01a2e5`，提供受权限交集控制的全站快照和只读审计页，匿名访问记录位于个人／管理的单短链分析二级区域。日期最多 90 个 UTC 日，分页有界；浏览器／系统只保存类别，审计只保存标识、动作和字段名。关键写入和日志同事务，审计在线保留 180 天，备份策略独立维护。范围见 [v0.18.0](scope-v0.18.0.md)，本地、候选、远端与发布状态分开记录在 [验收](../implementation/v0.18.0-acceptance.md)。

## v0.19.0 用户组成员迁移

已通过 [PR #211](https://github.com/TomyJans/MoeURL/pull/211) 合并为 `c08b67b2`，尚未正式发布。管理员可为其他非内置账号切换 user／admin；事务内重查当前授权，按完整精度版本拒绝冲突，改组、全部旧会话撤销与审计原子提交。同组 no-op，前端保留账号快照并等待身份就绪。原候选完整本地门禁与修复后复测、远端 CI 分开记录，见 [范围](scope-v0.19.0.md)、[计划](../implementation/v0.19.0-plan.md) 和 [验收](../implementation/v0.19.0-acceptance.md)。

## 待开发能力

### 当前实施：v0.94.0 多组补充授权

v0.93.0 已将既有单账号批量迁组扩展至自定义主组并合并 PR #424。v0.94.0 的补充自定义组成员关系保持唯一主组，补充组叠加非 protected 权限及显式域名授权。Task 1–4 实现及本地验证均已完成；PR #431/#432/#433/#436 已正常合并，PR #437 的准确审查、正常 squash 合并和 whole-owned 可恢复归档均已完成。PR #435 的 UI 代码仍待准确 CodeRabbit review 与正常集成。目标 CI、标准构建、正式发布及整版验收仍待；不得用本地验证或代码合并替代这些状态。范围见[规划范围](scope-v0.94.0.md)、[设计](../superpowers/specs/2026-11-26-v0.94.0-supplemental-user-groups-design.md)、[计划](../superpowers/plans/2026-11-26-v0.94.0-supplemental-user-groups.md)与[验收](../implementation/v0.94.0-acceptance.md)。

2026-11-09：当前选择标签重命名、保存进度维护、Go 压缩安全维护及批量追加内部备注已分别交付；v0.52.1 手机放弃重试说明和实际计划名称已由 PR281 合并为 `82355d63e2b7111912ac2d5eb6b067a3e1c14b5a`，审查、独立核验及可恢复归档均完成。v0.53.0 账号默认每页条数已由 PR287 完整交付，接续 v0.53.1 永久重连测试维护已由 PR288 完整交付，浏览器原失败、机制诊断和单 E2E 恢复的区别见 [v0.53.1 验收](../implementation/v0.53.1-acceptance.md)。原 CI／本地执行身份分别保留，未正式发布。下表只列剩余扩展，不重复列已交付能力；历史“本版不实现”仅描述该版本范围。

以下为后续能力；自定义短码已合并，个人密码修改已单列为 v0.13.0。每项启动前须收敛独立范围、权限和验收标准。生产验证缺口另见进度清单，不作为新功能重复列入。

| 方向 | 当前基础 | 尚待开发 | 规格来源 |
| --- | --- | --- | --- |
| 账号与用户组 | 本地／OIDC、昵称／密码、语言／主题、内置组及有界主组迁移；v0.92 已交付单主组自定义组及动态权限／域名；v0.93 已交付支持自定义主组的批量迁移；v0.94 Task 1–4 已实现并完成本地验证，后端 PR #431/#432/#433/#436 已合入，UI PR #435 与交付记录 PR #437 的准确审查／集成仍待。 | OIDC 自动组映射、主动绑定、头像及其他个人偏好；拒绝规则、组优先级、组织／租户与任意时区分析未实现。 | [v0.94 范围](scope-v0.94.0.md)、[v0.94 设计](../superpowers/specs/2026-11-26-v0.94.0-supplemental-user-groups-design.md)、[v0.94 验收](../implementation/v0.94.0-acceptance.md)、[认证](../specs/users-and-auth.md)、[权限](../specs/permissions.md)、[v0.93 范围](scope-v0.93.0.md)、[v0.92 规格](../specs/2026-11-23-v0.92.0-custom-user-groups-spec.md) |
| 短链组织与交换 | 标题／标签、单条／批量转移、有界清单 CSV、v0.90.0 受限清单恢复、批量标签整理；最多 20 条原子创建、一至八列 CSV 录入／模板（v0.77.0）、完整标准列集合任意排列（v0.81.0）及唯一 target_url 加其余七个标准字段任选（v0.86.0）、本人／全站只读标签查找、内部备注及有无备注筛选、每页 20／50／100 条（默认 20）及单页选择、最多 100 码点私密备注关键词交集筛选、当前页 1–100 条备注原子清空（PR264）、统一替换（PR270）、当前选择标签重命名及保存进度维护（v0.51.0–1）和原子追加（PR280）均已交付。列表／CSV 不返回备注正文，v0.85.0 已交付当前页 1–100 条所选 CSV，原全部匹配元数据导出保持。 | 个人赠送、自定义字段别名／历史导入、独立标签实体／合并／颜色层级、全文搜索、备注历史／撤销、跨页全选；尚未正式发布。 | [短链](../specs/short-links.md)、[批量创建](scope-v0.38.0.md)、[CSV 录入](scope-v0.40.0.md)、[格式帮助](scope-v0.40.1.md)、[倒计时导入](scope-v0.77.0.md)、[标准列映射](scope-v0.81.0.md)、[标准字段子集](scope-v0.86.0.md)、[清单恢复](scope-v0.90.0.md)、[所选CSV](scope-v0.85.0.md)、[本人查找](scope-v0.41.0.md)、[全站查找](scope-v0.42.0.md)、[备注](scope-v0.43.0.md)、[补丁](scope-v0.43.1.md)、[备注状态](scope-v0.44.0.md)、[分页](scope-v0.45.0.md)、[私密关键词](scope-v0.46.0.md)、[每页条数](scope-v0.48.0.md)、[批量清空](scope-v0.49.0.md)、[统一替换](scope-v0.50.0.md)、[当前选择重命名](scope-v0.51.0.md)、[批量追加](scope-v0.52.0.md) |
| 分析与操作追溯 | 个人概览、匿名单链接聚合、有界日期和聚合 CSV、全站仪表盘、匿名访问明细与事务审计已合并；v0.24.0 单链匿名记录 CSV、v0.25.0 审计 CSV、v0.66.0 全站访问合并 CSV 已交付。 | 尚未正式发布，v0.25.0 合并后 CI 修复见验收；超出 90 天或任意时区分析、访问事件归档、独立安全事件中心未实现。 | [统计与事件](../specs/statistics-and-events.md)、[v0.24.0 范围](scope-v0.24.0.md)、[v0.25.0 范围](scope-v0.25.0.md)、[全站访问 CSV](scope-v0.66.0.md)、[管理后台](../specs/admin.md) |
| 域名与默认策略 | 管理员域名、组授权及全局默认；v0.26 个人偏好、v0.27 排序、v0.28 用户组默认及 v0.29 每域名默认跳转方式已合并。模式仅用于创建面板有权初选，旧 API 与既有短链不变。 | 尚未正式发布；自助绑定及自动 DNS/TLS 未实现。 | [域名](../specs/domains.md)、[多域名](scope-v0.8.0.md)、[个人默认](scope-v0.26.0.md)、[排序](scope-v0.27.0.md)、[组默认](scope-v0.28.0.md)、[默认模式](scope-v0.29.0.md) |
| 品牌与模板 | 站点名称、默认语言／主题、纯文本页脚及固定署名；首页文案、三个固定强调色和最多五项有序页脚链接已交付。 | Logo／Favicon 上传、任意主题色、自定义 Open Graph、更多跳转页模板、高级编辑和自定义 CSS；尚未正式发布。 | [主题](../specs/themes-and-i18n.md)、[首页文案](scope-v0.33.0.md)、[强调色](scope-v0.34.0.md)、[页脚链接](scope-v0.35.0.md) |
| 集成与权限扩展 | Cookie Session API 和按能力校验权限。 | 程序化接口鉴权、Webhook、与新增能力对应的更细粒度权限。 | [管理后台](../specs/admin.md)、[权限](../specs/permissions.md) |
| 风控与滥用治理 | 认证及访问密码安全、访问条件检查；精确 DNS 黑白名单、账号每日创建配额及 DNS 后缀黑白名单已交付。v0.69.0 精确字面 IP 黑名单与 v0.70.0 字面 IP 的 CIDR 黑名单均已交付；v0.71.0 字面 IP 的 CIDR 白名单、v0.72.0 单目标及 v0.73.0 有界批量只读规则检查也已完整交付。 | 通配规则、DNS 探测、SSRF 防护、自动审核、外部安全数据源、管理员复审、举报及历史访问追溯封禁未实现。 | [统计与事件](../specs/statistics-and-events.md)、[精确白名单](scope-v0.63.0.md)、[每日创建配额](scope-v0.64.0.md)、[后缀黑名单](scope-v0.67.0.md)、[后缀白名单](scope-v0.68.0.md)、[精确 IP 黑名单](scope-v0.69.0.md)、[CIDR 黑名单](scope-v0.70.0.md)、[CIDR 白名单](scope-v0.71.0.md)、[单目标检查](scope-v0.72.0.md)、[批量检查](scope-v0.73.0.md) |

## 非目标

以下是 v0.0.1 的历史非目标，不是已经排期的后续交付承诺：

- 公开 SaaS 多租户计费。
- 团队空间或组织空间。
- 用户自定义域名绑定。
- 高级风控审核。
- Webhook。
- 批量导入和批量导出。
- 自定义 CSS。
- 高级模板编辑。
- 完整统计分析平台。

这些能力可以在后续版本中按实际需求单独规划，不应阻塞 v0.0.1 的基础可用闭环。
