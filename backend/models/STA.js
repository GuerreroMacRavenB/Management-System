const mongoose = require('mongoose');

const staSchema = new mongoose.Schema({
  num: { type: Number },
  taName: { type: String, required: true, trim: true },
  typeCode: {
    type: String,
    enum: ['Nature', 'History_and_Culture', 'Man-Made', 'Events_and_Festivals', 'Sports_and_Recreation', 'Others'],
    required: true
  },
  yearEst: { type: Number },
  region: { type: String, default: 'Region III' },
  provHuc: { type: String, default: 'Tarlac' },
  cityMun: { type: String, required: true },
  reportYear: { type: Number, default: new Date().getFullYear() },
  noOfEmployees: { type: Number, default: 0 },
  noOfFemaleEmployees: { type: Number, default: 0 },
  latitude: { type: Number },
  longitude: { type: Number },
  altitudeM: { type: Number },
  taCategory: { type: String, default: '' },
  ntdpCategory: { type: String, default: '' },
  devtLvl: { type: String, enum: ['Undeveloped', 'Developing', 'Developed', 'Highly Developed'], default: 'Developed' },
  mgt: { type: String, default: '' },
  onlineConnectivity: { type: String, enum: ['Yes', 'No', 'N/A'], default: 'N/A' },
  description: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['draft', 'submitted', 'approved'], default: 'submitted' },
  entryFee: { type: Number, default: 0 },
  visitorsPerYear: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('STA', staSchema);
