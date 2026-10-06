const auditLogService = require("../services/auditLogService");

const createAuditLog = async (req, res) => {
  try {
    const userId = req.user ? req.user.userId : req.body.userId;
    const { action, entityType, entityId, oldData, newData } = req.body;

    const log = await auditLogService.logAction({
      userId,
      action,
      entityType,
      entityId,
      oldData,
      newData,
    });

    return res.status(201).json({
      success: true,
      message: "Audit log recorded successfully",
      data: log,
    });
  } catch (error) {
    console.error("Create audit log error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to record audit log",
    });
  }
};

const getAuditLogs = async (req, res) => {
  try {
    const { userId, action, entityType, entityId, page, limit } = req.query;

    const result = await auditLogService.getAuditLogs(
      { userId, action, entityType, entityId },
      page,
      limit
    );

    return res.status(200).json({
      success: true,
      message: "Audit logs retrieved successfully",
      data: result.logs,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get audit logs error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve audit logs",
    });
  }
};

const getAuditLogById = async (req, res) => {
  try {
    const { id } = req.params;

    const log = await auditLogService.getAuditLogById(id);

    return res.status(200).json({
      success: true,
      message: "Audit log details retrieved successfully",
      data: log,
    });
  } catch (error) {
    console.error("Get audit log by id error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve audit log details",
    });
  }
};

module.exports = {
  createAuditLog,
  getAuditLogs,
  getAuditLogById,
};
