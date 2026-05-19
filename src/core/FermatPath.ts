// FermatPath.ts - 费马路径记录（刘原理视角）
// 追踪最小作用量路径，记录每帧快照与总作用量
// EDSL七元组代价: S=∫(EDSL·dt+γ·dA)
// EDSL = {d, t, L, E_m, E_γ, C, P}
import { CellState } from '../types';

export interface FrameSnapshot {
  frame: number;
  action: number;
  molecules: Map<string, number>;
  energy: number;
  membraneArea: number;
  // EDSL七元组
  edslTuple?: EDSLTuple;
}

export interface EDSLTuple {
  d: number;    // 距离/位移 (displacement)
  t: number;    // 时间/延迟 (time/delay)
  L: number;    // 负载/质量 (load/mass)
  E_m: number;  // 代谢能代价 (metabolic energy)
  E_γ: number;  // 表面张力能代价 (surface tension energy)
  C: number;    // 复杂度代价 (complexity cost)
  P: number;    // 概率权重 (probability weight)
  total: number; // 总EDSL代价
}

export interface FermatPath {
  frames: FrameSnapshot[];
  totalAction: number;
  optimal: boolean;
  edslSum?: EDSLTuple; // 累计EDSL
}

export type ActionTrend = 'decreasing' | 'increasing' | 'stable';

// 分子能量成本映射（简化模型）
const MOLECULE_COST: Record<string, number> = {
  ATP: 2.0,
  glucose: 1.5,
  oxygen: 0.5,
  pyruvate: 1.0,
  ADP: 0.3,
  NADH: 1.8,
};

const ENERGY_COST_DEFAULT = 0.1;
const COMPLEXITY_COST_RATE = 0.05;

// 计算EDSL七元组
export function computeEDSLTuple(
  state: CellState,
  membraneArea: number,
  prevState?: CellState
): EDSLTuple {
  const prevArea = prevState ? membraneArea : 0;
  const areaDelta = Math.abs(membraneArea - prevArea);

  // d: 总分子位移 ≈ Σ|molecule_delta|
  let d = 0;
  if (prevState) {
    prevState.molecules.forEach((prevCount, name) => {
      const currCount = state.molecules.get(name) ?? 0;
      d += Math.abs(currCount - prevCount);
    });
    state.molecules.forEach((currCount, name) => {
      if (!prevState.molecules.has(name)) d += currCount;
    });
  } else {
    state.molecules.forEach(count => { d += count; });
  }

  // t: 时间步
  const t = state.time;

  // L: 负载 = 总分子质量
  let L = 0;
  const MASS_MAP: Record<string, number> = { ATP: 507, glucose: 180, oxygen: 32, pyruvate: 88, ADP: 427, NADH: 663 };
  state.molecules.forEach((count, name) => { L += count * (MASS_MAP[name] ?? 100); });
  L = L / 1000; // 归一化

  // E_m: 代谢能代价 = ATP消耗 + 葡萄糖代谢
  const atp = state.molecules.get('ATP') ?? 0;
  const glucose = state.molecules.get('glucose') ?? 0;
  const E_m = atp * 2.0 + glucose * 1.5;

  // E_γ: 表面张力能 = γ × ΔA
  const gamma = 0.01; // 表面张力系数
  const E_γ = gamma * areaDelta;

  // C: 复杂度代价 = 种类数 × 平均浓度
  const species = state.molecules.size;
  const avgConc = state.molecules.size > 0
    ? [...state.molecules.values()].reduce((s, v) => s + v, 0) / state.molecules.size
    : 0;
  const C = species * avgConc * COMPLEXITY_COST_RATE;

  // P: 概率权重 = e^(-S/k)，S为熵
  const totalMol = [...state.molecules.values()].reduce((s, v) => s + v, 0);
  let entropy = 0;
  if (totalMol > 0) {
    [...state.molecules.values()].forEach(count => {
      const p = count / totalMol;
      if (p > 0) entropy -= p * Math.log2(p);
    });
  }
  const P = Math.exp(-entropy / 10);

  const total = d * 0.1 + t * 0.01 + L * 0.5 + E_m + E_γ + C * 0.1 - Math.log(P + 0.01);

  return { d, t, L, E_m, E_γ, C, P, total };
}

// 计算单帧的作用量（EDSL增强版）
export function computeFrameAction(state: CellState, membraneArea: number = 0): number {
  const edsl = computeEDSLTuple(state, membraneArea);
  // 总作用量 = EDSL总代价 + 原有分子代价 + 能量代价 + 膜面积代价
  let action = edsl.total;
  state.molecules.forEach((count, name) => {
    const cost = MOLECULE_COST[name] ?? ENERGY_COST_DEFAULT;
    action += count * cost * 0.01; // 降权避免双重计
  });
  action += state.energy * 0.1;
  return action;
}

export class FermatPathRecorder {
  private history: FrameSnapshot[] = [];
  private readonly maxHistory: number;
  private prevMolecules: Map<string, number> = new Map();

  constructor(maxHistory: number = 200) {
    this.maxHistory = maxHistory;
  }

  record(state: CellState, membraneArea: number = 0): void {
    const action = computeFrameAction(state, membraneArea);
    const edsl = computeEDSLTuple(state, membraneArea, {
      molecules: this.prevMolecules,
      energy: 0,
      membranePotential: 0,
      time: state.time - 1,
    } as CellState);
    const snapshot: FrameSnapshot = {
      frame: state.time,
      action,
      molecules: new Map(state.molecules),
      energy: state.energy,
      membraneArea,
      edslTuple: edsl,
    };
    this.history.push(snapshot);
    this.prevMolecules = new Map(state.molecules);
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }
  }

  getPath(): FermatPath {
    const frames = [...this.history];
    const totalAction = frames.reduce((s, f) => s + f.action, 0);
    const trend = this.getTrend();
    // 累计EDSL
    const edslSum: EDSLTuple = {
      d: frames.reduce((s, f) => s + (f.edslTuple?.d ?? 0), 0),
      t: frames.length > 0 ? frames[frames.length - 1].frame : 0,
      L: frames.reduce((s, f) => s + (f.edslTuple?.L ?? 0), 0),
      E_m: frames.reduce((s, f) => s + (f.edslTuple?.E_m ?? 0), 0),
      E_γ: frames.reduce((s, f) => s + (f.edslTuple?.E_γ ?? 0), 0),
      C: frames.reduce((s, f) => s + (f.edslTuple?.C ?? 0), 0),
      P: frames.reduce((s, f) => s + (f.edslTuple?.P ?? 0), 0),
      total: frames.reduce((s, f) => s + (f.edslTuple?.total ?? 0), 0),
    };
    return {
      frames,
      totalAction,
      optimal: trend === 'decreasing' || trend === 'stable',
      edslSum,
    };
  }

  // 最近 N 帧的 {frame, action} 数组
  getRecentActions(n: number): { frame: number; action: number }[] {
    return this.history.slice(-n).map(f => ({ frame: f.frame, action: f.action }));
  }

  // 计算作用量趋势（基于最近 5 帧的线性回归斜率）
  getTrend(): ActionTrend {
    const recent = this.history.slice(-5);
    if (recent.length < 2) return 'stable';

    const actions = recent.map(f => f.action);
    const n = actions.length;
    const meanX = (n - 1) / 2;
    const meanY = actions.reduce((s, v) => s + v, 0) / n;
    let num = 0, den = 0;
    for (let i = 0; i < n; i++) {
      num += (i - meanX) * (actions[i] - meanY);
      den += (i - meanX) ** 2;
    }
    const slope = den > 0 ? num / den : 0;

    if (slope < -0.5) return 'decreasing';
    if (slope > 0.5) return 'increasing';
    return 'stable';
  }

  reset(): void {
    this.history = [];
  }
}
