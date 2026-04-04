import { Task, TaskPriority, TaskStatus } from '../types';

interface TaskProgressBarProps {
  task: Task;
  onProgressChange: (taskId: string, progress: number) => void;
  onToggleStatus: (task: Task) => void;
}

const TaskProgressBar = ({ task, onProgressChange, onToggleStatus }: TaskProgressBarProps) => {
  const priorityColors = {
    HIGH: 'border-l-4 border-l-red-500',
    MEDIUM: 'border-l-4 border-l-yellow-500',
    LOW: 'border-l-4 border-l-green-500',
  };

  const priorityBadges = {
    HIGH: 'bg-red-100 text-red-800',
    MEDIUM: 'bg-yellow-100 text-yellow-800',
    LOW: 'bg-green-100 text-green-800',
  };

  const statusBadges = {
    [TaskStatus.TODO]: 'bg-blue-100 text-blue-800',
    [TaskStatus.IN_PROGRESS]: 'bg-yellow-100 text-yellow-800',
    [TaskStatus.DONE]: 'bg-green-100 text-green-800',
  };

  const statusEmojis = {
    [TaskStatus.TODO]: '📝',
    [TaskStatus.IN_PROGRESS]: '⏳',
    [TaskStatus.DONE]: '✅',
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== TaskStatus.DONE;

  return (
    <div className={`card p-5 hover:shadow-lg transition-all duration-200 ${priorityColors[task.priority as TaskPriority]}`}>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 group-hover:text-sky-600 transition-colors">{task.title}</h3>
            <p className="text-sm text-gray-600 mt-1 line-clamp-1">{task.description || 'No description'}</p>
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2">
          <span className={`px-2 py-1 rounded text-xs font-semibold ${statusBadges[task.status]}`}>
            {statusEmojis[task.status]} {task.status.replace('_', ' ')}
          </span>
          <span className={`px-2 py-1 rounded text-xs font-semibold ${priorityBadges[task.priority as TaskPriority]}`}>
            {task.priority}
          </span>
          {task.category && (
            <span className="px-2 py-1 rounded text-xs font-semibold bg-purple-100 text-purple-800">
              {task.category}
            </span>
          )}
          {isOverdue && (
            <span className="px-2 py-1 rounded text-xs font-semibold bg-red-100 text-red-800">
              ⚠️ Overdue
            </span>
          )}
        </div>

        {/* Progress Section */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-gray-700">Progress</span>
            <span className="text-sm font-bold text-sky-600">{task.progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${task.progress}%` }}
            ></div>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            title="Adjust task progress"
            aria-label="Adjust task progress"
            value={task.progress}
            onChange={(e) => onProgressChange(task.id, parseInt(e.target.value, 10))}
            className="w-full h-1 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-3 border-t border-gray-200">
            <button
              type="button"
              onClick={() => onToggleStatus(task)}
              className="btn-secondary px-4 py-2 rounded-lg"
            >
              {task.status === TaskStatus.DONE ? 'Reopen Task' : 'Complete Task'}
            </button>
            <span className="text-xs text-gray-500">
              {task.dueDate ? `📅 ${new Date(task.dueDate).toLocaleDateString()}` : 'No due date'}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center text-xs text-gray-500 pt-2">
          <span>{task.tags?.length > 0 ? `🏷️ ${task.tags.join(', ')}` : ''}</span>
          <span className="text-right text-gray-500">{task.category || ''}</span>
        </div>
      </div>
    </div>
  );
};

export default TaskProgressBar;
