
const ReminderSuggestion = require("../models/ReminderSuggestion");
const Reminder = require("../models/Reminder");

const getSuggestions = async (req, res) => {
  try {
    const suggestions = await ReminderSuggestion.find({
      user: req.userId,
      status: "pending"
    })
      .populate("document", "originalName")
      .sort({ createdAt: -1 });

    return res.status(200).json(suggestions);
  } catch (error) {
    console.error("Fetch suggestions error:", error);

    return res.status(500).json({
      message: "Failed to fetch reminder suggestions"
    });
  }
};

const approveSuggestion = async (req, res) => {
  try {
    const suggestion = await ReminderSuggestion.findOne({
      _id: req.params.id,
      user: req.userId,
      status: "pending"
    });

    if (!suggestion) {
      return res.status(404).json({
        message: "Pending suggestion not found"
      });
    }

    const reminder = await Reminder.create({
      user: req.userId,
      title: suggestion.title,
      description: suggestion.description,
      date: suggestion.date,
      time: suggestion.time,
      completed: false
    });

    suggestion.status = "approved";
    suggestion.reminder = reminder._id;

    await suggestion.save();

    return res.status(200).json({
      message: "Reminder suggestion approved",
      reminder
    });
  } catch (error) {
    console.error("Approve suggestion error:", error);

    return res.status(500).json({
      message: "Failed to approve suggestion"
    });
  }
};

const dismissSuggestion = async (req, res) => {
  try {
    const suggestion = await ReminderSuggestion.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId,
        status: "pending"
      },
      {
        status: "dismissed"
      },
      { new: true }
    );

    if (!suggestion) {
      return res.status(404).json({
        message: "Pending suggestion not found"
      });
    }

    return res.status(200).json({
      message: "Suggestion dismissed"
    });
  } catch (error) {
    console.error("Dismiss suggestion error:", error);

    return res.status(500).json({
      message: "Failed to dismiss suggestion"
    });
  }
};

module.exports = {
  getSuggestions,
  approveSuggestion,
  dismissSuggestion
};
