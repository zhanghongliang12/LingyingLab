<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">{{ t('membership.title') }}</h1>
      <p class="page-description">{{ t('membership.description') }}</p>
      <p class="notice">会员仅收平台使用服务费，不收模型调用费；模型费用由用户在模型厂商侧自行结算。</p>
    </div>
    <p v-if="pageError" class="error-tip">{{ pageError }}</p>

    <div class="status-card glass-surface">
      <div>
        <div class="status-title">当前状态</div>
        <div class="status-value" :class="{ active: current?.isActiveNow }">
          {{ current?.isActiveNow ? '已开通' : '未开通 / 已过期' }}
        </div>
      </div>
      <div>
        <div class="status-title">到期时间</div>
        <div class="status-value">{{ formatTime(current?.expiresAt) }}</div>
      </div>
    </div>

    <div class="plans-grid">
      <div v-for="plan in plans" :key="plan.planCode" class="plan-card glass-surface" :class="{ popular: plan.planCode === 'quarterly_199' }">
        <div v-if="plan.planCode === 'quarterly_199'" class="popular-badge">推荐</div>
        <div class="plan-name">{{ plan.planName }}</div>
        <div class="plan-price">¥{{ (plan.priceCny / 100).toFixed(0) }}</div>
        <div class="plan-days">{{ plan.durationDays }} 天</div>
        <button class="subscribe-btn" :disabled="creatingPlanCode===plan.planCode" @click="createOrder(plan.planCode)">
          {{ creatingPlanCode===plan.planCode ? '处理中...' : '立即开通' }}
        </button>
      </div>
    </div>

    <div v-if="showPayModal" class="pay-modal-mask" @click.self="closePayModal">
      <div class="pay-modal glass-surface">
        <div class="pay-modal-head">
          <h3>微信扫码支付</h3>
          <button class="pay-close" type="button" @click="closePayModal">×</button>
        </div>
        <p class="pay-tip">请使用微信扫描二维码完成支付，支付成功后会自动开通会员。</p>
        <div class="pay-qr-wrap">
          <img v-if="payQrImageUrl" :src="payQrImageUrl" alt="微信支付二维码" class="pay-qr" />
          <div v-else class="pay-qr-empty">二维码加载中...</div>
        </div>
        <p class="pay-status">{{ pollingPay ? '正在等待支付结果...' : '等待支付' }}</p>
      </div>
    </div>

    <div class="orders-card glass-surface">
      <div class="orders-header">
        <h2>订单记录</h2>
      </div>
      <div class="orders-table-wrap">
        <table class="orders-table">
          <thead>
            <tr>
              <th>订单号</th>
              <th>套餐</th>
              <th>金额</th>
              <th>状态</th>
              <th>有效期</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="o in orders" :key="o.orderNo">
              <td>{{ o.orderNo }}</td>
              <td>{{ planDisplayName(o.planCode) }}</td>
              <td>¥{{ (o.amountCny / 100).toFixed(0) }}</td>
              <td>{{ payStatusText(o.payStatus) }}</td>
              <td>{{ formatRange(o.validFrom, o.validTo) }}</td>
              <td>
                <span v-if="o.payStatus===0" class="pending-tip">待微信支付</span>
              </td>
            </tr>
            <tr v-if="orders.length===0">
              <td colspan="6" class="empty">暂无订单</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="pager" v-if="orderTotalPages > 1">
        <button class="mini-btn" :disabled="orderPage<=1 || orderLoading" @click="loadOrders(orderPage-1)">上一页</button>
        <span>第 {{ orderPage }} / {{ orderTotalPages }} 页</span>
        <button class="mini-btn" :disabled="orderPage>=orderTotalPages || orderLoading" @click="loadOrders(orderPage+1)">下一页</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { apiFetch } from '@/api/client'

const { t } = useI18n()

interface Plan {
  id: number
  planCode: string
  planName: string
  priceCny: number
  durationDays: number
}
interface CurrentMembership {
  status: number
  currentPlanCode: string | null
  startsAt: string | null
  expiresAt: string | null
  autoRenew: boolean
  isActiveNow: boolean
}
interface OrderRow {
  orderNo: string
  planCode: string
  amountCny: number
  payStatus: number
  validFrom: string | null
  validTo: string | null
}

const plans = ref<Plan[]>([])
const current = ref<CurrentMembership | null>(null)
const creatingPlanCode = ref('')
const orders = ref<OrderRow[]>([])
const orderLoading = ref(false)
const orderPage = ref(1)
const orderTotalPages = ref(1)
const pageError = ref('')
const showPayModal = ref(false)
const payQrImageUrl = ref('')
const currentPayOrderNo = ref('')
const pollingPay = ref(false)
let payPollTimer: number | null = null

const locale = computed(() => 'zh-CN')
const fallbackPlans: Plan[] = [
  { id: 1, planCode: 'trial_7d_9_9', planName: '体验卡 9.9 元', priceCny: 990, durationDays: 7 },
  { id: 2, planCode: 'monthly_99', planName: '月卡 99 元', priceCny: 9900, durationDays: 30 },
  { id: 3, planCode: 'quarterly_199', planName: '季卡 199 元', priceCny: 19900, durationDays: 90 },
  { id: 4, planCode: 'yearly_999', planName: '年卡 999 元', priceCny: 99900, durationDays: 365 },
]
const planNameMap = computed(() => {
  const m: Record<string, string> = {}
  for (const p of plans.value) m[p.planCode] = p.planName
  return m
})

function formatTime(val?: string | null) {
  if (!val) return '—'
  const d = new Date(val)
  if (Number.isNaN(d.getTime())) return '—'
  return new Intl.DateTimeFormat(locale.value, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(d)
}

function formatRange(a?: string | null, b?: string | null) {
  if (!a || !b) return '—'
  return `${formatTime(a)} ~ ${formatTime(b)}`
}

function payStatusText(status: number) {
  if (status === 1) return '已支付'
  if (status === 2) return '已关闭'
  if (status === 3) return '已退款'
  return '待支付'
}

function planDisplayName(planCode: string) {
  if (planNameMap.value[planCode]) return planNameMap.value[planCode]
  const local = fallbackPlans.find((p) => p.planCode === planCode)
  return local?.planName || planCode
}

async function loadPlans() {
  pageError.value = ''
  try {
    const res = await apiFetch('/api/membership/plans')
    if (!res.ok) {
      plans.value = [...fallbackPlans]
      const err = await res.json().catch(() => null)
      pageError.value = (err?.detail as string) || '会员服务暂不可用，已展示本地套餐。'
      return
    }
    const data = await res.json()
    const list = (data.plans ?? []) as Plan[]
    plans.value = list.length > 0 ? list : [...fallbackPlans]
  } catch {
    plans.value = [...fallbackPlans]
    pageError.value = '会员服务连接失败，已展示本地套餐。'
  }
}

async function loadCurrent() {
  const res = await apiFetch('/api/membership/current')
  if (!res.ok) return
  const data = await res.json()
  current.value = (data.membership ?? null) as CurrentMembership | null
}

async function loadOrders(page = 1) {
  orderLoading.value = true
  try {
    const res = await apiFetch(`/api/membership/orders?page=${page}&pageSize=10`)
    if (!res.ok) return
    const data = await res.json()
    orders.value = (data.orders ?? []) as OrderRow[]
    orderPage.value = Number(data?.pagination?.page ?? 1)
    orderTotalPages.value = Number(data?.pagination?.totalPages ?? 1)
  } finally {
    orderLoading.value = false
  }
}

async function createOrder(planCode: string) {
  creatingPlanCode.value = planCode
  pageError.value = ''
  try {
    const res = await apiFetch('/api/membership/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planCode }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => null)
      pageError.value = (err?.detail as string) || (err?.message as string) || '创建订单失败'
      return
    }
    const data = await res.json()
    const orderNo = data?.order?.orderNo as string | undefined
    await loadOrders(1)
    if (orderNo) {
      await createWechatPay(orderNo)
    }
  } finally {
    creatingPlanCode.value = ''
  }
}

async function createWechatPay(orderNo: string) {
  const res = await apiFetch(`/api/membership/orders/${orderNo}/wechat/pay`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '会员订阅' }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    pageError.value = (err?.detail as string) || (err?.message as string) || '创建微信支付失败'
    return
  }
  const data = await res.json()
  payQrImageUrl.value = String(data?.payment?.qrCodeImageUrl ?? '')
  currentPayOrderNo.value = orderNo
  showPayModal.value = true
  startPollPayStatus()
}

function startPollPayStatus() {
  stopPollPayStatus()
  if (!currentPayOrderNo.value) return
  pollingPay.value = true
  payPollTimer = window.setInterval(async () => {
    const orderNo = currentPayOrderNo.value
    if (!orderNo) return
    const res = await apiFetch(`/api/membership/orders/${orderNo}`)
    if (!res.ok) return
    const data = await res.json()
    const payStatus = Number(data?.order?.payStatus ?? 0)
    if (payStatus === 1) {
      stopPollPayStatus()
      showPayModal.value = false
      payQrImageUrl.value = ''
      currentPayOrderNo.value = ''
      await Promise.all([loadCurrent(), loadOrders(1)])
    }
  }, 3000)
}

function stopPollPayStatus() {
  pollingPay.value = false
  if (payPollTimer) {
    window.clearInterval(payPollTimer)
    payPollTimer = null
  }
}

function closePayModal() {
  showPayModal.value = false
  payQrImageUrl.value = ''
  currentPayOrderNo.value = ''
  stopPollPayStatus()
}

onMounted(async () => {
  await Promise.all([loadPlans(), loadCurrent(), loadOrders(1)])
})
onUnmounted(() => {
  stopPollPayStatus()
})
</script>

<style scoped>
.page-container {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}
.notice {
  margin-top: 8px;
  font-size: 13px;
  color: var(--glass-text-tertiary, #6b7280);
}
.error-tip {
  margin: 0 auto 12px;
  max-width: 1200px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 13px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--glass-text-primary, #333);
  margin-bottom: 12px;
}

.page-description {
  color: var(--glass-text-secondary, #666);
  font-size: 16px;
}

.plans-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 24px;
  margin-bottom: 24px;
  justify-content: center;
}

.plan-card {
  padding: 24px 20px;
  border-radius: 16px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  position: relative;
  transition: all 0.2s;
}

.plan-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  transform: translateY(-4px);
}

.plan-card.popular {
  border-color: var(--glass-tone-info-fg, #3b82f6);
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.15);
}

.popular-badge {
  position: absolute;
  top: -12px;
  right: 20px;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  color: white;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 12px;
}

.plan-header {
  text-align: center;
  margin-bottom: 24px;
}

.plan-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--glass-text-primary, #333);
  margin-bottom: 12px;
}

.plan-price {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
}

.price-amount {
  font-size: 32px;
  font-weight: 700;
  color: var(--glass-text-primary, #333);
}

.price-period {
  font-size: 14px;
  color: var(--glass-text-secondary, #666);
}

.plan-days {
  margin-top: 8px;
  font-size: 14px;
  color: var(--glass-text-tertiary, #6b7280);
}

.subscribe-btn {
  width: 100%;
  padding: 12px 20px;
  border-radius: 10px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.12));
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  margin-top: 16px;
}

.subscribe-btn:hover {
  filter: brightness(0.95);
}

.subscribe-btn.primary {
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  border: none;
  color: white;
}

.subscribe-btn.primary:hover {
  opacity: 0.9;
}

.status-card {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding: 16px 18px;
  border-radius: 14px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  margin-bottom: 24px;
}
.status-title {
  font-size: 12px;
  color: var(--glass-text-tertiary, #6b7280);
}
.status-value {
  margin-top: 4px;
  font-size: 15px;
  color: var(--glass-text-primary, #111827);
  font-weight: 600;
}
.status-value.active {
  color: #16a34a;
}
.orders-card {
  border-radius: 14px;
  padding: 16px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
}
.orders-header {
  margin-bottom: 12px;
}
.orders-header h2 {
  font-size: 16px;
  font-weight: 700;
  color: var(--glass-text-primary, #111827);
}
.orders-table-wrap {
  overflow-x: auto;
}
.orders-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 760px;
  font-size: 13px;
}
.orders-table th,
.orders-table td {
  text-align: left;
  padding: 10px 8px;
  border-top: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  color: var(--glass-text-secondary, #4b5563);
}
.orders-table th {
  color: var(--glass-text-primary, #111827);
  font-weight: 600;
}
.empty {
  text-align: center !important;
  color: var(--glass-text-tertiary, #6b7280) !important;
}
.mini-btn {
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.12));
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 12px;
  color: var(--glass-text-primary, #111827);
  background: #fff;
  cursor: pointer;
}
.mini-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.pager {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  font-size: 12px;
  color: var(--glass-text-secondary, #6b7280);
}
.pending-tip {
  color: #f59e0b;
  font-size: 12px;
  font-weight: 600;
}
.pay-modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(17, 24, 39, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 1000;
}
.pay-modal {
  width: min(92vw, 380px);
  border-radius: 16px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  padding: 14px;
}
.pay-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pay-modal-head h3 {
  font-size: 16px;
  font-weight: 700;
  color: var(--glass-text-primary, #111827);
}
.pay-close {
  border: none;
  background: transparent;
  color: var(--glass-text-secondary, #6b7280);
  font-size: 20px;
  cursor: pointer;
}
.pay-tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--glass-text-secondary, #4b5563);
}
.pay-qr-wrap {
  margin: 14px auto 10px;
  width: 280px;
  height: 280px;
  border-radius: 12px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.1));
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pay-qr {
  width: 260px;
  height: 260px;
  object-fit: contain;
}
.pay-qr-empty {
  font-size: 13px;
  color: var(--glass-text-tertiary, #6b7280);
}
.pay-status {
  text-align: center;
  font-size: 13px;
  color: #0ea5e9;
  font-weight: 600;
}
</style>
