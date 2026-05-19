// PhaseDetector.ts - 相变检测（现象视界）
// 检测细胞状态快照序列中的突变事件
// 增强：能量梯度临界检测 |ΔE|>E_c
import { CellState, EnergyGradient, PhaseCriticalEvent } from '../types';

export interface PhaseTransition {
  detected: boolean;
  type: 'growth' | 'division' | 'collapse' | 'oscillation' | 'stable';
  intensity: number; // 0-1
  frameNumber: number;
  critical?: PhaseCriticalEvent; // 临界事件（新增）
}

// 相变临界阈值
export const PHASE_CRITICAL_THRESHOLD = {
  E_C: 30.0,          // 能量临界值 E_c
  GRADIENT_MIN: 0.1,  // 最小梯度检测阈值
  HISTORY_WINDOW: 5,   // 历史窗口大小
};

// 计算数值方差
function variance(values: number[]): number {
  if (values.length === 0) return 0;
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  return values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length;
}

/**
 * 计算能量梯度 ΔE
 * ΔE = |E_curr - E_prev| - baseline_drift
 */
export function computeEnergyGradient(history: CellState[]): EnergyGradient {
  if (history.length < 2) {
    return { value: 0, critical: false, direction: 'stable', magnitude: 0 };
  }
  const recent = history.slice(-3); // 窗口3
  const E_curr = recent[recent.length - 1].energy;
  const E_prev = recent[0].energy;
  const deltaE = E_curr - E_prev;

  // 方向判断
  let direction: EnergyGradient['direction'] = 'stable';
  if (deltaE > PHASE_CRITICAL_THRESHOLD.GRADIENT_MIN) direction = 'increasing';
  else if (deltaE < -PHASE_CRITICAL_THRESHOLD.GRADIENT_MIN) direction = 'decreasing';

  // 梯度幅值（考虑二阶导）
  const secondDerivative = recent.length >= 3
    ? (recent[2].energy - 2 * recent[1].energy + recent[0].energy)
    : 0;
  const magnitude = Math.sqrt(deltaE * deltaE + secondDerivative * secondDerivative);

  return {
    value: deltaE,
    critical: Math.abs(deltaE) > PHASE_CRITICAL_THRESHOLD.E_C,
    direction,
    magnitude,
  };
}

/**
 * 检测相变临界事件
 */
export function detectPhaseCritical(history: CellState[]): PhaseCriticalEvent {
  const gradient = computeEnergyGradient(history);
  const E_c = PHASE_CRITICAL_THRESHOLD.E_C;

  let type: PhaseCriticalEvent['type'] = 'subcritical';
  let probability = 0;

  if (gradient.critical) {
    type = gradient.magnitude > E_c * 2 ? 'supercritical' : 'critical';
    // 普适临界概率 P = min(1, |ΔE| / E_c)
    probability = Math.min(1, Math.abs(gradient.value) / E_c);
  }

  return {
    detected: gradient.critical,
    type,
    energyGradient: gradient,
    transitionProbability: probability,
    timestamp: history.length > 0 ? history[history.length - 1].time : 0,
  };
}

// 计算相邻 CellState 的变化量
function cellStateChange(prev: CellState, curr: CellState): number {
  const energyDelta = Math.abs(curr.energy - prev.energy) / 100;
  const atpPrev = prev.molecules.get('ATP') ?? 0;
  const atpCurr = curr.molecules.get('ATP') ?? 0;
  const atpDelta = Math.abs(atpCurr - atpPrev) / 200;
  return energyDelta + atpDelta;
}

// 分类相变类型（基于 CellState 历史）
function classifyCellHistory(history: CellState[]): PhaseTransition['type'] {
  if (history.length < 2) return 'stable';
  const first = history[0];
  const last = history[history.length - 1];
  const energyTrend = last.energy - first.energy;
  const atpFirst = first.molecules.get('ATP') ?? 0;
  const atpLast = last.molecules.get('ATP') ?? 0;

  const energies = history.map(s => s.energy);
  const diffs = energies.slice(1).map((e, i) => e - energies[i]);
  const signs = diffs.map(d => Math.sign(d));
  const hasOscillation = signs.some((s, i) => i > 0 && s !== 0 && s !== signs[i - 1]);
  if (hasOscillation) return 'oscillation';

  if (energyTrend < -15 && atpLast < atpFirst) return 'collapse';
  if (atpLast > atpFirst + 30) return 'division';
  if (energyTrend > 10) return 'growth';
  return 'stable';
}

// 函数式 API（Simulator 使用）
export function detectPhaseTransition(
  history: CellState[],
  threshold: number = 0.3
): PhaseTransition {
  if (history.length < 3) {
    return {
      detected: false,
      type: 'stable',
      intensity: 0,
      frameNumber: history.length > 0 ? history[history.length - 1].time : 0,
    };
  }

  const recent = history.slice(-PHASE_CRITICAL_THRESHOLD.HISTORY_WINDOW);
  const changes: number[] = [];
  for (let i = 1; i < recent.length; i++) {
    changes.push(cellStateChange(recent[i - 1], recent[i]));
  }

  const v = variance(changes);
  // 动态阈值调整：对 CellState 变化量的实际范围更敏感
  const effectiveThreshold = threshold * threshold * 0.01;

  // 能量梯度临界检测（|ΔE|>E_c）
  const critical = detectPhaseCritical(history);

  const detected = v > effectiveThreshold || critical.detected;
  const intensity = detected
    ? Math.min(1, Math.sqrt(v) / (threshold * 0.1) * 0.6 + critical.transitionProbability * 0.4)
    : 0;

  return {
    detected,
    type: classifyCellHistory(recent),
    intensity,
    frameNumber: recent[recent.length - 1].time,
    critical, // 附加临界信息
  };
}
