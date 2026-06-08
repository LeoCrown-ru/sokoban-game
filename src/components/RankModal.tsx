import React, { useEffect, useState } from 'react';
import { DataService } from '../services/dataService';
import { RankItem } from '../types';
import { X } from 'lucide-react';

interface Props {
  levelId: number;
  levelName: string;
  onClose: () => void;
}

export const RankModal: React.FC<Props> = ({ levelId, levelName, onClose }) => {
  const [ranks, setRanks] = useState<RankItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    DataService.fetchRank(levelId).then(data => {
      setRanks(data);
      setLoading(false);
    });
  }, [levelId]);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md relative text-white">
        <button onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-white">
          <X size={24} />
        </button>
        <h2 className="text-2xl font-bold mb-6 text-center">{levelName} - 排行榜</h2>
        
        {loading ? (
          <div className="text-center py-8">加载中...</div>
        ) : ranks.length === 0 ? (
          <div className="text-center py-8 text-gray-400">暂无排行榜数据</div>
        ) : (
          <div className="overflow-hidden rounded border border-gray-700">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-900 text-gray-400">
                <tr>
                  <th className="px-4 py-3 font-medium">排名</th>
                  <th className="px-4 py-3 font-medium">玩家</th>
                  <th className="px-4 py-3 font-medium">步数</th>
                  <th className="px-4 py-3 font-medium">完成时间</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {ranks.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-700/50">
                    <td className="px-4 py-3">{idx + 1}</td>
                    <td className="px-4 py-3 font-medium">{item.username}</td>
                    <td className="px-4 py-3 text-blue-400 font-bold">{item.min_steps}</td>
                    <td className="px-4 py-3 text-gray-400">
                      {new Date(item.finish_time).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
