import { ChangeEvent, useEffect, useMemo, useState, useCallback } from 'react';
import { axiosPrivate } from '../api/axios';
import { Task, TaskStatus, TaskPriority } from '../types';
import _debounce from 'lodash/debounce';
import TaskFormModal from '../components/TaskFormModal';
import ProgressStats from '../components/ProgressStats';
import TaskProgressBar from '../components/TaskProgressBar';

interface TaskFormInputs {
  title: string;
  description: string;
  priority: TaskPriority;
  progress: number;
  dueDate: string;
  category: string;
  tags: string;
}

const Dashboard = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchTasks = useCallback(async (currentSearch: string, currentStatus: string, currentPriority: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (currentSearch) params.append('search', currentSearch);
      if (currentStatus) params.append('status', currentStatus);
      if (currentPriority) params.append('priority', currentPriority);

      const response = await axiosPrivate.get(`/tasks?${params.toString()}`);
      setTasks(response.data);
    } catch (error) {
      console.error('Failed to fetch tasks', error);
      alert('Failed to fetch tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced fetch for search input
  const debouncedFetch = useMemo(
    () => _debounce((s: string, st: string, p: string) => fetchTasks(s, st, p), 500),
    [fetchTasks]
  );

  useEffect(() => {
    debouncedFetch(search, statusFilter, priorityFilter);
    return () => {
      debouncedFetch.cancel();
    };
  }, [search, statusFilter, priorityFilter, debouncedFetch]);

  const handleToggleStatus = async (task: Task): Promise<void> => {
    const newStatus = task.status === TaskStatus.DONE ? TaskStatus.TODO : TaskStatus.DONE;
    try {
      await axiosPrivate.put(`/tasks/${task.id}`, { status: newStatus });
      setTasks(prevTasks =>
        prevTasks.map(t => (t.id === task.id ? { ...t, status: newStatus } : t))
      );
    } catch (error) {
      alert('Failed to update task status.');
    }
  };

  const handleProgressChange = async (taskId: string, progress: number): Promise<void> => {
    try {
      await axiosPrivate.put(`/tasks/${taskId}`, { progress });
      setTasks(prevTasks =>
        prevTasks.map(t => (t.id === taskId ? { ...t, progress } : t))
      );
    } catch (error) {
      alert('Failed to update task progress.');
    }
  };

  const handleAddTask = async (data: TaskFormInputs) => {
    setIsSubmitting(true);
    try {
      const response = await axiosPrivate.post('/tasks', {
        title: data.title,
        description: data.description,
        priority: data.priority,
        progress: data.progress,
        dueDate: data.dueDate || null,
        category: data.category || null,
        tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
      });
      const newTask = response.data;
      setTasks(prevTasks => [newTask, ...prevTasks]);
      alert('Task added successfully!');
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      alert('Failed to add task.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-green-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">📊 Task Dashboard</h1>
              <p className="text-gray-600">Track and manage your tasks with advanced progress tracking</p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="btn-primary px-6 py-3 shadow-lg whitespace-nowrap"
            >
              + Add New Task
            </button>
          </div>
        </div>

        {/* Progress Stats */}
        <ProgressStats />

        {/* Search and Filter Section */}
        <div className="my-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              placeholder="🔍 Search tasks..."
              value={search}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
              className="input-primary col-span-1 md:col-span-2"
            />
            <select
              value={statusFilter}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
              className="input-primary bg-white"
            >
              <option value="">📋 All Statuses</option>
              <option value={TaskStatus.TODO}>📝 To Do</option>
              <option value={TaskStatus.IN_PROGRESS}>⏳ In Progress</option>
              <option value={TaskStatus.DONE}>✅ Done</option>
            </select>
            <select
              value={priorityFilter}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setPriorityFilter(e.target.value)}
              className="input-primary bg-white"
            >
              <option value="">🎯 All Priorities</option>
              <option value={TaskPriority.HIGH}>🔴 High</option>
              <option value={TaskPriority.MEDIUM}>🟡 Medium</option>
              <option value={TaskPriority.LOW}>🟢 Low</option>
            </select>
          </div>
        </div>

        {/* Tasks Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-96">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-300 border-t-sky-500"></div>
              <p className="text-gray-600 font-medium">Loading tasks...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.length > 0 ? (
              tasks.map((task, index) => (
                <div
                  key={task.id}
                  className="animate-fadeIn"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <TaskProgressBar task={task} onProgressChange={handleProgressChange} onToggleStatus={handleToggleStatus} />
                </div>
              ))
            ) : (
              <div className="col-span-full">
                <div className="card p-12 text-center">
                  <div className="text-6xl mb-4">📭</div>
                  <p className="text-xl font-semibold text-gray-700 mb-2">No tasks found</p>
                  <p className="text-gray-500 mb-6">
                    {search || statusFilter || priorityFilter ? 'Try adjusting your filters' : 'Create your first task to get started'}
                  </p>
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn-primary px-6 py-2"
                  >
                    + Create Task
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal */}
        <TaskFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleAddTask}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
};

export default Dashboard;