// ControlPanel.tsx - 控制面板组件
// 提供模拟控制：开始/暂停/重置/速度调节
import React from 'react';
import { Simulator } from '../simulation/Simulator';

interface ControlPanelProps {
  simulator: Simulator;
  onUpdate: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ simulator, onUpdate }) => {
  const handleStart = () => {
    simulator.start(onUpdate);
    onUpdate();
  };

  const handleStop = () => {
    simulator.stop();
    onUpdate();
  };

  const handleReset = () => {
    simulator.reset();
    onUpdate();
  };

  const handleStep = () => {
    simulator.step();
    onUpdate();
  };

  const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    simulator.setSpeed(parseFloat(e.target.value));
    onUpdate();
  };

  const btnStyle = (color: string): React.CSSProperties => ({
    padding: '8px 16px',
    backgroundColor: color,
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 'bold' as const,
  });

  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' as const, marginBottom: '12px' }}>
      {!simulator.isRunning ? (
        <button onClick={handleStart} style={btnStyle('#4caf50')}>
          ▶ 开始模拟
        </button>
      ) : (
        <button onClick={handleStop} style={btnStyle('#f44336')}>
          ⏸ 暂停
        </button>
      )}

      <button onClick={handleStep} style={btnStyle('#2196f3')}>
        ⏭ 单步执行
      </button>

      <button onClick={handleReset} style={btnStyle('#ff9800')}>
        ↺ 重置
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '16px' }}>
        <label style={{ fontSize: '12px', fontWeight: 'bold' as const }}>速度:</label>
        <input
          type="range"
          min="0.1"
          max="10"
          step="0.1"
          value={simulator.speed}
          onChange={handleSpeedChange}
          style={{ width: '120px' }}
        />
        <span style={{ fontSize: '12px', minWidth: '50px' }}>{simulator.speed.toFixed(1)}x</span>
      </div>
    </div>
  );
};
