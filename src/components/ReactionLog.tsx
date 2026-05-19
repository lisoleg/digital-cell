// ReactionLog.tsx - 反应日志组件
// 显示模拟过程中的反应记录
import React from 'react';

interface ReactionLogProps {
  logs: string[];
}

export const ReactionLog: React.FC<ReactionLogProps> = ({ logs }) => {
  return (
    <div style={{ 
      padding: '16px', 
      backgroundColor: '#f5f5f5', 
      borderRadius: '8px',
      maxHeight: '250px',
      overflowY: 'auto' as const
    }}>
      <h3 style={{ margin: '0 0 8px 0', fontSize: '14px', borderBottom: '1px solid #e0e0e0', paddingBottom: '8px' }}>
        📝 反应日志
      </h3>
      
      {logs.length === 0 ? (
        <div style={{ fontSize: '12px', color: '#999', textAlign: 'center' as const, padding: '20px' }}>
          暂无反应记录，点击"开始模拟"或"单步执行"查看日志
        </div>
      ) : (
        <div>
          {logs.slice(-10).reverse().map((log, i) => (
            <div
              key={logs.length - i}
              style={{
                fontSize: '11px',
                padding: '4px 8px',
                marginBottom: '4px',
                backgroundColor: i === 0 ? '#e8f5e9' : '#fff',
                borderRadius: '4px',
                borderLeft: `3px solid ${i === 0 ? '#4caf50' : '#e0e0e0'}`,
              }}
            >
              {log}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
