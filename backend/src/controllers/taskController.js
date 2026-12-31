const Task = require("../models/Task");

const createTask = async (req, res) => {
  try {
    const { title, description, dueDate, priority, relatedDocument } = req.body;

    if (!title || !dueDate) {
      return res.status(400).json({
        message: "Title and due date are required"
      });
    }

    const task = await Task.create({
      user: req.userId,
      title,
      description,
      dueDate,
      priority,
      relatedDocument,
      source: "manual"
    });

    res.status(201).json({
      message: "Task created successfully",
      task
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create task",
      error: error.message
    });
  }
};


const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      user: req.userId
    }).sort({ dueDate: 1 });

    res.status(200).json({
      count: tasks.length,
      tasks
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve tasks",
      error: error.message
    });
  }
};


const getTaskById = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.status(200).json({ task });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve task",
      error: error.message
    });
  }
};


const updateTask = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "dueDate",
      "priority",
      "status"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.status(200).json({
      message: "Task updated successfully",
      task
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update task",
      error: error.message
    });
  }
};


const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.status(200).json({
      message: "Task deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete task",
      error: error.message
    });
  }
};
const createAITask = async (req, res) => {
  try {
    const { title, description, dueDate, priority } = req.body;

    if (!title || !dueDate) {
      return res.status(400).json({
        message: "Title and due date are required"
      });
    }

    const task = await Task.create({
      user: req.userId,
      title,
      description,
      dueDate,
      priority,
      source: "ai"
    });

    return res.status(201).json({
      message: "AI task created successfully",
      task
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to create AI task"
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  createAITask
};