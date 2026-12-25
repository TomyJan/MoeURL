import { readFileSync as readRawFile } from 'node:fs'
import { resolve } from 'node:path'

import { loadConfigFromFile } from 'vite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const repositoryRoot = resolve(__dirname, '../../..')

/** Reads repository text with stable newlines across developer and CI platforms. */
function readFileSync(path: string, encoding: BufferEncoding): string {
  return readRawFile(path, encoding).replaceAll('\r\n', '\n')
}

type RolldownChunkGroup = {
  name?: string
  test?: RegExp
}

type LoadedViteConfig = {
  build?: {
    chunkSizeWarningLimit?: number
    rolldownOptions?: {
      output?: {
        codeSplitting?: {
          groups?: RolldownChunkGroup[]
          maxSize?: unknown
        }
      }
    }
  }
  server?: {
    proxy?: Record<string, unknown>
  }
}

/** Returns configured manual chunk groups in a normalized assertion shape. */
function configuredChunkGroups(config: LoadedViteConfig) {
  return config.build?.rolldownOptions?.output?.codeSplitting?.groups
}

/** Returns one top-level workflow job so assertions cannot match unrelated jobs. */
function workflowJob(workflow: string, jobName: string) {
  const marker = `  ${jobName}:`
  const start = workflow.indexOf(marker)
  if (start < 0) {
    return ''
  }
  const remainder = workflow.slice(start + marker.length)
  const nextJobMatch = /\r?\n {2}[A-Za-z0-9_-]+:\r?\n/.exec(remainder)
  const end = nextJobMatch
    ? start + marker.length + nextJobMatch.index
    : workflow.length
  return workflow.slice(start, end)
}

describe('deployment configuration', () => {
  it('provides the single shared time-zone catalog to the production frontend build stage', () => {
    const dockerfile = readFileSync(resolve(repositoryRoot, 'Dockerfile'), 'utf8')
    const frontend = dockerfile.split(' AS web-build')[1]!.split('\nFROM ')[0]!
    expect(frontend).toContain('COPY internal/user/time_zone_catalog_v0600.json /workspace/internal/user/time_zone_catalog_v0600.json')
  })
  beforeEach(() => {
    vi.stubEnv('MOEURL_E2E_SKIP_DOCKER', '')
    vi.resetModules()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('keeps the development PostgreSQL volume on the established mount path', () => {
    const compose = readFileSync(resolve(repositoryRoot, 'docker-compose.yml'), 'utf8')

    expect(compose).toContain('postgres-data:/var/lib/postgresql')
    expect(compose).not.toContain('PGDATA:')
    expect(compose).not.toContain('postgres-data:/var/lib/postgresql/data')
  })

  it('keeps the default Compose environment aligned with production cookie security', () => {
    const compose = readFileSync(resolve(repositoryRoot, 'docker-compose.yml'), 'utf8')
    const config = readFileSync(resolve(repositoryRoot, 'web/playwright.config.ts'), 'utf8')

    expect(compose).toContain('MOEURL_ENV: ${MOEURL_ENV:-production}')
    expect(config).toContain("MOEURL_ENV: 'development'")
  })

  it('keeps PostgreSQL internal by default and gives E2E an isolated database secret', () => {
    const compose = readFileSync(resolve(repositoryRoot, 'docker-compose.yml'), 'utf8')
    const developmentCompose = readFileSync(resolve(repositoryRoot, 'docker-compose.dev.yml'), 'utf8')
    const config = readFileSync(resolve(repositoryRoot, 'web/playwright.config.ts'), 'utf8')

    expect(compose).not.toContain('MOEURL_POSTGRES_PORT')
    expect(developmentCompose).toContain('${MOEURL_POSTGRES_HOST:-127.0.0.1}:${MOEURL_POSTGRES_PORT:-5432}:5432')
    expect(config).toContain('MOEURL_E2E_POSTGRES_PASSWORD')
    expect(config).toContain('MOEURL_POSTGRES_PASSWORD: e2ePostgresPassword')
    expect(config).toContain('MOEURL_DATABASE_URL: e2eDatabaseURL')
    expect(config).not.toContain('MOEURL_E2E_POSTGRES_PORT')
  })

  it('splits workflow jobs whose identifiers contain uppercase letters or underscores', () => {
    const workflow = [
      'jobs:',
      '  first-job:',
      '    runs-on: ubuntu-latest',
      '  NEXT_JOB:',
      '    runs-on: windows-latest',
      '',
    ].join('\n')

    expect(workflowJob(workflow, 'first-job')).toContain('runs-on: ubuntu-latest')
    expect(workflowJob(workflow, 'first-job')).not.toContain('NEXT_JOB')
  })

  it('injects a complete encoded database URL instead of interpolating a raw password', () => {
    const compose = readFileSync(resolve(repositoryRoot, 'docker-compose.yml'), 'utf8')
    const exampleEnv = readFileSync(resolve(repositoryRoot, '.env.example'), 'utf8')
    const readme = readFileSync(resolve(repositoryRoot, 'README.md'), 'utf8')
    const smokeScript = readFileSync(resolve(repositoryRoot, 'scripts/compose-smoke.sh'), 'utf8')

    expect(compose).toContain('MOEURL_DATABASE_URL: ${MOEURL_DATABASE_URL:?required}')
    expect(compose).not.toContain('postgres://moeurl:${MOEURL_POSTGRES_PASSWORD')
    expect(smokeScript).toContain("database_password='compose/reserved?password#100%'")
    expect(smokeScript).toContain('encodeURIComponent(process.argv[1])')
    expect(readme).toContain('MOEURL_POSTGRES_PASSWORD')
    expect(readme).toContain('完整值使用单引号')
    expect(readme).toContain('$VAR')
    expect(readme).toContain('$' + '{VAR}')
    expect(readme).toContain('%24')
    expect(exampleEnv).toContain('complete password value in single quotes')
    expect(exampleEnv).toContain('$VAR')
    expect(exampleEnv).toContain('$' + '{VAR}')
    expect(exampleEnv).toContain('MOEURL_DATABASE_URL')
    expect(exampleEnv).toContain('%24')
  })

  it('leaves the setup token optional for development Compose processes', () => {
    const compose = readFileSync(resolve(repositoryRoot, 'docker-compose.yml'), 'utf8')

    expect(compose).toContain('MOEURL_SETUP_TOKEN: ${MOEURL_SETUP_TOKEN:-}')
  })

  it('uses environment-valid Origins in CI initialization payloads', () => {
    const e2eSetup = readFileSync(resolve(repositoryRoot, 'web/e2e/initialize.setup.ts'), 'utf8')
    const smokeScript = readFileSync(resolve(repositoryRoot, 'scripts/compose-smoke.sh'), 'utf8')

    expect(e2eSetup).toContain('const e2eShortLinkOrigin = `http://${e2eHost}`')
    expect(e2eSetup).toContain('shortLinkDomain: e2eShortLinkOrigin')
    expect(smokeScript).toContain('shortLinkDomain: `https://localhost:${process.env.runtime_port}`')
  })

  it('passes optional OIDC runtime configuration through Compose', () => {
    const compose = readFileSync(resolve(repositoryRoot, 'docker-compose.yml'), 'utf8')
    const exampleEnv = readFileSync(resolve(repositoryRoot, '.env.example'), 'utf8')
    const dockerfile = readFileSync(resolve(repositoryRoot, 'Dockerfile'), 'utf8')
    const appService = compose.split('  app:\n')[1]!
    const buildConfig = appService.split('    depends_on:')[0]!
    const runtimeConfig = appService.split('    environment:\n')[1]!.split('    healthcheck:')[0]!

    expect(buildConfig).toContain('MOEURL_PUBLIC_BASE_URL: ${MOEURL_PUBLIC_BASE_URL:-}')
    expect(buildConfig).toContain('MOEURL_DISCOVERY_BASE_URL: ${MOEURL_DISCOVERY_BASE_URL:-}')
    expect(runtimeConfig).toContain('MOEURL_PUBLIC_BASE_URL: ${MOEURL_PUBLIC_BASE_URL:-}')
    expect(dockerfile).toContain('ARG MOEURL_PUBLIC_BASE_URL')
    expect(dockerfile).toContain('ENV MOEURL_PUBLIC_BASE_URL=${MOEURL_PUBLIC_BASE_URL}')
    expect(dockerfile).toContain('ARG MOEURL_DISCOVERY_BASE_URL')
    expect(dockerfile).toContain('ENV MOEURL_DISCOVERY_BASE_URL=${MOEURL_DISCOVERY_BASE_URL}')
    expect(runtimeConfig).not.toContain('MOEURL_DISCOVERY_BASE_URL')
    expect(compose).toContain('MOEURL_OIDC_ENCRYPTION_KEY: ${MOEURL_OIDC_ENCRYPTION_KEY:-}')
    expect(exampleEnv).toContain('MOEURL_PUBLIC_BASE_URL=')
    expect(exampleEnv).toContain('MOEURL_OIDC_ENCRYPTION_KEY=')
    expect(exampleEnv).toContain('openssl rand -base64 32')
  })

  it('verifies default public settings and login methods in the Compose smoke flow', () => {
    const smokeScript = readFileSync(resolve(repositoryRoot, 'scripts/compose-smoke.sh'), 'utf8')
    const setupSuccess = smokeScript.indexOf('assert_response_code "$WORK_DIR/setup-valid-response.json" 0')
    const settingsAssertion = smokeScript.indexOf('  assert_system_settings_defaults')
    const adminLogin = smokeScript.indexOf('  login_admin', settingsAssertion)

    expect(smokeScript).toContain('assert_system_settings_defaults()')
    expect(smokeScript).toContain('$BASE_URL/api/v1/system/public-config')
    expect(smokeScript).toContain('$BASE_URL/api/v1/auth/methods')
    expect(smokeScript).toContain("publicPayload.data?.siteName === 'MoeURL Smoke'")
    expect(smokeScript).toContain('methodsPayload.data?.local?.enabled === true')
    expect(smokeScript).toContain('methodsPayload.data?.oidc?.length === 0')
    expect(settingsAssertion).toBeGreaterThan(setupSuccess)
    expect(settingsAssertion).toBeLessThan(adminLogin)
  })

  it('aligns the production container identity and shutdown budget', () => {
    const compose = readFileSync(resolve(repositoryRoot, 'docker-compose.yml'), 'utf8')
    const dockerfile = readFileSync(resolve(repositoryRoot, 'Dockerfile'), 'utf8')

    expect(dockerfile).toContain('addgroup -S -g 10001 moeurl')
    expect(dockerfile).toContain('adduser -S -D -H -u 10001 -G moeurl moeurl')
    expect(dockerfile).toContain('apk upgrade --no-cache')
    expect(dockerfile).toContain('github.com/pressly/goose/v3/cmd/goose@v3.28.0')
    expect(dockerfile).toContain('go get golang.org/x/net@v0.64.0')
    expect(compose).toContain('user: "10001:10001"')
    expect(compose).toContain('stop_grace_period: 20s')
  })

  it('keeps local Playwright browser caches out of the Docker build context', () => {
    const dockerIgnore = readFileSync(resolve(repositoryRoot, '.dockerignore'), 'utf8')

    expect(dockerIgnore.split(/\r?\n/)).toContain('web/.pw-browsers*')
  })

  it('keeps E2E Compose cleanup isolated from the default development project', () => {
    const config = readFileSync(resolve(repositoryRoot, 'web/playwright.config.ts'), 'utf8')

    expect(config).toContain('MOEURL_E2E_COMPOSE_PROJECT')
    expect(config).toContain("execFileSync(\\'docker\\'")
    expect(config).toContain("\\'compose\\', \\'-p\\'")
    expect(config).toContain("\\'down\\', \\'-v\\'")
    expect(config).not.toContain('catch {}')
    expect(config).not.toContain('docker compose down -v && docker compose up --build')
    expect(config).not.toContain('down -v && docker compose')
  })

  it('rejects Compose project names that are unsafe for destructive E2E cleanup', { timeout: 30_000 }, async () => {
    const playwrightConfig = await import('../../playwright.config')
    const resolveProjectName = (playwrightConfig as unknown as {
      resolveE2EComposeProjectName?: (value: string | undefined, port: string) => string
    }).resolveE2EComposeProjectName

    expect(resolveProjectName).toBeTypeOf('function')
    const firstDefaultProject = resolveProjectName?.(undefined, '18081')
    const secondDefaultProject = resolveProjectName?.(undefined, '18081')
    expect(firstDefaultProject).toMatch(/^moeurl-e2e-18081-[a-f0-9]{12}$/)
    expect(secondDefaultProject).toMatch(/^moeurl-e2e-18081-[a-f0-9]{12}$/)
    expect(secondDefaultProject).not.toBe(firstDefaultProject)
    expect(resolveProjectName?.('  moeurl-e2e-review_42  ', '18081')).toBe('moeurl-e2e-review_42')
    for (const unsafeName of ['moeurl', 'moeurl-dev', 'production', 'moeurl-e2e-', 'MoeURL-e2e-review']) {
      expect(() => resolveProjectName?.(unsafeName, '18081')).toThrow(/isolated E2E Compose project/)
    }
  })

  it('tears down only the isolated Compose project after Playwright finishes', async () => {
    const teardown = await import('../../e2e/compose-teardown')
    const run = vi.fn()

    teardown.cleanupE2ECompose('moeurl-e2e-18081-review', false, run)

    expect(run).toHaveBeenCalledOnce()
    expect(run).toHaveBeenCalledWith(
      'docker',
      [
        'compose',
        '-p',
        'moeurl-e2e-18081-review',
        '-f',
        'docker-compose.yml',
        '-f',
        'docker-compose.e2e.yml',
        'down',
        '-v',
      ],
      expect.objectContaining({ stdio: 'inherit' }),
    )

    run.mockClear()
    teardown.cleanupE2ECompose('moeurl-e2e-18081-review', true, run)
    expect(run).not.toHaveBeenCalled()
    expect(() => teardown.cleanupE2ECompose('production', false, run)).toThrow(/isolated E2E Compose project/)
  })

  it('documents safe Compose project verification without logging rendered secrets', () => {
    const deploymentGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/single-host-compose.md'),
      'utf8',
    )

    expect(deploymentGuide).not.toContain('config --format json')
    expect(deploymentGuide).toContain('docker compose ls')
    expect(deploymentGuide).toContain('production_compose config >/dev/null')
    expect(deploymentGuide).toContain('不得将未重定向的配置输出记录到终端、CI 日志或工单')
  })

  it('keeps the incoming Host port in both documented TLS proxy examples', () => {
    const deploymentGuide = readFileSync(resolve(repositoryRoot, 'docs/deployment/single-host-compose.md'), 'utf8')

    expect(deploymentGuide).toContain('header_up Host {hostport}')
    expect(deploymentGuide).toContain('proxy_set_header Host $http_host;')
  })

  it('rate limits OIDC browser endpoints and excludes callback queries from proxy logs', () => {
    const deploymentGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/single-host-compose.md'),
      'utf8',
    )

    expect(deploymentGuide).toContain('zone=moeurl_oidc_start:10m')
    expect(deploymentGuide).toContain('zone=moeurl_oidc_callback:10m')
    expect(deploymentGuide).toContain('limit_req zone=moeurl_oidc_start')
    expect(deploymentGuide).toContain('limit_req zone=moeurl_oidc_callback')
    expect(deploymentGuide).toContain('GET /api/v1/auth/oidc/*/start')
    expect(deploymentGuide).toContain('GET /api/v1/auth/oidc/*/callback')
    expect(deploymentGuide).toContain('log_format moeurl_path_only')
    expect(deploymentGuide).toContain('$request_method $uri $server_protocol')
    expect(deploymentGuide).toContain('access_log /var/log/nginx/access.log moeurl_path_only;')
    expect(deploymentGuide).toContain('error_log /var/log/nginx/error.log crit;')
    expect(deploymentGuide).toContain('OIDC callback 的访问日志不得记录查询参数')
  })

  it('restores OIDC secrets while using a drill-specific public HTTPS origin', () => {
    const restoreGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/backup-and-restore.md'),
      'utf8',
    )

    expect(restoreGuide).toContain(': "${MOEURL_RESTORE_OIDC_ENCRYPTION_KEY:?')
    expect(restoreGuide).toContain(': "${MOEURL_RESTORE_PUBLIC_BASE_URL:?')
    expect(restoreGuide).toContain('RESTORE_PUBLIC_BASE_URL="${MOEURL_RESTORE_PUBLIC_BASE_URL%/}"')
    expect(restoreGuide).toContain('RESTORE_PUBLIC_BASE_URL_AUTHORITY="${RESTORE_PUBLIC_BASE_URL#https://}"')
    expect(restoreGuide).toContain(`*'?'*`)
    expect(restoreGuide).toContain(`*'@'*`)
    expect(restoreGuide).toContain(String.raw`printf 'MOEURL_OIDC_ENCRYPTION_KEY=%s\n' "$MOEURL_RESTORE_OIDC_ENCRYPTION_KEY"`)
    expect(restoreGuide).toContain(String.raw`printf 'MOEURL_PUBLIC_BASE_URL=%s\n' "$RESTORE_PUBLIC_BASE_URL"`)
    expect(restoreGuide).toContain('演练环境可达的 HTTPS Origin')
    expect(restoreGuide).toContain('身份提供商允许的回调地址')
  })

  it('documents an OIDC callback formula using the normalized public base URL', () => {
    const readme = readFileSync(resolve(repositoryRoot, 'README.md'), 'utf8')

    expect(readme).toContain('PUBLIC_BASE_URL="${MOEURL_PUBLIC_BASE_URL%/}"')
    expect(readme).toContain('`${PUBLIC_BASE_URL}/api/v1/auth/oidc/<provider-key>/callback`')
  })

  it('anchors README production Compose commands to the deployment helper', () => {
    const readme = readFileSync(resolve(repositoryRoot, 'README.md'), 'utf8')
    const dockerSection = readme.slice(
      readme.indexOf('## Docker 运行'),
      readme.indexOf('## 裸机运行'),
    )

    for (const command of [
      'production_compose config >/dev/null',
      'production_compose up --build -d',
      'production_compose ps',
      'production_compose down',
    ]) {
      expect(dockerSection).toContain(command)
    }
    expect(dockerSection).not.toContain('docker compose --env-file .env config >/dev/null')
    expect(dockerSection).not.toContain('docker compose --env-file .env up --build -d')
    expect(dockerSection).not.toContain('docker compose --env-file .env ps')
    expect(dockerSection).not.toContain('docker compose --env-file .env down')
  })

  it('anchors single-host Compose operations to one validated deployment root and project', () => {
    const deploymentGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/single-host-compose.md'),
      'utf8',
    )
    const composeHelper = deploymentGuide.indexOf('production_compose()')

    for (const marker of [
      ': "${MOEURL_DEPLOY_ROOT:?',
      'case "$MOEURL_DEPLOY_ROOT" in',
      'DEPLOY_ROOT="$(CDPATH= cd -- "$MOEURL_DEPLOY_ROOT" && pwd -P)"',
      'DEPLOY_PROJECT=moeurl',
      'DEPLOY_COMPOSE="$DEPLOY_ROOT/docker-compose.yml"',
      'DEPLOY_ENV="$DEPLOY_ROOT/.env"',
      'DEPLOY_DEV_COMPOSE="$DEPLOY_ROOT/docker-compose.dev.yml"',
      'test -r "$DEPLOY_COMPOSE"',
      'test -r "$DEPLOY_ENV"',
    ]) {
      const position = deploymentGuide.indexOf(marker)
      expect(position).toBeGreaterThanOrEqual(0)
      expect(position).toBeLessThan(composeHelper)
    }

    expect(deploymentGuide).toContain('--project-name "$DEPLOY_PROJECT"')
    expect(deploymentGuide).toContain('--project-directory "$DEPLOY_ROOT"')
    expect(deploymentGuide).toContain('--env-file "$DEPLOY_ENV"')
    expect(deploymentGuide).toContain('-f "$DEPLOY_COMPOSE"')
    expect(deploymentGuide).toContain('production_compose config >/dev/null')
    expect(deploymentGuide).toContain('production_compose up --build -d')
    expect(deploymentGuide).toContain('production_compose down')
    expect(deploymentGuide).toContain('production_compose down -v')
    expect(deploymentGuide).toContain('production_compose -f "$DEPLOY_DEV_COMPOSE" up --build')
    expect(deploymentGuide).not.toContain('docker compose --env-file .env')
  })

  it('refuses to overwrite an existing production environment before generating secrets', () => {
    const deploymentGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/single-host-compose.md'),
      'utf8',
    )
    const existingEnvironmentCheck = deploymentGuide.indexOf('test ! -e "$DEPLOY_ENV" || {')
    const passwordGeneration = deploymentGuide.indexOf('database_password="$(openssl rand -hex 32)"')
    const environmentWrite = deploymentGuide.indexOf('} > "$DEPLOY_ENV"')

    expect(existingEnvironmentCheck).toBeGreaterThanOrEqual(0)
    expect(existingEnvironmentCheck).toBeLessThan(passwordGeneration)
    expect(existingEnvironmentCheck).toBeLessThan(environmentWrite)
    expect(deploymentGuide).toContain('数据库密码轮换必须使用独立维护流程')
  })

  it('bounds both production readiness probes with the same transport timeouts', () => {
    const singleHostGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/single-host-compose.md'),
      'utf8',
    )
    const upgradeGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/upgrade-and-recovery.md'),
      'utf8',
    )
    const curlOptions = '--fail --silent --show-error --connect-timeout 2 --max-time 5'

    expect(singleHostGuide).toContain(`until curl ${curlOptions} http://127.0.0.1:8080/api/v1/health/ready >/dev/null; do`)
    expect(upgradeGuide).toContain(`until curl ${curlOptions} "http://127.0.0.1:$app_host_port/api/v1/health/ready" >/dev/null; do`)
  })

  it('uses bounded curl probes for external deployment health checks', () => {
    const singleHostGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/single-host-compose.md'),
      'utf8',
    )
    const upgradeGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/upgrade-and-recovery.md'),
      'utf8',
    )
    const restoreGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/backup-and-restore.md'),
      'utf8',
    )
    const curlOptions = '--fail --silent --show-error --connect-timeout 2 --max-time 5'

    expect(singleHostGuide).toContain(
      `curl ${curlOptions} https://go.example.com/api/v1/health/live`,
    )
    expect(singleHostGuide).toContain(
      `curl ${curlOptions} https://go.example.com/api/v1/health/ready`,
    )
    expect(upgradeGuide).toContain(': "${MOEURL_PUBLIC_BASE_URL:?')
    expect(upgradeGuide).toContain('PUBLIC_BASE_URL="${MOEURL_PUBLIC_BASE_URL%/}"')
    expect(upgradeGuide).toContain(
      `curl ${curlOptions} "$PUBLIC_BASE_URL/api/v1/health/ready"`,
    )
    expect(upgradeGuide).not.toContain(
      `curl ${curlOptions} https://go.example.com/api/v1/health/ready`,
    )
    expect(restoreGuide).toContain(
      `until curl ${curlOptions} http://127.0.0.1:18082/api/v1/health/ready >/dev/null; do`,
    )
  })

  it('stops restore before health polling when PostgreSQL cannot start', () => {
    const restoreGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/backup-and-restore.md'),
      'utf8',
    )

    expect(restoreGuide).toContain(
      "restore_compose up -d postgres || {\n  echo 'restore postgres container failed to start' >&2\n  exit 1\n}",
    )
    expect(restoreGuide).toContain(
      "test -n \"$postgres_id\" || {\n  echo 'restore postgres container was not found' >&2\n  exit 1\n}",
    )
  })

  it('stops backup before pg_dump when the production PostgreSQL identity is invalid', () => {
    const backupGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/backup-and-restore.md'),
      'utf8',
    )

    expect(backupGuide).toContain(
      `test -n "$postgres_id" || {\n  echo 'production postgres container was not found' >&2\n  exit 1\n}`,
    )
    expect(backupGuide).toContain(
      `test "$postgres_project" = "$DEPLOY_PROJECT" || {\n  echo 'production postgres container project does not match DEPLOY_PROJECT' >&2\n  exit 1\n}`,
    )
  })

  it('keeps the technical baseline Compose commands independent of the working directory', () => {
    const baseline = readFileSync(
      resolve(repositoryRoot, 'docs/implementation/technical-baseline.md'),
      'utf8',
    )

    expect(baseline).toContain('[单机 Docker Compose 部署](../deployment/single-host-compose.md)')
    expect(baseline).toContain('production_compose config >/dev/null')
    expect(baseline).toContain('production_compose up --build -d')
    expect(baseline).not.toContain('docker compose --env-file .env config >/dev/null')
    expect(baseline).not.toContain('docker compose --env-file .env up --build -d')
  })

  it('refuses to overwrite an existing README deployment environment file', () => {
    const readme = readFileSync(resolve(repositoryRoot, 'README.md'), 'utf8')
    const existenceCheck = readme.indexOf('test ! -e .env || {')
    const environmentWrite = readme.indexOf('} > .env')

    expect(existenceCheck).toBeGreaterThanOrEqual(0)
    expect(existenceCheck).toBeLessThan(environmentWrite)
    expect(readme).toContain("echo '.env already exists; preserve it or move it explicitly before creating a new file' >&2")
  })

  it('requires an empty restore project before destructive database restore', () => {
    const restoreGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/backup-and-restore.md'),
      'utf8',
    )

    for (const resource of ['restore_container_ids', 'restore_volume_names', 'restore_network_ids']) {
      expect(restoreGuide).toContain(`${resource}="$(docker`)
      expect(restoreGuide).toContain(`test -z "$${resource}"`)
    }
    expect(restoreGuide).toContain("echo 'restore project resources already exist' >&2")
    expect(restoreGuide).toContain('exit 1')
    expect(restoreGuide).toContain(
      "test \"$RESTORE_PROJECT\" = moeurl-restore-drill || {\n  echo 'restore project must be moeurl-restore-drill before pg_restore --clean' >&2\n  exit 1\n}",
    )
    expect(restoreGuide).toContain(
      "test \"$RESTORE_PROJECT\" = moeurl-restore-drill || {\n  echo 'restore project must be moeurl-restore-drill before down -v' >&2\n  exit 1\n}",
    )
  })

  it('stops restore before destructive work when backup validation fails', () => {
    const restoreGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/backup-and-restore.md'),
      'utf8',
    )

    expect(restoreGuide).toContain(
      "test -s \"$backup_file\" || {\n  echo 'restore backup file is missing or empty' >&2\n  exit 1\n}",
    )
    expect(restoreGuide).toContain(
      "sha256sum --check \"$backup_file.sha256\" || {\n  echo 'restore backup checksum verification failed' >&2\n  exit 1\n}",
    )
  })

  it('stops maintenance workflows when critical restore or migration commands fail', () => {
    const restoreGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/backup-and-restore.md'),
      'utf8',
    )
    const upgradeGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/upgrade-and-recovery.md'),
      'utf8',
    )

    expect(restoreGuide).toContain(
      "if ! restore_compose exec -T postgres \\\n  pg_restore -U moeurl -d moeurl --clean --if-exists --exit-on-error < \"$backup_file\"; then\n  echo 'pg_restore failed; restored app was not started' >&2\n  exit 1\nfi",
    )
    expect(restoreGuide).toContain(
      "restore_compose up --build -d app || {\n  echo 'restored app failed to start' >&2\n  exit 1\n}",
    )
    expect(upgradeGuide).toContain(
      "target_compose build --pull app || {\n  echo 'target app image build failed; migration was not started' >&2\n  exit 1\n}",
    )
    expect(upgradeGuide).toContain(
      "target_compose stop app || {\n  echo 'target app failed to stop; migration was not started' >&2\n  exit 1\n}",
    )
    expect(upgradeGuide).toContain(
      "target_compose up -d postgres || {\n  echo 'target postgres container failed to start' >&2\n  exit 1\n}",
    )
    expect(upgradeGuide).toContain(
      "if ! target_compose run --rm --no-deps \\\n  --entrypoint /bin/sh app -c \\\n  'exec /app/goose -dir /app/migrations postgres \"$MOEURL_DATABASE_URL\" up'; then\n  echo 'target migration failed; target app was not started' >&2\n  exit 1\nfi",
    )
    expect(upgradeGuide).toContain(
      "target_compose up -d --no-deps app || {\n  echo 'target app failed to start' >&2\n  exit 1\n}",
    )
    expect(upgradeGuide).toContain(
      "rollback_compose up --detach --no-build --force-recreate --no-deps app || {\n  echo 'rollback app failed to start' >&2\n  exit 1\n}",
    )
    expect(upgradeGuide).toContain('app_port_mapping="$(target_compose port app 8080)" || {')
    expect(upgradeGuide).toContain('app_host_port="${app_port_mapping##*:}"')
    expect(upgradeGuide).not.toContain('http://127.0.0.1:8080/api/v1/health/ready')
  })

  it('validates target and rollback postgres storage before stopping the app', () => {
    const upgradeGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/upgrade-and-recovery.md'),
      'utf8',
    )
    const targetHelper = upgradeGuide.indexOf('target_compose()')
    const rollbackHelper = upgradeGuide.indexOf('rollback_compose()', targetHelper)
    const jsonCapability = upgradeGuide.indexOf('config --format json', targetHelper)
    const storageComparison = upgradeGuide.indexOf(
      'test "$target_postgres_storage" = "$rollback_postgres_storage"',
      targetHelper,
    )
    const stopApp = upgradeGuide.indexOf('target_compose stop app', targetHelper)

    for (const marker of [targetHelper, rollbackHelper, jsonCapability, storageComparison, stopApp]) {
      expect(marker).toBeGreaterThanOrEqual(0)
    }
    expect(targetHelper).toBeLessThan(rollbackHelper)
    expect(rollbackHelper).toBeLessThan(jsonCapability)
    expect(jsonCapability).toBeLessThan(storageComparison)
    expect(storageComparison).toBeLessThan(stopApp)
  })

  it('recreates the target compose helper in the standalone rollback snippet', () => {
    const upgradeGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/upgrade-and-recovery.md'),
      'utf8',
    )
    const rollbackSnippet = upgradeGuide.indexOf('UPGRADE_FROM_COMMIT="$(cat "$DEPLOY_STATE/upgrade-from-commit")"')
    const targetFile = upgradeGuide.indexOf('TARGET_COMPOSE="$DEPLOY_ROOT/docker-compose.yml"', rollbackSnippet)
    const targetHelper = upgradeGuide.indexOf('target_compose()', rollbackSnippet)
    const targetStorage = upgradeGuide.indexOf(
      'target_postgres_storage="$(resolved_postgres_storage target_compose target)"',
      rollbackSnippet,
    )

    for (const marker of [rollbackSnippet, targetFile, targetHelper, targetStorage]) {
      expect(marker).toBeGreaterThanOrEqual(0)
    }
    expect(rollbackSnippet).toBeLessThan(targetFile)
    expect(targetFile).toBeLessThan(targetHelper)
    expect(targetHelper).toBeLessThan(targetStorage)
  })

  it('quotes the Nginx GeoIP country-code regular expression', () => {
    const deploymentGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/single-host-compose.md'),
      'utf8',
    )

    expect(deploymentGuide).toContain('"~^[A-Z]{2}$" $geoip2_data_country_code;')
    expect(deploymentGuide).not.toContain('\n    ~^[A-Z]{2}$ $geoip2_data_country_code;')
  })

  it('uses the Nginx 1.25.1 and newer HTTP/2 directive syntax', () => {
    const deploymentGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/single-host-compose.md'),
      'utf8',
    )

    expect(deploymentGuide).toContain('listen 443 ssl;')
    expect(deploymentGuide).toContain('http2 on;')
    expect(deploymentGuide).not.toContain('listen 443 ssl http2;')
  })

  it('requires a validated absolute deployment root before upgrade Compose checks', () => {
    const upgradeGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/upgrade-and-recovery.md'),
      'utf8',
    )
    const requiredRoot = upgradeGuide.indexOf(': "${MOEURL_DEPLOY_ROOT:?')
    const absoluteRoot = upgradeGuide.indexOf('case "$MOEURL_DEPLOY_ROOT" in')
    const resolvedRoot = upgradeGuide.indexOf('DEPLOY_ROOT="$(CDPATH= cd -- "$MOEURL_DEPLOY_ROOT" && pwd -P)"')
    const directoryCheck = upgradeGuide.indexOf('test -d "$MOEURL_DEPLOY_ROOT"')
    const composeFileCheck = upgradeGuide.indexOf('test -f "$DEPLOY_COMPOSE"')
    const envFileCheck = upgradeGuide.indexOf('test -f "$DEPLOY_ENV"')
    const composeCheck = upgradeGuide.indexOf('test -r "$DEPLOY_COMPOSE"')
    const envCheck = upgradeGuide.indexOf('test -r "$DEPLOY_ENV"')
    const composeHelper = upgradeGuide.indexOf('production_compose()')

    for (const marker of [requiredRoot, absoluteRoot, resolvedRoot, directoryCheck, composeFileCheck, envFileCheck, composeCheck, envCheck]) {
      expect(marker).toBeGreaterThanOrEqual(0)
      expect(marker).toBeLessThan(composeHelper)
    }
  })

  it('rejects extra Compose smoke arguments before reporting config-only success', () => {
    const smokeScript = readFileSync(resolve(repositoryRoot, 'scripts/compose-smoke.sh'), 'utf8')
    const argumentValidation = smokeScript.indexOf('case "$#" in')
    const configSuccess = smokeScript.indexOf("printf 'Compose configuration assertions passed.\\n'")

    expect(argumentValidation).toBeGreaterThanOrEqual(0)
    expect(argumentValidation).toBeLessThan(configSuccess)
    expect(smokeScript).toContain('1) [ "$1" = "--config-only" ] || fail')
    expect(smokeScript).toContain('*) fail "usage: scripts/compose-smoke.sh [--config-only]" ;;')
  })

  it('does not rely on local Vuetify declarations for public exports', () => {
    const declarations = readFileSync(resolve(repositoryRoot, 'web/src/vuetify.d.ts'), 'utf8')

    expect(declarations).toContain("from 'vuetify'")
    expect(declarations).not.toContain('vuetify/lib/framework')
  })

  it('keeps large frontend dependencies in explicit Rolldown chunks', async () => {
    const loadedConfig = await loadConfigFromFile(
      { command: 'build', mode: 'test' },
      resolve(repositoryRoot, 'web/vite.config.ts'),
    )
    if (!loadedConfig) {
      throw new Error('expected Vite configuration to load')
    }
    const viteConfig = loadedConfig.config as LoadedViteConfig
    const groups = configuredChunkGroups(viteConfig)
    const vendorVue = groups?.find(({ name }) => name === 'vendor-vue')

    expect(groups?.map(({ name }) => name)).toEqual(expect.arrayContaining([
      'vendor-vue',
      'vendor-chart',
      'vendor-qrcode',
    ]))
    expect(vendorVue?.test).toBeInstanceOf(RegExp)
    expect(vendorVue?.test?.test('C:/app/node_modules/vue-i18n/dist/vue-i18n.mjs')).toBe(true)
    expect(viteConfig.build?.chunkSizeWarningLimit).toBeUndefined()
    expect(viteConfig.build?.rolldownOptions?.output?.codeSplitting?.maxSize).toBeUndefined()
  })

  it('allows a cold Docker image build to finish before Playwright starts', { timeout: 30_000 }, async () => {
    const { default: playwrightConfig } = await import('../../playwright.config')

    expect(playwrightConfig.webServer).not.toBeInstanceOf(Array)
    expect(playwrightConfig.webServer).toMatchObject({ timeout: 600_000 })
    expect(playwrightConfig.projects).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: 'setup', testMatch: '**/initialize.setup.ts', use: expect.objectContaining({ locale: 'zh-CN' }) }),
      expect.objectContaining({
        name: 'chromium',
        dependencies: ['setup'],
        testIgnore: '**/initialize.setup.ts',
        use: expect.objectContaining({ locale: 'zh-CN' }),
      }),
    ]))
  })

  it('proxies only short-link preview, unlock, and continue data routes during development', async () => {
    const loadedConfig = await loadConfigFromFile(
      { command: 'serve', mode: 'test' },
      resolve(repositoryRoot, 'web/vite.config.ts'),
    )
    if (!loadedConfig) {
      throw new Error('expected Vite configuration to load')
    }
    const proxy = (loadedConfig.config as LoadedViteConfig).server?.proxy
    const goProxyEntry = Object.entries(proxy ?? {}).find(([context]) => context.startsWith('^/go/'))

    expect(proxy?.['/api']).toBe('http://127.0.0.1:8080')
    expect(goProxyEntry).toBeDefined()
    expect(goProxyEntry?.[1]).toBe('http://127.0.0.1:8080')
    const goDataRoute = new RegExp(goProxyEntry![0])
    expect(goDataRoute.test('/go/abc123/preview')).toBe(true)
    expect(goDataRoute.test('/go/abc123/preview?foo=1')).toBe(true)
    expect(goDataRoute.test('/go/abc123/unlock')).toBe(true)
    expect(goDataRoute.test('/go/abc123/continue')).toBe(true)
    expect(goDataRoute.test('/go/abc123')).toBe(false)
    expect(goDataRoute.test('/go/abc123/settings')).toBe(false)
  })

  it('disables the Node 26 Web Storage global for Vitest workers', () => {
    const packageJson = JSON.parse(readFileSync(resolve(repositoryRoot, 'web/package.json'), 'utf8')) as {
      scripts: Record<string, string>
    }
    const vitestConfig = readFileSync(resolve(repositoryRoot, 'web/vitest.config.ts'), 'utf8')

    expect(packageJson.scripts.test).toBe('vitest run')
    expect(packageJson.scripts['test:coverage']).toBe('vitest run --coverage')
    expect(vitestConfig).toContain("execArgv: ['--no-experimental-webstorage']")
  })

  it('pins fatal backend and image security release gates', () => {
    const workflow = readFileSync(resolve(repositoryRoot, '.github/workflows/code-check.yml'), 'utf8')
    const backendSecurity = workflowJob(workflow, 'backend-security')
    const imageSecurity = workflowJob(workflow, 'image-security')

    expect(backendSecurity).toContain('timeout-minutes: 20')
    expect(backendSecurity).toContain('golang.org/x/vuln/cmd/govulncheck@v1.8.0')
    expect(backendSecurity).toContain('govulncheck ./...')
    expect(backendSecurity).toContain('github.com/sqlc-dev/sqlc/cmd/sqlc@v1.30.0')
    expect(backendSecurity).toContain('git diff --exit-code -- internal/db/sqlc')
    expect(backendSecurity).toContain('git ls-files --others --exclude-standard -- internal/db/sqlc')

    expect(imageSecurity).toContain(
      'docker build --tag moeurl:ci --build-arg "MOEURL_BUILD_COMMIT=$GITHUB_SHA" --build-arg "MOEURL_BUILD_TAG=$build_tag" .',
    )
    expect(imageSecurity).toContain('timeout-minutes: 20')
    expect(imageSecurity).toContain(
      'aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25',
    )
    expect(imageSecurity).toContain('version: v0.74.0')
    expect(imageSecurity).toContain('severity: HIGH,CRITICAL')
    expect(imageSecurity).toContain("exit-code: '1'")
    expect(imageSecurity).not.toContain('continue-on-error: true')
    expect(imageSecurity).not.toContain('ignore-unfixed: true')
  })

  it('includes every backend coverage target package in the CI coverage command', () => {
    const workflow = readFileSync(resolve(repositoryRoot, '.github/workflows/code-check.yml'), 'utf8')
    const targetList = readFileSync(resolve(repositoryRoot, 'scripts/go-coverage-targets.txt'), 'utf8')
    const coverageJob = workflowJob(workflow, 'test-coverage')
    const coverageCommand = coverageJob.split('go test \\')[1]?.split('-coverprofile=')[0] ?? ''
    const targetPackages = new Set([...targetList.matchAll(/^github\.com\/TomyJan\/MoeURL\/(internal\/[^/]+)\//gm)]
      .map((match) => `./${match[1]}`))

    expect(targetPackages.size).toBeGreaterThan(0)
    for (const packageName of targetPackages) {
      expect(coverageCommand).toContain(packageName)
    }
  })

  it('runs the complete Compose smoke with the target Node runtime', () => {
    const workflow = readFileSync(resolve(repositoryRoot, '.github/workflows/code-check.yml'), 'utf8')
    const composeSmoke = workflowJob(workflow, 'compose-smoke')
    const smokeScript = readFileSync(resolve(repositoryRoot, 'scripts/compose-smoke.sh'), 'utf8')

    expect(composeSmoke).toContain('node-version-file: web/package.json')
    expect(composeSmoke).toContain('bash scripts/compose-smoke.sh')
    expect(composeSmoke).not.toContain('--config-only')
    expect(composeSmoke).not.toContain('continue-on-error: true')
    expect(smokeScript).toContain('env -u MOEURL_ENV')
    expect(smokeScript).toContain('-u MOEURL_POSTGRES_PASSWORD')
    expect(smokeScript).toContain('-u MOEURL_DATABASE_URL')
    expect(smokeScript).toContain('-u MOEURL_SETUP_TOKEN')
    expect(smokeScript).toContain("assert(app.environment?.MOEURL_ENV === 'production'")
    expect(smokeScript).toContain('expected_migration_version=')
    expect(smokeScript).toContain('"$migration_version" = "$expected_migration_version"')
    expect(smokeScript).toMatch(
      /curl --fail --silent --show-error --connect-timeout 2 --max-time 5 \\\s+"\$BASE_URL\/api\/v1\/health\/ready"/,
    )
    expect(smokeScript).not.toContain('[ "$migration_version" = "11" ]')
    expect(smokeScript).not.toContain('database migration version is not 11')
  })

  it('documents disaster-recovery migration checks without a fixed version', () => {
    const upgradeGuide = readFileSync(
      resolve(repositoryRoot, 'docs/deployment/upgrade-and-recovery.md'),
      'utf8',
    )

    expect(upgradeGuide).toContain('`migrations/` 目录中按编号计算出的当前最大 migration 版本')
    expect(upgradeGuide).not.toContain('最大已应用版本为 `11`')
  })

  it('keeps cleanup throughput limits aligned across production-readiness documents', () => {
    const documents = [
      'docs/specs/2026-08-29-v0.6.0-production-readiness-design.md',
      'docs/implementation/v0.6.0-detailed-plan.md',
      'docs/implementation/v0.6.0-tasks.md',
    ].map(path => readFileSync(resolve(repositoryRoot, path), 'utf8'))

    for (const document of documents) {
      expect(document).toContain('每个周期最多处理 4 个 500 行批次')
      expect(document).toContain('最多删除 2000 条')
      expect(document).toContain('任一批次少于 500 条时提前结束')
    }
  })

  it('keeps target-runtime acceptance pending until remote evidence exists', () => {
    const acceptance = readFileSync(
      resolve(repositoryRoot, 'docs/implementation/v0.6.0-acceptance.md'),
      'utf8',
    )

    expect(acceptance).toContain('生产验收尚未完成')
    expect(acceptance).toContain('- [ ] `govulncheck ./...` 通过。')
    expect(acceptance).toContain('- [ ] `cd web && pnpm test:e2e` 全量通过。')
    expect(acceptance).toContain('- [ ] 最终 Docker 镜像 HIGH、CRITICAL 漏洞扫描通过。')
    expect(acceptance).toContain('- [ ] production Compose smoke 和隔离恢复演练通过。')
    expect(acceptance).toContain('`GOTOOLCHAIN=auto`')
    expect(acceptance).toContain('`GOVERSION=go1.26.8`')
  })

  it('keeps the detailed plan and local runtime evidence aligned with completed work', () => {
    const detailedPlan = readFileSync(
      resolve(repositoryRoot, 'docs/implementation/v0.6.0-detailed-plan.md'),
      'utf8',
    )
    const acceptance = readFileSync(
      resolve(repositoryRoot, 'docs/implementation/v0.6.0-acceptance.md'),
      'utf8',
    )

    expect(detailedPlan).not.toContain('以下代码与验收步骤尚未执行')
    expect(detailedPlan).toContain('- [x] **步骤 1：编写配置失败测试**')
    expect(detailedPlan).toContain('- [x] **步骤 5：编写并核验运维文档**')
    expect(detailedPlan).toContain('- [ ] **步骤 6：执行隔离恢复演练**')
    expect(acceptance).toContain('项目固定 pnpm `11.5.0`')
  })
})
