
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
  clearTaskError
} from "../features/tasks/taskSlice";

const emptyForm = {
  title: "",
  description: "",
  dueDate: "",
  priority: "medium"
};

const isOverdue = (task) => {
  if (!task.dueDate || task.status === "completed") return false;

  const due = new Date(task.dueDate);
  const today = new Date();

  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  return due < today;
};

export default function Tasks() {
  const dispatch = useDispatch();

  const {
    items: tasks,
    loading,
    saving,
    deleting,
    error
  } = useSelector((state) => state.tasks);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [taskToDelete, setTaskToDelete] = useState(null);

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const query = search.toLowerCase();

      const matchesSearch =
        task.title?.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query);

      const matchesStatus =
        filter === "all" ||
        (filter === "pending" && task.status !== "completed") ||
        (filter === "completed" && task.status === "completed") ||
        (filter === "overdue" && isOverdue(task));

      const matchesPriority =
        priorityFilter === "all" ||
        task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, search, filter, priorityFilter]);

  const handleChange = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value
    }));
  };

  const openCreateForm = () => {
    dispatch(clearTaskError());
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const handleEdit = (task) => {
    dispatch(clearTaskError());

    setForm({
      title: task.title || "",
      description: task.description || "",
      dueDate: task.dueDate
        ? task.dueDate.slice(0, 10)
        : "",
      priority: task.priority || "medium"
    });

    setEditingId(task._id);
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    dispatch(clearTaskError());
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const taskData = {
      ...form,
      dueDate: form.dueDate || null
    };

    try {
      if (editingId) {
        await dispatch(
          updateTask({
            id: editingId,
            updates: taskData
          })
        ).unwrap();
      } else {
        await dispatch(createTask(taskData)).unwrap();
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
    } catch {
      // Error is displayed from Redux state.
    }
  };

  const handleToggleStatus = async (task) => {
    try {
      await dispatch(
        updateTask({
          id: task._id,
          updates: {
            status:
              task.status === "completed"
                ? "pending"
                : "completed"
          }
        })
      ).unwrap();
    } catch {
      // Error is displayed from Redux state.
    }
  };

  const handleDelete = async () => {
    if (!taskToDelete || deleting) return;

    try {
      await dispatch(deleteTask(taskToDelete)).unwrap();
      setTaskToDelete(null);
    } catch {
      // Error is displayed from Redux state.
    }
  };

  return (
    <section className="tasks-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">STAY ORGANIZED</span>
          <h1>My Tasks</h1>
          <p>Manage your work and keep track of what matters.</p>
        </div>

        <button
          className="primary-button"
          onClick={openCreateForm}
        >
          + Create task
        </button>
      </div>

      <div className="task-toolbar">
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All tasks</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="overdue">Overdue</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(event) =>
            setPriorityFilter(event.target.value)
          }
        >
          <option value="all">All priorities</option>
          <option value="high">High priority</option>
          <option value="medium">Medium priority</option>
          <option value="low">Low priority</option>
        </select>
      </div>

      {showForm && (
        <form
          className="task-form-card"
          onSubmit={handleSubmit}
        >
          <div className="task-form-heading">
            <h2>{editingId ? "Edit task" : "Create a task"}</h2>

            <button
              type="button"
              className="text-button"
              onClick={closeForm}
              disabled={saving}
            >
              Close
            </button>
          </div>

          <label>
            Task title
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="What do you need to do?"
              required
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Add some details..."
              rows="3"
            />
          </label>

          <div className="task-form-row">
            <label>
              Due date
              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
              />
            </label>

            <label>
              Priority
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
          </div>

          <button
            className="primary-button"
            type="submit"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Save changes"
                : "Add task"}
          </button>
        </form>
      )}

      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <div className="empty-state">Loading tasks...</div>
      ) : filteredTasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✓</div>
          <h3>No tasks found</h3>
          <p>Create a task or change your search filters.</p>
        </div>
      ) : (
        <div className="task-list">
          {filteredTasks.map((task) => (
            <article className="task-card" key={task._id}>
              <button
                className={`task-check ${
                  task.status === "completed" ? "checked" : ""
                }`}
                onClick={() => handleToggleStatus(task)}
                disabled={saving}
                aria-label="Toggle task completion"
              >
                {task.status === "completed" ? "✓" : ""}
              </button>

              <div className="task-card-content">
                <h3
                  className={
                    task.status === "completed"
                      ? "completed-title"
                      : ""
                  }
                >
                  {task.title}
                </h3>

                {task.description && <p>{task.description}</p>}

                <div className="task-meta">
                  <span className={`priority-tag ${task.priority}`}>
                    {task.priority} priority
                  </span>

                  {task.dueDate && (
                    <span>
                      Due:{" "}
                      {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}

                  <span className="task-status">
                    {task.status === "completed"
                      ? "Completed"
                      : isOverdue(task)
                        ? "Overdue"
                        : "Pending"}
                  </span>
                </div>
              </div>

              <div className="task-actions">
                <button
                  className="text-button"
                  onClick={() => handleEdit(task)}
                >
                  Edit
                </button>

                <button
                  className="text-button delete-button"
                  onClick={() => setTaskToDelete(task._id)}
                  disabled={deleting}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {taskToDelete && (
        <div
          className="modal-overlay"
          onClick={() => {
            if (!deleting) setTaskToDelete(null);
          }}
        >
          <div
            className="delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="delete-modal-icon">!</div>

            <h2 id="delete-modal-title">Delete this task?</h2>

            <p>
              This task will be permanently deleted.
              You won't be able to recover it.
            </p>

            <div className="delete-modal-actions">
              <button
                className="cancel-button"
                onClick={() => setTaskToDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="confirm-delete-button"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
