const auditLogModel = require("../models/auditLogModel");

const logAction = async ({ userId, action, entityType, entityId, oldData, newData }) => {
  if (!action || !action.trim()) {
    const error = new Error("Action is required for audit log");
    error.statusCode = 400;
    throw error;
  }

  const log = await auditLogModel.createAuditLog({
    userId,
    action: action.toUpperCase().trim(),
    entityType: entityType ? entityType.toUpperCase().trim() : null,
    entityId: entityId ? parseInt(entityId, 10) : null,
    oldData,
    newData,
  });

  return log;
};

const getAuditLogs = async (filters = {}, page = 1, limit = 10) => {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 10);

  const result = await auditLogModel.getAllAuditLogs(filters, {
    page: pageNum,
    limit: limitNum,
  });

  return {
    logs: result.logs,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalLogs: result.total,
      totalPages: Math.ceil(result.total / limitNum) || 1,
    },
  };
};

const getAuditLogById = async (id) => {
  const log = await auditLogModel.getAuditLogById(id);
  if (!log) {
    const error = new Error("Audit log entry not found");
    error.statusCode = 404;
    throw error;
  }
  return log;
};

module.exports = {
  logAction,
  getAuditLogs,
  getAuditLogById,
};
