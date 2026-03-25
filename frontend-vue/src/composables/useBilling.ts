/**
 * Billing: balance, transactions, costs by project, project cost details.
 * Aligned with Next profile billing (扣费记录).
 */
import { ref } from 'vue'
import { apiFetch } from '@/api/client'

export interface BalanceInfo {
  currency: string
  balance: string
  frozenAmount: string
  totalSpent: string
}

export interface TransactionBillingMeta {
  quantity?: number
  unit?: string
  model?: string
  apiType?: string
  resolution?: string
  duration?: number
  inputTokens?: number
  outputTokens?: number
  actualModels?: string[]
}

export interface Transaction {
  id: string
  type: 'recharge' | 'consume'
  amount: number
  balanceAfter: number
  description: string | null
  action: string | null
  projectName: string | null
  episodeNumber: number | null
  episodeName: string | null
  billingMeta: TransactionBillingMeta | null
  createdAt: string
}

export interface TransactionPagination {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface ProjectCost {
  currency?: string
  projectId: string
  projectName: string
  totalCost: number
  recordCount: number
}

export interface CostByType {
  apiType: string
  _sum: { cost: number | null }
  _count: number
}

export interface CostByAction {
  action: string
  _sum: { cost: number | null }
  _count: number
}

export interface CostRecord {
  id: string
  apiType: string
  model: string
  action: string
  quantity: number
  unit: string
  cost: number
  createdAt: string
}

export interface ProjectDetails {
  currency?: string
  total: number
  byType: CostByType[]
  byAction: CostByAction[]
  recentRecords: CostRecord[]
}

export function useBilling() {
  const balance = ref<BalanceInfo | null>(null)
  const balanceLoading = ref(false)
  const transactions = ref<Transaction[]>([])
  const transactionPagination = ref<TransactionPagination | null>(null)
  const transactionsLoading = ref(false)
  const projects = ref<ProjectCost[]>([])
  const costsLoading = ref(false)
  const currency = ref('CNY')
  const projectDetails = ref<ProjectDetails | null>(null)
  const detailsLoading = ref(false)

  async function fetchBalance(): Promise<void> {
    balanceLoading.value = true
    try {
      const res = await apiFetch('/api/user/balance')
      if (!res.ok) return
      const data = await res.json()
      if (typeof data.currency === 'string' && data.currency) currency.value = data.currency
      balance.value = {
        currency: (data.currency as string) ?? 'CNY',
        balance: String(data.balance ?? '0.00'),
        frozenAmount: String(data.frozenAmount ?? '0.00'),
        totalSpent: String(data.totalSpent ?? '0.00'),
      }
    } finally {
      balanceLoading.value = false
    }
  }

  async function fetchTransactions(params: {
    page?: number
    pageSize?: number
    type?: 'all' | 'recharge' | 'consume'
    startDate?: string
    endDate?: string
  }): Promise<void> {
    transactionsLoading.value = true
    try {
      const search = new URLSearchParams()
      search.set('page', String(params.page ?? 1))
      search.set('pageSize', String(params.pageSize ?? 20))
      if (params.type && params.type !== 'all') search.set('type', params.type)
      if (params.startDate) search.set('startDate', params.startDate)
      if (params.endDate) search.set('endDate', params.endDate)
      const res = await apiFetch(`/api/user/transactions?${search.toString()}`)
      if (!res.ok) return
      const data = await res.json()
      if (typeof data.currency === 'string' && data.currency) currency.value = data.currency
      transactions.value = (data.transactions as Transaction[]) ?? []
      transactionPagination.value = (data.pagination as TransactionPagination) ?? null
    } finally {
      transactionsLoading.value = false
    }
  }

  async function fetchCosts(params?: { startDate?: string; endDate?: string }): Promise<void> {
    costsLoading.value = true
    try {
      const search = new URLSearchParams()
      if (params?.startDate) search.set('startDate', params.startDate)
      if (params?.endDate) search.set('endDate', params.endDate)
      const qs = search.toString()
      const url = qs ? `/api/user/costs?${qs}` : '/api/user/costs'
      const res = await apiFetch(url)
      if (!res.ok) return
      const data = await res.json()
      if (typeof data.currency === 'string' && data.currency) currency.value = data.currency
      projects.value = (data.byProject as ProjectCost[]) ?? []
    } finally {
      costsLoading.value = false
    }
  }

  async function fetchProjectDetails(projectId: string): Promise<void> {
    detailsLoading.value = true
    projectDetails.value = null
    try {
      const res = await apiFetch(`/api/projects/${projectId}/costs`)
      if (!res.ok) return
      const data = await res.json()
      if (typeof data.currency === 'string' && data.currency) currency.value = data.currency
      projectDetails.value = {
        currency: data.currency,
        total: Number(data.total ?? 0),
        byType: (data.byType as CostByType[]) ?? [],
        byAction: (data.byAction as CostByAction[]) ?? [],
        recentRecords: (data.recentRecords as CostRecord[]) ?? [],
      }
    } finally {
      detailsLoading.value = false
    }
  }

  async function loadBillingData(): Promise<void> {
    await Promise.all([fetchBalance(), fetchCosts()])
  }

  return {
    balance,
    balanceLoading,
    transactions,
    transactionPagination,
    transactionsLoading,
    projects,
    costsLoading,
    currency,
    projectDetails,
    detailsLoading,
    fetchBalance,
    fetchTransactions,
    fetchCosts,
    fetchProjectDetails,
    loadBillingData,
  }
}
