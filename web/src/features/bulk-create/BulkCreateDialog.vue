<template>
  <v-btn v-if="state.allowed.value" data-testid="bulk-create-open" :disabled="canOpen && !canOpen()" variant="tonal" @click="begin">{{ t('bulkCreate.open') }}</v-btn>
  <v-dialog :model-value="state.opened.value" :persistent="state.pending.value || state.unknown.value || restoreActive" max-width="680" scrollable @update:model-value="close">
    <v-card class="bulk-create-card" data-testid="bulk-create-dialog">
      <v-card-title>{{ t('bulkCreate.title') }}</v-card-title>
      <v-card-text class="bulk-create-body">
        <p>{{ t('bulkCreate.policy') }}</p>
        <v-alert type="info" variant="tonal">{{ t('bulkCreate.recovery') }}</v-alert>
        <template v-if="!state.snapshot.value">
          <label class="bulk-create-file">
            <span>{{ t('bulkCreate.csvLabel') }}</span>
            <input type="file" accept=".csv,text/csv" data-testid="bulk-create-standard-file" :disabled="state.pending.value || restoreActive" @change="selectFile" />
          </label>
          <label class="bulk-create-file">
            <span>{{ t('bulkCreate.csvMappingLabel') }}</span>
            <input type="file" accept=".csv,text/csv" data-testid="bulk-create-mapping-file" :disabled="state.pending.value || restoreActive" @change="selectFile($event, 'mapped')" />
          </label>
          <ManifestRestoreDialog @active="restoreActive = $event" />
          <p>{{ t('bulkCreate.csvHelp') }}</p>
          <BulkCreateCsvHelp v-if="state.opened.value" />
          <p v-if="state.reading.value" role="status">{{ t('bulkCreate.csvReading') }}</p>
          <BulkCreateCsvMapping v-if="state.mappingHeaders.value" v-model:target="state.mappingTarget.value" v-model:title="state.mappingTitle.value" v-model:tags="state.mappingTags.value" v-model:custom-slug="state.mappingCustomSlug.value" v-model:redirect-mode="state.mappingRedirectMode.value" v-model:expiration="state.mappingExpiration.value" v-model:visit-limit="state.mappingVisitLimit.value" v-model:countdown="state.mappingCountdown.value" :headers="state.mappingHeaders.value" :title-allowed="state.mappingTitleAllowed.value" :tags-allowed="state.mappingTagsAllowed.value" :advanced-allowed="state.mappingAdvancedAllowed.value" @apply="applyMapping" @cancel="state.cancelMapping" />
          <template v-else-if="state.importedItems.value">
            <ol data-testid="bulk-create-imported-list"><li v-for="(item, index) in state.importedItems.value" :key="index"><span>{{ item.targetUrl }}</span><span class="bulk-create-item-title">{{ t('bulkCreate.itemTitle') }} {{ item.title || t('bulkCreate.emptyTitle') }}</span><span v-if="'tags' in item" class="bulk-create-item-tags">{{ t('bulkCreate.itemTags') }} <span v-if="!item.tags.length">{{ t('bulkCreate.emptyTags') }}</span><span v-for="(tag, tagIndex) in item.tags" :key="tagIndex" class="bulk-create-tag">{{ tag }}</span></span><span v-if="'customSlug' in item" class="bulk-create-item-slug">{{ t('bulkCreate.itemSlug') }} {{ item.customSlug ? item.customSlug.toLowerCase() : t('bulkCreate.randomSlug') }}</span><span v-if="'redirectMode' in item" class="bulk-create-item-mode">{{ t('bulkCreate.itemMode') }} {{ t('bulkCreate.modes.' + (item.redirectMode || 'direct')) }}</span><span v-if="'expiresAt' in item" class="bulk-create-item-expiration">{{ t('bulkCreate.itemExpiration') }} {{ item.expiresAt || t('bulkCreate.noExpiration') }}</span><span v-if="'maxVisits' in item" class="bulk-create-item-limit">{{ t('bulkCreate.itemVisitLimit') }} {{ item.maxVisits || t('bulkCreate.unlimitedVisits') }}</span><span v-if="'intermediateDelaySeconds' in item" class="bulk-create-item-countdown">{{ t('bulkCreate.itemCountdown') }} {{ item.intermediateDelaySeconds || '5' }}</span></li></ol>
            <v-btn data-testid="bulk-create-clear-import" variant="text" @click="state.clearImport">{{ t('bulkCreate.clearImport') }}</v-btn>
          </template>
          <v-textarea v-else v-model="state.draft.value" :label="t('bulkCreate.targets')" rows="6" variant="outlined" :disabled="state.pending.value || restoreActive" />
        </template>
        <template v-else>
          <ol data-testid="bulk-create-preview-list"><li v-for="(item, index) in state.previewItems.value" :key="index"><span>{{ item.targetUrl }}</span><span v-if="'items' in state.snapshot.value" class="bulk-create-item-title">{{ t('bulkCreate.itemTitle') }} {{ item.title || t('bulkCreate.emptyTitle') }}</span><span v-if="'tags' in item" class="bulk-create-item-tags">{{ t('bulkCreate.itemTags') }} <span v-if="!item.tags.length">{{ t('bulkCreate.emptyTags') }}</span><span v-for="(tag, tagIndex) in item.tags" :key="tagIndex" class="bulk-create-tag">{{ tag }}</span></span><span v-if="'customSlug' in item" class="bulk-create-item-slug">{{ t('bulkCreate.itemSlug') }} {{ item.customSlug ? item.customSlug.toLowerCase() : t('bulkCreate.randomSlug') }}</span><span v-if="'redirectMode' in item" class="bulk-create-item-mode">{{ t('bulkCreate.itemMode') }} {{ t('bulkCreate.modes.' + (item.redirectMode || 'direct')) }}</span><span v-if="'expiresAt' in item" class="bulk-create-item-expiration">{{ t('bulkCreate.itemExpiration') }} {{ item.expiresAt || t('bulkCreate.noExpiration') }}</span><span v-if="'maxVisits' in item" class="bulk-create-item-limit">{{ t('bulkCreate.itemVisitLimit') }} {{ item.maxVisits || t('bulkCreate.unlimitedVisits') }}</span><span v-if="'intermediateDelaySeconds' in item" class="bulk-create-item-countdown">{{ t('bulkCreate.itemCountdown') }} {{ item.intermediateDelaySeconds || '5' }}</span></li></ol>
          <p>{{ t('bulkCreate.requestId') }} <code data-testid="bulk-create-request-id">{{ state.snapshot.value.requestId }}</code></p>
        </template>
        <p v-if="['redirect-modes', 'expirations', 'visit-limits'].includes(state.snapshot.value ? state.snapshotMode.value : state.importedMode.value)">{{ t('bulkCreate.modeDelay') }}</p>
        <div v-if="state.errorKey.value" ref="errorFeedback" tabindex="-1" data-testid="bulk-create-error-feedback">
          <v-alert type="warning" variant="tonal" data-testid="bulk-create-error">
            <p>{{ t(state.errorKey.value) }}</p>
            <p v-if="state.csvIssue.value" data-testid="bulk-create-csv-issue">{{ t('bulkCreate.csvIssue.' + state.csvIssue.value.kind, { record: state.csvIssue.value.record }) }}</p>
          </v-alert>
        </div>
        <v-alert v-if="state.closing.value" type="warning" variant="tonal" data-testid="bulk-create-close-warning">
          <p>{{ t('bulkCreate.discardWarning') }}</p>
          <v-btn data-testid="bulk-create-keep" variant="text" @click="state.cancelClose">{{ t('bulkCreate.keep') }}</v-btn>
          <v-btn data-testid="bulk-create-discard" :disabled="restoreActive" variant="text" @click="state.discard">{{ t('bulkCreate.discard') }}</v-btn>
        </v-alert>
      </v-card-text>
      <v-card-actions class="bulk-create-actions">
        <v-btn data-testid="bulk-create-close" :disabled="state.pending.value || restoreActive" variant="text" @click="close">{{ t('bulkCreate.close') }}</v-btn>
        <v-btn v-if="!state.snapshot.value" data-testid="bulk-create-preview" :disabled="state.reading.value || !!state.mappingHeaders.value || restoreActive" variant="flat" color="primary" @click="preview">{{ t('bulkCreate.preview') }}</v-btn>
        <template v-else>
          <v-btn data-testid="bulk-create-edit" :disabled="state.pending.value || state.unknown.value" variant="text" @click="state.edit">{{ t('bulkCreate.edit') }}</v-btn>
          <v-btn data-testid="bulk-create-submit" :disabled="state.pending.value || state.closing.value" :loading="state.pending.value" variant="flat" color="primary" @click="state.submit">{{ t(state.unknown.value ? 'bulkCreate.retry' : 'bulkCreate.create') }}</v-btn>
        </template>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useBulkCreate } from './useBulkCreate'
import BulkCreateCsvHelp from './BulkCreateCsvHelp.vue'
import BulkCreateCsvMapping from './BulkCreateCsvMapping.vue'
import ManifestRestoreDialog from './ManifestRestoreDialog.vue'
const { t } = useI18n()
const props = defineProps<{ canOpen?: () => boolean }>()
const state = useBulkCreate()
const restoreActive = ref(false)
const errorFeedback = ref<globalThis.HTMLDivElement | null>(null)
const feedbackAttempt = ref(0)
const emit = defineEmits<{ open: [value: boolean] }>()
watch(state.opened, value => emit('open', value), { flush: 'sync' })
// Post-flush reads only current rendered feedback; native focus also reveals it without queued work.
watch([state.opened, state.errorKey, feedbackAttempt], ([opened, error]) => {
  if (opened && error) errorFeedback.value?.focus()
}, { flush: 'post' })
/** Checks live parent locks before opening, even before parent props have rerendered. */
function begin() { if (!restoreActive.value && (!props.canOpen || props.canOpen())) state.begin() }
/** Reveals a fresh explicit refusal even when synchronous validation keeps the same error key. */
function preview() { if (!restoreActive.value) { feedbackAttempt.value++; state.preview() } }
function applyMapping() { feedbackAttempt.value++; state.applyMapping() }
/** Keeps the nested restore draft alive until its own close or explicit discard. */
function close() { if (!restoreActive.value) state.close() }
/** Releases the native selection so choosing the same file starts a fresh explicit read. */
function selectFile(event: globalThis.Event, mode: 'standard' | 'mapped' = 'standard') {
  const input = event.target as globalThis.HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (restoreActive.value) return
  if (file) feedbackAttempt.value++
  void state.importFile(file, mode)
}
</script>
<style scoped>
.bulk-create-card { min-width: 0; max-height: calc(100dvh - 32px); }
.bulk-create-card :deep(.v-card-title) { white-space: normal; overflow-wrap: anywhere; }
.bulk-create-body { display: grid; grid-auto-rows: max-content; align-content: start; gap: 16px; min-width: 0; overflow-wrap: anywhere; }
.bulk-create-body p { margin: 0; }
.bulk-create-body ol { padding-inline-start: 24px; }
.bulk-create-body li + li { margin-top: 8px; }
.bulk-create-item-title, .bulk-create-item-tags, .bulk-create-tag, .bulk-create-item-slug, .bulk-create-item-mode, .bulk-create-item-expiration, .bulk-create-item-limit, .bulk-create-item-countdown { display: block; white-space: pre-wrap; overflow-wrap: anywhere; }
.bulk-create-body code { user-select: text; }
.bulk-create-actions { flex-wrap: wrap; }
@media (max-width: 360px) {
  .bulk-create-actions { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 4px; }
  .bulk-create-actions :deep(.v-btn) { min-width: 0; max-width: 100%; padding-inline: 8px; }
  .bulk-create-actions :deep(.v-btn__content) { white-space: normal; }
  .bulk-create-actions :deep([data-testid="bulk-create-submit"]) { grid-column: 1 / -1; }
}
.bulk-create-file { display: grid; gap: 8px; min-width: 0; }
.bulk-create-file input { min-width: 0; max-width: 100%; min-height: 44px; }
</style>
