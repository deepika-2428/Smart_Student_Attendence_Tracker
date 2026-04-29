const mongoose = require('mongoose');

const ScheduleSchema = new mongoose.Schema({
  dayOfWeek: {
    type: String,
    required: true,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  },
  subject: {
    type: String,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  roomNumber: {
    type: String,
    required: true
  }
});

module.exports = mongoose.model('Schedule', ScheduleSchema);
