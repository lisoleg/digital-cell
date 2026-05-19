// Membrane.ts - 普适边界 △ 的形式化实现
// 基于《边界操作代数与普适膜》理论
// 普适膜五元组 M=(S,C,μ,R,E)
import { MembraneInterface, GeometryTensor, ReactionRule, UniversalMembraneTuple } from '../types';

export class Membrane implements MembraneInterface {
  id: string;
  objects: Map<string, number>;
  rules: ReactionRule[];
  children: Membrane[];
  geometry: GeometryTensor;
  potential: number;
  energy: number;  // 膜能量场 E

  constructor(id: string, geometry?: Partial<GeometryTensor>) {
    this.id = id;
    this.objects = new Map();
    this.rules = [];
    this.children = [];
    this.geometry = {
      metric: geometry?.metric ?? 1.0,
      curvature: geometry?.curvature ?? 0.0,
      tension: geometry?.tension ?? 1.0,
      area: geometry?.area ?? 100.0,
    };
    this.potential = -70.0; // mV, 典型细胞膜电位
    this.energy = 0.0;       // 膜能量场，初始为0
  }

  // 添加对象到膜
  addObject(name: string, count: number): void {
    this.objects.set(name, (this.objects.get(name) ?? 0) + count);
  }

  // 获取对象数量
  getObjectCount(name: string): number {
    return this.objects.get(name) ?? 0;
  }

  // 添加反应规则
  addRule(rule: ReactionRule): void {
    this.rules.push(rule);
  }

  // 添加子区室
  addChild(membrane: Membrane): void {
    this.children.push(membrane);
  }

  // 移除子区室
  removeChild(id: string): void {
    this.children = this.children.filter(m => m.id !== id);
  }

  // 获取子区室
  getChild(id: string): Membrane | undefined {
    return this.children.find(m => m.id === id);
  }

  // 更新几何属性
  updateGeometry(updates: Partial<GeometryTensor>): void {
    Object.assign(this.geometry, updates);
  }

  // 膜生长（面积增加）
  grow(deltaArea: number): void {
    this.geometry.area += deltaArea;
    this.potential += deltaArea * 0.01; // 生长伴随电位微小变化
  }

  // 膜收缩
  shrink(deltaArea: number): void {
    this.geometry.area = Math.max(10, this.geometry.area - deltaArea);
  }

  // 获取普适膜五元组 M=(S,C,μ,R,E)
  getUniversalMembraneTuple(): UniversalMembraneTuple {
    const S = this.objects.size; // 对象种类数
    const C = this.children.length; // 子区室数
    const mu = this.geometry.curvature * this.geometry.metric; // 度量 μ
    const R = this.rules.length; // 规则数
    const E = this.energy; // 能量场 E
    return { S, C, mu, R, E };
  }

  // 计算膜生长率 g_t（临界条件 g_t > 0.5 触发分裂）
  getGrowthRate(deltaArea: number, deltaEnergy: number): number {
    if (this.geometry.area === 0) return 0;
    const areaGrowth = deltaArea / this.geometry.area;
    const energyGrowth = Math.abs(deltaEnergy) / (Math.abs(this.energy) + 1);
    return (areaGrowth + energyGrowth) / 2;
  }

  // 更新膜能量场
  updateEnergy(delta: number): void {
    this.energy += delta;
  }

  // toString 用于调试
  toString(): string {
    return `Membrane[${this.id}, area=${this.geometry.area.toFixed(1)}, potential=${this.potential.toFixed(1)}mV]`;
  }
}
