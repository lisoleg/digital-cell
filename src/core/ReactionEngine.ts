// ReactionEngine.ts - 反应规则引擎 (P systems 风格)
// 实现最大并行规则应用和状态转移系统
import { ReactionRule, CellState, AppliedRule } from '../types';

export class ReactionEngine {
  rules: ReactionRule[];
  appliedHistory: AppliedRule[][];

  constructor() {
    this.rules = [];
    this.appliedHistory = [];
  }

  // 添加反应规则
  addRule(rule: ReactionRule): void {
    this.rules.push(rule);
  }

  // 移除反应规则
  removeRule(id: string): void {
    this.rules = this.rules.filter(r => r.id !== id);
  }

  // 最大并行应用：一步内尽可能多触发规则
  step(state: CellState): { newState: CellState; appliedRules: AppliedRule[] } {
    const appliedRules: AppliedRule[] = [];
    const newMolecules = new Map(state.molecules);
    let energy = state.energy;
    let changed = true;

    // 多轮应用，直到没有规则可以触发（最大并行）
    let safetyCounter = 0;
    while (changed && safetyCounter < 100) {
      changed = false;
      safetyCounter++;

      for (const rule of this.rules) {
        if (this.checkCondition(rule, { ...state, molecules: newMolecules, energy })) {
          const canApply = rule.reactants.every(r => (newMolecules.get(r) ?? 0) > 0);

          if (canApply) {
            // 消耗反应物
            rule.reactants.forEach(r => {
              newMolecules.set(r, newMolecules.get(r)! - 1);
            });

            // 生成产物
            rule.products.forEach(p => {
              newMolecules.set(p, (newMolecules.get(p) ?? 0) + 1);
            });

            // 消耗能量
            if (energy >= rule.rate * 10) {
              energy -= rule.rate * 10;
            }

            appliedRules.push({ rule, time: state.time });
            changed = true;
          }
        }
      }
    }

    const newState: CellState = {
      ...state,
      molecules: newMolecules,
      energy,
      time: state.time + 1,
    };

    this.appliedHistory.push(appliedRules);
    if (this.appliedHistory.length > 100) {
      this.appliedHistory.shift();
    }

    return { newState, appliedRules };
  }

  // 检查规则条件
  private checkCondition(rule: ReactionRule, state: CellState): boolean {
    if (rule.condition) {
      return rule.condition(state);
    }
    // 默认条件：所有反应物都可用
    return rule.reactants.every(r => (state.molecules.get(r) ?? 0) > 0);
  }

  // 获取规则列表
  getRules(): ReactionRule[] {
    return [...this.rules];
  }

  // 清空历史
  clearHistory(): void {
    this.appliedHistory = [];
  }
}
