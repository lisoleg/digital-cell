// MetabolicMonitor.ts - 代谢动力学监控
// ATP/ADP比率 · 渗透压调节 · 钙离子稳态
// 源自《膜作为自我之源》代谢-膜耦合理论
import { CellState } from '../types';

/**
 * 代谢状态快照
 */
export interface MetabolicSnapshot {
  timestamp: number;
  atpAdpRatio: number;       // ATP/ADP比率，健康范围 [3.5, 10.0]
  osmoticPressure: number;  // 渗透压差 ΔΠ ∈ [−30, +30] mOsm
  calciumConc: number;       // 钙离子浓度 [Ca²⁺]_i ∈ [100, 200] nM
  metabolicRate: number;     // 代谢速率
  nadhNad: number;          // NADH/NAD⁺ 比率
  membraneGrowthRate: number;// 膜生长率（临界 g_t > 0.5 则触发分裂）
  healthStatus: 'healthy' | 'stressed' | 'critical';
}

/**
 * 代谢临界阈值
 */
export const METABOLIC_THRESHOLDS = {
  ATP_ADP_MIN: 3.5,
  ATP_ADP_MAX: 10.0,
  ATP_ADP_CRITICAL_LOW: 1.0,
  OSMOTIC_PRESSURE_RANGE: 30,   // ±30 mOsm
  CALCIUM_RESTING: 150,         // nM，静止时
  CALCIUM_RANGE: { min: 100, max: 200 },
  MEMBRANE_GROWTH_CRITICAL: 0.5, // g_t > 0.5 触发分裂
  NADH_NAD_MIN: 0.1,
  NADH_NAD_MAX: 1.0,
};

/**
 * 计算ATP/ADP比率
 */
export function computeAtpAdpRatio(molecules: Map<string, number>): number {
  const atp = molecules.get('ATP') ?? 0;
  const adp = molecules.get('ADP') ?? 1; // 避免除零
  return adp > 0 ? atp / adp : 0;
}

/**
 * 计算渗透压差 ΔΠ
 * ΔΠ = RT Σ(c_i - c_ext)，简化为 ΔΠ ∝ Σmolecules - baseline
 */
export function computeOsmoticPressure(molecules: Map<string, number>): number {
  const totalConc = [...molecules.values()].reduce((s, v) => s + v, 0);
  const baseline = 200; // 基准渗透浓度
  return totalConc - baseline;
}

/**
 * 计算钙离子浓度（基于膜电位间接估算）
 */
export function estimateCalciumConc(membranePotential: number): number {
  // Goldman方程简化版：[Ca²⁺]_i ≈ resting × exp(-FΔV/RT)
  // 静止电位 -70mV → 150nM
  const restingPotential = -70;
  const restingCalcium = METABOLIC_THRESHOLDS.CALCIUM_RESTING;
  const deltaV = membranePotential - restingPotential;
  // 温度系数简化
  const factor = Math.exp(deltaV / 26);
  return Math.max(50, Math.min(500, restingCalcium * factor));
}

/**
 * 计算代谢速率（基于ATP产生率）
 */
export function computeMetabolicRate(molecules: Map<string, number>, prevMolecules: Map<string, number>): number {
  const atpNow = molecules.get('ATP') ?? 0;
  const atpPrev = prevMolecules.get('ATP') ?? 0;
  const glucoseNow = molecules.get('glucose') ?? 0;
  const glucosePrev = prevMolecules.get('glucose') ?? 0;
  const o2Now = molecules.get('oxygen') ?? 0;

  // 简化的代谢速率：ATP产生 - ATP消耗 + 底物供应
  const atpDelta = atpNow - atpPrev;
  const glucoseDelta = glucosePrev - glucoseNow; // 消耗为正
  const o2Factor = o2Now > 0 ? 1 : 0; // 无氧代谢

  return atpDelta + 0.3 * glucoseDelta + 0.2 * o2Factor;
}

/**
 * 计算NADH/NAD⁺比率
 */
export function computeNadhNadRatio(molecules: Map<string, number>): number {
  const nadh = molecules.get('NADH') ?? 0;
  const nad = molecules.get('NAD') ?? 1; // 避免除零，假设有基础NAD
  return nad > 0 ? nadh / nad : 0;
}

/**
 * 评估健康状态
 */
export function assessHealthStatus(
  atpAdpRatio: number,
  osmoticPressure: number,
  calciumConc: number,
  nadhNadRatio: number
): MetabolicSnapshot['healthStatus'] {
  const atpOk = atpAdpRatio >= METABOLIC_THRESHOLDS.ATP_ADP_MIN;
  const osmOk = Math.abs(osmoticPressure) <= METABOLIC_THRESHOLDS.OSMOTIC_PRESSURE_RANGE;
  const caOk = calciumConc >= METABOLIC_THRESHOLDS.CALCIUM_RANGE.min
             && calciumConc <= METABOLIC_THRESHOLDS.CALCIUM_RANGE.max;
  const nadhOk = nadhNadRatio >= METABOLIC_THRESHOLDS.NADH_NAD_MIN;

  const healthyCount = [atpOk, osmOk, caOk, nadhOk].filter(Boolean).length;

  if (healthyCount >= 3) return 'healthy';
  if (healthyCount >= 1) return 'stressed';
  return 'critical';
}

/**
 * 代谢监控器类
 */
export class MetabolicMonitor {
  private history: MetabolicSnapshot[] = [];
  private prevMolecules: Map<string, number> = new Map();
  private readonly maxHistory: number;

  constructor(maxHistory: number = 50) {
    this.maxHistory = maxHistory;
  }

  /**
   * 获取当前代谢状态快照
   */
  snapshot(state: CellState): MetabolicSnapshot {
    const atpAdpRatio = computeAtpAdpRatio(state.molecules);
    const osmoticPressure = computeOsmoticPressure(state.molecules);
    const calciumConc = estimateCalciumConc(state.membranePotential);
    const metabolicRate = computeMetabolicRate(state.molecules, this.prevMolecules);
    const nadhNadRatio = computeNadhNadRatio(state.molecules);

    const snapshot: MetabolicSnapshot = {
      timestamp: state.time,
      atpAdpRatio,
      osmoticPressure,
      calciumConc,
      metabolicRate,
      nadhNad: nadhNadRatio,
      membraneGrowthRate: 0, // 将在record中计算
      healthStatus: assessHealthStatus(atpAdpRatio, osmoticPressure, calciumConc, nadhNadRatio),
    };

    // 记录历史
    this.history.push(snapshot);
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }
    this.prevMolecules = new Map(state.molecules);

    return snapshot;
  }

  /**
   * 获取代谢趋势（最近N帧）
   */
  getTrend(n: number = 5): {
    atpAdp: 'rising' | 'falling' | 'stable';
    osmotic: 'rising' | 'falling' | 'stable';
    calcium: 'rising' | 'falling' | 'stable';
    metabolic: 'rising' | 'falling' | 'stable';
  } {
    const recent = this.history.slice(-n);
    if (recent.length < 2) {
      return { atpAdp: 'stable', osmotic: 'stable', calcium: 'stable', metabolic: 'stable' };
    }

    const first = recent[0];
    const last = recent[recent.length - 1];

    return {
      atpAdp: this.tend(first.atpAdpRatio, last.atpAdpRatio),
      osmotic: this.tend(first.osmoticPressure, last.osmoticPressure),
      calcium: this.tend(first.calciumConc, last.calciumConc),
      metabolic: this.tend(first.metabolicRate, last.metabolicRate),
    };
  }

  private tend(first: number, last: number): 'rising' | 'falling' | 'stable' {
    const delta = last - first;
    if (delta > 0.5) return 'rising';
    if (delta < -0.5) return 'falling';
    return 'stable';
  }

  /**
   * 检测代谢异常
   */
  detectAnomalies(): { type: string; severity: number; message: string }[] {
    const anomalies: { type: string; severity: number; message: string }[] = [];
    if (this.history.length === 0) return anomalies;

    const current = this.history[this.history.length - 1];

    // ATP/ADP异常
    if (current.atpAdpRatio < METABOLIC_THRESHOLDS.ATP_ADP_CRITICAL_LOW) {
      anomalies.push({
        type: 'ATP_DEPLETION',
        severity: 1.0,
        message: `⚠️ ATP耗竭危机！比率仅 ${current.atpAdpRatio.toFixed(2)}，需立即补充能量`,
      });
    } else if (current.atpAdpRatio < METABOLIC_THRESHOLDS.ATP_ADP_MIN) {
      anomalies.push({
        type: 'ATP_LOW',
        severity: 0.6,
        message: `⚡ ATP不足，比率 ${current.atpAdpRatio.toFixed(2)} < ${METABOLIC_THRESHOLDS.ATP_ADP_MIN}`,
      });
    }

    // 渗透压异常
    if (Math.abs(current.osmoticPressure) > METABOLIC_THRESHOLDS.OSMOTIC_PRESSURE_RANGE * 1.5) {
      anomalies.push({
        type: 'OSMOTIC_STRESS',
        severity: 0.8,
        message: `💧 渗透压失衡！ΔΠ = ${current.osmoticPressure.toFixed(1)} mOsm`,
      });
    }

    // 钙离子异常
    if (current.calciumConc > METABOLIC_THRESHOLDS.CALCIUM_RANGE.max * 1.5) {
      anomalies.push({
        type: 'CALCIUM_SURGE',
        severity: 0.9,
        message: `🧪 钙超载！[Ca²⁺] = ${current.calciumConc.toFixed(0)} nM`,
      });
    } else if (current.calciumConc < METABOLIC_THRESHOLDS.CALCIUM_RANGE.min * 0.5) {
      anomalies.push({
        type: 'CALCIUM_DEPLETION',
        severity: 0.5,
        message: `🧪 钙不足！[Ca²⁺] = ${current.calciumConc.toFixed(0)} nM`,
      });
    }

    return anomalies;
  }

  /**
   * 获取历史记录
   */
  getHistory(): MetabolicSnapshot[] {
    return [...this.history];
  }
}
