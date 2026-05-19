// TopologyPanel.tsx - 拓扑不变量面板
// 基于 HTD（全息拓扑动力学）：显示膜结构的拓扑性质
// 增强：普适膜五元组 M=(S,C,μ,R,E) · 相变临界 |ΔE|>E_c
import React from 'react';
import { TopologyInvariant } from '../core/TopologyInvariant';
import type { PhaseTransition } from '../core/PhaseDetector';

interface TopologyPanelProps {
  topology: TopologyInvariant | null;
  phaseType: string;
  phaseIntensity: number;
  phaseDetected: boolean;
  energyTrend: 'increasing' | 'decreasing' | 'stable';
  membraneTuple?: { S: number; C: number; mu: number; R: number; E: number }; // 普适膜五元组
  phaseCritical?: PhaseTransition['critical']; // 相变临界事件
}

const PHASE_COLORS: Record<string, string> = {
  growth: '#4caf50',
  division: '#9c27b0',
  collapse: '#f44336',
  oscillation: '#ff9800',
  stable: '#9e9e9e'
};

const PHASE_LABELS: Record<string, string> = {
  growth: '🌱 生长相',
  division: '✂️ 分裂相',
  collapse: '💥 崩溃相',
  oscillation: '〜 振荡相',
  stable: '⚖️ 稳定相'
};

const TREND_LABELS = {
  increasing: '↗ 上升',
  decreasing: '↘ 下降',
  stable: '→ 平稳'
};

const TREND_COLORS = {
  increasing: '#4caf50',
  decreasing: '#f44336',
  stable: '#2196f3'
};

const CRITICAL_LABELS = {
  subcritical: { label: '🔵 次临界', color: '#2196f3' },
  critical: { label: '🟡 临界', color: '#ff9800' },
  supercritical: { label: '🔴 超临界', color: '#f44336' },
};

export const TopologyPanel: React.FC<TopologyPanelProps> = ({
  topology,
  phaseType,
  phaseIntensity,
  phaseDetected,
  energyTrend,
  membraneTuple,
  phaseCritical,
}) => {
  if (!topology) {
    return (
      <div style={{ padding: '12px', backgroundColor: '#f5f5f5', borderRadius: '8px', marginBottom: '12px' }}>
        <h3 style={{ margin: '0 0 8px 0', fontSize: '14px' }}>🔬 拓扑分析</h3>
        <div style={{ fontSize: '12px', color: '#999' }}>等待数据...</div>
      </div>
    );
  }

  const stabilityPercent = Math.round(topology.stability * 100);

  return (
    <div style={{
      padding: '12px',
      backgroundColor: '#f5f5f5',
      borderRadius: '8px',
      marginBottom: '12px',
      fontSize: '12px'
    }}>
      <h3 style={{
        margin: '0 0 10px 0',
        fontSize: '14px',
        borderBottom: '1px solid #e0e0e0',
        paddingBottom: '6px'
      }}>
        🔬 拓扑不变量
        <span style={{ fontSize: '10px', color: '#888', fontWeight: 'normal', marginLeft: '8px' }}>
          (HTD · 全息拓扑动力学)
        </span>
      </h3>

      {/* Betti 数 */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
        {[
          { label: 'β₀', value: topology.b0, title: '连通分量', color: '#1565c0' },
          { label: 'β₁', value: topology.b1, title: '环/腔', color: '#6a1b9a' },
          { label: 'β₂', value: topology.b2, title: '腔室', color: '#1b5e20' },
          { label: 'χ', value: topology.eulerCharacteristic, title: '欧拉示性数', color: '#e65100' },
        ].map(item => (
          <div key={item.label} style={{
            flex: 1,
            textAlign: 'center',
            padding: '6px 4px',
            backgroundColor: '#fff',
            borderRadius: '6px',
            border: `1px solid ${item.color}22`
          }}>
            <div style={{ color: item.color, fontWeight: 'bold', fontSize: '16px' }}>{item.value}</div>
            <div style={{ color: '#666', fontSize: '10px' }}>{item.label}</div>
            <div style={{ color: '#999', fontSize: '9px' }}>{item.title}</div>
          </div>
        ))}
      </div>

      {/* 普适膜五元组 M=(S,C,μ,R,E) */}
      {membraneTuple && (
        <div style={{
          display: 'flex',
          gap: '6px',
          marginBottom: '8px',
          padding: '6px 8px',
          backgroundColor: '#ede7f6',
          borderRadius: '6px',
          border: '1px solid #9c27b022'
        }}>
          <span style={{ color: '#6a1b9a', fontWeight: 'bold', fontSize: '11px' }}>M:</span>
          {[
            { label: 'S', value: membraneTuple.S, color: '#1565c0' },
            { label: 'C', value: membraneTuple.C, color: '#6a1b9a' },
            { label: 'μ', value: membraneTuple.mu.toFixed(2), color: '#1b5e20' },
            { label: 'R', value: membraneTuple.R, color: '#e65100' },
            { label: 'E', value: membraneTuple.E.toFixed(1), color: '#f44336' },
          ].map(item => (
            <span key={item.label} style={{ fontSize: '11px' }}>
              <span style={{ color: '#666' }}>{item.label}=</span>
              <span style={{ color: item.color, fontWeight: 'bold' }}>{item.value}</span>
            </span>
          ))}
        </div>
      )}

      {/* 稳定性指数 */}
      <div style={{ marginBottom: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
          <span style={{ color: '#666' }}>结构稳定性</span>
          <span style={{ fontWeight: 'bold', color: stabilityPercent > 70 ? '#4caf50' : stabilityPercent > 40 ? '#ff9800' : '#f44336' }}>
            {stabilityPercent}%
          </span>
        </div>
        <div style={{ height: '6px', backgroundColor: '#e0e0e0', borderRadius: '3px', overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${stabilityPercent}%`,
            backgroundColor: stabilityPercent > 70 ? '#4caf50' : stabilityPercent > 40 ? '#ff9800' : '#f44336',
            borderRadius: '3px',
            transition: 'width 0.3s ease'
          }} />
        </div>
      </div>

      {/* 相变临界检测 |ΔE|>E_c */}
      {phaseCritical && (
        <div style={{
          padding: '4px 8px',
          marginBottom: '6px',
          backgroundColor: `${CRITICAL_LABELS[phaseCritical.type]?.color}11`,
          border: `1px solid ${CRITICAL_LABELS[phaseCritical.type]?.color}`,
          borderRadius: '6px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '11px'
        }}>
          <span style={{ color: CRITICAL_LABELS[phaseCritical.type]?.color, fontWeight: 'bold' }}>
            {CRITICAL_LABELS[phaseCritical.type]?.label}
          </span>
          <span style={{ color: '#666' }}>
            ΔE={phaseCritical.energyGradient.value.toFixed(1)}
            {phaseCritical.transitionProbability > 0 && (
              <span style={{ color: '#f44336', marginLeft: '4px' }}>
                P={phaseCritical.transitionProbability.toFixed(2)}
              </span>
            )}
          </span>
        </div>
      )}

      {/* 相变检测 */}
      <div style={{
        padding: '6px 8px',
        backgroundColor: phaseDetected ? `${PHASE_COLORS[phaseType]}15` : '#f9f9f9',
        border: `1px solid ${phaseDetected ? PHASE_COLORS[phaseType] : '#e0e0e0'}`,
        borderRadius: '6px',
        marginBottom: '6px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: PHASE_COLORS[phaseType], fontWeight: 'bold' }}>
            {PHASE_LABELS[phaseType] || '⚖️ 稳定相'}
          </span>
          {phaseDetected && (
            <span style={{
              fontSize: '10px',
              padding: '1px 6px',
              backgroundColor: PHASE_COLORS[phaseType],
              color: '#fff',
              borderRadius: '10px'
            }}>
              强度 {Math.round(phaseIntensity * 100)}%
            </span>
          )}
        </div>
      </div>

      {/* 能量趋势 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span style={{ color: '#666' }}>能量趋势:</span>
        <span style={{ color: TREND_COLORS[energyTrend], fontWeight: 'bold' }}>
          {TREND_LABELS[energyTrend]}
        </span>
      </div>
    </div>
  );
};
