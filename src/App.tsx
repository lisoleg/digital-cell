// App.tsx - 主应用组件
// 整合所有组件，提供数字细胞原型的可视化界面
// 增强版：集成复合体理学四重理论基石
import { useState, useCallback } from 'react';
import { Simulator } from './simulation/Simulator';
import { CellVisualization } from './components/CellVisualization';
import { ControlPanel } from './components/ControlPanel';
import { StateDisplay } from './components/StateDisplay';
import { ReactionLog } from './components/ReactionLog';
import { ParameterSlider } from './components/ParameterSlider';
import { TopologyPanel } from './components/TopologyPanel';
import { OraclePanel } from './components/OraclePanel';
import { createTheme, ThemeProvider, CssBaseline, Box, Typography, Paper, Tabs, Tab } from '@mui/material';
import type { TopologyInvariant } from './core/TopologyInvariant';
import type { RuleEfficacy } from './core/RuleEfficacy';
import type { PhaseTransition } from './core/PhaseDetector';

// 自定义主题
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#9c27b0',
    },
  },
  typography: {
    fontSize: 14,
  },
});

function App() {
  const [simulator] = useState(() => new Simulator());
  const [state, setState] = useState(simulator.cell.state);
  const [logs, setLogs] = useState<string[]>(simulator.logs);
  const [lightIntensity, setLightIntensity] = useState(5);
  const [rightTab, setRightTab] = useState(0);

  // 复合体理学增强状态
  const [topology, setTopology] = useState<TopologyInvariant | null>(null);
  const [phase, setPhase] = useState<PhaseTransition | null>(null);
  const [efficacies, setEfficacies] = useState<RuleEfficacy[]>([]);
  const [fermatTrend, setFermatTrend] = useState<'increasing' | 'decreasing' | 'stable'>('stable');
  // 代谢状态（用于新标签页）
  const [metabolic, setMetabolic] = useState<{
    atpAdp: number; osmotic: number; calcium: number;
    health: string; anomalies: { type: string; severity: number; message: string }[];
  } | null>(null);

  // 更新状态
  const handleUpdate = useCallback(() => {
    setState({
      ...simulator.cell.state,
      molecules: new Map(simulator.cell.state.molecules),
    });
    setLogs([...simulator.logs]);

    // 更新拓扑/相变/效能数据
    if (simulator.lastTopology) setTopology({ ...simulator.lastTopology });
    if (simulator.lastPhaseTransition) setPhase({ ...simulator.lastPhaseTransition });
    if (simulator.lastEfficacy.length > 0) setEfficacies([...simulator.lastEfficacy]);
    const ft = simulator.getFermatTrend();
    setFermatTrend(ft.trend);

    // 代谢数据
    if (simulator.lastMetabolic) {
      const m = simulator.lastMetabolic;
      setMetabolic({
        atpAdp: m.atpAdpRatio,
        osmotic: m.osmoticPressure,
        calcium: m.calciumConc,
        health: m.healthStatus,
        anomalies: simulator.metabolicMonitor.detectAnomalies(),
      });
    }
  }, [simulator]);

  // 光照强度变化
  const handleLightChange = useCallback((value: number) => {
    setLightIntensity(value);
    if (simulator.cell) {
      simulator.cell.growMembrane(value * 0.5);
      handleUpdate();
    }
  }, [simulator, handleUpdate]);

  // 添加分子
  const handleAddMolecule = useCallback((name: string) => {
    simulator.addMolecule(name, 10);
    handleUpdate();
  }, [simulator, handleUpdate]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          p: 2,
          maxWidth: 1400,
          margin: '0 auto',
          backgroundColor: '#f5f5f5',
          minHeight: '100vh',
        }}
      >
        {/* 标题区域 */}
        <Paper elevation={2} sx={{
          p: 2,
          mb: 2,
          background: 'linear-gradient(135deg, #1976d2, #6a1b9a)',
          color: '#fff'
        }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', mb: 0.5 }}>
            🧬 数字细胞原型
          </Typography>
          <Typography variant="subtitle1" sx={{ opacity: 0.9, fontSize: '13px' }}>
            边界操作代数 △ · 普适膜理论 · 复合体理学增强版
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, mt: 1, flexWrap: 'wrap' }}>
            {[
              { icon: '🌀', label: '刘原理', desc: '离散帧·费马路径' },
              { icon: '👁', label: '三视界法', desc: '本体·现象·方法' },
              { icon: '🔮', label: '太乙预言机', desc: '后选择·弱值' },
              { icon: '🌐', label: 'HTD', desc: '全息拓扑动力学' },
            ].map(item => (
              <Box key={item.label} sx={{
                display: 'flex', gap: 1, alignItems: 'center',
                backgroundColor: 'rgba(255,255,255,0.15)',
                borderRadius: '6px', px: 1.5, py: 0.5
              }}>
                <span>{item.icon}</span>
                <Box>
                  <Typography sx={{ fontSize: '11px', fontWeight: 'bold', opacity: 0.95 }}>{item.label}</Typography>
                  <Typography sx={{ fontSize: '10px', opacity: 0.75 }}>{item.desc}</Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Paper>

        {/* 主内容区 */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {/* 左列：可视化 + 参数 */}
          <Box sx={{ flex: '0 0 auto', minWidth: 380, maxWidth: 420 }}>
            {/* 细胞可视化 */}
            <Paper elevation={1} sx={{ p: 1, mb: 2 }}>
              <CellVisualization cell={simulator.cell} />
            </Paper>

            {/* 拓扑不变量 + 相变检测 */}
            <Paper elevation={1} sx={{ p: 1.5, mb: 2 }}>
              <TopologyPanel
                topology={topology}
                phaseType={phase?.type || 'stable'}
                phaseIntensity={phase?.intensity || 0}
                phaseDetected={phase?.detected || false}
                energyTrend={fermatTrend}
                membraneTuple={simulator.cell.membrane.getUniversalMembraneTuple()}
                phaseCritical={phase?.critical}
              />
            </Paper>

            {/* 参数调节 */}
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="h6" sx={{ fontSize: '14px', mb: 1 }}>
                ⚙️ 参数调节
              </Typography>
              <ParameterSlider
                label="光照强度"
                value={lightIntensity}
                min={0}
                max={10}
                step={0.5}
                onChange={handleLightChange}
                unit=" lux"
              />
              <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {[
                  { name: 'glucose', label: '+ 葡萄糖', color: '#8bc34a' },
                  { name: 'ATP', label: '+ ATP', color: '#ffeb3b', textColor: '#000' },
                  { name: 'oxygen', label: '+ 氧气', color: '#03a9f4' },
                  { name: 'NADH', label: '+ NADH', color: '#e91e63' },
                ].map(mol => (
                  <button
                    key={mol.name}
                    onClick={() => handleAddMolecule(mol.name)}
                    style={{
                      padding: '5px 10px',
                      backgroundColor: mol.color,
                      color: mol.textColor || '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    {mol.label}
                  </button>
                ))}
              </Box>
            </Paper>
          </Box>

          {/* 右列：控制 + 状态 + 日志 + 预言机 */}
          <Box sx={{ flex: '1 1 400px' }}>
            {/* 控制面板 */}
            <Paper elevation={1} sx={{ p: 2, mb: 2 }}>
              <ControlPanel simulator={simulator} onUpdate={handleUpdate} />
            </Paper>

            {/* 标签页：状态 / 预言机 / 日志 */}
            <Paper elevation={1} sx={{ mb: 2 }}>
              <Tabs
                value={rightTab}
                onChange={(_, v) => setRightTab(v)}
                sx={{ borderBottom: '1px solid #e0e0e0', minHeight: '40px' }}
                TabIndicatorProps={{ style: { backgroundColor: '#9c27b0' } }}
              >
                <Tab
                  label="📊 细胞状态"
                  sx={{ fontSize: '12px', minHeight: '40px', py: 0.5 }}
                />
                <Tab
                  label="🔮 太乙预言机"
                  sx={{ fontSize: '12px', minHeight: '40px', py: 0.5 }}
                />
                <Tab
                  label="📜 反应日志"
                  sx={{ fontSize: '12px', minHeight: '40px', py: 0.5 }}
                />
                <Tab
                  label="⚗️ 代谢监控"
                  sx={{ fontSize: '12px', minHeight: '40px', py: 0.5 }}
                />
              </Tabs>

              <Box sx={{ p: 1.5 }}>
                {rightTab === 0 && (
                  <StateDisplay state={state} />
                )}
                {rightTab === 1 && (
                  <OraclePanel
                    simulator={simulator}
                    onUpdate={handleUpdate}
                    efficacies={efficacies}
                  />
                )}
                {rightTab === 2 && (
                  <ReactionLog logs={logs} />
                )}
                {rightTab === 3 && (
                  metabolic ? (
                    <div style={{ fontSize: '12px' }}>
                      {/* 健康状态 */}
                      <div style={{
                        padding: '8px', borderRadius: '6px', marginBottom: '8px',
                        backgroundColor: metabolic.health === 'healthy' ? '#e8f5e9'
                          : metabolic.health === 'stressed' ? '#fff8e1' : '#ffebee',
                        border: `1px solid ${metabolic.health === 'healthy' ? '#4caf50' : metabolic.health === 'stressed' ? '#ff9800' : '#f44336'}`,
                      }}>
                        <strong style={{ color: metabolic.health === 'healthy' ? '#2e7d32' : metabolic.health === 'stressed' ? '#e65100' : '#c62828' }}>
                          {metabolic.health === 'healthy' ? '✅ 健康' : metabolic.health === 'stressed' ? '⚠️ 压力' : '🚨 危机'}
                        </strong>
                      </div>
                      {/* 三项指标 */}
                      <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                        {[
                          { label: 'ATP/ADP', value: metabolic.atpAdp, min: 3.5, max: 10, unit: '', color: '#1565c0' },
                          { label: '渗透压', value: metabolic.osmotic, min: -30, max: 30, unit: 'mOsm', color: '#00838f' },
                          { label: 'Ca²⁺', value: metabolic.calcium, min: 100, max: 200, unit: 'nM', color: '#6a1b9a' },
                        ].map(item => {
                          const pct = Math.min(100, Math.max(0, ((item.value - item.min) / (item.max - item.min)) * 100));
                          return (
                            <div key={item.label} style={{ flex: 1, padding: '6px', backgroundColor: '#fff', borderRadius: '6px', textAlign: 'center' }}>
                              <div style={{ fontSize: '14px', fontWeight: 'bold', color: item.color }}>
                                {item.value.toFixed(1)}{item.unit}
                              </div>
                              <div style={{ fontSize: '10px', color: '#666' }}>{item.label}</div>
                              <div style={{ height: '4px', backgroundColor: '#e0e0e0', borderRadius: '2px', marginTop: '3px' }}>
                                <div style={{ width: `${pct}%`, height: '100%', backgroundColor: item.color, borderRadius: '2px' }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {/* 异常警报 */}
                      {metabolic.anomalies.length > 0 && (
                        <div>
                          {metabolic.anomalies.map((a, i) => (
                            <div key={i} style={{
                              padding: '6px 8px', marginBottom: '4px',
                              backgroundColor: '#fff3e0', borderRadius: '6px',
                              border: '1px solid #ff9800', fontSize: '11px'
                            }}>
                              {a.message}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ fontSize: '12px', color: '#999', padding: '20px', textAlign: 'center' }}>
                      等待代谢数据...
                    </div>
                  )
                )}
              </Box>
            </Paper>
          </Box>
        </Box>

        {/* 底部说明 */}
        <Paper elevation={0} sx={{ p: 2, mt: 2, backgroundColor: '#ede7f6', borderLeft: '4px solid #9c27b0' }}>
          <Typography variant="body2" sx={{ color: '#4a148c' }}>
            <strong>复合体理学增强：</strong>
            拓扑不变量（HTD · β₀/β₁/β₂/χ）· 相变检测（现象视界）·
            费马路径（刘原理 · 离散帧）· 太乙预言机（后选择 · 弱值 A_w）
          </Typography>
        </Paper>
      </Box>
    </ThemeProvider>
  );
}

export default App;
