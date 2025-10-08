import { useState } from 'react';
import { togetherService } from '../services/togetherService';
import { validateSchema } from '../utils/validators';
import { TOGETHER_CONFIG } from '../config/together.config';

export default function useDatasetGeneration() {
  const [state, setState] = useState({
    status: 'idle', // idle, parsing, confirming, generating, done, error
    schema: null,
    data: [],
    progress: { current: 0, total: 0 },
    error: null,
    apiRequests: 0
  });

  const updateState = (updates) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const parseSchema = async (prompt, rowCount) => {
    try {
      updateState({ status: 'parsing', error: null });
      
      const schema = await togetherService.parseSchema(prompt, rowCount);
      
      const validation = validateSchema(schema);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      updateState({
        status: 'confirming',
        schema: validation.value
      });
    } catch (error) {
      updateState({
        status: 'error',
        error: error.message || 'Не удалось создать схему датасета'
      });
    }
  };

  const confirmSchema = () => {
    updateState({ status: 'confirmed' });
  };

  const editPrompt = () => {
    updateState({ status: 'idle', schema: null });
  };

  const generateData = async () => {
    if (!state.schema) {
      updateState({ status: 'error', error: 'Схема не найдена' });
      return;
    }

    try {
      updateState({
        status: 'generating',
        data: [],
        progress: { current: 0, total: state.schema.row_count },
        error: null
      });

      const batchSize = TOGETHER_CONFIG.generation.batchSize;
      const totalRows = state.schema.row_count;
      const batches = Math.ceil(totalRows / batchSize);
      const allData = [];

      for (let i = 0; i < batches; i++) {
        const currentBatchSize = Math.min(batchSize, totalRows - i * batchSize);
        const startId = i * batchSize + 1;

        const batch = await togetherService.generateBatch(
          state.schema,
          currentBatchSize,
          startId
        );

        allData.push(...batch);

        const apiRequests = togetherService.getRequestsInLastMinute();
        
        updateState({
          data: [...allData],
          progress: {
            current: allData.length,
            total: totalRows
          },
          apiRequests
        });
      }

      updateState({
        status: 'done',
        data: allData,
        progress: { current: totalRows, total: totalRows }
      });
    } catch (error) {
      updateState({
        status: 'error',
        error: error.message || 'Не удалось сгенерировать данные'
      });
    }
  };

  const reset = () => {
    setState({
      status: 'idle',
      schema: null,
      data: [],
      progress: { current: 0, total: 0 },
      error: null,
      apiRequests: 0
    });
  };

  const retry = async () => {
    if (state.status === 'error' && state.schema) {
      await generateData();
    } else {
      reset();
    }
  };

  return {
    state,
    parseSchema,
    confirmSchema,
    editPrompt,
    generateData,
    reset,
    retry
  };
}
