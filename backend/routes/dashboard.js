const express = require('express');
const router = express.Router();
const SAE = require('../models/SAE');
const STA = require('../models/STA');
const STE = require('../models/STE');
const User = require('../models/User');
const Visitor = require('../models/Visitor');
const { protect } = require('../middleware/auth');

router.get('/stats', protect, async (req, res) => {
  try {
    const { year } = req.query;
    const yearFilter = year ? { reportYear: parseInt(year) } : {};

    const [
      totalSAE, totalSTA, totalSTE, totalUsers,
      totalVisitors, totalMaleVisitors, totalFemaleVisitors, totalForeignVisitors,
      saeByMun, staByMun, steByMun,
      saeByType, staByType, steByType,
      totalRooms, totalEmployees,
      visitorsByMonth, visitorsBySpot
    ] = await Promise.all([
      SAE.countDocuments(yearFilter),
      STA.countDocuments(yearFilter),
      STE.countDocuments(yearFilter),
      User.countDocuments({ role: 'staff' }),
      Visitor.countDocuments(yearFilter),
      Visitor.countDocuments({ ...yearFilter, gender: 'Male' }),
      Visitor.countDocuments({ ...yearFilter, gender: 'Female' }),
      Visitor.countDocuments({ ...yearFilter, residenceType: 'Foreign' }),
      SAE.aggregate([
        { $match: yearFilter },
        { $group: { _id: '$municipality', count: { $sum: 1 }, rooms: { $sum: '$noOfRooms' } } },
        { $sort: { count: -1 } }
      ]),
      STA.aggregate([
        { $match: yearFilter },
        { $group: { _id: '$cityMun', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      STE.aggregate([
        { $match: yearFilter },
        { $group: { _id: '$cityMun', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      SAE.aggregate([{ $match: yearFilter }, { $group: { _id: '$typeCode', count: { $sum: 1 } } }]),
      STA.aggregate([{ $match: yearFilter }, { $group: { _id: '$typeCode', count: { $sum: 1 } } }]),
      STE.aggregate([{ $match: yearFilter }, { $group: { _id: '$type', count: { $sum: 1 } } }]),
      SAE.aggregate([{ $match: yearFilter }, { $group: { _id: null, total: { $sum: '$noOfRooms' } } }]),
      SAE.aggregate([{ $match: yearFilter }, { $group: { _id: null, total: { $sum: '$noOfEmployees' } } }]),
      Visitor.aggregate([
        { $match: yearFilter },
        { $group: { _id: { month: '$reportMonth' }, count: { $sum: 1 }, local: { $sum: { $cond: [{ $in: ['$residenceType', ['This Municipality', 'This Province']] }, 1, 0] } }, foreign: { $sum: { $cond: [{ $eq: ['$residenceType', 'Foreign'] }, 1, 0] } } } },
        { $sort: { '_id.month': 1 } }
      ]),
      Visitor.aggregate([
        { $match: yearFilter },
        { $group: { _id: '$touristSpot', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 }
      ])
    ]);

    const recentSAE = await SAE.find(yearFilter).sort({ createdAt: -1 }).limit(5).populate('submittedBy', 'name');
    const recentSTA = await STA.find(yearFilter).sort({ createdAt: -1 }).limit(5).populate('submittedBy', 'name');
    const recentVisitors = await Visitor.find(yearFilter).sort({ visitDate: -1 }).limit(5).populate('submittedBy', 'name');

    res.json({
      success: true,
      data: {
        totals: {
          sae: totalSAE, sta: totalSTA, ste: totalSTE, users: totalUsers,
          visitors: totalVisitors, maleVisitors: totalMaleVisitors,
          femaleVisitors: totalFemaleVisitors, foreignVisitors: totalForeignVisitors,
          localVisitors: totalVisitors - totalForeignVisitors,
          rooms: totalRooms[0]?.total || 0,
          employees: totalEmployees[0]?.total || 0
        },
        byMunicipality: { sae: saeByMun, sta: staByMun, ste: steByMun },
        byType: { sae: saeByType, sta: staByType, ste: steByType },
        visitorsByMonth,
        visitorsBySpot,
        recent: { sae: recentSAE, sta: recentSTA, visitors: recentVisitors }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
