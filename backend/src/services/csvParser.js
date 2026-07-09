const { parse } = require("csv-parse/sync");

/**
 * Parses a raw CSV buffer/string into an array of row objects keyed by the
 * CSV's own header names. Deliberately does NOT assume any fixed column
 * names -- that mapping is the AI's job later in the pipeline.
 *
 * @param {Buffer|string} csvContent
 * @returns {{ rows: Record<string,string>[], headers: string[] }}
 */
function parseCsv(csvContent) {
  const text = Buffer.isBuffer(csvContent) ? csvContent.toString("utf-8") : csvContent;

  const records = parse(text, {
    columns: true, // use first row as header, output objects
    skip_empty_lines: true,
    trim: true,
    relax_column_count: true, // tolerate ragged rows instead of throwing
    bom: true,
  });

  const headers = records.length > 0 ? Object.keys(records[0]) : [];

  return { rows: records, headers };
}

module.exports = { parseCsv };
