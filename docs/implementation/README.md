# 实施文档

## 当前实施（2026-11-11）

v0.57.0／PR300 已完整交付，master `97fa899c477e1918898ec7e3f0c182272d6c5ea4`；最终 4ad 真实 CodeRabbit、有效意见公开处置、正常合并独立核验、标准 Task1–3、15 条裁决和 11 文件可恢复归档完成。原准确产品／271 项浏览器／19 张原图保持执行身份；量词行文 CR-M1 在原版延期，下方旧进度按历史归属保留。

v0.58.0／PR301 已完整交付，master `ced304ac84b737ebce2568a2d7fbffb7d92eafd8`。准确产品、31 张原图、唯一独立终审、最终 head 真实 CodeRabbit、正常合并独立核验、标准 Task1–3 和恢复归档均完成；275 个身份是原产品 262 个非 QR 场景、当前产品 12 个 QR 场景及 setup 的组合覆盖，并非最终产品单次全量通过。3973 项／四项 100% 等原证据保持执行身份，详见[原版验收](v0.58.0-acceptance.md)。原 CR-M1 在 PR301 延期，本维护接续修正。

v0.58.1／PR302 已完整交付为 master `3bc04123520c295356c12e629ee50446a2200898`，标准 Task1–2、19 条裁决和 9 文件恢复归档完成；连续 Tab 与真实用户滚动输入两项测试 Minor 已公开延期，不冒已修复。原产品仍为 0.58.0。

当前推进 [v0.59.0 二维码导出尺寸](v0.59.0-plan.md)，固定 320／640／1024 px，PNG／SVG 同轮一致；唯一独立终审的选后焦点问题已真实 RED→GREEN。准确 `a56cd06e` 产品的 4013 项／四项 100%、21 项受影响浏览器、42 对下载与启动／扫描通过，原 ROOT 57 图及本次补读 14 图保持各自身份。最终 CodeRabbit、正常合并和恢复归档仍待，两项文档 Minor 延期。不增加 API、Go、数据库、权限或依赖；不查询或冒称 CI，不发布部署。

本目录用于保存 MoeURL 的技术决策、技术基线、实施计划、阶段任务和验收记录。

## 当前文档

v0.28.0 用户组默认域名已完成分支实现与原本地完整门禁，唯一独立终审核出 1 项 Important、1 项 Minor，集中修复及受影响完整本地验证均已通过；PR #226 已创建，远端交付与正式发布未完成。四切片与逐候选证据见[计划](v0.28.0-plan.md)、[任务](v0.28.0-tasks.md)及[验收](v0.28.0-acceptance.md)。前轮 v0.27 已由 PR #225 合并为 8c024b5，最终 PR／合并 CI 各九成功、真实审查闭环，未发布；见[v0.27 验收](v0.27.0-acceptance.md)。 首候选 `7c84ba5` 的九项 CI 与真实 CodeRabbit 首审已完成，3 项 Minor 已集中修复并通过受影响完整本地验证；后继精确候选门禁另验，见 [PR #226](https://github.com/TomyJans/MoeURL/pull/226)。

v0.16.0 聚合统计 CSV 导出已在独立分支实现并通过本地可执行门禁，未合并、未发布。见 [范围](../product/scope-v0.16.0.md)、[设计](../specs/2026-10-16-v0.16.0-analytics-export-design.md)、[实施计划](v0.16.0-plan.md)、[任务清单](v0.16.0-tasks.md) 和 [验收记录](v0.16.0-acceptance.md)。功能、验证、合并和发布状态分别记录。

v0.15.0 账号语言与主题偏好已通过 PR #190 合并为 `2ec7eaa4`；原分支的实现、本地门禁和独立审查见 [验收记录](v0.15.0-acceptance.md)，不替代合并提交或发布验证。

前版 v0.14.0 统计日期范围见 [范围](../product/scope-v0.14.0.md)、[设计](../specs/2026-10-15-v0.14.0-analytics-date-range-design.md)、[实施计划](v0.14.0-plan.md)、[任务清单](v0.14.0-tasks.md) 和 [验收记录](v0.14.0-acceptance.md)。v0.13.0 已通过 PR #186 合并为 `a52733cc`，保留 [原本地验收](v0.13.0-acceptance.md) 的证据范围。主分支与历史版本进度统一查阅 [开发进度与能力清单](../product/development-status.md)；以下历史实施入口保留其原有版本证据。

技术基线文档包括：

- [Agent 自主交付规范](agent-delivery-guidelines.md)：定义新版本、跨模块、review 修复和生产化任务的上下文验证、证据管理、开发、测试、提交与交付报告约定。
- [技术选型决策](technical-decision.md)：记录后端、前端、数据库、测试和部署技术栈的选择原因。
- [技术基线](technical-baseline.md)：定义仓库结构、模块边界、API、数据库、权限、前端结构、测试和部署约定。

v0.0.1 实施文档包括：

- [v0.0.1 工程实施合同](v0.0.1-implementation-contract.md)：v0.0.1 工程开发主入口，集中定义 schema、API、权限、事件、标准命令和验收映射。
- [v0.0.1 实施规划](v0.0.1-plan.md)：说明实施目标、阶段划分、阶段交付和总体验收标准。
- [v0.0.1 工程实施计划](v0.0.1-engineering-plan.md)：基于 Go + Vue 技术栈，定义可指导开发的工程阶段、文件结构、API、业务规则和验收标准。
- [v0.0.1 任务级实施清单](v0.0.1-tasks.md)：把实施规划拆成可执行任务，便于后续按任务开发。
- [v0.0.1 验收清单](v0.0.1-acceptance.md)：用于开发完成后的功能验收和发布前检查。

v0.0.2 实施文档包括：

- [v0.0.2 实施计划](v0.0.2-plan.md)：定义 v0.0.2 的阶段、边界和发布前验证要求。
- [v0.0.2 任务级实施清单](v0.0.2-tasks.md)：把 v0.0.2 拆成可执行任务。
- [v0.0.2 验收清单](v0.0.2-acceptance.md)：用于 v0.0.2 开发完成后的功能验收和发布前检查。

v0.0.3 实施文档包括：

- [v0.0.3 实施计划](v0.0.3-plan.md)：定义 v0.0.3 UI/UX 精细化重设计的阶段、边界和验证要求。
- [v0.0.3 任务级实施清单](v0.0.3-tasks.md)：把 v0.0.3 拆成可执行任务。
- [v0.0.3 验收清单](v0.0.3-acceptance.md)：用于 v0.0.3 开发完成后的体验验收和发布前检查。

v0.0.4 实施文档包括：

- [v0.0.4 实施计划](v0.0.4-plan.md)：定义 v0.0.4 基础统计前置的阶段、边界和验证要求。
- [v0.0.4 任务级实施清单](v0.0.4-tasks.md)：把 v0.0.4 拆成可执行任务。
- [v0.0.4 验收清单](v0.0.4-acceptance.md)：用于 v0.0.4 开发完成后的统计验收和发布前检查。

v0.2.0 实施文档包括：

- [v0.2.0 实施计划](v0.2.0-plan.md)：定义短链访问体验与生命周期的阶段、边界和验证要求。
- [v0.2.0 详细实现计划](v0.2.0-detailed-plan.md)：按文件和红绿循环拆分数据库、后端、前端与发布验证步骤。
- [v0.2.0 任务级实施清单](v0.2.0-tasks.md)：将中间页、过期时间、二维码、配置编辑和发布收尾拆分为可执行任务。
- [v0.2.0 验收清单](v0.2.0-acceptance.md)：用于数据库、权限、公共访问、页面和发布质量验收。

v0.3.0 实施文档包括：

- [v0.3.0 实施计划](v0.3.0-plan.md)：定义受保护短链访问的阶段、边界和生产验收要求。
- [v0.3.0 详细实现计划](v0.3.0-detailed-plan.md)：按文件和红绿循环拆分密码配置、公开解锁、授权与发布验证步骤。
- [v0.3.0 任务级实施清单](v0.3.0-tasks.md)：将数据库、后端、前端和发布收尾拆分为可执行任务。
- [v0.3.0 验收清单](v0.3.0-acceptance.md)：用于密码安全、访问授权、页面和发布质量验收。

v0.4.0 实施文档包括：

- [v0.4.0 实施计划](v0.4.0-plan.md)：定义确认页访问的阶段、边界和生产验收要求。
- [v0.4.0 详细实现计划](v0.4.0-detailed-plan.md)：按 TDD 切片拆分数据库、后端状态机、前端确认页和发布验证步骤。
- [v0.4.0 任务级实施清单](v0.4.0-tasks.md)：将权限、模式契约、公共访问、前端和发布收尾拆分为可执行任务。
- [v0.4.0 验收清单](v0.4.0-acceptance.md)：用于确认页权限、访问行为、页面和发布质量验收。

v0.5.0 实施文档包括：

- [v0.5.0 实施计划](v0.5.0-plan.md)：定义内置用户组权限管理的阶段、边界和生产验收要求。
- [v0.5.0 详细实现计划](v0.5.0-detailed-plan.md)：按 TDD 切片拆分权限目录、并发更新、管理 API、前端页面和发布验证步骤。
- [v0.5.0 任务级实施清单](v0.5.0-tasks.md)：将权限目录、预设、后端管理、前端交互和发布收尾拆分为可执行任务。
- [v0.5.0 验收清单](v0.5.0-acceptance.md)：记录权限保护、并发冲突、即时生效、页面和发布质量的实际验收证据。

v0.6.0 实施文档包括：

v0.6.0 代码实现已完成，本机可执行门禁已记录；目标 Node.js 26.x CI、race、安全扫描、全量 Playwright、Compose smoke 和隔离恢复通过前，版本仍处于生产验收阶段。

- [v0.6.0 范围](../product/scope-v0.6.0.md)：定义单机生产部署的必须实现项、非目标和完成标准。
- [v0.6.0 生产就绪设计](../specs/2026-08-29-v0.6.0-production-readiness-design.md)：定义部署拓扑、生命周期、安全、健康检查、运维和 CI 方案。
- [v0.6.0 实施计划](v0.6.0-plan.md)：定义生产就绪闭环的阶段、兼容边界和发布证据要求。
- [v0.6.0 详细实现计划](v0.6.0-detailed-plan.md)：按 TDD 切片拆分配置、HTTP、生命周期、认证、Session、前端、Compose 和安全门禁。
- [v0.6.0 任务级实施清单](v0.6.0-tasks.md)：跟踪生产化工程切片的实际完成状态。
- [v0.6.0 验收清单](v0.6.0-acceptance.md)：用于记录生产部署、安全、恢复和目标 CI 的真实验收证据。

建议阅读顺序：

```text
technical-decision.md
  ↓
technical-baseline.md
  ↓
agent-delivery-guidelines.md
  ↓
../product/scope-v0.6.0.md
  ↓
../specs/2026-08-29-v0.6.0-production-readiness-design.md
  ↓
v0.6.0-plan.md
  ↓
v0.6.0-detailed-plan.md
  ↓
v0.6.0-tasks.md
  ↓
v0.6.0-acceptance.md
  ↓
../product/scope-v0.5.0.md
  ↓
../specs/2026-08-20-v0.5.0-user-group-permission-management-design.md
  ↓
v0.5.0-plan.md
  ↓
v0.5.0-detailed-plan.md
  ↓
v0.5.0-tasks.md
  ↓
v0.5.0-acceptance.md
```

回看 v0.4.0 确认页访问基线时，继续阅读：

```text
technical-decision.md
  ↓
technical-baseline.md
  ↓
agent-delivery-guidelines.md
  ↓
../product/scope-v0.4.0.md
  ↓
../specs/2026-08-13-v0.4.0-confirmation-page-access-design.md
  ↓
v0.4.0-plan.md
  ↓
v0.4.0-detailed-plan.md
  ↓
v0.4.0-tasks.md
  ↓
v0.4.0-acceptance.md
```

回看 v0.3.0 受保护访问基线时，继续阅读：

```text
../product/scope-v0.3.0.md
  ↓
../specs/2026-08-04-v0.3.0-protected-link-access-design.md
  ↓
v0.3.0-plan.md
  ↓
v0.3.0-detailed-plan.md
  ↓
v0.3.0-tasks.md
  ↓
v0.3.0-acceptance.md
```

回看 v0.2.0 实施基线时，继续阅读：

```text
../product/scope-v0.2.0.md
  ↓
../specs/2026-08-02-v0.2.0-link-experience-design.md
  ↓
v0.2.0-plan.md
  ↓
v0.2.0-detailed-plan.md
  ↓
v0.2.0-tasks.md
  ↓
v0.2.0-acceptance.md
```

涉及 v0.0.3 已完成的 UI/UX、控制台 Shell、短链生成组件和列表体验时，继续阅读：

```text
v0.0.3-plan.md
  ↓
v0.0.3-tasks.md
  ↓
v0.0.3-acceptance.md
```

涉及 v0.0.2 已完成的管理能力、短链筛选、测试门禁和验收口径时，继续阅读：

```text
v0.0.2-plan.md
  ↓
v0.0.2-tasks.md
  ↓
v0.0.2-acceptance.md
```

涉及 v0.0.1 既有能力、API、schema、权限和验收口径时，继续阅读：

```text
v0.0.1-implementation-contract.md
  ↓
v0.0.1-plan.md
  ↓
v0.0.1-engineering-plan.md
  ↓
v0.0.1-tasks.md
  ↓
v0.0.1-acceptance.md
```

## 编写原则

实施文档应遵循以下原则：

- 先确认产品范围，再拆分开发任务。
- 技术实现以 [技术选型决策](technical-decision.md) 和 [技术基线](technical-baseline.md) 为准。
- 新版本、跨模块和生产化任务必须遵循 [Agent 自主交付规范](agent-delivery-guidelines.md)。
- 不把远期能力直接纳入当前版本实现。
- 对远期能力只保留必要的数据模型、接口边界或扩展点。
- 每份实施计划都应明确目标、范围、任务顺序和验收标准。
- 工程实施计划应明确技术栈、目录结构、模块职责、API、数据模型、测试和部署约定。
- 任务级清单应尽量产出可验证、可提交的阶段成果。
- 验收清单应覆盖核心闭环、权限边界和暂不实现项确认。

## 命名规则

建议实施文档按用途和版本命名，例如：

```text
technical-decision.md
technical-baseline.md
v0.0.1-implementation-contract.md
v0.0.1-plan.md
v0.0.1-engineering-plan.md
v0.0.1-tasks.md
v0.0.1-acceptance.md
v0.0.2-plan.md
v0.0.2-tasks.md
v0.0.2-acceptance.md
v0.0.3-plan.md
v0.0.3-tasks.md
v0.0.3-acceptance.md
v0.0.4-plan.md
v0.0.4-tasks.md
v0.0.4-acceptance.md
v0.1.0-plan.md
v0.2.0-plan.md
v0.2.0-detailed-plan.md
v0.2.0-tasks.md
v0.2.0-acceptance.md
```
