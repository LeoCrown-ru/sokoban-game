import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { EventBus } from '../game/EventBus';

export const VictoryModal: React.FC = () => {
  const { steps, personalBest, currentLevelId, levels } = useGameStore();
  const user = useGameStore(s => s.user);

  const handleNextLevel = () => {
    const currentIndex = levels.findIndex(l => l.level_id === currentLevelId);
    if (currentIndex < levels.length - 1) {
      const nextLevelId = levels[currentIndex + 1].level_id;
      useGameStore.getState().setCurrentLevelId(nextLevelId);
      EventBus.emit('load-level', nextLevelId);
    } else {
      // Finished all levels
      EventBus.emit('reset-level'); // Just reset current for now if it's the last one
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-96 relative text-white text-center border-2 border-yellow-500">
        <h2 className="text-3xl font-bold mb-2 text-yellow-400">通关成功！</h2>
        <p className="text-gray-300 mb-6">恭喜你完成了本关卡</p>
        
        <div className="space-y-3 mb-8">
          <div className="bg-gray-900 rounded p-4">
            <div className="text-sm text-gray-400">本次步数</div>
            <div className="text-4xl font-bold text-blue-400">{steps}</div>
          </div>
          
          {user ? (
            <div className="bg-gray-900 rounded p-3 text-sm">
              <span className="text-gray-400">个人最佳：</span>
              <span className="font-bold text-white ml-2">{personalBest ?? steps} 步</span>
            </div>
          ) : (
            <div className="text-sm text-yellow-500/80">登录后可保存成绩并参与排名</div>
          )}
        </div>
        
        <button
          onClick={handleNextLevel}
          className="w-full bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-bold py-3 px-4 rounded transition-colors"
        >
          下一关
        </button>
      </div>
    </div>
  );
};
