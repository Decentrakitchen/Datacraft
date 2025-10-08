export const TOGETHER_CONFIG = {
  apiUrl: 'https://api.together.xyz/v1/chat/completions',
  model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
  
  // Rate limits
  rateLimits: {
    requestsPerMinute: 60,
    safetyMargin: 0.9  // Use only 90% of limit (54 req/min)
  },
  
  // Generation settings
  generation: {
    batchSize: 20,           // Rows per request
    maxTokensPerRequest: 4096,
    temperature: 0.7,
    jsonMode: true           // response_format: json_object
  },
  
  // Limits
  limits: {
    minRows: 10,
    maxRows: 1000,           // Free tier limit
    maxFields: 20,
    contextWindow: 128000    // Llama 3.3 context
  },
  
  // Timeouts
  timeouts: {
    schema: 30000,           // 30 sec for schema
    dataGeneration: 30000    // 30 sec for data batch
  }
};

export const getApiKey = () => {
  const key = import.meta.env.VITE_TOGETHER_API_KEY;
  if (!key || key === 'your_api_key_here') {
    throw new Error('Together API key not configured. Please set VITE_TOGETHER_API_KEY in .env file');
  }
  return key;
};
