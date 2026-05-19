// PansystemsOperators.ts - 泛系算子 ⊗⊙⇝ 实现
// 源自《膜作为自我之源》泛系算子定义
// ⊗: 广义乘积（重组/耦合）
// ⊙: 广义和（叠加/融合）
// ⇝: 涌现（从无序到有序的相变）
import { CellState } from '../types';

/**
 * 泛系算子：广义乘积 ⊗
 * 将两个子系统重组/耦合，产生新的复合结构
 * 对应生物中的：蛋白质折叠、膜融合、复合体组装
 */
export interface PansystemsProduct {
  result: Map<string, number>;
  couplingStrength: number;   // 耦合强度 ∈ [0, 1]
  infoEntropy: number;       // 信息熵增量
}

export function pansystemsProduct(
  left: Map<string, number>,
  right: Map<string, number>,
  couplingRate: number = 0.5
): PansystemsProduct {
  const result = new Map<string, number>();
  let couplingStrength = 0;
  let totalEntropy = 0;

  // 合并所有分子种类
  const allKeys = new Set([...left.keys(), ...right.keys()]);
  allKeys.forEach(key => {
    const l = left.get(key) ?? 0;
    const r = right.get(key) ?? 0;
    // 泛系乘积：非线性耦合
    const combined = couplingRate * Math.min(l, r) + (1 - couplingRate) * (l + r) / 2;
    result.set(key, combined);
  });

  // 耦合强度 = 共用分子数量 / 总分子种类
  const sharedKeys = [...left.keys()].filter(k => right.has(k));
  couplingStrength = allKeys.size > 0 ? sharedKeys.length / allKeys.size : 0;

  // 信息熵：H = -Σ p_i log p_i
  const total = [...result.values()].reduce((s, v) => s + v, 0);
  if (total > 0) {
    [...result.values()].forEach(v => {
      const p = v / total;
      if (p > 0) totalEntropy -= p * Math.log2(p);
    });
  }

  return { result, couplingStrength, infoEntropy: totalEntropy };
}

/**
 * 泛系算子：广义和 ⊙
 * 将两个子系统叠加/融合，保持各自的独立性
 * 对应生物中的：代谢池合并、信号叠加
 */
export interface PansystemsSum {
  result: Map<string, number>;
  independence: number;     // 独立性 ∈ [0, 1]
  synergyIndex: number;     // 协同指数
}

export function pansystemsSum(
  left: Map<string, number>,
  right: Map<string, number>
): PansystemsSum {
  const result = new Map<string, number>();

  // 所有分子相加
  const allKeys = new Set([...left.keys(), ...right.keys()]);
  allKeys.forEach(key => {
    const l = left.get(key) ?? 0;
    const r = right.get(key) ?? 0;
    result.set(key, l + r);
  });

  // 独立性：不相交种类越多，独立性越高
  const sharedKeys = [...left.keys()].filter(k => right.has(k));
  const unionSize = allKeys.size;
  const independence = unionSize > 0 ? 1 - (sharedKeys.length / unionSize) : 1;

  // 协同指数：总和 / 乘积之和
  let sumTotal = 0, prodTotal = 0;
  allKeys.forEach(key => {
    const l = left.get(key) ?? 0;
    const r = right.get(key) ?? 0;
    sumTotal += l + r;
    prodTotal += l * r;
  });
  const synergyIndex = sumTotal > 0 ? prodTotal / (sumTotal * sumTotal) : 0;

  return { result, independence, synergyIndex };
}

/**
 * 涌现算子 ⇝
 * 当系统能量/物质达到临界条件时，从状态A涌现出新的有序状态C
 * 对应生物中的：相变、自组织、生命起源
 */
export interface EmergenceEvent {
  occurred: boolean;
  from: 'A' | 'B';
  to: 'emergent';
  emergentMolecules: Map<string, number>;
  energyRequired: number;
  criticalCondition: 'energy_threshold' | 'concentration_threshold' | 'topology_critical';
  emergenceStrength: number; // 涌现强度 ∈ [0, 1]
}

export function emergenceOperator(
  stateA: CellState,
  stateB: CellState | null,
  energyThreshold: number = 50.0,
  concentrationThreshold: number = 20.0
): EmergenceEvent {
  // 计算态A的总分子浓度
  const concA = [...stateA.molecules.values()].reduce((s, v) => s + v, 0);
  const energyA = stateA.energy;

  // 计算态B（如果存在）的总分子浓度
  const concB = stateB
    ? [...stateB.molecules.values()].reduce((s, v) => s + v, 0)
    : 0;

  // 涌现条件1：能量临界
  const energyCritical = energyA >= energyThreshold;

  // 涌现条件2：浓度临界
  const concentrationCritical = concA >= concentrationThreshold;

  // 涌现条件3：拓扑临界（两态相互作用）
  const topologyCritical = stateB !== null && concB > 0;

  const emergent = energyCritical || concentrationCritical || topologyCritical;

  if (!emergent) {
    return {
      occurred: false,
      from: 'A',
      to: 'emergent',
      emergentMolecules: new Map(),
      energyRequired: energyThreshold - energyA,
      criticalCondition: 'energy_threshold',
      emergenceStrength: 0,
    };
  }

  // 涌现发生：从A涌现出新结构（模拟）
  const emergentMolecules = new Map<string, number>();
  // 涌现新分子：基于原有分子非线性组合
  stateA.molecules.forEach((count, name) => {
    if (count > 5) {
      emergentMolecules.set(`${name}_complex`, Math.floor(count * 0.2));
    }
  });

  // 涌现强度 = min(1, 实际临界数 / 阈值)
  const energyRatio = Math.min(1, energyA / energyThreshold);
  const concRatio = Math.min(1, concA / concentrationThreshold);
  const topoBonus = topologyCritical ? 0.2 : 0;
  const emergenceStrength = Math.min(1, energyRatio * 0.5 + concRatio * 0.5 + topoBonus);

  return {
    occurred: true,
    from: stateB ? 'A' : 'A',
    to: 'emergent',
    emergentMolecules,
    energyRequired: 0,
    criticalCondition: energyCritical
      ? 'energy_threshold'
      : concentrationCritical
      ? 'concentration_threshold'
      : 'topology_critical',
    emergenceStrength,
  };
}

/**
 * 统一泛系算子：applyPansystems
 * 根据 opType 选择 ⊗ ⊙ ⇝ 并执行
 */
export type PansystemsOpType = 'product' | 'sum' | 'emergence';

export function applyPansystems(
  opType: PansystemsOpType,
  left: CellState,
  right: CellState | null = null,
  options?: { couplingRate?: number; energyThreshold?: number; concentrationThreshold?: number }
): { state: CellState; meta: Record<string, number> } {
  switch (opType) {
    case 'product': {
      const product = pansystemsProduct(left.molecules, right?.molecules ?? left.molecules, options?.couplingRate ?? 0.5);
      const energy = left.energy * (right ? 0.9 : 1.0);
      return {
        state: { molecules: product.result, energy, membranePotential: left.membranePotential, time: left.time + 1 },
        meta: { couplingStrength: product.couplingStrength, infoEntropy: product.infoEntropy },
      };
    }
    case 'sum': {
      const sum = pansystemsSum(left.molecules, right?.molecules ?? left.molecules);
      const energy = left.energy + (right?.energy ?? 0);
      return {
        state: { molecules: sum.result, energy, membranePotential: left.membranePotential, time: left.time + 1 },
        meta: { independence: sum.independence, synergyIndex: sum.synergyIndex },
      };
    }
    case 'emergence': {
      const event = emergenceOperator(
        left,
        right ?? null,
        options?.energyThreshold ?? 50.0,
        options?.concentrationThreshold ?? 20.0
      );
      const resultMolecules = new Map(left.molecules);
      event.emergentMolecules.forEach((count, name) => {
        resultMolecules.set(name, (resultMolecules.get(name) ?? 0) + count);
      });
      return {
        state: { molecules: resultMolecules, energy: left.energy, membranePotential: left.membranePotential, time: left.time + 1 },
        meta: {
          emergenceStrength: event.emergenceStrength,
          energyRequired: event.energyRequired,
          emergent: event.occurred ? 1 : 0,
        },
      };
    }
  }
}
