import React from 'react';
import { Loader2, Zap } from 'lucide-react';
import { formatDuration } from '../utils/formatters';

export default function GenerationProgress({ progress, apiRequests }) {
  const { current, total } = progress;
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
  
  // Estimate remaining time
  const remainingRows = total - current;
  const batchSize = 20;
  const remainingBatches = Math.ceil(remainingRows / batchSize);
  const secondsPerBatch = 3;
  const estimatedSeconds = remainingBatches * secondsPerBatch;

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-3 rounded-xl animate-pulse">
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Генерация данных</h2>
            <p className="text-gray-600">Создание синтетических записей...</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Progress bar */}
          <div>
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Прогресс</span>
              <span className="font-semibold">{percentage}%</span>
            </div>
            <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500 ease-out"
                style={{ width: `${percentage}%` }}
              >
                <div className="w-full h-full animate-pulse-slow" />
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border border-purple-200">
              <p className="text-sm text-gray-600 mb-1">Создано записей</p>
              <p className="text-3xl font-bold text-gray-900">
                {current} <span className="text-lg text-gray-500">/ {total}</span>
              </p>
            </div>

            <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
              <p className="text-sm text-gray-600 mb-1">Осталось времени</p>
              <p className="text-3xl font-bold text-gray-900">
                {estimatedSeconds > 0 ? (
                  <span className="text-lg">{formatDuration(estimatedSeconds)}</span>
                ) : (
                  <span className="text-lg">Завершение...</span>
                )}
              </p>
            </div>
          </div>

          {/* API usage */}
          {apiRequests !== undefined && (
            <div className="flex items-center gap-2 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <Zap className="w-5 h-5 text-yellow-500" />
              <p className="text-sm text-gray-700">
                API запросов в последнюю минуту: <strong>{apiRequests} / 54</strong>
              </p>
            </div>
          )}

          {/* Animation */}
          <div className="flex justify-center py-4">
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-3 h-3 bg-purple-500 rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              Данные генерируются батчами по 20 строк. Это может занять несколько минут 
              в зависимости от размера датасета и скорости API.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
