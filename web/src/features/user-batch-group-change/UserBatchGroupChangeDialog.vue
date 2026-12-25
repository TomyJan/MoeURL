<template>
  <v-dialog :model-value="true" :persistent="pending" :aria-label="t('batchMembership.title')" max-width="600" @update:model-value="close">
    <v-card class="batch-membership-card">
      <v-card-title>{{ t('batchMembership.title') }}</v-card-title>
      <v-card-text class="batch-membership-body">
        <ul class="batch-membership-summary" :aria-label="t('batchMembership.summary')">
          <li v-for="item in snapshot" :key="item.id"><strong>{{ item.username }}</strong><span>{{ sourceGroupName(item.group) }}</span></li>
        </ul>
        <p>{{ t('batchMembership.warning') }}</p>
        <v-select v-model="groupKey" :items="options" :label="t('batchMembership.group')" :disabled="pending" variant="outlined" />
        <v-alert v-if="groupKey" :type="groupKey === 'admin' ? 'warning' : 'info'" variant="tonal">{{ targetWarning }}</v-alert>
        <v-alert v-if="groupUnavailable" type="error" variant="tonal">{{ t(props.groupsReady ? 'batchMembership.targetUnavailable' : 'batchMembership.groupsRefreshing') }}</v-alert>
        <p>{{ t('batchMembership.counts', { changed: changedCount, unchanged: snapshot.length - changedCount }) }}</p>
        <v-switch v-model="confirmed" :label="t('batchMembership.confirm')" :disabled="pending" color="primary" />
      </v-card-text>
      <v-card-actions>
        <v-btn :disabled="pending" variant="text" @click="close">{{ t('membership.cancel') }}</v-btn>
        <v-btn :disabled="!canSave" :loading="pending" color="primary" variant="flat" @click="save">{{ t('batchMembership.save') }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useForm } from 'vee-validate'
import { useI18n } from 'vue-i18n'
import { z } from 'zod'
import type { UserSummary } from '@/entities/user/api'
import type { UserGroup, UserGroupKey } from '@/entities/user-group/api'

const props = defineProps<{ snapshot: readonly UserSummary[]; groups: readonly UserGroup[]; availableGroupKeys: readonly UserGroupKey[]; groupsReady: boolean; pending: boolean }>()
const emit = defineEmits<{ close: []; submit: [group: UserGroupKey] }>()
const { t } = useI18n()
const { defineField } = useForm({ initialValues: { groupKey: '', confirmed: false } })
const [groupKey] = defineField('groupKey')
const [confirmed] = defineField('confirmed')
const schema = z.strictObject({ groupKey: z.string().min(1), confirmed: z.literal(true) })
const options = computed(() => props.groups.filter(group => group.key !== 'guest').map(group => ({ title: group.name, value: group.key })))
const changedCount = computed(() => groupKey.value ? props.snapshot.filter(item => item.group !== groupKey.value).length : 0)
const targetUnavailable = computed(() => !!groupKey.value && (!props.groupsReady || !props.availableGroupKeys.includes(groupKey.value)))
const groupUnavailable = computed(() => targetUnavailable.value)
const canSave = computed(() => !props.pending && !targetUnavailable.value && options.value.some(option => option.value === groupKey.value) && changedCount.value > 0 && schema.safeParse({ groupKey: groupKey.value, confirmed: confirmed.value }).success)
const targetWarning = computed(() => groupKey.value === 'admin'
  ? t('membership.promote')
  : groupKey.value === 'user'
    ? t('membership.demote')
    : t('membership.assignGroup', { group: options.value.find(option => option.value === groupKey.value)?.title ?? groupKey.value }))
function sourceGroupName(key: string) {
  if (key === 'admin') return t('membership.admin')
  if (key === 'user') return t('membership.user')
  return props.groups.find(group => group.key === key)?.name ?? key
}
watch(groupKey, () => { confirmed.value = false }, { flush: 'sync' })

/** Never dismisses an in-flight privilege change through cancel, overlay or Escape. */
function close() { if (!props.pending) emit('close') }
/** Publishes only an explicitly confirmed supported destination with at least one actual change. */
function save() {
  const parsed = schema.safeParse({ groupKey: groupKey.value, confirmed: confirmed.value })
  if (canSave.value && parsed.success) emit('submit', parsed.data.groupKey)
}
</script>

<style scoped>
.batch-membership-card { min-width: 0; }
.batch-membership-card :deep(.v-card-title) { white-space: normal; overflow-wrap: anywhere; }
.batch-membership-body { display: grid; grid-auto-rows: max-content; gap: 16px; min-width: 0; min-height: 0; overflow-y: auto; overflow-wrap: anywhere; }
.batch-membership-card :deep(.v-card-actions) { flex-shrink: 0; }
.batch-membership-summary { max-height: 30vh; overflow-y: auto; padding-inline-start: 20px; }
.batch-membership-summary li { display: grid; gap: 4px; margin-block: 8px; overflow-wrap: anywhere; }
.batch-membership-body :deep(.v-label) { white-space: normal; }
</style>
