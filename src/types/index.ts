// 数字细胞原型 - 核心类型定义
// 基于边界操作代数与普适膜理论

// 几何张量：描述膜的几何属性
export interface GeometryTensor {
  metric: number;        // 度规
  curvature: number;      // 曲率
  tension: number;        // 张力
  area: number;           // 面积
}

// 反应规则：P systems 风格
export interface ReactionRule {
  id: string;
  reactants: string[];    // 反应物
  products: string[];     // 产物
  rate: number;           // 反应速率
  condition?: (state: CellState) => boolean; // 可选条件
}

// 细胞状态：数字细胞的完整状态描述
export interface CellState {
  molecules: Map<string, number>;  // 分子分布
  energy: number;                   // 能量 (ATP水平)
  membranePotential: number;         // 膜电位 (mV)
  time: number;                     // 时间步
}

// 应用的规则记录
export interface AppliedRule {
  rule: ReactionRule;
  time: number;
}

// 通量：跨膜传输
export interface Flux {
  substance: string;
  amount: number;
  direction: 'in' | 'out';
}

// 条件类型
export type Condition = (cell: DigitalCell) => boolean;

// 元规则类型
export type MetaRule = (cell: DigitalCell) => void;

// 膜接口：普适边界 △ 的形式化表示
// 五元组 M=(S, C, μ, R, E)
export interface MembraneInterface {
  id: string;
  objects: Map<string, number>;      // 对象集 (Object Set)
  rules: ReactionRule[];              // 规则集 (Rule Set)
  children: MembraneInterface[];       // 子区室 (Children Structures)
  geometry: GeometryTensor;           // 几何张量 (Geometry Tensor)
  potential: number;                  // 膜电位
  energy: number;                      // 膜能量场 (Energy Field E)
}

// 反应事件（用于规则效能评估）
export interface ReactionEvent {
  ruleId: string;
  time: number;
  impact: number;
}

// 导入 DigitalCell 类型（避免循环引用，使用延迟导入）
import { DigitalCell } from '../core/DigitalCell';

// ===== 复合体理学增强类型 =====

/**
 * 能量梯度（用于相变临界检测 |ΔE|>E_c）
 */
export interface EnergyGradient {
  value: number;           // 能量梯度值 ΔE
  critical: boolean;       // 是否超过临界值 E_c
  direction: 'increasing' | 'decreasing' | 'stable';
  magnitude: number;       // 梯度幅值
}

/**
 * 普适膜五元组标签（调试/展示用）
 */
export interface UniversalMembraneTuple {
  S: number; // 对象集基数 |S|
  C: number; // 子区室数 |C|
  mu: number; // 度量 μ = curvature × metric
  R: number; // 规则数 |R|
  E: number; // 能量 E
}

/**
 * 相变临界事件
 */
export interface PhaseCriticalEvent {
  detected: boolean;
  type: 'subcritical' | 'critical' | 'supercritical';
  energyGradient: EnergyGradient;
  transitionProbability: number; // P > P_c 时发生
  timestamp: number;
}
