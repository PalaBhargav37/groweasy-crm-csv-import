const { CRM_FIELDS, ALLOWED_CRM_STATUS, ALLOWED_DATA_SOURCE } = require("../constants");

const BATCH_SIZE = parseInt(process.env.BATCH_SIZE || "20", 10);
const MAX_RETRIES = 2;

function chunk(array, size) {
  const out = [];
  for (let i = 0; i < array.length; i += size) {
    out.push(array.slice(i, i + size));
  }
  return out;
}

function getProvider() {
  const providerName = (process.env.AI_PROVIDER || "gemini").toLowerCase();

  switch (providerName) {
    case "gemini":
      return require("./providers/gemini");

    case "openai":
      return require("./providers/openai");

    case "anthropic":
      return require("./providers/anthropic");

    default:
      throw new Error(`Unknown AI provider: ${providerName}`);
  }
}

/**
 * Validate and sanitize a single AI-returned CRM record.
 */
function sanitizeRecord(rawRecord) {
  const clean = {};

  for (const field of CRM_FIELDS) {
    const value = rawRecord[field];
    clean[field] =
      value === undefined || value === null
        ? ""
        : String(value).replace(/\r?\n/g, "\\n");
  }

  // Validate CRM Status
  if (clean.crm_status && !ALLOWED_CRM_STATUS.includes(clean.crm_status)) {
    clean.crm_note = clean.crm_note
      ? `${clean.crm_note}; original status: ${clean.crm_status}`
      : `original status: ${clean.crm_status}`;

    clean.crm_status = "";
  }

  // Validate Data Source
  if (clean.data_source && !ALLOWED_DATA_SOURCE.includes(clean.data_source)) {
    clean.data_source = "";
  }

  // Must have email or mobile
  const hasEmail =
    clean.email && clean.email.trim().length > 0;

  const hasMobile =
    clean.mobile_without_country_code &&
    clean.mobile_without_country_code.trim().length > 0;

  return {
    record: clean,
    valid: Boolean(hasEmail || hasMobile),
  };
}

/**
 * Run AI extraction over all CSV rows.
 *
 * @param {Record<string,string>[]} rows
 * @param {(progress:{completedBatches:number,totalBatches:number})=>void} [onProgress]
 */
async function extractLeadsFromRows(rows, onProgress) {
  const provider = getProvider();

  const batches = chunk(rows, BATCH_SIZE);

  const allRecords = [];
  const allSkipped = [];
  const batchErrors = [];

  for (let b = 0; b < batches.length; b++) {
    const batchRows = batches[b];
    const baseIndex = b * BATCH_SIZE;

    let lastError = null;
    let succeeded = false;

    for (
      let attempt = 0;
      attempt <= MAX_RETRIES && !succeeded;
      attempt++
    ) {
      try {
        const result = await provider.extractBatch(batchRows);

        const rawRecords = Array.isArray(result.records)
          ? result.records
          : [];

        const rawSkipped = Array.isArray(result.skipped)
          ? result.skipped
          : [];

        for (const rawRecord of rawRecords) {
          const { record, valid } = sanitizeRecord(rawRecord);

          if (valid) {
            allRecords.push(record);
          } else {
            allSkipped.push({
              row_index: baseIndex,
              reason: "no email or mobile number found (post-validation)",
            });
          }
        }

        for (const skip of rawSkipped) {
          allSkipped.push({
            row_index:
              baseIndex +
              (Number.isInteger(skip.row_index) ? skip.row_index : 0),
            reason: skip.reason || "skipped by AI",
          });
        }

        succeeded = true;
      } catch (err) {
        lastError = err;
      }
    }

    if (!succeeded) {
      batchErrors.push({
        batch: b,
        rowRange: [
          baseIndex,
          baseIndex + batchRows.length - 1,
        ],
        error: lastError?.message || "unknown error",
      });

      batchRows.forEach((_, i) => {
        allSkipped.push({
          row_index: baseIndex + i,
          reason: `AI extraction failed for this batch: ${
            lastError?.message || "unknown error"
          }`,
        });
      });
    }

    if (onProgress) {
      onProgress({
        completedBatches: b + 1,
        totalBatches: batches.length,
      });
    }
  }

  return {
    records: allRecords,
    skipped: allSkipped,
    totalImported: allRecords.length,
    totalSkipped: allSkipped.length,
    totalInputRows: rows.length,
    batchErrors,
  };
}

module.exports = {
  extractLeadsFromRows,
  BATCH_SIZE,
};