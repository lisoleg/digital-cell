// TheoryRoadmap.ts - 复合体理学六阶段路线图配置
// 源自《膜作为自我之源》人工细胞与数字细胞路线图（2026-2035）
// https://mp.weixin.qq.com/s/gpT6_r5L1y4zQ6_r5L1y4z

export interface RoadmapStage {
  id: number;
  name: string;
  nameEn: string;
  year: string;
  description: string;
  coreCapabilities: string[];
  targetIndicators: Record<string, string>;
  keyTheory: string;
  status: 'current' | 'future' | 'completed';
}

// 六阶段路线图
export const THEORY_ROADMAP: RoadmapStage[] = [
  {
    id: 1,
    name: '数字细胞原型',
    nameEn: 'Digital Cell Prototype',
    year: '2024-2025',
    description: '建立数字细胞的最小工作原型，实现基本的边界操作、代数与反应网络。',
    coreCapabilities: [
      '膜（Membrane）的几何/代数表示',
      '边界操作代数 △₁-△₄',
      'P systems 风格反应规则引擎',
      '基本拓扑不变量（欧拉示性数 χ）',
    ],
    targetIndicators: {
      '分子种类': '≥5种',
      '拓扑不变量': 'χ ∈ ℤ',
      '相变检测': '布尔判定',
    },
    keyTheory: '边界操作代数 · 普适膜五元组 M=(S,C,μ,R,E)',
    status: 'completed',
  },
  {
    id: 2,
    name: '复合体理学增强',
    nameEn: 'Composite Physics Enhancement',
    year: '2025-2026',
    description: '融合复合体理学四重理论基石，实现泛系算子、费马路径、太乙预言机、相变检测、规则效能。',
    coreCapabilities: [
      '泛系算子 ⊗⊙⇝（聚、显、涌）',
      '费马路径 S=∫(EDSL·dt+γ·dA)',
      '太乙预言机（后选择·弱值 A_w）',
      '能量梯度临界相变检测 |ΔE|>E_c',
      '规则效能评估',
    ],
    targetIndicators: {
      'EDSL代价': '七元组 {d, t, L, E_m, E_γ, C, P}',
      '拓扑不变量': 'β₀, β₁, β₂, χ 四层',
      '相变临界': '|ΔE|>E_c 能量梯度',
      '涌现事件': '⇝(A,B) → C',
    },
    keyTheory: '刘原理 · 三视界法 · 太乙预言机 · 全息拓扑动力学',
    status: 'current',
  },
  {
    id: 3,
    name: '代谢动力学',
    nameEn: 'Metabolic Dynamics',
    year: '2026-2027',
    description: '实现完整的代谢监控：ATP/ADP比率、渗透压调节、钙离子稳态、氧化磷酸化耦合。',
    coreCapabilities: [
      'ATP/ADP 比率实时监控',
      '渗透压 ΔΠ 调节',
      '钙离子 Ca²⁺ 稳态',
      '代谢-膜耦合（费米共振）',
      '自我保存机制（自噬·凋亡）',
    ],
    targetIndicators: {
      'ATP/ADP': '健康范围 [3.5, 10.0]',
      '渗透压': 'ΔΠ ∈ [−30, +30] mOsm',
      'Ca²⁺': '[Ca²⁺]_i ∈ [100, 200] nM',
    },
    keyTheory: '代谢经济学 · 膜生长临界 g_t>0.5',
    status: 'future',
  },
  {
    id: 4,
    name: '自组织层展',
    nameEn: 'Self-Organized Emergence',
    year: '2027-2029',
    description: '涌现层级结构，自主形成区室网络，实现分布式代谢与信息处理。',
    coreCapabilities: [
      '区室化自组织（LLPS-like）',
      '层级膜结构（嵌套·融合·分裂）',
      '分布式信息传递',
      '群体涌现行为',
    ],
    targetIndicators: {
      '区室层级': '≥3层嵌套',
      '涌现尺度': '从分子到区室',
      '信息熵': 'H < H_max（最大熵界）',
    },
    keyTheory: '涌现算子 ⇝ · 层展原理 · 自组织临界性',
    status: 'future',
  },
  {
    id: 5,
    name: '认知膜系统',
    nameEn: 'Cognitive Membrane Systems',
    year: '2020-2031',
    description: '将学习与记忆嵌入膜系统，实现自适应反应规则生成与环境预测。',
    coreCapabilities: [
      '强化学习驱动的规则演化',
      '膜电位依赖的突触可塑性',
      '预测编码（predictive coding）',
      '元认知监控（自我-非我识别）',
    ],
    targetIndicators: {
      '学习率': 'α > 0.01/帧',
      '规则适应': '每100帧至少1条新规则',
      '自我保存': '存活时间 > 基准×2',
    },
    keyTheory: '太乙预言机 · 预测编码 · 元认知',
    status: 'future',
  },
  {
    id: 6,
    name: '统一Taiyi AGI',
    nameEn: 'Unified Taiyi AGI System',
    year: '2032-2035',
    description: '整合数字细胞与大型语言模型，实现具有生物启发的AGI原型系统。',
    coreCapabilities: [
      '数字细胞 ↔ LLM 双向接口',
      '多模态感知-运动闭环',
      '太乙预言机作为AGI推理引擎',
      '自我保存·自我超越双重目标',
    ],
    targetIndicators: {
      'AGI基准': '通过至少3项AGI核心测试',
      '涌现推理': '超越训练分布的泛化',
      '自举能力': '系统改进自身的能力',
    },
    keyTheory: '太一·泛系·复合体理学统一框架',
    status: 'future',
  },
];

// 当前路线阶段
export function getCurrentStage(): RoadmapStage {
  return THEORY_ROADMAP.find(s => s.status === 'current') ?? THEORY_ROADMAP[0];
}

// 获取阶段进度百分比（相对于当前阶段）
export function getStageProgress(stageId: number): number {
  const stage = THEORY_ROADMAP.find(s => s.id === stageId);
  if (!stage) return 0;
  if (stage.status === 'completed') return 100;
  if (stage.status === 'future') return 0;
  // current: 默认50%进度（需外部更新）
  return 50;
}
