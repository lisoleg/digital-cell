// TopologyInvariant.ts - 拓扑不变量计算（高见远视角 / HTD 全息拓扑动力学）
// 计算膜结构的贝蒂数、欧拉示性数、亏格与稳定性指数
import { Membrane } from './Membrane';

export interface TopologyInvariant {
  // 贝蒂数（扁平结构，便于直接访问）
  b0: number; // 连通分量数
  b1: number; // 环数
  b2: number; // 腔室数
  // 派生量
  eulerCharacteristic: number; // χ = β₀ - β₁ + β₂
  genus: number;               // 亏格
  stability: number;           // 稳定性指数 0-1
}

// 收集某个膜及其所有后代（DFS 展平）
export function collectAllMembranes(root: Membrane): Membrane[] {
  const result: Membrane[] = [];
  const stack: Membrane[] = [root];
  while (stack.length > 0) {
    const m = stack.pop()!;
    result.push(m);
    for (const child of m.children) {
      stack.push(child);
    }
  }
  return result;
}

// β₀：顶层连通膜数（此处取传入列表的顶层数量）
function countConnectedComponents(membranes: Membrane[]): number {
  return Math.max(1, membranes.length);
}

// β₁：环数（子区室总数 — 嵌套层级引入的循环秩）
function calculateCyclicRank(membranes: Membrane[]): number {
  return membranes.reduce((sum, m) => sum + m.children.length, 0);
}

// β₂：叶节点数（最深层无子区室的腔室）
function countInnerCompartments(membranes: Membrane[]): number {
  return membranes.filter(m => m.children.length === 0).length;
}

// 稳定性指数（结构越复杂越不稳定）
function calculateStability(b0: number, b1: number, b2: number): number {
  const complexity = b0 + b1 * 2 + b2;
  return parseFloat(Math.exp(-complexity * 0.05).toFixed(4));
}

// 计算膜结构的拓扑不变量
// membranes 应为展平后的所有膜节点（使用 collectAllMembranes 获取）
export function computeTopologyInvariant(membranes: Membrane[]): TopologyInvariant {
  const b0 = countConnectedComponents(membranes);
  const b1 = calculateCyclicRank(membranes);
  const b2 = countInnerCompartments(membranes);
  const eulerCharacteristic = b0 - b1 + b2;
  const genus = Math.max(0, 1 - eulerCharacteristic / 2);
  const stability = calculateStability(b0, b1, b2);

  return { b0, b1, b2, eulerCharacteristic, genus, stability };
}
