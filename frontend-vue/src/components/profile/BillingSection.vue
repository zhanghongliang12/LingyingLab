<template>
  <section class="glass-surface p-6 rounded-xl space-y-6">
    <h2 class="text-lg font-semibold text-[var(--glass-text-primary)]">{{ t('profile.billingRecords') }}</h2>

    <!-- 余额卡片 -->
    <div class="rounded-xl border border-[var(--glass-stroke-base)] bg-[var(--glass-bg-muted)]/50 p-4">
      <div class="text-xs font-medium text-[var(--glass-text-secondary)]">{{ t('profile.availableBalance') }}</div>
      <div class="mt-1 text-2xl font-bold text-[var(--glass-text-primary)]">{{ formatMoney(balanceDisplay) }}</div>
      <div class="flex gap-4 mt-3 text-xs">
        <span class="text-[var(--glass-text-tertiary)]">{{ t('profile.frozen') }}</span>
        <span class="font-medium text-[var(--glass-text-primary)]">{{ formatMoney(billing.balance?.frozenAmount ?? '0.00') }}</span>
        <span class="text-[var(--glass-text-tertiary)]">{{ t('profile.totalSpent') }}</span>
        <span class="font-medium text-[var(--glass-text-primary)]">{{ formatMoney(billing.balance?.totalSpent ?? '0.00') }}</span>
      </div>
    </div>

    <!-- 标签：账户流水 | 项目明细 -->
    <div class="flex items-center gap-4 flex-wrap">
      <template v-if="selectedProjectId !== 'all'">
        <button
          type="button"
          class="text-sm text-[var(--glass-text-secondary)] hover:text-[var(--glass-text-primary)] flex items-center gap-1"
          @click="selectedProjectId = 'all'"
        >
          ← {{ t('common.back') }}
        </button>
      </template>
      <div class="rounded-lg p-0.5 bg-black/5 inline-flex">
        <button
          type="button"
          class="px-4 py-1.5 text-sm font-medium rounded-md transition-colors"
          :class="billingView === 'transactions' && selectedProjectId === 'all' ? 'bg-white shadow text-[var(--glass-text-primary)]' : 'text-[var(--glass-text-tertiary)] hover:text-[var(--glass-text-secondary)]'"
          @click="billingView = 'transactions'; selectedProjectId = 'all'; fetchTx()"
        >
          {{ t('profile.accountTransactions') }}
        </button>
        <button
          type="button"
          class="px-4 py-1.5 text-sm font-medium rounded-md transition-colors"
          :class="billingView === 'projects' || selectedProjectId !== 'all' ? 'bg-white shadow text-[var(--glass-text-primary)]' : 'text-[var(--glass-text-tertiary)] hover:text-[var(--glass-text-secondary)]'"
          @click="billingView = 'projects'; selectedProjectId = 'all'; fetchCosts()"
        >
          {{ t('profile.projectDetails') }}
        </button>
      </div>
      <!-- 项目内：汇总 | 流水 -->
      <template v-if="selectedProjectId !== 'all'">
        <div class="rounded-lg p-0.5 bg-black/5 inline-flex">
          <button
            type="button"
            class="px-3 py-1 text-xs font-medium rounded-md transition-colors"
            :class="projectViewMode === 'summary' ? 'bg-white shadow text-[var(--glass-text-primary)]' : 'text-[var(--glass-text-tertiary)]'"
            @click="projectViewMode = 'summary'"
          >
            {{ t('profile.summary') }}
          </button>
          <button
            type="button"
            class="px-3 py-1 text-xs font-medium rounded-md transition-colors"
            :class="projectViewMode === 'records' ? 'bg-white shadow text-[var(--glass-text-primary)]' : 'text-[var(--glass-text-tertiary)]'"
            @click="projectViewMode = 'records'"
          >
            {{ t('profile.transactions') }}
          </button>
        </div>
        <select
          v-if="projectViewMode === 'records'"
          v-model="recordsFilter"
          class="glass-select-base px-2 py-1 text-xs"
        >
          <option value="all">{{ t('profile.allTypes') }}</option>
          <option v-for="apiType in availableTypes" :key="apiType" :value="apiType">
            {{ t('profile.apiTypes.' + apiType) || apiType }}
          </option>
        </select>
      </template>
    </div>

    <!-- 内容区 -->
    <div class="min-h-[200px]">
      <template v-if="billingView === 'transactions' && selectedProjectId === 'all'">
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <button
              type="button"
              class="glass-btn-base glass-btn-soft px-4 py-2 text-sm flex items-center gap-2"
              @click="showFilters = !showFilters"
            >
              {{ t('profile.filter') }}
              <span v-if="hasActiveFilters && !showFilters" class="px-2 py-0.5 text-xs rounded bg-black/10">
                {{ filterCount }}
              </span>
            </button>
          </div>
          <div v-if="showFilters" class="glass-surface rounded-2xl p-4 space-y-3">
            <div class="flex flex-wrap items-end gap-3">
              <div class="flex-1 min-w-[120px]">
                <label class="block text-xs font-medium text-[var(--glass-text-secondary)] mb-1.5">{{ t('profile.transactionType') }}</label>
                <select
                  v-model="txType"
                  class="glass-select-base w-full px-3 py-2.5 text-sm"
                  @change="txPage = 1; fetchTx()"
                >
                  <option value="all">{{ t('profile.all') }}</option>
                  <option value="income">{{ t('profile.income') }}</option>
                  <option value="expense">{{ t('profile.expense') }}</option>
                </select>
              </div>
              <div class="flex-1 min-w-[120px]">
                <label class="block text-xs font-medium text-[var(--glass-text-secondary)] mb-1.5">{{ t('profile.startDate') }}</label>
                <input
                  v-model="txStartDate"
                  type="date"
                  class="glass-input-base w-full px-3 py-2.5 text-sm"
                  @change="txPage = 1; fetchTx()"
                />
              </div>
              <div class="flex-1 min-w-[120px]">
                <label class="block text-xs font-medium text-[var(--glass-text-secondary)] mb-1.5">{{ t('profile.endDate') }}</label>
                <input
                  v-model="txEndDate"
                  type="date"
                  class="glass-input-base w-full px-3 py-2.5 text-sm"
                  @change="txPage = 1; fetchTx()"
                />
              </div>
              <button
                v-if="hasActiveFilters"
                type="button"
                class="glass-btn-base glass-btn-soft rounded-xl px-4 py-2.5 text-sm"
                @click="resetFilters(); fetchTx()"
              >
                {{ t('profile.reset') }}
              </button>
            </div>
          </div>
          <div v-if="billing.transactionsLoading" class="py-8 text-center text-[var(--glass-text-tertiary)]">{{ t('common.loading') }}</div>
          <template v-else>
            <div v-if="billing.transactions.length > 0" class="space-y-2">
              <div
                v-for="tx in billing.transactions"
                :key="tx.id"
                class="glass-surface flex items-center justify-between rounded-2xl border border-transparent p-4 hover:border-[var(--glass-stroke-focus)]"
              >
                <div class="flex items-center gap-4">
                  <div class="h-10 w-10 flex-shrink-0 rounded-xl bg-[var(--glass-bg-muted)] flex items-center justify-center text-[var(--glass-text-secondary)]">
                    {{ tx.type === 'recharge' ? '+' : '−' }}
                  </div>
                  <div>
                    <div class="text-sm font-medium text-[var(--glass-text-primary)]">
                      {{ tx.type === 'recharge' ? (tx.description || t('profile.recharge')) : (tx.action ? (t('profile.actionTypes.' + tx.action) || tx.action) : (tx.description || t('profile.consume'))) }}
                    </div>
                    <div v-if="tx.type !== 'recharge' && (tx.billingMeta?.model || tx.projectName)" class="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--glass-text-tertiary)]">
                      <span v-if="tx.billingMeta?.model">{{ tx.billingMeta.model }}</span>
                      <span v-if="tx.projectName">{{ tx.projectName }}</span>
                    </div>
                    <div class="mt-0.5 text-xs text-[var(--glass-text-tertiary)]">{{ formatDate(tx.createdAt) }}</div>
                  </div>
                </div>
                <div class="text-right">
                  <div class="font-semibold text-[var(--glass-text-primary)]">
                    {{ tx.type === 'recharge' ? '+' : '' }}{{ formatMoney(Math.abs(tx.amount) / 100) }}
                  </div>
                  <div class="mt-0.5 text-xs text-[var(--glass-text-tertiary)]">{{ t('profile.balanceAfter', { amount: formatMoney(tx.balanceAfter / 100) }) }}</div>
                </div>
              </div>
            </div>
            <div v-else class="py-12 text-center text-sm text-[var(--glass-text-tertiary)]">
              {{ t('profile.noTransactions') }}
            </div>
            <div v-if="billing.transactionPagination && billing.transactionPagination.totalPages > 1" class="mt-4 flex items-center justify-between border-t border-[var(--glass-stroke-base)] pt-4">
              <span class="text-sm text-[var(--glass-text-secondary)]">
                {{ t('profile.pagination', { total: billing.transactionPagination.total, page: billing.transactionPagination.page, totalPages: billing.transactionPagination.totalPages }) }}
              </span>
              <div class="flex gap-2">
                <button
                  type="button"
                  class="glass-btn-base glass-btn-soft rounded-lg px-3 py-1.5 text-sm disabled:opacity-50"
                  :disabled="billing.transactionPagination.page === 1"
                  @click="txPage--; fetchTx()"
                >
                  {{ t('profile.previousPage') }}
                </button>
                <button
                  type="button"
                  class="glass-btn-base glass-btn-soft rounded-lg px-3 py-1.5 text-sm disabled:opacity-50"
                  :disabled="billing.transactionPagination.page >= billing.transactionPagination.totalPages"
                  @click="txPage++; fetchTx()"
                >
                  {{ t('profile.nextPage') }}
                </button>
              </div>
            </div>
          </template>
        </div>
      </template>

      <template v-else-if="selectedProjectId === 'all'">
        <div v-if="billing.costsLoading" class="py-8 text-center text-[var(--glass-text-tertiary)]">{{ t('common.loading') }}</div>
        <template v-else>
          <div v-if="billing.projects.length > 0" class="space-y-2">
            <button
              v-for="p in billing.projects"
              :key="p.projectId"
              type="button"
              class="glass-surface w-full flex items-center justify-between rounded-2xl border border-transparent p-4 text-left hover:border-[var(--glass-stroke-focus)]"
              @click="selectProject(p.projectId)"
            >
              <div>
                <div class="font-medium text-[var(--glass-text-primary)]">{{ p.projectName }}</div>
                <div class="mt-0.5 text-xs text-[var(--glass-text-tertiary)]">{{ t('profile.recordCount', { count: p.recordCount }) }}</div>
              </div>
              <div class="font-semibold text-[var(--glass-text-primary)]">{{ formatMoney(p.totalCost / 100) }}</div>
            </button>
          </div>
          <div v-else class="py-12 text-center text-sm text-[var(--glass-text-tertiary)]">{{ t('profile.noProjectCosts') }}</div>
        </template>
      </template>

      <template v-else>
        <div v-if="billing.detailsLoading" class="py-8 text-center text-[var(--glass-text-tertiary)]">{{ t('common.loading') }}</div>
        <template v-else-if="billing.projectDetails">
          <template v-if="projectViewMode === 'summary'">
            <div class="space-y-6">
              <div class="flex items-center justify-between">
                <h4 class="font-medium text-[var(--glass-text-primary)]">{{ selectedProjectName }}</h4>
                <div class="text-lg font-bold text-[var(--glass-text-primary)]">{{ t('profile.totalCost', { amount: formatMoney(billing.projectDetails.total / 100) }) }}</div>
              </div>
              <div>
                <h5 class="mb-3 text-sm font-medium text-[var(--glass-text-secondary)]">{{ t('profile.byType') }}</h5>
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <button
                    v-for="item in billing.projectDetails.byType"
                    :key="item.apiType"
                    type="button"
                    class="rounded-2xl border border-[var(--glass-stroke-base)] bg-[var(--glass-bg-muted)] p-4 text-left hover:border-[var(--glass-stroke-focus)]"
                    @click="projectViewMode = 'records'; recordsFilter = item.apiType"
                  >
                    <div class="text-xs font-medium text-[var(--glass-text-secondary)]">{{ t('profile.apiTypes.' + item.apiType) || item.apiType }}</div>
                    <div class="text-xl font-bold text-[var(--glass-text-secondary)] mt-1">{{ formatMoney((item._sum?.cost ?? 0) / 100) }}</div>
                    <div class="mt-1 text-xs text-[var(--glass-text-tertiary)]">{{ item._count }} {{ t('profile.times') }}</div>
                  </button>
                </div>
              </div>
              <div>
                <h5 class="mb-3 text-sm font-medium text-[var(--glass-text-secondary)]">{{ t('profile.byAction') }}</h5>
                <div class="space-y-2">
                  <div
                    v-for="item in billing.projectDetails.byAction"
                    :key="item.action"
                    class="glass-surface flex items-center justify-between rounded-xl p-3"
                  >
                    <div class="flex items-center gap-3">
                      <span class="text-sm text-[var(--glass-text-primary)]">{{ t('profile.actionTypes.' + item.action) || item.action }}</span>
                      <span class="text-xs text-[var(--glass-text-tertiary)]">{{ item._count }} {{ t('profile.times') }}</span>
                    </div>
                    <span class="font-medium text-[var(--glass-text-secondary)]">{{ formatMoney((item._sum?.cost ?? 0) / 100) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <template v-else>
            <div class="space-y-2">
              <div
                v-for="record in filteredRecords"
                :key="record.id"
                class="glass-surface flex items-center justify-between rounded-xl p-3"
              >
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-lg bg-[var(--glass-bg-muted)] flex items-center justify-center text-xs font-medium text-[var(--glass-text-secondary)]">
                    {{ (t('profile.apiTypes.' + record.apiType) || record.apiType).charAt(0).toUpperCase() }}
                  </div>
                  <div>
                    <div class="text-sm text-[var(--glass-text-primary)]">{{ t('profile.actionTypes.' + record.action) || record.action }}</div>
                    <div class="text-xs text-[var(--glass-text-tertiary)]">{{ record.model }} · {{ formatDate(record.createdAt) }}</div>
                  </div>
                </div>
                <div class="font-medium text-[var(--glass-text-secondary)]">{{ formatMoney(record.cost / 100, 4) }}</div>
              </div>
              <div v-if="filteredRecords.length === 0" class="py-8 text-center text-sm text-[var(--glass-text-tertiary)]">{{ t('profile.noRecords') }}</div>
            </div>
          </template>
        </template>
        <div v-else class="py-12 text-center text-sm text-[var(--glass-text-tertiary)]">{{ t('profile.noDetails') }}</div>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useBilling } from '@/composables/useBilling'
import type { CostRecord } from '@/composables/useBilling'

const { t } = useI18n()
const billing = useBilling()

const billingView = ref<'transactions' | 'projects'>('transactions')
const selectedProjectId = ref<string>('all')
const projectViewMode = ref<'summary' | 'records'>('summary')
const recordsFilter = ref('all')
const showFilters = ref(false)
const txPage = ref(1)
const txType = ref<'all' | 'recharge' | 'consume'>('all')
const txStartDate = ref('')
const txEndDate = ref('')

const balanceDisplay = computed(() => billing.balance?.balance ?? '0.00')

const hasActiveFilters = computed(() => txType.value !== 'all' || !!txStartDate.value || !!txEndDate.value)
const filterCount = computed(() => [txType.value !== 'all', txStartDate.value, txEndDate.value].filter(Boolean).length)

const selectedProjectName = computed(() => {
  if (selectedProjectId.value === 'all') return ''
  return billing.projects.find(p => p.projectId === selectedProjectId.value)?.projectName ?? ''
})

const availableTypes = computed(() => {
  const recs = billing.projectDetails?.recentRecords ?? []
  return [...new Set(recs.map(r => r.apiType))]
})

const filteredRecords = computed(() => {
  const recs = billing.projectDetails?.recentRecords ?? []
  if (recordsFilter.value === 'all') return recs
  return recs.filter((r: CostRecord) => r.apiType === recordsFilter.value)
})

function formatMoney(amount: string | number, digits = 2): string {
  const n = typeof amount === 'string' ? parseFloat(amount) : amount
  if (Number.isNaN(n)) return '¥0.00'
  return `¥${n.toFixed(digits)}`
}

function formatDate(dateString: string): string {
  const d = new Date(dateString)
  return d.toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function resetFilters(): void {
  txType.value = 'all'
  txStartDate.value = ''
  txEndDate.value = ''
  txPage.value = 1
}

async function fetchTx(): Promise<void> {
  await billing.fetchTransactions({
    page: txPage.value,
    pageSize: 20,
    type: txType.value === 'all' ? undefined : txType.value === 'income' ? 'recharge' : 'consume',
    startDate: txStartDate.value || undefined,
    endDate: txEndDate.value || undefined,
  })
}

async function fetchCosts(): Promise<void> {
  await billing.fetchCosts()
}

function selectProject(projectId: string): void {
  selectedProjectId.value = projectId
  projectViewMode.value = 'summary'
  recordsFilter.value = 'all'
  billing.fetchProjectDetails(projectId)
}

watch(selectedProjectId, (id) => {
  if (id && id !== 'all') billing.fetchProjectDetails(id)
})

onMounted(() => {
  billing.loadBillingData()
  fetchTx()
})
</script>
