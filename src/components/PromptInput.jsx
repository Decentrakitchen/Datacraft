import React, { useState } from 'react';
import { Sparkles, HelpCircle } from 'lucide-react';
import { EXAMPLE_PROMPTS } from '../utils/llamaPrompts';
import { validatePrompt, validateRowCount } from '../utils/validators';

export default function PromptInput({ onGenerate, loading }) {
  const [prompt, setPrompt] = useState('');
  const [rowCount, setRowCount] = useState(100);
  const [error, setError] = useState('');
  const [showExamples, setShowExamples] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const promptValidation = validatePrompt(prompt);
    if (!promptValidation.valid) {
      setError(promptValidation.error);
      return;
    }

    const rowValidation = validateRowCount(rowCount);
    if (!rowValidation.valid) {
      setError(rowValidation.error);
      return;
    }

    onGenerate(promptValidation.value, rowValidation.value);
  };

  const handleExampleClick = (example) => {
    setPrompt(example);
    setShowExamples(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-3 rounded-xl">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Datacraft</h1>
            <p className="text-gray-600">Генератор синтетических датасетов</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
              Опишите нужный датасет
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Например: 100 пользователей интернет-магазина с именем, email, возрастом и датой регистрации"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none transition-all"
              rows="4"
              disabled={loading}
            />
            
            <button
              type="button"
              onClick={() => setShowExamples(!showExamples)}
              className="mt-2 text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1"
            >
              <HelpCircle className="w-4 h-4" />
              {showExamples ? 'Скрыть примеры' : 'Показать примеры'}
            </button>

            {showExamples && (
              <div className="mt-3 space-y-2">
                <p className="text-sm font-medium text-gray-700">Примеры промптов:</p>
                {EXAMPLE_PROMPTS.map((example, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleExampleClick(example)}
                    className="block w-full text-left px-3 py-2 text-sm text-gray-700 bg-gray-50 hover:bg-purple-50 rounded-lg transition-colors"
                  >
                    {example}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="rowCount" className="block text-sm font-medium text-gray-700 mb-2">
              Количество строк
            </label>
            <input
              id="rowCount"
              type="number"
              value={rowCount}
              onChange={(e) => setRowCount(e.target.value)}
              min="10"
              max="1000"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              disabled={loading}
            />
            <p className="mt-1 text-sm text-gray-500">
              От 10 до 1000 строк (ограничение free tier)
            </p>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-4 px-6 rounded-lg hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Создание...
              </span>
            ) : (
              'Создать датасет'
            )}
          </button>
        </form>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Как это работает:</strong> Llama 3.3 70B сначала создаст схему данных для вашего датасета, 
            затем вы сможете её подтвердить или изменить, после чего начнется генерация данных.
          </p>
        </div>
      </div>
    </div>
  );
}
