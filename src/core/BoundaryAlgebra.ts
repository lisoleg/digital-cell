// BoundaryAlgebra.ts - 边界操作代数实现
// 实现 △₁ (Division), △₂ (Coupling), △₃ (Transport), △₄ (Meta-rule)
// 新增 △op 统一算子（static unified(deltaType, ...params)）
import { Membrane } from './Membrane';
import { DigitalCell } from './DigitalCell';
import { Condition, MetaRule, Flux } from '../types';

export type DeltaOperatorType = '△₁' | '△₂' | '△₃' | '△₄';

export interface UnifiedDeltaResult {
  operator: DeltaOperatorType;
  success: boolean;
  message: string;
  data?: Record<string, number>;
}

export class BoundaryAlgebra {
  // ===== △op 统一算子 =====
  // 统一形式语义：输入类型标识，自动选择对应操作并执行
  static unified(deltaType: string, ...params: unknown[]): UnifiedDeltaResult {
    switch (deltaType) {
      case '△₁':
      case 'divide':
      case 'Division': {
        const [cell, condition] = params as [DigitalCell, Condition];
        const result = this.divide(cell, condition);
        if (!result) return { operator: '△₁', success: false, message: '分裂条件未满足' };
        return {
          operator: '△₁',
          success: true,
          message: `△₁分裂成功：内外膜面积各 ${result.inner.geometry.area.toFixed(1)} / ${result.outer.geometry.area.toFixed(1)}`,
          data: {
            innerArea: result.inner.geometry.area,
            outerArea: result.outer.geometry.area,
          },
        };
      }
      case '△₂':
      case 'couple':
      case 'Coupling': {
        const [source, target, flux] = params as [Membrane, Membrane, Flux];
        const ok = this.couple(source, target, flux);
        return {
          operator: '△₂',
          success: ok,
          message: ok
            ? `△₂耦合成功：${flux.substance} × ${flux.amount} 从 ${source.id} → ${target.id}`
            : `△₂耦合失败：${flux.substance} 不足`,
          data: { amount: flux.amount, energyTransfer: flux.amount * 0.1 },
        };
      }
      case '△₃':
      case 'transport':
      case 'Transport': {
        const [membrane, substance, amount, direction] = params as [Membrane, string, number, 'in' | 'out'];
        const ok = this.transport(membrane, substance, amount, direction);
        return {
          operator: '△₃',
          success: ok,
          message: ok
            ? `△₃传输成功：${substance} ${direction === 'in' ? '↑内' : '↓外'} × ${amount}`
            : `△₃传输失败：${substance} ${direction === 'out' ? '不足' : '参数错误'}`,
          data: { amount, directionVal: direction === 'in' ? 1 : -1 },
        };
      }
      case '△₄':
      case 'meta':
      case 'MetaRule': {
        const [cell, rule] = params as [DigitalCell, MetaRule];
        this.metaRule(cell, rule);
        return {
          operator: '△₄',
          success: true,
          message: '△₄元规则应用成功',
          data: {},
        };
      }
      default:
        return { operator: '△₁', success: false, message: `未知算子类型: ${deltaType}` };
    }
  }

  // △₁: 分界操作 (Division)
  // 定义内外之分，创建新的边界
  static divide(cell: DigitalCell, condition: Condition): { inner: Membrane; outer: Membrane } | null {
    if (!condition(cell)) {
      return null;
    }

    const inner = new Membrane(`inner-${Date.now()}`, {
      area: cell.membrane.geometry.area * 0.5,
      curvature: cell.membrane.geometry.curvature + 0.1,
    });

    const outer = new Membrane(`outer-${Date.now()}`, {
      area: cell.membrane.geometry.area * 0.5,
      tension: cell.membrane.geometry.tension * 1.1,
    });

    // 分配对象到内外膜
    cell.membrane.objects.forEach((count: number, name: string) => {
      inner.addObject(name, Math.floor(count * 0.6));
      outer.addObject(name, Math.floor(count * 0.4));
    });

    return { inner, outer };
  }

  // △₂: 耦合操作 (Coupling)
  // 物质/能量/信息跨膜耦合
  static couple(source: Membrane, target: Membrane, flux: Flux): boolean {
    const fromCount = source.objects.get(flux.substance) ?? 0;

    if (fromCount < flux.amount) {
      return false; // 物质不足
    }

    // 从源膜移除
    source.objects.set(flux.substance, fromCount - flux.amount);

    // 添加到目标膜
    target.objects.set(
      flux.substance,
      (target.objects.get(flux.substance) ?? 0) + flux.amount
    );

    // 耦合伴随能量传递
    const energyTransfer = flux.amount * 0.1;
    source.potential -= energyTransfer;
    target.potential += energyTransfer;

    return true;
  }

  // △₃: 传输操作 (Transport)
  // 物质输运（简单版本）
  static transport(membrane: Membrane, substance: string, amount: number, direction: 'in' | 'out'): boolean {
    const current = membrane.objects.get(substance) ?? 0;

    if (direction === 'out' && current < amount) {
      return false; // 物质不足
    }

    if (direction === 'in') {
      membrane.objects.set(substance, current + amount);
    } else {
      membrane.objects.set(substance, current - amount);
    }

    return true;
  }

  // △₄: 元规则操作 (Meta-rule)
  // 膜的生长、分裂、自适应
  static metaRule(cell: DigitalCell, rule: MetaRule): void {
    rule(cell);
  }

  // 膜生长规则：光耦合生长
  static lightInducedGrowth(cell: DigitalCell, lightIntensity: number): void {
    const growth = lightIntensity * 0.5;
    cell.membrane.grow(growth);
    cell.state.energy += lightIntensity * 0.2;
  }

  // 膜分裂规则：当条件满足时分裂
  static divisionRule(cell: DigitalCell): DigitalCell | null {
    if (cell.canDivide()) {
      return cell.divide();
    }
    return null;
  }

  // 自适应规则：根据环境调整膜属性
  static adapt(cell: DigitalCell, envFactor: number): void {
    cell.membrane.geometry.tension *= (1 + envFactor * 0.01);
    cell.membrane.potential += envFactor * 0.5;
  }
}
