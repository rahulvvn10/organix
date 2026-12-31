import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchTasks } from "../features/tasks/taskSlice";

export default function Dashboard() {
  const dispatch = useDispatch();
  const { items: tasks, loading } = useSelector((state) => state.tasks);
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const stats = useMemo(() => {
    const completed = tasks.filter(
      (task) => task.status === "completed"
    ).length;

    const pending = tasks.length - completed;

    const overdue = tasks.filter(
      (task) =>
        task.status !== "completed" &&
        task.dueDate &&
        new Date(task.dueDate).setHours(0, 0, 0, 0) <
          new Date().setHours(0, 0, 0, 0)
    ).length;

    return {
      total: tasks.length,
      completed,
      pending,
      overdue
    };
  }, [tasks]);

  const recentTasks = [...tasks]
    .sort((a, b) => {
      const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
      const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
      return dateA - dateB;
    })
    .slice(0, 5);

  return (
    <section className="dashboard">
      <div className="welcome-section">
        <div>
          <span className="eyebrow">YOUR PERSONAL WORKSPACE</span>
          <h1>Welcome back, {user?.name?.split(" ")[0] || "there"} 👋</h1>
          <p>Here's what's happening in your workspace today.</p>
        </div>

        <Link to="/assistant" className="welcome-action">
          Ask your AI assistant <span>→</span>
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon lavender">▤</div>
          <p>Total tasks</p>
          <h2>{stats.total}</h2>
          <span>All your tasks</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">◷</div>
          <p>Pending</p>
          <h2>{stats.pending}</h2>
          <span>Still to be done</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">✓</div>
          <p>Completed</p>
          <h2>{stats.completed}</h2>
          <span>Tasks finished</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">!</div>
          <p>Overdue</p>
          <h2>{stats.overdue}</h2>
          <span>Past their due date</span>
        </div>
      </div>

      <div className="dashboard-panels">
        <div className="dashboard-panel recent-tasks-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent tasks</h2>
              <p>Your upcoming work at a glance</p>
            </div>
            <Link to="/tasks">View all →</Link>
          </div>

          {loading ? (
            <div className="empty-state">Loading tasks...</div>
          ) : recentTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">✓</div>
              <h3>Your task list is clear</h3>
              <p>Add a task to start organizing your day.</p>
              <Link to="/tasks" className="panel-action">
                Create your first task
              </Link>
            </div>
          ) : (
            <div className="dashboard-task-list">
              {recentTasks.map((task) => (
                <div className="dashboard-task" key={task._id}>
                  <div>
                    <h3>{task.title}</h3>
                    <p>
                      {task.dueDate
                        ? `Due ${new Date(task.dueDate).toLocaleDateString()}`
                        : "No due date"}
                    </p>
                  </div>

                  <span
                    className={`priority-tag ${task.priority || "medium"}`}
                  >
                    {task.priority || "medium"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dashboard-panel assistant-panel">
          <div className="assistant-symbol">✦</div>
          <span className="eyebrow">ORGANIX AI</span>
          <h2>Your personal AI assistant</h2>
          <p>
            Ask questions, get help organizing your work, and interact with
            your documents from one place.
          </p>
          <Link to="/assistant" className="panel-action">
            Open AI assistant →
          </Link>
        </div>
      </div>
    </section>
  );
}