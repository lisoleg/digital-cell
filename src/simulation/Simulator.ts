// Simulator.ts - 模拟控制器（复合体理学增强版）
// 控制数字细胞的模拟运行：步进、开始、暂停、重置
// 集成：刘原理(费马路径) · 现象视界(相变检测) · 太乙预言机(弱值) · HTD(拓扑不变量)
// 新增：代谢监控(ATP/ADP) · 泛系算子(⊗⊙⇝) · 普适膜五元组 M=(S,C,μ,R,E)
import { DigitalCell } from '../core/DigitalCell';
import { ReactionEngine } from '../core/ReactionEngine';
import { FermatPathRecorder, FermatPath, EDSLTuple } from '../core/FermatPath';
import { detectPhaseTransition, PhaseTransition } from '../core/PhaseDetector';
import { computeRuleEfficacy, RuleEfficacy } from '../core/RuleEfficacy';
import { TaiyiOracle, TargetState, OracleSuggestion } from '../core/TaiyiOracle';
import { computeTopologyInvariant, collectAllMembranes, TopologyInvariant } from '../core/TopologyInvariant';
import { MetabolicMonitor, MetabolicSnapshot } from '../core/MetabolicMonitor';
import { applyPansystems } from '../core/PansystemsOperators';
import { AppliedRule, CellState } from '../types';

export class Simulator {
  cell: DigitalCell;
  engine: ReactionEngine;
  isRunning: boolean = false;
  speed: number = 1.0;
  intervalId: number | null = null;
  logs: string[] = [];

  // ── 复合体理学增强模块 ──────────────────────────────────
  fermatRecorder: FermatPathRecorder;
  oracle: TaiyiOracle;
  metabolicMonitor: MetabolicMonitor;  // 代谢监控器

  // ── 运行时缓存 ────────────────────────────────────────
  lastPhaseTransition: PhaseTransition | null = null;
  lastTopology: TopologyInvariant | null = null;
  lastEfficacy: RuleEfficacy[] = [];
  lastMetabolic: MetabolicSnapshot | null = null;
  lastEDSL: EDSLTuple | null = null;
  pansystemsMeta: Record<string, number> = {};

  /** 用于相变检测的历史（保留最近 20 步） */
  private stateHistory: CellState[] = [];

  /** 用于规则效能的历史（保留最近 50 步） */
  private appliedHistory: AppliedRule[][] = [];

  constructor() {
    this.cell = new DigitalCell();
    this.engine = new ReactionEngine();
    this.fermatRecorder = new FermatPathRecorder();
    this.oracle = new TaiyiOracle();
    this.metabolicMonitor = new MetabolicMonitor(30);
    this.setupRules();
  }

  // 设置默认反应规则
  private setupRules(): void {
    // 糖酵解
    this.engine.addRule({
      id: 'glycolysis',
      reactants: ['glucose', 'ATP', 'ATP'],
      products: ['pyruvate', 'pyruvate', 'ADP', 'ADP'],
      rate: 0.5,
      condition: (state) =>
        (state.molecules.get('glucose') ?? 0) >= 1 &&
        (state.molecules.get('ATP') ?? 0) >= 2,
    });

    // ATP 生成
    this.engine.addRule({
      id: 'atp-production',
      reactants: ['ADP', 'pyruvate'],
      products: ['ATP', 'glucose'],
      rate: 0.3,
      condition: (state) =>
        (state.molecules.get('ADP') ?? 0) >= 1 &&
        (state.molecules.get('pyruvate') ?? 0) >= 1,
    });

    // 氧化磷酸化
    this.engine.addRule({
      id: 'oxidative-phosphorylation',
      reactants: ['pyruvate', 'oxygen', 'oxygen', 'oxygen', 'oxygen', 'oxygen', 'oxygen'],
      products: Array(40).fill('ATP'),
      rate: 0.8,
      condition: (state) =>
        (state.molecules.get('pyruvate') ?? 0) >= 1 &&
        (state.molecules.get('oxygen') ?? 0) >= 6,
    });
  }

  // 单步执行
  step(): { appliedRules: AppliedRule[]; log: string } {
    const { newState, appliedRules } = this.engine.step(this.cell.state);

    // 更新细胞状态
    this.cell.state = newState;
    this.cell.state.membranePotential = this.cell.membrane.potential;

    // 细胞代谢
    this.cell.glycolysis();

    // 膜生长
    if (this.cell.state.energy > 30) {
      this.cell.growMembrane(1);
    }

    // 记录历史
    this.cell.recordState();

    // ── 复合体理学增强分析 ───────────────────────────────

    const area = this.cell.membrane.geometry.area;
    const snapshot = this.cell.getSnapshot();

    // 1. 费马路径（刘原理：离散帧序列）
    this.fermatRecorder.record(snapshot, area);

    // 2. 状态历史（用于相变检测）
    this.stateHistory.push(snapshot);
    if (this.stateHistory.length > 20) this.stateHistory.shift();

    // 3. 相变检测（现象视界）
    this.lastPhaseTransition = detectPhaseTransition(this.stateHistory, 0.3);

    // 4. 规则历史（用于效能评估）
    this.appliedHistory.push([...appliedRules]);
    if (this.appliedHistory.length > 50) this.appliedHistory.shift();

    // 5. 拓扑不变量（HTD）- 每3步计算一次
    if (this.cell.state.time % 3 === 0) {
      const allMembranes = collectAllMembranes(this.cell.membrane);
      this.lastTopology = computeTopologyInvariant(allMembranes);
    }

    // 6. 规则效能（太乙预言机弱值）- 每5步计算一次
    if (this.cell.state.time % 5 === 0) {
      const rules = this.engine.rules;
      this.lastEfficacy = computeRuleEfficacy(rules, this.appliedHistory);
    }

    // 7. 代谢监控（ATP/ADP · 渗透压 · 钙稳态）- 每步执行
    this.lastMetabolic = this.metabolicMonitor.snapshot(this.cell.state);

    // 8. 泛系算子 ⊗⊙⇝ - 随机触发（20%概率）
    if (Math.random() < 0.2 && this.cell.state.time > 5) {
      const ops = ['product', 'sum', 'emergence'] as const;
      const op = ops[Math.floor(Math.random() * ops.length)];
      const { meta } = applyPansystems(op, this.cell.state, null, {
        energyThreshold: 50,
        concentrationThreshold: 20,
      });
      // 非破坏性：仅更新meta信息，不改变实际状态
      this.pansystemsMeta = meta;
    }

    // 9. 更新膜能量场 E（普适膜五元组）
    const deltaEnergy = this.cell.state.energy - (this.lastPhaseTransition?.frameNumber ? 0 : this.cell.state.energy);
    this.cell.membrane.updateEnergy(deltaEnergy * 0.01);

    // 生成日志
    let log = `T=${this.cell.state.time}: ${appliedRules.length} 规则触发，ATP=${this.cell.state.molecules.get('ATP')}`;
    if (this.lastPhaseTransition?.detected) {
      log += ` ⚡[${this.lastPhaseTransition.type.toUpperCase()}]`;
    }
    // 代谢状态指示
    if (this.lastMetabolic) {
      const health = this.lastMetabolic.healthStatus;
      if (health === 'critical') log += ' 🚨代谢危机!';
      else if (health === 'stressed') log += ' ⚠️代谢压力';
    }

    this.logs.push(log);
    if (this.logs.length > 100) this.logs.shift();

    return { appliedRules, log };
  }

  // 开始模拟
  start(callback?: () => void): void {
    this.isRunning = true;
    const tick = () => {
      if (!this.isRunning) return;
      this.step();
      if (callback) callback();
      if (this.isRunning) {
        this.intervalId = window.setTimeout(tick, 1000 / this.speed);
      }
    };
    tick();
  }

  // 暂停模拟
  stop(): void {
    this.isRunning = false;
    if (this.intervalId !== null) {
      window.clearTimeout(this.intervalId);
      this.intervalId = null;
    }
  }

  // 重置模拟
  reset(): void {
    this.stop();
    this.cell = new DigitalCell();
    this.engine = new ReactionEngine();
    this.fermatRecorder = new FermatPathRecorder();
    this.oracle = new TaiyiOracle();
    this.metabolicMonitor = new MetabolicMonitor(30);
    this.lastPhaseTransition = null;
    this.lastTopology = null;
    this.lastEfficacy = [];
    this.lastMetabolic = null;
    this.lastEDSL = null;
    this.pansystemsMeta = {};
    this.stateHistory = [];
    this.appliedHistory = [];
    this.setupRules();
    this.logs = [];
  }

  // 设置速度
  setSpeed(speed: number): void {
    this.speed = speed;
    if (this.isRunning) {
      this.stop();
      this.start();
    }
  }

  // 添加分子
  addMolecule(name: string, count: number): void {
    this.cell.addMolecule(name, count);
  }

  // 获取当前状态
  getState() {
    return this.cell.getSnapshot();
  }

  // ── 太乙预言机 API ─────────────────────────────────────

  setOracleTarget(target: TargetState): void {
    this.oracle.setTarget(target);
  }

  getOracleSuggestions(): OracleSuggestion[] {
    const area = this.cell.membrane.geometry.area;
    return this.oracle.suggest(this.cell.state, area, this.lastEfficacy);
  }

  getProgress(): number {
    const area = this.cell.membrane.geometry.area;
    return this.oracle.computeProgress(this.cell.state, area);
  }

  getFermatTrend(): {
    trend: 'increasing' | 'decreasing' | 'stable';
    recentActions: { frame: number; action: number }[];
    edsl?: EDSLTuple;
  } {
    const path = this.fermatRecorder.getPath();
    return {
      trend: this.fermatRecorder.getTrend(),
      recentActions: this.fermatRecorder.getRecentActions(20),
      edsl: path.edslSum,
    };
  }

  /**
   * 获取完整费马路径
   */
  getFermatPath(): FermatPath {
    return this.fermatRecorder.getPath();
  }
}
