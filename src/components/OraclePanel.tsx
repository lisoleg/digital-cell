// OraclePanel.tsx - 太乙预言机面板
// 基于终局思维：设定目标状态，反推最优操作路径
import React, { useState } from 'react';
import { Simulator } from '../simulation/Simulator';
import { PRESET_TARGETS, TargetState, OracleSuggestion } from '../core/TaiyiOracle';
import { RuleEfficacy } from '../core/RuleEfficacy';

interface OraclePanelProps {
  simulator: Simulator;
  onUpdate: () => void;
  efficacies: RuleEfficacy[];
}

const OP_ICONS: Record<string, string> = {
  add_molecule: '🧪',
  boost_energy: '⚡',
  grow_membrane: '🌱',
  trigger_rule: '⚙️',
  wait: '⏳'
};

const OP_COLORS: Record<string, string> = {
  add_molecule: '#4caf50',
  boost_energy: '#ff9800',
  grow_membrane: '#2196f3',
  trigger_rule: '#9c27b0',
  wait: '#9e9e9e'
};

export const OraclePanel: React.FC<OraclePanelProps> = ({
  simulator,
  onUpdate,
  efficacies
}) => {
  const [activeTarget, setActiveTarget] = useState<TargetState | null>(null);
  const [suggestions, setSuggestions] = useState<OracleSuggestion[]>([]);
  const [progress, setProgress] = useState(0);

  // 选择预设目标
  const handleSelectTarget = (target: TargetState) => {
    setActiveTarget(target);
    simulator.setOracleTarget(target);
    
    // 立即获取建议
    const newSuggestions = simulator.getOracleSuggestions();
    setSuggestions(newSuggestions);
    setProgress(simulator.getProgress());
  };

  // 清除目标
  const handleClearTarget = () => {
    setActiveTarget(null);
    simulator.oracle.clearTarget();
    setSuggestions([]);
    setProgress(0);
  };

  // 刷新建议
  const handleRefresh = () => {
    if (activeTarget) {
      const newSuggestions = simulator.getOracleSuggestions();
      setSuggestions(newSuggestions);
      setProgress(simulator.getProgress());
    }
  };

  // 执行建议
  const handleExecuteSuggestion = (suggestion: OracleSuggestion) => {
    if (suggestion.operation === 'add_molecule') {
      simulator.addMolecule(suggestion.target, suggestion.amount);
      onUpdate();
    } else if (suggestion.operation === 'boost_energy') {
      simulator.cell.generateATP(suggestion.amount);
      onUpdate();
    } else if (suggestion.operation === 'grow_membrane') {
      simulator.cell.growMembrane(suggestion.amount);
      onUpdate();
    }
    // 刷新建议
    handleRefresh();
  };

  return (
    <div style={{
      padding: '12px',
      backgroundColor: '#f5f5f5',
      borderRadius: '8px',
      fontSize: '12px'
    }}>
      <h3 style={{
        margin: '0 0 10px 0',
        fontSize: '14px',
        borderBottom: '1px solid #e0e0e0',
        paddingBottom: '6px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px'
      }}>
        🔮 太乙预言机
        <span style={{ fontSize: '10px', color: '#888', fontWeight: 'normal' }}>
          (后选择 · 终局思维)
        </span>
      </h3>

      {/* 目标选择区 */}
      <div style={{ marginBottom: '10px' }}>
        <div style={{ color: '#555', marginBottom: '6px', fontWeight: 'bold' }}>
          ⟩ 设定终态（后选择 |ψ₁⟩）：
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
          {PRESET_TARGETS.map((target) => (
            <button
              key={target.description}
              onClick={() => handleSelectTarget(target)}
              style={{
                padding: '5px 10px',
                fontSize: '11px',
                border: `1px solid ${activeTarget?.description === target.description ? '#9c27b0' : '#ccc'}`,
                borderRadius: '4px',
                cursor: 'pointer',
                backgroundColor: activeTarget?.description === target.description ? '#e1bee7' : '#fff',
                color: activeTarget?.description === target.description ? '#6a1b9a' : '#333',
                fontWeight: activeTarget?.description === target.description ? 'bold' : 'normal',
                transition: 'all 0.2s'
              }}
            >
              {target.description}
            </button>
          ))}
        </div>
        {activeTarget && (
          <button
            onClick={handleClearTarget}
            style={{
              padding: '3px 8px',
              fontSize: '11px',
              border: '1px solid #f44336',
              borderRadius: '4px',
              cursor: 'pointer',
              backgroundColor: '#fff',
              color: '#f44336'
            }}
          >
            ✕ 清除目标
          </button>
        )}
      </div>

      {/* 进度指示 */}
      {activeTarget && (
        <div style={{ marginBottom: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ color: '#555' }}>⟨ψ₁|ψ₀⟩ 相似度</span>
            <span style={{
              fontWeight: 'bold',
              color: progress >= 80 ? '#4caf50' : progress >= 50 ? '#ff9800' : '#f44336'
            }}>
              {progress}%
            </span>
          </div>
          <div style={{ height: '8px', backgroundColor: '#e0e0e0', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${progress}%`,
              background: progress >= 80
                ? 'linear-gradient(90deg, #4caf50, #8bc34a)'
                : progress >= 50
                  ? 'linear-gradient(90deg, #ff9800, #ffc107)'
                  : 'linear-gradient(90deg, #f44336, #ff5722)',
              borderRadius: '4px',
              transition: 'width 0.5s ease'
            }} />
          </div>
        </div>
      )}

      {/* 规则效能排行 */}
      {efficacies.length > 0 && (
        <div style={{ marginBottom: '10px' }}>
          <div style={{ color: '#555', marginBottom: '5px', fontWeight: 'bold' }}>
            ⟩ 规则弱值排行：
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {efficacies.slice(0, 3).map(e => (
              <div key={e.ruleId} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 6px',
                backgroundColor: '#fff',
                borderRadius: '4px',
                border: '1px solid #e0e0e0'
              }}>
                <div style={{ flex: 1, color: '#333', fontSize: '11px' }}>
                  {e.ruleId.replace(/-/g, ' ')}
                </div>
                <div style={{ color: '#666', minWidth: '45px', textAlign: 'right' }}>
                  ×{e.triggerCount}
                </div>
                <div style={{
                  width: '60px',
                  height: '4px',
                  backgroundColor: '#e0e0e0',
                  borderRadius: '2px',
                  overflow: 'hidden'
                }}>
                  {/* 相对贡献度：用 contributionScore 归一化 */}
                  <div style={{
                    width: `${Math.min(100, e.contributionScore)}%`,
                    height: '100%',
                    backgroundColor: '#9c27b0',
                    borderRadius: '2px'
                  }} />
                </div>
                <div style={{ color: '#9c27b0', minWidth: '35px', textAlign: 'right', fontSize: '11px' }}>
                  A_w={e.weakValue.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 预言机建议 */}
      {suggestions.length > 0 && (
        <div>
          <div style={{ color: '#555', marginBottom: '5px', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
            <span>⟩ 逆向工程建议（弱值 A_w）：</span>
            <button
              onClick={handleRefresh}
              style={{
                padding: '2px 8px',
                fontSize: '10px',
                border: '1px solid #9c27b0',
                borderRadius: '3px',
                cursor: 'pointer',
                backgroundColor: '#f3e5f5',
                color: '#6a1b9a'
              }}
            >
              ↻ 刷新
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {suggestions.map((s, i) => (
              <div key={i} style={{
                padding: '6px 8px',
                backgroundColor: `${OP_COLORS[s.operation]}10`,
                border: `1px solid ${OP_COLORS[s.operation]}40`,
                borderRadius: '6px',
                display: 'flex',
                flexDirection: 'column',
                gap: '3px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: OP_COLORS[s.operation], fontWeight: 'bold' }}>
                    {OP_ICONS[s.operation]} {s.rationale}
                  </span>
                  <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                    <span style={{ fontSize: '10px', color: '#888' }}>
                      A_w={s.weakValue.toFixed(2)}
                    </span>
                    {s.operation !== 'wait' && (
                      <button
                        onClick={() => handleExecuteSuggestion(s)}
                        style={{
                          padding: '2px 8px',
                          fontSize: '10px',
                          border: `1px solid ${OP_COLORS[s.operation]}`,
                          borderRadius: '3px',
                          cursor: 'pointer',
                          backgroundColor: OP_COLORS[s.operation],
                          color: '#fff'
                        }}
                      >
                        执行
                      </button>
                    )}
                  </div>
                </div>
                {/* 置信度条 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ color: '#999', fontSize: '10px', minWidth: '35px' }}>
                    信度:
                  </span>
                  <div style={{ flex: 1, height: '3px', backgroundColor: '#e0e0e0', borderRadius: '2px' }}>
                    <div style={{
                      width: `${s.confidence * 100}%`,
                      height: '100%',
                      backgroundColor: OP_COLORS[s.operation],
                      borderRadius: '2px'
                    }} />
                  </div>
                  <span style={{ color: '#888', fontSize: '10px', minWidth: '28px' }}>
                    {Math.round(s.confidence * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTarget && suggestions.length === 0 && (
        <div style={{ color: '#999', fontStyle: 'italic', textAlign: 'center', padding: '10px' }}>
          暂无建议，继续运行模拟...
        </div>
      )}

      {!activeTarget && (
        <div style={{ color: '#bbb', fontStyle: 'italic', textAlign: 'center', padding: '10px', fontSize: '11px' }}>
          选择一个终态目标，预言机将逆向推导最优操作路径
        </div>
      )}
    </div>
  );
};
