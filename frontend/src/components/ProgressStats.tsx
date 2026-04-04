import { useEffect, useState } from 'react';
import { axiosPrivate } from '../api/axios';
import { TaskStats, TaskPriority } from '../types';

const ProgressStats = () => {
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axiosPrivate.get('/tasks/stats/overview');
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch stats', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 animate-pulse">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="card h-32"></div>
        ))}
      </div>
    );
  }

  const stats_items = [
    {
      label: '📊 Total Tasks',
      value: stats.total,
      color: 'from-blue-500 to-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: '✅ Completed',
      value: stats.completed,
      color: 'from-green-500 to-green-600',
      bg: 'bg-green-50',
    },
    {
      label: '⏳ In Progress',
      value: stats.inProgress,
      color: 'from-yellow-500 to-yellow-600',
      bg: 'bg-yellow-50',
    },
    {
      label: '📝 To Do',
      value: stats.todo,
      color: 'from-orange-500 to-orange-600',
      bg: 'bg-orange-50',
    },
    {
      label: '📈 Completion',
      value: `${stats.completionRate}%`,
      color: 'from-purple-500 to-purple-600',
      bg: 'bg-purple-50',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats_items.map((stat, idx) => (
          <div key={idx} className={`card p-4 ${stat.bg}`}>
            <p className="text-sm font-medium text-gray-600 mb-2">{stat.label}</p>
            <p className={`text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="card p-6">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-gray-900">Overall Progress</h3>
              <span className="text-sm font-bold text-sky-600">{stats.avgProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-500"
                style={{ width: `${stats.avgProgress}%` }}
              ></div>
            </div>
          </div>

          {/* Priority Breakdown */}
          <div className="pt-4 border-t border-gray-200">
            <h4 className="font-semibold text-gray-900 mb-3">Tasks by Priority</h4>
            <div className="space-y-2">
              {stats.byPriority.map((item) => {
                const priorityColors = {
                  HIGH: 'bg-red-100 text-red-800',
                  MEDIUM: 'bg-yellow-100 text-yellow-800',
                  LOW: 'bg-green-100 text-green-800',
                };
                const priorityIcons = {
                  HIGH: '🔴',
                  MEDIUM: '🟡',
                  LOW: '🟢',
                };

                return (
                  <div key={item.priority} className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${priorityColors[item.priority as TaskPriority]}`}>
                      {priorityIcons[item.priority as TaskPriority]} {item.priority}
                    </span>
                    <span className="text-sm font-semibold text-gray-600">{item._count.id} tasks</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressStats;
