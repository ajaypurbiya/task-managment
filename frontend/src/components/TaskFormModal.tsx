import { useForm } from 'react-hook-form';
import { Task, TaskPriority } from '../types';
import { useEffect } from 'react';

interface TaskFormInputs {
  title: string;
  description: string;
  priority: TaskPriority;
  progress: number;
  dueDate: string;
  category: string;
  tags: string;
}

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TaskFormInputs) => void;
  task?: Task | null; // For editing in the future
  isSubmitting: boolean;
}

const TaskFormModal = ({ isOpen, onClose, onSubmit, task, isSubmitting }: TaskFormModalProps) => {
  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<TaskFormInputs>({
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      priority: task?.priority || TaskPriority.MEDIUM,
      progress: task?.progress || 0,
      dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
      category: task?.category || '',
      tags: task?.tags?.join(', ') || '',
    }
  });

  const progressValue = watch('progress');

  useEffect(() => {
    // Reset form when the modal is opened or the task to edit changes
    if (isOpen) {
      reset({
        title: task?.title || '',
        description: task?.description || '',
        priority: task?.priority || TaskPriority.MEDIUM,
        progress: task?.progress || 0,
        dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        category: task?.category || '',
        tags: task?.tags?.join(', ') || '',
      });
    }
  }, [isOpen, task, reset]);

  if (!isOpen) {
    return null;
  }

  return (
    // Modal backdrop
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4 animate-fadeIn overflow-y-auto" onClick={onClose}>
      {/* Modal content */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all animate-slideIn my-8" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-sky-500 to-emerald-500 px-8 py-6 rounded-t-2xl">
          <h2 className="text-2xl font-bold text-white">{task ? '✏️ Edit Task' : '➕ Add New Task'}</h2>
        </div>

        {/* Modal Body */}
        <div className="p-8 max-h-[calc(100vh-200px)] overflow-y-auto">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-6">
              {/* Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-semibold text-gray-800 mb-2">
                  Task Title *
                </label>
                <input
                  id="title"
                  type="text"
                  placeholder="Enter task title..."
                  {...register('title', { required: 'Title is required' })}
                  className={`input-primary ${errors.title ? 'input-error' : ''}`}
                />
                {errors.title && (
                  <p className="text-error flex items-center gap-1">
                    <span>⚠️</span> {errors.title.message}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-semibold text-gray-800 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  rows={4}
                  placeholder="Enter task description (optional)..."
                  {...register('description')}
                  className="input-primary resize-none"
                />
              </div>

              {/* Priority and Progress - Side by side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="priority" className="block text-sm font-semibold text-gray-800 mb-2">
                    Priority
                  </label>
                  <select
                    id="priority"
                    {...register('priority')}
                    className="input-primary bg-white"
                  >
                    <option value={TaskPriority.LOW}>🟢 Low</option>
                    <option value={TaskPriority.MEDIUM}>🟡 Medium</option>
                    <option value={TaskPriority.HIGH}>🔴 High</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="progress" className="block text-sm font-semibold text-gray-800 mb-2">
                    Progress: {progressValue}%
                  </label>
                  <input
                    id="progress"
                    type="range"
                    min="0"
                    max="100"
                    {...register('progress', {
                      valueAsNumber: true
                    })}
                    className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-sky-500"
                  />
                </div>
              </div>

              {/* Due Date and Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="dueDate" className="block text-sm font-semibold text-gray-800 mb-2">
                    Due Date
                  </label>
                  <input
                    id="dueDate"
                    type="date"
                    {...register('dueDate')}
                    className="input-primary"
                  />
                </div>

                <div>
                  <label htmlFor="category" className="block text-sm font-semibold text-gray-800 mb-2">
                    Category
                  </label>
                  <input
                    id="category"
                    type="text"
                    placeholder="e.g., Work, Personal, Project"
                    {...register('category')}
                    className="input-primary"
                  />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label htmlFor="tags" className="block text-sm font-semibold text-gray-800 mb-2">
                  Tags (comma-separated)
                </label>
                <input
                  id="tags"
                  type="text"
                  placeholder="e.g., important, urgent, frontend"
                  {...register('tags')}
                  className="input-primary"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="mt-8 flex justify-end gap-4">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary px-6 py-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary px-6 py-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="inline-block animate-spin mr-2">⏳</span>
                    Saving...
                  </>
                ) : (
                  task ? '💾 Update Task' : '➕ Create Task'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskFormModal;