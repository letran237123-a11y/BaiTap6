const { successResponse } = require("../utils/apiResponse");
const AppError = require("../utils/appError");
const { createReport, getReportById, listReports } = require("../data/appStore");
const { domainEvents, DOMAIN_EVENTS } = require("../events/domainEvents");

async function createReportHandler(req, res, next) {
  try {
    const report = await createReport({
      ...req.body,
      requestedBy: req.user.id,
      generatedAt: new Date().toISOString(),
    });
    domainEvents.emit(DOMAIN_EVENTS.REPORT_CREATED, report);
    return successResponse(res, "Report created", { report }, 201);
  } catch (error) {
    return next(error);
  }
}

async function getReports(req, res, next) {
  try {
    const reports = await listReports();
    return successResponse(res, "Get reports success", { reports });
  } catch (error) {
    return next(error);
  }
}

async function getReportByIdHandler(req, res, next) {
  try {
    const report = await getReportById(req.params.id);
    if (!report) {
      throw new AppError("Report not found", 404);
    }
    return successResponse(res, "Get report success", { report });
  } catch (error) {
    return next(error);
  }
}

async function downloadReportCsv(req, res, next) {
  try {
    const report = await getReportById(req.params.id);
    if (!report) {
      throw new AppError("Report not found", 404);
    }

    const rows = [
      ["title", "type", "status", "fromDate", "toDate", "generatedAt"].join(","),
      [report.title, report.type, report.status, report.fromDate, report.toDate, report.generatedAt].join(","),
    ].join("\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="report-${report.id}.csv"`);
    return res.status(200).send(rows);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createReport: createReportHandler,
  getReports,
  getReportById: getReportByIdHandler,
  downloadReportCsv,
};
