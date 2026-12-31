
import {
  Plus,
  Bell,
  Clock,
  CalendarDays,
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
  X,
  Sparkles,
  FileText,
  Check,
  Ban
} from "lucide-react";

import { useEffect, useState } from "react";
import api from "../services/api";

const emptyForm = {
  title: "",
  description: "",
  date: "",
  time: ""
};

export default function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reminderResponse, suggestionResponse] =
          await Promise.all([
            api.get("/reminders"),
            api.get("/reminders/suggestions")
          ]);

        setReminders(
          reminderResponse.data.map(item => ({
            ...item,
            id: item._id
          }))
        );

        setSuggestions(suggestionResponse.data);
      } catch (error) {
        console.error("Failed to fetch reminder data:", error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const openNewForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const saveReminder = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.date || !form.time) return;

    try {
      if (editingId) {
        const response = await api.put(`/reminders/${editingId}`, form);

        setReminders(prev =>
          prev.map(item =>
            item.id === editingId
              ? { ...response.data, id: response.data._id }
              : item
          )
        );
      } else {
        const response = await api.post("/reminders", form);

        setReminders(prev => [
          ...prev,
          { ...response.data, id: response.data._id }
        ]);
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
    } catch (error) {
      alert(error.message || "Failed to save reminder");
    }
  };

  const editReminder = (reminder) => {
    setForm({
      title: reminder.title,
      description: reminder.description,
      date: reminder.date,
      time: reminder.time
    });

    setEditingId(reminder.id);
    setShowForm(true);
  };

  const toggleComplete = async (id) => {
    const reminder = reminders.find(item => item.id === id);

    if (!reminder) return;

    try {
      const response = await api.put(`/reminders/${id}`, {
        completed: !reminder.completed
      });

      setReminders(prev =>
        prev.map(item =>
          item.id === id
            ? { ...response.data, id: response.data._id }
            : item
        )
      );
    } catch (error) {
      alert(error.message || "Failed to update reminder");
    }
  };

  const deleteReminder = async (id) => {
    try {
      await api.delete(`/reminders/${id}`);

      setReminders(prev =>
        prev.filter(item => item.id !== id)
      );
    } catch (error) {
      alert(error.message || "Failed to delete reminder");
    }
  };

  const approveSuggestion = async (id) => {
    try {
      const response = await api.post(
        `/reminders/suggestions/${id}/approve`
      );

      const reminder = response.data.reminder;

      setReminders(prev => [
        ...prev,
        { ...reminder, id: reminder._id }
      ]);

      setSuggestions(prev =>
        prev.filter(item => item._id !== id)
      );
    } catch (error) {
      alert(error.message || "Failed to approve suggestion");
    }
  };

  const dismissSuggestion = async (id) => {
    try {
      await api.post(
        `/reminders/suggestions/${id}/dismiss`
      );

      setSuggestions(prev =>
        prev.filter(item => item._id !== id)
      );
    } catch (error) {
      alert(error.message || "Failed to dismiss suggestion");
    }
  };

  const completedCount = reminders.filter(
    item => item.completed
  ).length;

  const pendingCount = reminders.length - completedCount;

  const sortedReminders = [...reminders].sort(
    (a, b) =>
      `${a.date}T${a.time}`.localeCompare(
        `${b.date}T${b.time}`
      )
  );

  if (loading) {
    return (
      <div className="reminders-page">
        Loading reminders...
      </div>
    );
  }

  return (
    <div className="reminders-page">

      <div className="reminders-header">
        <div>
          <h1>Reminders</h1>
          <p>Keep track of what needs your attention.</p>
        </div>

        <button
          className="reminder-add-button"
          onClick={openNewForm}
        >
          <Plus size={18} />
          Add Reminder
        </button>
      </div>

      <div className="reminder-stats">

        <div className="reminder-stat-card">
          <div className="reminder-stat-icon">
            <Bell size={20} />
          </div>
          <div>
            <span>Total Reminders</span>
            <h2>{reminders.length}</h2>
          </div>
        </div>

        <div className="reminder-stat-card">
          <div className="reminder-stat-icon">
            <Clock size={20} />
          </div>
          <div>
            <span>Pending</span>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className="reminder-stat-card">
          <div className="reminder-stat-icon">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>Completed</span>
            <h2>{completedCount}</h2>
          </div>
        </div>

      </div>

      {suggestions.length > 0 && (
        <section className="ai-suggestions-section">

          <div className="ai-suggestions-header">
            <div>
              <h2>
                <Sparkles size={20} />
                AI Suggestions
              </h2>
              <p>
                Organix found important dates in your documents.
                Review them before adding reminders.
              </p>
            </div>

            <span>{suggestions.length} suggestions</span>
          </div>

          <div className="ai-suggestions-list">

            {suggestions.map(suggestion => (

              <div
                className="ai-suggestion-card"
                key={suggestion._id}
              >

                <div className="ai-suggestion-content">

                  <div className="ai-suggestion-title">
                    <Sparkles size={17} />
                    <h3>{suggestion.title}</h3>
                  </div>

                  <p>{suggestion.description}</p>

                  <div className="ai-suggestion-meta">

                    <span>
                      <CalendarDays size={14} />
                      {suggestion.date}
                    </span>

                    <span>
                      <Clock size={14} />
                      {suggestion.time}
                      {suggestion.timeIsEstimated && " (estimated)"}
                    </span>

                    {suggestion.document?.originalName && (
                      <span>
                        <FileText size={14} />
                        {suggestion.document.originalName}
                      </span>
                    )}

                  </div>

                </div>

                <div className="ai-suggestion-actions">

                  <button
                    onClick={() => approveSuggestion(suggestion._id)}
                    title="Approve suggestion"
                    className="ai-approve-button"
                  >
                    <Check size={16} />
                    Approve
                  </button>

                  <button
                    onClick={() => dismissSuggestion(suggestion._id)}
                    title="Dismiss suggestion"
                    className="ai-dismiss-button"
                  >
                    <Ban size={16} />
                    Dismiss
                  </button>

                </div>

              </div>

            ))}

          </div>

        </section>
      )}

      {showForm && (
        <div className="reminder-modal-overlay">
          <form
            className="reminder-form"
            onSubmit={saveReminder}
          >

            <div className="reminder-form-header">
              <h2>
                {editingId ? "Edit Reminder" : "New Reminder"}
              </h2>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <label>Title</label>
            <input
              type="text"
              placeholder="What do you need to remember?"
              value={form.title}
              onChange={e =>
                setForm({ ...form, title: e.target.value })
              }
              required
            />

            <label>Description</label>
            <textarea
              placeholder="Add some details..."
              value={form.description}
              onChange={e =>
                setForm({ ...form, description: e.target.value })
              }
              rows={3}
            />

            <div className="reminder-form-row">

              <div>
                <label>Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={e =>
                    setForm({ ...form, date: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label>Time</label>
                <input
                  type="time"
                  value={form.time}
                  onChange={e =>
                    setForm({ ...form, time: e.target.value })
                  }
                  required
                />
              </div>

            </div>

            <button
              type="submit"
              className="reminder-save-button"
            >
              {editingId ? "Save Changes" : "Create Reminder"}
            </button>

          </form>
        </div>
      )}

      <div className="reminders-list-section">

        <div className="reminders-list-header">
          <h2>All Reminders</h2>
          <span>{pendingCount} pending</span>
        </div>

        {sortedReminders.length === 0 ? (

          <div className="reminders-empty">
            <div>
              <CalendarDays size={32} />
            </div>
            <h3>No reminders yet</h3>
            <p>Create your first reminder to stay organized.</p>
            <button onClick={openNewForm}>
              <Plus size={16} />
              Create Reminder
            </button>
          </div>

        ) : (

          <div className="reminders-list">

            {sortedReminders.map(reminder => (

              <div
                key={reminder.id}
                className={`reminder-item ${
                  reminder.completed ? "completed" : ""
                }`}
              >

                <button
                  className="reminder-check"
                  onClick={() => toggleComplete(reminder.id)}
                  title="Toggle completion"
                >
                  {reminder.completed ? (
                    <CheckCircle2 size={22} />
                  ) : (
                    <Circle size={22} />
                  )}
                </button>

                <div className="reminder-item-content">

                  <h3>{reminder.title}</h3>

                  {reminder.description && (
                    <p>{reminder.description}</p>
                  )}

                  <div className="reminder-date-time">
                    <span>
                      <CalendarDays size={14} />
                      {reminder.date}
                    </span>

                    <span>
                      <Clock size={14} />
                      {reminder.time}
                    </span>
                  </div>

                </div>

                <div className="reminder-item-actions">

                  <button
                    onClick={() => editReminder(reminder)}
                    title="Edit"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    onClick={() => deleteReminder(reminder.id)}
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}
