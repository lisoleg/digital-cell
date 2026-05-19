// DigitalCell.ts - 数字细胞模型
// 基于普适膜理论与形式语义框架
import { Membrane } from './Membrane';
import { BoundaryAlgebra } from './BoundaryAlgebra';
import { CellState } from '../types';

export class DigitalCell {
  membrane: Membrane;
  cytoplasm: Membrane;  // 细胞质作为内区室
  state: CellState;
  history: CellState[];
  id: string;

  constructor(id?: string) {
    this.id = id ?? `cell-${Date.now()}`;
    this.membrane = new Membrane('plasma-membrane', { area: 100 });
    this.cytoplasm = new Membrane('cytoplasm', { area: 80 });
    this.membrane.addChild(this.cytoplasm);

    this.state = {
      molecules: new Map([
        ['glucose', 100],
        ['ATP', 50],
        ['ADP', 10],
        ['pyruvate', 0],
        ['oxygen', 200],
        ['NADH', 0],
        ['NAD', 50],  // 复合体理学增强
      ]),
      energy: 50,
      membranePotential: -70,
      time: 0,
    };

    // 初始化膜能量场 E（普适膜五元组）
    this.membrane.energy = this.state.energy * 0.5;

    this.history = [{ ...this.state, molecules: new Map(this.state.molecules) }];
  }

  // 代谢：简化的糖酵解 (Glycolysis)
  glycolysis(): void {
    const glucose = this.state.molecules.get('glucose') ?? 0;
    const atp = this.state.molecules.get('ATP') ?? 0;

    if (glucose >= 1 && atp >= 2) {
      this.state.molecules.set('glucose', glucose - 1);
      this.state.molecules.set('pyruvate', (this.state.molecules.get('pyruvate') ?? 0) + 2);
      this.state.molecules.set('ATP', atp - 2);
      this.state.molecules.set('ADP', (this.state.molecules.get('ADP') ?? 0) + 2);
      this.state.energy += 10;
    }
  }

  // 氧化磷酸化（简化）
  oxidativePhosphorylation(): void {
    const pyruvate = this.state.molecules.get('pyruvate') ?? 0;
    const adp = this.state.molecules.get('ADP') ?? 0;
    const oxygen = this.state.molecules.get('oxygen') ?? 0;

    if (pyruvate >= 1 && adp >= 1 && oxygen >= 6) {
      this.state.molecules.set('pyruvate', pyruvate - 1);
      this.state.molecules.set('ADP', adp - 1);
      this.state.molecules.set('ATP', (this.state.molecules.get('ATP') ?? 0) + 36);
      this.state.molecules.set('oxygen', oxygen - 6);
      this.state.energy += 50;
    }
  }

  // 直接添加ATP（简化能量生成）
  generateATP(amount: number = 10): void {
    this.state.molecules.set('ATP', (this.state.molecules.get('ATP') ?? 0) + amount);
    this.state.energy += amount * 0.5;
  }

  // 膜生长（光耦合或营养驱动）
  growMembrane(energy: number): void {
    BoundaryAlgebra.lightInducedGrowth(this, energy);
  }

  // 添加分子
  addMolecule(name: string, count: number): void {
    this.state.molecules.set(name, (this.state.molecules.get(name) ?? 0) + count);
  }

  // 细胞分裂检查
  canDivide(): boolean {
    return (this.state.molecules.get('ATP') ?? 0) > 100 &&
           this.membrane.geometry.area > 200 &&
           this.state.energy > 80;
  }

  // 细胞分裂
  divide(): DigitalCell | null {
    if (!this.canDivide()) {
      return null;
    }

    const daughter = new DigitalCell();

    // 分配物质（50/50分裂）
    this.state.molecules.forEach((count, key) => {
      const half = Math.floor(count / 2);
      daughter.state.molecules.set(key, half);
      this.state.molecules.set(key, count - half);
    });

    // 分裂消耗能量
    this.state.energy = Math.floor(this.state.energy / 2);
    daughter.state.energy = this.state.energy;

    // 膜面积分裂
    this.membrane.geometry.area /= 2;
    daughter.membrane.geometry.area = this.membrane.geometry.area;

    return daughter;
  }

  // 记录历史状态
  recordState(): void {
    this.history.push({
      ...this.state,
      molecules: new Map(this.state.molecules),
    });

    // 限制历史长度
    if (this.history.length > 1000) {
      this.history.shift();
    }
  }

  // 获取状态快照
  getSnapshot(): CellState {
    return {
      ...this.state,
      molecules: new Map(this.state.molecules),
    };
  }

  // toString 用于调试
  toString(): string {
    return `DigitalCell[${this.id}, time=${this.state.time}, energy=${this.state.energy}, ATP=${this.state.molecules.get('ATP')}]`;
  }
}
