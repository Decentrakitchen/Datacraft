import React from 'react';
import { CheckCircle, Edit, Lightbulb } from 'lucide-react';
import { formatFieldType, formatConstraints } from '../utils/formatters';

export default function SchemaConfirmation({ schema, onConfirm, onEdit, loading }) {
  if (!schema) return null;

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-xl">
            <Lightbulb className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Предложенная структура</h2>
            <p className="text-gray-600">Проверьте схему датасета перед генерацией</p>
          </div>
        </div>

        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
          <h3 className="font-semibold text-lg text-gray-900 mb-1">{schema.dataset_name}</h3>
          <p className="text-gray-700">{schema.description}</p>
          <p className="text-sm text-gray-600 mt-2">
            Количество строк: <strong>{schema.row_count}</strong>
          </p>
        </div>

        <div className="space-y-4 mb-8">
          <h3 className="text-lg font-semibold text-gray-900">Поля датасета:</h3>
          
          <div className="grid gap-4">
            {schema.fields.map((field, index) => (
              <div
                key={index}
                className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-purple-300 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-900 text-lg">
                      {field.name}
                      {field.constraints?.unique && (
                        <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                          уникальное
                        </span>
                      )}
                    </h4>
                    <p className="text-sm text-gray-600">{field.description}</p>
                  </div>
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                    {formatFieldType(field.type)}
                  </span>
                </div>

                {field.constraints && Object.keys(field.constraints).length > 0 && (
                  <div className="mb-2 text-sm text-gray-600">
                    <strong>Ограничения:</strong> {formatConstraints(field.constraints)}
                  </div>
                )}

                {field.examples && field.examples.length > 0 && (
                  <div className="text-sm">
                    <strong className="text-gray-700">Примеры:</strong>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {field.examples.map((example, i) => (
                        <span
                          key={i}
                          className="bg-white px-3 py-1 rounded border border-gray-300 text-gray-700"
                        >
                          {String(example)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={onEdit}
            disabled={loading}
            className="flex-1 bg-gray-100 text-gray-700 font-semibold py-4 px-6 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            <Edit className="w-5 h-5" />
            Изменить промпт
          </button>

          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold py-4 px-6 rounded-lg hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <CheckCircle className="w-5 h-5" />
            Генерировать данные
          </button>
        </div>

        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            <strong>Совет:</strong> Убедитесь, что все поля и их ограничения соответствуют вашим требованиям. 
            После подтверждения начнется генерация данных, которая может занять несколько минут.
          </p>
        </div>
      </div>
    </div>
  );
}
