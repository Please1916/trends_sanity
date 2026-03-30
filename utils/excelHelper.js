const XLSX = require('xlsx');
const path = require('path');

/**
 * Read all data from an Excel sheet
 * @param {string} fileName - Excel file name e.g. 'AutomationTrends.xlsx'
 * @param {string} sheetName - Sheet name e.g. 'Sheet1'
 * @returns {Array} - Array of row objects
 */
function readExcelData(fileName, sheetName) {
  const filePath = path.resolve(__dirname, '../fixtures', fileName);
  const workbook = XLSX.readFile(filePath);
  const sheet    = workbook.Sheets[sheetName];

  if (!sheet) {
    throw new Error(`Sheet "${sheetName}" not found in ${fileName}`);
  }

  const data = XLSX.utils.sheet_to_json(sheet);
  console.log(`✅ Read ${data.length} rows from ${fileName} > ${sheetName}`);
  return data;
}

/**
 * Read a specific column from an Excel sheet
 * @param {string} fileName - Excel file name
 * @param {string} sheetName - Sheet name
 * @param {string} columnName - Column header name
 * @returns {Array} - Array of values from that column
 */
function readColumnData(fileName, sheetName, columnName) {
  const data = readExcelData(fileName, sheetName);
  return data.map(row => row[columnName]).filter(Boolean);
}

module.exports = { readExcelData, readColumnData };