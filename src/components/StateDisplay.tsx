// StateDisplay.tsx - 细胞状态显示组件
// 实时显示分子计数、能量水平、膜电位等
import React from 'react';
import { CellState } from '../types';

interface StateDisplayProps {
  state: CellState;
}

export const StateDisplay: React.FC<StateDisplayProps> = ({ state }) => {
  const getEnergyColor = (energy: number) => {
    if (energy > 80) return '#4caf50';
    if (energy > 40) return '#ff9800';
    return '#f44336';
  };

  const molecules = state.molecules ? Array.from(state.molecules.entries()) : [];

  return (
    <div style={{
      padding: '16px',
      backgroundColor: '#f5f5f5',
      borderRadius: '8px',
      marginBottom: '12px'
    }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', borderBottom: '1px solid #e0e0e0', paddingBottom: '8px' }}>
        📊 细胞状态
      </h3>

      <div style={{ fontSize: '12px', lineHeight: '2' }}>
        <div><strong>时间:</strong> <span style={{ color: '#2196f3' }}>{state.time} 步</span></div>
        <div>
          <strong>能量 (ATP):</strong>{' '}
          <span style={{ color: getEnergyColor(state.energy), fontWeight: 'bold' }}>
            {state.energy.toFixed(1)}
          </span>
        </div>
        <div>
          <strong>膜电位:</strong>{' '}
          <span style={{ color: state.membranePotential > -60 ? '#4caf50' : '#f44336' }}>
            {state.membranePotential.toFixed(1)} mV
          </span>
        </div>

        <h4 style={{ margin: '12px 0 8px 0', fontSize: '12px', color: '#666' }}>🧪 分子分布:</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {molecules.map(([name, count]: [string, number]) => (
            <div
              key={name}
              style={{
                padding: '4px 8px',
                backgroundColor: count > 0 ? '#e3f2fd' : '#f5f5f5',
                borderRadius: '4px',
                fontSize: '11px',
                border: count > 0 ? '1px solid #2196f3' : '1px solid #e0e0e0',
              }}
            >
              <strong>{name}:</strong> {count}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
