import React, { useEffect, useState } from 'react';
import { GameContainer } from './components/GameContainer';
import { AuthModal } from './components/AuthModal';
import { RankModal } from './components/RankModal';
import { VictoryModal } from './components/VictoryModal';
import { useGameStore } from './store/useGameStore';
import { DataService } from './services/dataService';
import { EventBus } from './game/EventBus';
import { supabase } from './db/supabase';
import { Trophy, RefreshCcw, ArrowLeft, ArrowRight, User } from 'lucide-react';

const App: React.FC = () => {
  const { user, setUser, levels, setLevels, currentLevelId, setCurrentLevelId, steps, isVictory, personalBest, setPersonalBest } = useGameStore();
  
  const [showAuth, setShowAuth] = useState(false);
  const [showRank, setShowRank] = useState(false);

  // Initialize
  useEffect(() => {
    // Check auth session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({ 
          id: session.user.id, 
          username: session.user.user_metadata.username || session.user.email?.split('@')[0] || 'Unknown'
        });
      }
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({ 
          id: session.user.id, 
          username: session.user.user_metadata.username || session.user.email?.split('@')[0] || 'Unknown'
        });
      } else {
        setUser(null);
      }
    });

    // Fetch levels
    DataService.fetchLevels().then(data => {
      setLevels(data);
      if (data.length > 0 && !currentLevelId) {
        setCurrentLevelId(data[0].level_id);
      }
    });
  }, []);

  // Sync PB
  useEffect(() => {
    if (user && currentLevelId) {
      DataService.fetchPersonalBest(user.id, currentLevelId).then(pb => setPersonalBest(pb));
    } else {
      setPersonalBest(null);
    }
  }, [user, currentLevelId]);

  // Listen for victory
  useEffect(() => {
    const handleLevelCompleted = async ({ levelId, steps }: { levelId: number, steps: number }) => {
      if (user) {
        const { isNewRecord } = await DataService.submitRecord({ userId: user.id, levelId, steps });
        if (isNewRecord) {
          setPersonalBest(steps);
        }
      }
    };
    
    EventBus.on('level-completed', handleLevelCompleted);
    return () => {
      EventBus.off('level-completed', handleLevelCompleted);
    };
  }, [user]);

  const handleLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newId = parseInt(e.target.value, 10);
    setCurrentLevelId(newId);
    EventBus.emit('load-level', newId);
  };

  const handleReset = () => {
    EventBus.emit('reset-level');
  };

  const handlePrevLevel = () => {
    const idx = levels.findIndex(l => l.level_id === currentLevelId);
    if (idx > 0) {
      const newId = levels[idx - 1].level_id;
      setCurrentLevelId(newId);
      EventBus.emit('load-level', newId);
    }
  };

  const handleNextLevel = () => {
    const idx = levels.findIndex(l => l.level_id === currentLevelId);
    if (idx < levels.length - 1) {
      const newId = levels[idx + 1].level_id;
      setCurrentLevelId(newId);
      EventBus.emit('load-level', newId);
    }
  };

  const currentLevelName = levels.find(l => l.level_id === currentLevelId)?.level_name || '加载中...';

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-gray-900 text-white font-sans">
      
      {/* Top Bar */}
      <div className="h-16 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-6 shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="font-bold text-xl tracking-wider text-blue-400">SOKOBAN</div>
          <div className="h-6 w-px bg-gray-600"></div>
          <div className="text-gray-300 font-medium">{currentLevelName}</div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-gray-900 px-3 py-1.5 rounded-full border border-gray-700">
            <span className="text-gray-400 text-sm">步数</span>
            <span className="font-bold text-blue-400 w-12 text-center">{steps}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <User size={18} className="text-gray-400" />
            <span className="font-medium">{user ? user.username : '游客'}</span>
            {!user ? (
              <button 
                onClick={() => setShowAuth(true)}
                className="ml-2 text-xs bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded transition"
              >
                登录
              </button>
            ) : (
              <button 
                onClick={() => supabase.auth.signOut()}
                className="ml-2 text-xs bg-red-600/80 hover:bg-red-600 px-2 py-1 rounded transition"
              >
                登出
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex relative">
        {/* Game Canvas Container */}
        <div className="flex-1 relative bg-gray-900">
          <GameContainer />
        </div>

        {/* Right Sidebar (Controls) */}
        <div className="w-72 bg-gray-800 border-l border-gray-700 p-6 flex flex-col gap-6 shrink-0 z-10 shadow-lg">
          
          <div className="space-y-2">
            <label className="text-sm text-gray-400 font-medium">选择关卡</label>
            <select 
              value={currentLevelId} 
              onChange={handleLevelChange}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
            >
              {levels.map(l => (
                <option key={l.level_id} value={l.level_id}>{l.level_name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={handlePrevLevel}
              disabled={levels.findIndex(l => l.level_id === currentLevelId) === 0}
              className="flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed py-2 rounded transition"
            >
              <ArrowLeft size={16} /> 上一关
            </button>
            <button 
              onClick={handleNextLevel}
              disabled={levels.findIndex(l => l.level_id === currentLevelId) === levels.length - 1}
              className="flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed py-2 rounded transition"
            >
              下一关 <ArrowRight size={16} />
            </button>
          </div>

          <button 
            onClick={handleReset}
            className="flex items-center justify-center gap-2 bg-red-900/40 hover:bg-red-900/60 text-red-300 py-3 rounded transition border border-red-900/50"
          >
            <RefreshCcw size={18} /> 重置本关
          </button>

          <div className="h-px bg-gray-700 my-2"></div>

          <button 
            onClick={() => setShowRank(true)}
            className="flex items-center justify-center gap-2 bg-yellow-600/20 hover:bg-yellow-600/30 text-yellow-500 py-3 rounded transition border border-yellow-600/30"
          >
            <Trophy size={18} /> 排行榜
          </button>

          {user && (
            <div className="bg-gray-900/50 p-4 rounded border border-gray-700/50 text-center">
              <div className="text-sm text-gray-400 mb-1">本关个人最佳</div>
              <div className="text-2xl font-bold text-blue-400">{personalBest ?? '--'} 步</div>
            </div>
          )}

          <div className="mt-auto">
            <div className="bg-gray-900 p-4 rounded text-sm text-gray-400 space-y-2 border border-gray-800">
              <p className="font-medium text-gray-300">操作说明：</p>
              <p>• 键盘方向键或 W/A/S/D 移动</p>
              <p>• 将所有箱子推到目标点过关</p>
              <p>• 登录后可记录成绩</p>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      {showRank && <RankModal levelId={currentLevelId} levelName={currentLevelName} onClose={() => setShowRank(false)} />}
      {isVictory && <VictoryModal />}
    </div>
  );
};

export default App;
