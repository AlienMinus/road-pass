const TransitPass = require('../models/TransitPass');

/**
 * Create a new transit pass and record creator metadata.
 */
async function createPass(req, res) {
  try {
    const { passNo, serial } = await TransitPass.generatePassNo();

    const passData = {
      passNo,
      serial,
      book: req.body.book,
      fromDateTime: new Date(req.body.fromDT),
      toDateTime: new Date(req.body.toDT),
      circle: 'BHADRAK',
      quarry: 'MANKIDIA - KA',
      licensee: 'SUSANTA KUMAR SAHOO',
      destination: req.body.dest,
      route: req.body.route,
      mineral: 'SAND',
      permitNo: req.body.permit,
      permitDate: req.body.permitDate,
      quantity: req.body.qty,
      vehicle: req.body.vehicle,
      length: req.body.len,
      breadth: req.body.br,
      height: req.body.ht,
      cubicContent: req.body.cc,
      grossWeight: req.body.gw,
      tareWeight: req.body.tw,
      mineralWeight: req.body.mw,
      driverName: req.body.driverName,
      district: req.body.district,
      tahasil: req.body.tahasil,
      carrierType: req.body.carrierType,
      createdBy: req.user ? req.user._id : null,
      createdByUsername: req.user ? req.user.username : null,
    };

    const newPass = new TransitPass(passData);
    await newPass.save();

    res.status(201).json({
      success: true,
      message: 'Transit Pass created successfully',
      data: newPass,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating transit pass',
      error: error.message,
    });
  }
}

/**
 * Get all transit passes ordered newest to oldest.
 * Supports optional ?page=&limit= query params for paginated responses while
 * remaining backward compatible when omitted.
 */
async function getAllPasses(req, res) {
  try {
    const hasPagination =
      req.query.page !== undefined || req.query.limit !== undefined;

    if (hasPagination) {
      const page = Math.max(1, parseInt(req.query.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
      const skip = (page - 1) * limit;

      const [total, passes] = await Promise.all([
        TransitPass.countDocuments(),
        TransitPass.find()
          .sort({ createdAt: -1, _id: -1 })
          .skip(skip)
          .limit(limit),
      ]);

      return res.status(200).json({
        success: true,
        count: passes.length,
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        data: passes,
      });
    }

    const passes = await TransitPass.find().sort({ createdAt: -1, _id: -1 });
    return res.status(200).json({
      success: true,
      count: passes.length,
      data: passes,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error fetching transit passes',
      error: error.message,
    });
  }
}

/**
 * Get a single transit pass by MongoDB ID.
 */
async function getPassById(req, res) {
  try {
    const pass = await TransitPass.findById(req.params.id);
    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Transit pass not found',
      });
    }
    return res.status(200).json({
      success: true,
      data: pass,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error fetching transit pass',
      error: error.message,
    });
  }
}

/**
 * Update a transit pass by MongoDB ID.
 */
async function updatePass(req, res) {
  try {
    const updatePayload = {
      ...req.body,
      updatedAt: new Date(),
    };

    const pass = await TransitPass.findByIdAndUpdate(
      req.params.id,
      updatePayload,
      { new: true, runValidators: true }
    );

    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Transit pass not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Transit pass updated successfully',
      data: pass,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error updating transit pass',
      error: error.message,
    });
  }
}

/**
 * Delete a transit pass by MongoDB ID.
 */
async function deletePass(req, res) {
  try {
    const pass = await TransitPass.findByIdAndDelete(req.params.id);
    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Transit pass not found',
      });
    }
    return res.status(200).json({
      success: true,
      message: 'Transit pass deleted successfully',
      data: pass,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error deleting transit pass',
      error: error.message,
    });
  }
}

module.exports = {
  createPass,
  getAllPasses,
  getPassById,
  updatePass,
  deletePass,
};
