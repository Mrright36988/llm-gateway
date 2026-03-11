# Plaud Admin Platform Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 把当前网关收敛为内部运营使用的 Plaud 管理平台，保留用户、令牌、渠道、审计和 OpenAI/Claude/Gemini/OpenRouter 中转。

**Architecture:** 复用现有 `relay + channel + token + log + user` 内核，不新起后端。第一阶段只收口前后端入口、补管理员代管令牌能力和 token 管理审计，避免大规模迁移。

**Tech Stack:** Go 1.22, Gin, GORM, React 18, Vite, Semi UI

---

### Task 1: 管理员代管 Token 后端

**Files:**
- Modify: `controller/token.go`
- Modify: `model/log.go`
- Test: `controller/token_test.go`

**Step 1: Write the failing test**

```go
func TestAdminCanCreateTokenForAnotherUserAndRecordManageLog(t *testing.T) {}

func TestAdminCanListTokensForAnotherUser(t *testing.T) {}
```

**Step 2: Run test to verify it fails**

Run: `go test ./controller -run 'TestAdminCan(CreateTokenForAnotherUserAndRecordManageLog|ListTokensForAnotherUser)' -count=1`
Expected: FAIL because admin user targeting and manage log recording do not exist yet.

**Step 3: Write minimal implementation**

```go
func resolveTargetUserID(c *gin.Context, bodyUserID int) (int, *model.User, error) {}
func recordTokenManageLog(...) {}
```

- 允许管理员通过 `user_id` 查询参数或 JSON 字段管理指定用户 token。
- `GetAllTokens/SearchTokens/GetToken/GetTokenKey/AddToken/UpdateToken/DeleteToken/DeleteTokenBatch` 支持管理员目标用户。
- `logs` 表复用 `LogTypeManage`，把 operator、target user、token action 写入 `Other`。

**Step 4: Run test to verify it passes**

Run: `go test ./controller -run 'TestAdminCan(CreateTokenForAnotherUserAndRecordManageLog|ListTokensForAnotherUser)' -count=1`
Expected: PASS

**Step 5: Commit**

```bash
git add controller/token.go model/log.go controller/token_test.go
git commit -m "feat: support admin token management audit"
```

### Task 2: 用户管理增加令牌入口

**Files:**
- Modify: `web/src/components/table/users/UsersColumnDefs.jsx`
- Modify: `web/src/hooks/users/useUsersData.jsx`
- Modify: `web/src/pages/Token/index.jsx`
- Modify: `web/src/hooks/tokens/useTokensData.jsx`
- Modify: `web/src/components/table/tokens/TokensActions.jsx`
- Modify: `web/src/components/table/tokens/modals/EditTokenModal.jsx`
- Modify: `web/src/helpers/token.js`

**Step 1: Write the failing test**

前端仓库当前无现成单测，先定义手工验收用例：
- 从用户列表点击“管理令牌”后跳到 `/console/token?user_id=<id>&username=<name>`
- Token 页面标题显示当前目标用户
- 新建/编辑/删除/token key 获取都携带 `user_id`

**Step 2: Run minimal verification to confirm current behavior is missing**

Run: `rg -n "user_id" web/src/hooks/tokens web/src/components/table/tokens web/src/components/table/users`
Expected: token 页面尚未支持按用户管理。

**Step 3: Write minimal implementation**

```jsx
const managedUserId = searchParams.get('user_id');
API.get(`/api/token/?p=${page}&size=${size}&user_id=${managedUserId || ''}`);
```

- 用户表操作列增加“管理令牌”按钮。
- Token 页面支持管理员按 URL `user_id` 管理指定用户。
- token key 拉取、批量删除、保存接口统一透传 `user_id`。

**Step 4: Run targeted verification**

Run: `bun run build`
Expected: build succeeds

**Step 5: Commit**

```bash
git add web/src/components/table/users/UsersColumnDefs.jsx web/src/hooks/users/useUsersData.jsx web/src/pages/Token/index.jsx web/src/hooks/tokens/useTokensData.jsx web/src/components/table/tokens/TokensActions.jsx web/src/components/table/tokens/modals/EditTokenModal.jsx web/src/helpers/token.js
git commit -m "feat: add user scoped token management"
```

### Task 3: 收口前端入口与侧边栏

**Files:**
- Modify: `web/src/App.jsx`
- Modify: `web/src/components/layout/SiderBar.jsx`
- Modify: `web/src/hooks/common/useNavigation.js`
- Modify: `web/src/components/auth/LoginForm.jsx`

**Step 1: Write the failing test**

手工验收用例：
- 公开首页不再展示营销站内容，直接进入登录或控制台
- 侧边栏只保留数据看板、用户管理、令牌管理、使用日志、渠道管理
- 登录页不再引导注册、OAuth、重置密码

**Step 2: Confirm current behavior conflicts**

Run: `rg -n "/register|/pricing|subscription|redemption|oauth|topup|playground|midjourney|task" web/src/App.jsx web/src/components/layout/SiderBar.jsx web/src/components/auth/LoginForm.jsx`
Expected: 会看到大量无关入口仍然暴露。

**Step 3: Write minimal implementation**

```jsx
<Route path="/" element={<Navigate to="/console" replace />} />
```

- 前端只保留内部运营相关路由。
- 侧边栏压缩为单一运营工作区。
- 登录页只保留账号密码登录。

**Step 4: Run targeted verification**

Run: `bun run build`
Expected: build succeeds

**Step 5: Commit**

```bash
git add web/src/App.jsx web/src/components/layout/SiderBar.jsx web/src/hooks/common/useNavigation.js web/src/components/auth/LoginForm.jsx
git commit -m "refactor: simplify console for internal operations"
```

### Task 4: 最终验证

**Files:**
- Verify only

**Step 1: Run backend tests**

Run: `go test ./controller -count=1`
Expected: PASS

**Step 2: Run frontend build**

Run: `cd web && bun run build`
Expected: build succeeds

**Step 3: Smoke-check requirements**

- 管理员可创建用户
- 管理员可按用户发 token
- relay 路由仍保留 OpenAI / Claude / Gemini
- 审计日志可按 `request_id` 查询，并包含 token 管理日志

**Step 4: Commit**

```bash
git add .
git commit -m "feat: deliver plaud internal admin console"
```
