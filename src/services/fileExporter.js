import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export const exportToCSV = (data, filename = 'dataset') => {
  const csv = Papa.unparse(data);
  downloadFile(csv, `${filename}.csv`, 'text/csv');
};

export const exportToJSON = (data, filename = 'dataset') => {
  const json = JSON.stringify(data, null, 2);
  downloadFile(json, `${filename}.json`, 'application/json');
};

export const exportToExcel = (data, filename = 'dataset') => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Dataset');
  
  // Auto-size columns
  const maxWidth = 50;
  const colWidths = [];
  
  if (data.length > 0) {
    const keys = Object.keys(data[0]);
    keys.forEach((key, i) => {
      let maxLen = key.length;
      data.forEach(row => {
        const cellValue = String(row[key] || '');
        maxLen = Math.max(maxLen, cellValue.length);
      });
      colWidths[i] = { wch: Math.min(maxLen + 2, maxWidth) };
    });
    worksheet['!cols'] = colWidths;
  }
  
  XLSX.writeFile(workbook, `${filename}.xlsx`);
};

const downloadFile = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const getDatasetStats = (data) => {
  if (!data || data.length === 0) {
    return {
      rows: 0,
      columns: 0,
      size: 0,
      sizeFormatted: '0 Bytes'
    };
  }
  
  const json = JSON.stringify(data);
  const bytes = new Blob([json]).size;
  
  return {
    rows: data.length,
    columns: Object.keys(data[0]).length,
    size: bytes,
    sizeFormatted: formatFileSize(bytes)
  };
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};
