const Reminder = require("../models/Reminder");

const getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({
      user: req.userId
    }).sort({ date: 1, time: 1 });

    res.status(200).json(reminders);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch reminders"
    });
  }
};

const createReminder = async (req, res) => {
  try {
    const { title, description, date, time } = req.body;

    if (!title?.trim() || !date || !time) {
      return res.status(400).json({
        message: "Title, date and time are required"
      });
    }

    const reminder = await Reminder.create({
      user: req.userId,
      title: title.trim(),
      description,
      date,
      time
    });

    res.status(201).json(reminder);
  } catch (error) {
    res.status(500).json({
      message: "Failed to create reminder"
    });
  }
};

const updateReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!reminder) {
      return res.status(404).json({
        message: "Reminder not found"
      });
    }

    const { title, description, date, time, completed } = req.body;

    if (title !== undefined) reminder.title = title.trim();
    if (description !== undefined) reminder.description = description;
    if (date !== undefined) reminder.date = date;
    if (time !== undefined) reminder.time = time;
    if (completed !== undefined) reminder.completed = completed;

    await reminder.save();

    res.status(200).json(reminder);
  } catch (error) {
    res.status(500).json({
      message: "Failed to update reminder"
    });
  }
};

const deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });

    if (!reminder) {
      return res.status(404).json({
        message: "Reminder not found"
      });
    }

    res.status(200).json({
      message: "Reminder deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete reminder"
    });
  }
};

module.exports = {
  getReminders,
  createReminder,
  updateReminder,
  deleteReminder
};