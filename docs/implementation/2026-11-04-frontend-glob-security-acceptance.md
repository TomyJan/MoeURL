# 前端 glob 安全维护验收

2026-11-04 已通过 [PR263](https://github.com/TomyJans/MoeURL/pull/263) 完整交付，业务版本保持 0.48.0。最终候选 `6aa85ef873ca0467de3e739c63da57345234ec59` 的[九项 CI](https://github.com/TomyJans/MoeURL/actions/runs/41783511255)成功，CodeRabbit 真实 reviewed 且 source=covered 为该提交，有效问题已处理；提供者说明唯一验收文档增量因相似而跳过，此边界不冒作新逐行复审。守卫 squash 后 master `fa020805ed5499f40a9f437d710f3eb661247057` 的[自身九项 CI](https://github.com/TomyJans/MoeURL/actions/runs/41789638073)成功，tree `04d4bfb671c309a10280d74377eab3560a88662d`，唯一父 `6aa7c0aa5a805446fae16e7d8453388763081f23` 已独立核验。

master raw 919172 bytes／7451 行、SHA256 `E6BC86E90C4297AA2D81A05DAE7B13CD3B7A7983C3071284ED87F7B553E1D279` 已连续 ROOT 核读至 EOF。166 文件／3119 测试及四项覆盖率 100%，187 E2E 通过；各 job 运行时、镜像和警告分别留证，CI artifact 未下载、未看图。Task1–3 标准完成，全部 28 条裁决及 M5／M9 延期理由入完整报告；16 文件／517880 bytes 全 owned ZIP、extract 与可恢复 leaf 逐 hash／bytes 一致，siblings 不变。最终 ZIP 179356 bytes，SHA256 `F17B048D338DB8A6D640D6F72C784E5EDA26CEA80A8CB064BE2CF9ACA6DEDBA1`，本地文件名 `task3-glob-security-final-delivery-archive.zip`，完整报告在其 `-extracted/delivery-complete-report.md`。这些是本地留存证据，不是公共下载链接。下文保留早期阶段的原执行归属。

证据保留边界：本地原始日志、截图、合同和 ZIP 保留于作者工作站的 `.tmp/frontend-glob-security-20261104`，不是仓库成员或公共归档；下列文件名、字节数和 SHA256 用于核验这些保留原件，不表示他人可以在线下载。未删除原始证据，也不自动将本地资料上传到仓库。可共享复核入口为 [PR263 的审查与讨论](https://github.com/TomyJans/MoeURL/pull/263)及候选 `6f0876cc5571bba380561c41c9c77bbd7cb38df8` 的[九个 CI 作业及完整运行日志](https://github.com/TomyJans/MoeURL/actions/runs/41771245578)，只证明该候选的实际运行。复现本地验收须检出对应执行提交，按[实施计划](2026-11-04-frontend-glob-security-plan.md)及下列命令，在隔离 Node 26／pnpm 11.5、Docker 和浏览器环境重新执行；新复现结果保留自身时间、运行时与提交归属，不替代旧原件。最终候选及 master 各自结果见顶部；下文旧候选结果仅归属原提交。

候选 `6f0876cc5571bba380561c41c9c77bbd7cb38df8` 的上述运行 `41771245578` 已完成，整体结果为 `success`；九个作业均为 `completed`，结果如下。没有失败或跳过的作业。此表仅记录该候选，不代表后继提交或 master；CodeRabbit 审查独立记录，不计入这九个 CI 作业。

| CI 作业 | 结果 |
| --- | --- |
| Lint | success |
| Typecheck | success |
| Test | success |
| Test Coverage | success |
| Backend Security | success |
| E2E | success |
| Build | success |
| Image Security | success |
| Compose Smoke | success |

- [x] 基线官方 audit：2 moderate／0 high／0 critical，实际exit1，完整6458bytes原件SHA `F4CFDFD3E7725F8D85D21E6581AA59AB0F1F10A2DD34278DC0F5A724506844F8`；旧镜像 `sha256:8186bac837af789761eec4e9ce6e698c0b2b6287cfdc7cc6f6040bfd5279f26b`，Node26.12.0／pnpm11.5。此项复用原执行，不冒本轮重跑或产品RED。
- [x] 标准解析及 frozen 安装，完整树无受影响目标副本，两个 GHSA 消失。Node 26.12.0／pnpm 11.5.0；外置 `resolve/web` 执行 `pnpm install --lockfile-only --ignore-scripts --registry=https://registry.npmjs.org`，实际 exit0；新依赖镜像 `sha256:223fc947956ff7cab530f74985e2dd08b07045d25cd11e382fdc5d1b64f93c30` 的 frozen 安装实际 exit0。四个父节点使用 minimatch 11.0.2，glob 14.0.3 自然解析安全的 minimatch 11.0.4；仅目标必要闭包变化。镜像内 `pnpm list --depth Infinity --json`、`pnpm why minimatch glob`、官方 `pnpm audit --json --registry=https://registry.npmjs.org` 均实际 exit0，427 个依赖，全严重度零公告。完整树和原件 hash 见 `task1-dependency-proof.json`。
- [x] 新依赖 lint／types、完整前端及四 100%、隔离 build，完整输入稳定与准确资源收尾。新镜像 `/work/web` 顺序执行 `pnpm lint`、`pnpm typecheck`、`pnpm test:coverage --maxWorkers=2 --coverage.reportsDirectory=/output/coverage`、`pnpm build --outDir /output/dist --emptyOutDir`，整体 exit0；166 文件／3119 测试／191.22 秒，LCOV 行 5141／函数 2067／分支 5323 全覆盖，build 1.90 秒。完整 1287 输入前后不变、owned 容器为空，未安装 host 依赖；继承环境未全捕获。原执行身份为 `d98abea6e90af0f8338c33a664295384d2b76f73` 加 Dockerfile／workspace／lock 三项 dirty，完成提交仅通过完整非 Markdown 输入等同核转移，不冒 clean 提交重跑。raw 115265 bytes／SHA `1A7DD5F59CDE1F85BEF944C7089F2A4E233018E3ACB8211DCEA37B8F77A4151B`，见 `task1-frontend-proof.json`。两类既有 Vue 测试警告无新增文字；构建零警告，Vitest 性能提示保留，不称全程零 notice。
- [x] 新产品／完整 187 项浏览器、原图检查、版本／精确镜像扫描，Go／SQLC 输入精确复用边界。标准完整 Playwright 在 clean `8d2195dc` 实际 exit0，187 passed／13.7 分钟；930 非 Markdown 和 357 Markdown 全集稳定，owned container／network／volume 三空。raw 41464 bytes／337 行，SHA `F9BC9851B6E4C5EF679279C218F58ABDDAD6B3B7C01061DE285AC2C6B64DC2A5`，ROOT 连续读至 EOF，46 张原图逐张检查；通知保留，长图工具缩放边界见回执。初始版本探针因 cwd 错误停止、suite 未启动，修正外置 helper 后用新 fixed label 成功；不是产品 RED。
- [x] 标准 Compose build／smoke／restart／binary／static／Trivy 六项均 exit0，精确产品镜像 `sha256:be9a28db6961162f1df1a7133dfbee882079905a2e2efb218ca65f60c4aedf74`；23 个 BuildKit 缓存步骤不冒全部重新编译。产品 binary Go 1.27.3；Trivy 0.74.0 对 Alpine、goose、moeurl 三个目标选定 HIGH／CRITICAL 均零，`ignore-unfixed=false`、正常更新启用，未过期 seed DB 实际复用、无下载。数据库 UpdatedAt 为 `2026-11-03T19:16:30.092559407Z`，EOL 列表和 vendor severity warning 保留；不冒全严重度或可达性结论。完整输入稳定、owned 资源空，见 `task2-product-independent-check.json` 与 ROOT 八短 raw EOF 回执。
- [x] 后端对应 519 个完整非 Markdown／非 web 输入（仅排除已变 Dockerfile）与 v0.48、v0.47 最终及原后端合同的 set／hash／bytes 全同，27 原件核准，未重跑 Go／SQLC。原完成合同 head `a02f8d32` 承接底层 Windows full／coverage／vet 的实际 `5fc90f36` 运行；Host／Linux Go 1.26.10 保持原身份，不能与当前产品 Go 1.27.3 混写。Dockerfile 单独使用上述新产品验证。
- [x] 唯一 fresh 独立整分支终审覆盖 `6aa7c0aa..8d2195dc`，Critical 0／Important 0／Minor 1；入口阶段文案 M1 纳入已计划文档收尾。五项 Declined 逐项裁决，旧 M5／M9 延期保留；不派复审、不重成功 suite。
- [x] 本地合同、阶段 whole-owned ZIP／extract 与标准 Task2 收尾。文档收尾 `d2757d54e1e8a4bc019113ab6a207d00466dc845`，930 非 Markdown 输入全等，885 链接及 diff check 通过；完整 11 条本地裁决与五项 Declined 处置、M5／M9 延期报告已归档。ZIP 60861 bytes／SHA `869153BDA776FF4E4317202DFE6D9F0181035AFC8358BD07EAF3E822C2075C19`，10 文件／150092 bytes 全集解压核准。标准 done2 的首次外置参数准备失败发生于任务验证启动前，实际 exit127；修正参数数组后 fixed 原件实际 exit0，未重 suite、归档或合同。后继准备恢复裁决及标准完成行进入最终新档案，阶段档案不冒最终交付。
- [ ] 最新候选真实远端覆盖、完整讨论、候选九CI与完整日志。
- [ ] 守卫合并与独立master身份、master自身九CI与完整日志、最终标准任务及可恢复归档。

无业务行为、API、权限、数据库或版本号变化；未发布部署。未执行项不以历史版本的成功结果替代。

浏览器驱动边界：host Node 26.3.0、Playwright 三包 1.64.1 的完整实际依赖链及对应新旧 lock 的 package／snapshot 块逐项一致，仅复用未变化的驱动；新前端工具链使用上述新镜像，浏览器产品使用当前 Dockerfile 构建。`verify-browser-driver.mjs` 在启动前重新核三文件合同与驱动 hash，不进行 host 安装；浏览器成功结论仅依据本次完整实际运行。
