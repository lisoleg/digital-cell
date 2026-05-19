// ParameterSlider.tsx - 参数调节滑块组件
// 用于调节模拟参数如速度、光照强度等
import React from 'react';

interface ParameterSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  unit?: string;
}

export const ParameterSlider: React.FC<ParameterSliderProps> = ({
  label,
  value,
  min,
  max,
  step,
  onChange,
  unit = '',
}) => {
  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      gap: '8px', 
      margin: '8px 0',
      padding: '4px 8px',
      backgroundColor: '#fafafa',
      borderRadius: '4px',
    }}>
      <label style={{ fontSize: '12px', minWidth: '80px', fontWeight: 'bold' as const }}>
        {label}:
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ flex: 1, cursor: 'pointer' }}
      />
      <span style={{ 
        fontSize: '12px', 
        minWidth: '50px', 
        textAlign: 'right' as const,
        color: '#2196f3',
        fontWeight: 'bold' as const,
      }}>
        {value.toFixed(1)}{unit}
      </span>
    </div>
  );
};
