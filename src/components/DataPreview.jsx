import React, { useState } from 'react';
import { Database, Download, RefreshCw, FileJson, FileSpreadsheet, FileText } from 'lucide-react';
import { exportToCSV, exportToJSON, exportToExcel, getDatasetStats } from '../services/fileExporter';

export default function DataPreview({ data, schema, onReset }) {
  const [exportFormat, setExportFormat] = useState('csv');
  const stats = getDatasetStats(data);
  
  const previewData = data.slice(0, 10);
  const columns = data.length > 0 ? Object.keys(data[0]) : [];

  const handleExport = () => {
    const filename = schema?.dataset_name?.toLowerCase().replace(/\s+/g, '_') || 'dataset';
    
    switch (exportFormat) {
      case 'csv':
        exportToCSV(data, filename);
        break;
      case 'json':
        exportToJSON(data, filename);
        break;
      case 'excel':
        exportToExcel(data, filename);
        break;
      default:
        break;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-green-500 to-emerald-500 p-3 rounded-xl">
              <Database className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Датасет готов!</h2>
              <p className="text-gray-600">Превью и экспорт данных</p>
            </div>
          </div>
          
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Создать новый
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border border-purple-200">
            <p className="text-sm text-gray-600 mb-1">Строк</p>
            <p className="text-2xl font-bold text-gray-900">{stats.rows}</p>
          </div>
          
          <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
            <p className="text-sm text-gray-600 mb-1">Столбцов</p>
            <p className="text-2xl font-bold text-gray-900">{stats.columns}</p>
          </div>
          
          <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200">
            <p className="text-sm text-gray-600 mb-1">Размер</p>
            <p className="text-2xl font-bold text-gray-900">{stats.sizeFormatted}</p>
          </div>
        </div>

        {/* Preview table */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Превью данных (первые 10 строк)
          </h3>
          
          <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {previewData.map((row, rowIndex) => (
                  <tr key={rowIndex} className="hover:bg-gray-50">
                    {columns.map((column) => (
                      <td
                        key={column}
                        className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap"
                      >
                        {String(row[column])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {data.length > 10 && (
            <p className="text-sm text-gray-600 mt-2">
              Показано {previewData.length} из {data.length} строк
            </p>
          )}
        </div>

        {/* Export section */}
        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Экспорт данных</h3>
          
          <div className="flex gap-4 mb-4">
            <button
              onClick={() => setExportFormat('csv')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                exportFormat === 'csv'
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-purple-300'
              }`}
            >
              <FileText className="w-5 h-5" />
              <span className="font-medium">CSV</span>
            </button>
            
            <button
              onClick={() => setExportFormat('json')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                exportFormat === 'json'
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-purple-300'
              }`}
            >
              <FileJson className="w-5 h-5" />
              <span className="font-medium">JSON</span>
            </button>
            
            <button
              onClick={() => setExportFormat('excel')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                exportFormat === 'excel'
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-purple-300'
              }`}
            >
              <FileSpreadsheet className="w-5 h-5" />
              <span className="font-medium">Excel</span>
            </button>
          </div>

          <button
            onClick={handleExport}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-4 px-6 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <Download className="w-5 h-5" />
            Скачать {exportFormat.toUpperCase()}
          </button>
        </div>
      </div>
    </div>
  );
}
