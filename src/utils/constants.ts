// constants.ts - 常量定义
// 包含默认参数、颜色配置等
export const COLORS = {
  membrane: {
    healthy: '#4caf50',    // 健康 - 绿色
    warning: '#ff9800',    // 警告 - 橙色
    danger: '#f44336',     // 危险 - 红色
  },
  molecules: {
    glucose: '#8bc34a',
    ATP: '#ffeb3b',
    ADP: '#ffc107',
    pyruvate: '#ff5722',
    oxygen: '#03a9f4',
    NADH: '#9c27b0',
  },
  background: '#fafafa',
  cell: {
    membrane: '#2196f3',
    cytoplasm: 'rgba(33, 150, 243, 0.1)',
    nucleus: 'rgba(139, 195, 74, 0.3)',
    mitochondira: 'rgba(255, 87, 34, 0.3)',
  },
};

export const DEFAULT_PARAMS = {
  initialGlucose: 100,
  initialATP: 50,
  initialADP: 10,
  initialPyruvate: 0,
  initialOxygen: 200,
  initialNADH: 0,
  membraneArea: 100,
  membranePotential: -70,
  simSpeed: 1.0,
  lightIntensity: 5.0,
};

export const THEORY_CONFIG = {
  // 边界操作代数定义
  operations: {
    DIVISION: '△₁ - 分界操作',
    COUPLING: '△₂ - 耦合操作',
    TRANSPORT: '△₃ - 传输操作',
    META_RULE: '△₄ - 元规则操作',
  },
  // 普适膜参数
  membrane: {
    defaultArea: 100,
    minArea: 10,
    maxArea: 500,
    defaultPotential: -70,
    growthRate: 0.1,
  },
};

export const SIMULATION_CONFIG = {
  maxStepsPerSecond: 10,
  maxHistoryLength: 1000,
  maxLogLength: 100,
};
