// CellVisualization.tsx - 细胞可视化组件（SVG）
// 基于SVG绘制细胞结构、膜、区室和分子
import React from 'react';
import { DigitalCell } from '../core/DigitalCell';

interface CellVisualizationProps {
  cell: DigitalCell;
}

export const CellVisualization: React.FC<CellVisualizationProps> = ({ cell }) => {
  const membraneArea = cell?.membrane?.geometry?.area ?? 100;
  const radius = Math.sqrt(membraneArea / Math.PI) * 2;
  const potential = cell?.state?.membranePotential ?? -70;
  
  // 根据膜电位选择颜色
  const getMembraneColor = (p: number) => {
    if (p > -50) return '#4caf50'; // 健康 - 绿色
    if (p > -70) return '#ff9800'; // 警告 - 橙色
    return '#f44336'; // 危险 - 红色
  };
  
  const membraneColor = getMembraneColor(potential);
  const centerX = 200;
  const centerY = 200;

  // 获取分子列表用于可视化
  const molecules = cell?.state?.molecules ? Array.from(cell.state.molecules.entries()) : [];
  
  // 过滤掉数量为0的分子
  const activeMolecules = molecules.filter(([_, count]) => count > 0).slice(0, 8);

  return (
    <svg width={400} height={400} viewBox="0 0 400 400" style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
      {/* 细胞外环境 */}
      <circle
        cx={centerX}
        cy={centerY}
        r={radius + 40}
        fill="none"
        stroke="#e0e0e0"
        strokeWidth={2}
        strokeDasharray="5,5"
      />
      <text x={centerX} y={centerY - radius - 50} textAnchor="middle" fontSize={10} fill="#999">
        细胞外环境
      </text>

      {/* 细胞膜 */}
      <circle
        cx={centerX}
        cy={centerY}
        r={radius}
        fill="none"
        stroke={membraneColor}
        strokeWidth={8}
        opacity={0.8}
      />

      {/* 细胞质区域 */}
      <circle
        cx={centerX}
        cy={centerY}
        r={radius - 15}
        fill="rgba(33, 150, 243, 0.08)"
        stroke="rgba(33, 150, 243, 0.3)"
        strokeWidth={1}
      />

      {/* 细胞器（简化表示） */}
      <circle cx={centerX - 30} cy={centerY - 30} r={20} fill="rgba(139, 195, 74, 0.3)" stroke="#8bc34a" strokeWidth={1} />
      <text x={centerX - 30} y={centerY - 26} textAnchor="middle" fontSize={8} fill="#333">Nucleus</text>

      <circle cx={centerX + 40} cy={centerY + 20} r={15} fill="rgba(255, 87, 34, 0.3)" stroke="#ff5722" strokeWidth={1} />
      <text x={centerX + 40} y={centerY + 24} textAnchor="middle" fontSize={7} fill="#333">Mito</text>

      {/* 分子表示 */}
      {activeMolecules.map(([name, count]: [string, number], i: number) => {
        if (count <= 0) return null;
        const angle = (i / activeMolecules.length) * 2 * Math.PI;
        const r = radius * 0.6;
        const x = centerX + r * Math.cos(angle);
        const y = centerY + r * Math.sin(angle);
        const moleculeRadius = Math.min(5 + count * 0.3, 18);
        
        return (
          <g key={name}>
            <circle
              cx={x}
              cy={y}
              r={moleculeRadius}
              fill="#2196f3"
              opacity={0.6}
              stroke="#1976d2"
              strokeWidth={1}
            />
            <text x={x} y={y + 3} textAnchor="middle" fontSize={9} fill="#fff" fontWeight="bold">
              {name.substring(0, 3)}
            </text>
          </g>
        );
      })}

      {/* 细胞标签 */}
      <text x={centerX} y={centerY - radius - 15} textAnchor="middle" fontSize={14} fill="#333" fontWeight="bold">
        数字细胞 △ = {membraneArea.toFixed(1)}
      </text>
      
      {/* 膜电位指示 */}
      <text x={centerX} y={centerY + radius + 25} textAnchor="middle" fontSize={10} fill={membraneColor}>
        膜电位: {potential.toFixed(1)} mV
      </text>
    </svg>
  );
};
