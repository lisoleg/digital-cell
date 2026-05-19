// TaiyiOracle.ts - 太乙预言机（终局思维）
// 逆向工程：从目标终态反推当前操作建议（后选择弱值测量）
import { CellState } from '../types';
import { RuleEfficacy } from './RuleEfficacy';

export interface TargetState {
  description: string;
  minEnergy: number;
  minATP: number;
  minMembrane: number; // 目标膜面积
  minGlucose?: number;
}

export interface OracleSuggestion {
  operation: 'add_molecule' | 'boost_energy' | 'grow_membrane' | 'trigger_rule' | 'wait';
  target: string;       // 操作目标（分子名或规则 id）
  amount: number;       // 操作量
  rationale: string;    // 理由描述
  confidence: number;   // 0-1
  weakValue: number;    // 弱值 A_w
}

// 预设目标终态
export const PRESET_TARGETS: TargetState[] = [
  {
    description: '🌱 高增殖态',
    minEnergy: 80,
    minATP: 120,
    minMembrane: 250,
    minGlucose: 50,
  },
  {
    description: '⚡ 高代谢态',
    minEnergy: 60,
    minATP: 80,
    minMembrane: 150,
  },
  {
    description: '💤 低耗能态',
    minEnergy: 20,
    minATP: 30,
    minMembrane: 100,
  },
  {
    description: '✂️ 分裂准备态',
    minEnergy: 90,
    minATP: 110,
    minMembrane: 200,
    minGlucose: 30,
  },
];

export class TaiyiOracle {
  private target: TargetState | null = null;

  setTarget(target: TargetState): void {
    this.target = target;
  }

  clearTarget(): void {
    this.target = null;
  }

  getTarget(): TargetState | null {
    return this.target;
  }

  // 计算当前与目标的相似度进度（0-100）
  computeProgress(state: CellState, membraneArea: number): number {
    if (!this.target) return 0;

    const scores: number[] = [];

    // 能量进度
    scores.push(Math.min(1, state.energy / this.target.minEnergy));

    // ATP 进度
    const atp = state.molecules.get('ATP') ?? 0;
    scores.push(Math.min(1, atp / this.target.minATP));

    // 膜面积进度
    scores.push(Math.min(1, membraneArea / this.target.minMembrane));

    // 葡萄糖进度（可选）
    if (this.target.minGlucose !== undefined) {
      const glucose = state.molecules.get('glucose') ?? 0;
      scores.push(Math.min(1, glucose / this.target.minGlucose));
    }

    const avg = scores.reduce((s, v) => s + v, 0) / scores.length;
    return Math.round(avg * 100);
  }

  // 逆向工程：生成操作建议
  suggest(
    state: CellState,
    membraneArea: number,
    efficacies: RuleEfficacy[] = []
  ): OracleSuggestion[] {
    if (!this.target) return [];

    const suggestions: OracleSuggestion[] = [];
    const atp = state.molecules.get('ATP') ?? 0;
    const glucose = state.molecules.get('glucose') ?? 0;

    // 能量不足
    if (state.energy < this.target.minEnergy) {
      const gap = this.target.minEnergy - state.energy;
      const confidence = Math.min(1, gap / this.target.minEnergy);
      suggestions.push({
        operation: 'boost_energy',
        target: 'energy',
        amount: Math.ceil(gap),
        rationale: `提升能量至目标 ${this.target.minEnergy}（缺口 ${gap.toFixed(1)}）`,
        confidence,
        weakValue: confidence / (gap + 1),
      });
    }

    // ATP 不足
    if (atp < this.target.minATP) {
      const gap = this.target.minATP - atp;
      const confidence = Math.min(1, gap / this.target.minATP);
      suggestions.push({
        operation: 'add_molecule',
        target: 'ATP',
        amount: Math.ceil(gap / 2),
        rationale: `补充 ATP（缺口 ${gap}，建议添加 ${Math.ceil(gap / 2)}）`,
        confidence,
        weakValue: confidence / (gap + 1),
      });
    }

    // 膜面积不足
    if (membraneArea < this.target.minMembrane) {
      const gap = this.target.minMembrane - membraneArea;
      const confidence = Math.min(1, gap / this.target.minMembrane);
      suggestions.push({
        operation: 'grow_membrane',
        target: 'membrane',
        amount: Math.ceil(gap * 0.2),
        rationale: `扩展膜面积至 ${this.target.minMembrane.toFixed(0)}（当前 ${membraneArea.toFixed(1)}）`,
        confidence,
        weakValue: confidence / (gap + 1),
      });
    }

    // 葡萄糖不足
    if (this.target.minGlucose !== undefined && glucose < this.target.minGlucose) {
      const gap = this.target.minGlucose - glucose;
      const confidence = Math.min(1, gap / this.target.minGlucose);
      suggestions.push({
        operation: 'add_molecule',
        target: 'glucose',
        amount: Math.ceil(gap),
        rationale: `补充葡萄糖（缺口 ${gap}）`,
        confidence,
        weakValue: confidence / (gap + 1),
      });
    }

    // 基于规则弱值的触发建议
    if (efficacies.length > 0) {
      const topRule = efficacies.sort((a, b) => b.relativeEfficacy - a.relativeEfficacy)[0];
      if (topRule && topRule.triggerCount > 0) {
        suggestions.push({
          operation: 'trigger_rule',
          target: topRule.ruleId,
          amount: 1,
          rationale: `优先激活高效规则 [${topRule.ruleName}]（相对效能 ${(topRule.relativeEfficacy * 100).toFixed(1)}%）`,
          confidence: topRule.relativeEfficacy,
          weakValue: topRule.weakValue,
        });
      }
    }

    // 若无明显差距，建议等待
    if (suggestions.length === 0) {
      suggestions.push({
        operation: 'wait',
        target: 'all',
        amount: 0,
        rationale: '当前状态已接近目标，继续自然演化',
        confidence: 0.9,
        weakValue: 0.001,
      });
    }

    return suggestions.sort((a, b) => b.confidence - a.confidence);
  }
}
