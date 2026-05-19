// RuleEfficacy.ts - 规则效能评估（太乙预言机视角）
// 统计每条反应规则的触发次数、平均影响度、弱值与综合贡献度
import { ReactionRule, AppliedRule } from '../types';

export interface RuleEfficacy {
  ruleId: string;
  ruleName: string;        // 可读名称（驼峰转 Title Case）
  triggerCount: number;
  avgImpact: number;       // 平均影响度
  weakValue: number;       // 弱值 = avgImpact / triggerCount
  contributionScore: number; // 综合贡献度
  relativeEfficacy: number;  // 相对效能（0-1，相对于最高贡献度归一化）
}

// 简单均值
function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((s, v) => s + v, 0) / values.length;
}

// 根据规则结构估算每次触发的影响度（产物数 - 反应物数 + 速率）
function estimateImpact(rule: ReactionRule): number {
  return (rule.products.length - rule.reactants.length) * rule.rate + rule.rate;
}

// 将 kebab-case 转为 Title Case
function toTitleCase(id: string): string {
  return id.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

// 计算所有规则的效能指标
export function computeRuleEfficacy(
  rules: ReactionRule[],
  appliedHistory: AppliedRule[][]
): RuleEfficacy[] {
  // 展平历史记录
  const allEvents: AppliedRule[] = appliedHistory.flat();

  const raw = rules.map(rule => {
    const events = allEvents.filter(e => e.rule.id === rule.id);
    const impacts = events.map(() => estimateImpact(rule));
    const avg = mean(impacts);
    const triggerCount = events.length;

    return {
      ruleId: rule.id,
      ruleName: toTitleCase(rule.id),
      triggerCount,
      avgImpact: avg,
      weakValue: triggerCount > 0 ? avg / triggerCount : 0,
      contributionScore: triggerCount * avg,
      relativeEfficacy: 0,  // 待归一化
    };
  });

  // 归一化 relativeEfficacy
  const maxScore = Math.max(...raw.map(r => r.contributionScore), 1);
  for (const r of raw) {
    r.relativeEfficacy = r.contributionScore / maxScore;
  }

  // 按贡献度降序排列
  return raw.sort((a, b) => b.contributionScore - a.contributionScore);
}
