import React, { useEffect } from 'react';
import PromptInput from './components/PromptInput';
import SchemaConfirmation from './components/SchemaConfirmation';
import GenerationProgress from './components/GenerationProgress';
import DataPreview from './components/DataPreview';
import ErrorMessage from './components/ErrorMessage';
import useDatasetGeneration from './hooks/useDatasetGeneration';

function App() {
  const {
    state,
    parseSchema,
    confirmSchema,
    editPrompt,
    generateData,
    reset,
    retry
  } = useDatasetGeneration();

  // Auto-start generation after schema confirmation
  useEffect(() => {
    if (state.status === 'confirmed') {
      generateData();
    }
  }, [state.status]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 py-12 px-4">
      {/* Header */}
      <div className="max-w-4xl mx-auto text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-md mb-4">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-sm font-medium text-gray-700">
            Powered by Llama 3.3 70B Instruct Turbo
          </span>
        </div>
      </div>

      {/* Main content */}
      {state.status === 'idle' && (
        <PromptInput
          onGenerate={parseSchema}
          loading={false}
        />
      )}

      {state.status === 'parsing' && (
        <PromptInput
          onGenerate={parseSchema}
          loading={true}
        />
      )}

      {state.status === 'confirming' && (
        <SchemaConfirmation
          schema={state.schema}
          onConfirm={confirmSchema}
          onEdit={editPrompt}
          loading={false}
        />
      )}

      {(state.status === 'confirmed' || state.status === 'generating') && (
        <GenerationProgress
          progress={state.progress}
          apiRequests={state.apiRequests}
        />
      )}

      {state.status === 'done' && (
        <DataPreview
          data={state.data}
          schema={state.schema}
          onReset={reset}
        />
      )}

      {state.status === 'error' && (
        <ErrorMessage
          error={state.error}
          onRetry={state.schema ? retry : null}
          onReset={reset}
        />
      )}

      {/* Footer */}
      <footer className="max-w-4xl mx-auto text-center mt-12 text-sm text-gray-600">
        <p>
          Создано с помощью{' '}
          <a
            href="https://www.together.ai/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-600 hover:text-purple-700 font-medium"
          >
            Together AI
          </a>
          {' '}• Модель: meta-llama/Llama-3.3-70B-Instruct-Turbo
        </p>
      </footer>
    </div>
  );
}

export default App;
