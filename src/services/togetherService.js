import { TOGETHER_CONFIG, getApiKey } from '../config/together.config.js';
import { rateLimiter } from '../utils/rateLimiter.js';

class TogetherService {
  constructor() {
    this.apiUrl = TOGETHER_CONFIG.apiUrl;
    this.model = TOGETHER_CONFIG.model;
  }

  async callLlama(messages, options = {}) {
    const apiKey = getApiKey();
    
    const requestBody = {
      model: this.model,
      messages,
      temperature: options.temperature || TOGETHER_CONFIG.generation.temperature,
      max_tokens: options.max_tokens || TOGETHER_CONFIG.generation.maxTokensPerRequest,
      ...(options.jsonMode && { response_format: { type: 'json_object' } })
    };

    const makeRequest = async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(
        () => controller.abort(),
        options.timeout || TOGETHER_CONFIG.timeouts.dataGeneration
      );

      try {
        const response = await fetch(this.apiUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.error?.message || 
            `API Error: ${response.status} ${response.statusText}`
          );
        }

        const data = await response.json();
        
        if (!data.choices || !data.choices[0] || !data.choices[0].message) {
          throw new Error('Invalid API response format');
        }

        return data.choices[0].message.content;
      } catch (error) {
        if (error.name === 'AbortError') {
          throw new Error('Запрос превысил время ожидания. Попробуйте еще раз.');
        }
        throw error;
      }
    };

    // Use rate limiter
    return await rateLimiter.addRequest(makeRequest);
  }

  async parseSchema(userPrompt, rowCount) {
    const systemPrompt = `You are a dataset schema designer. Your task is to create a detailed JSON schema for a dataset based on user's description.

Respond ONLY with valid JSON in this exact format:
{
  "dataset_name": "string",
  "description": "string",
  "fields": [
    {
      "name": "string",
      "type": "string|integer|float|boolean|date|email",
      "description": "string",
      "constraints": {},
      "examples": ["example1", "example2", "example3"]
    }
  ],
  "row_count": number,
  "locale": "en_US"
}

Rules:
1. Always include an "id" field as the first field (type: integer, auto_increment: true, unique: true)
2. Use realistic constraints
3. Provide 3 diverse examples for each field
4. Consider data relationships (email derived from name, etc)
5. Make field names lowercase with underscores (snake_case)
6. Add meaningful descriptions to each field

DO NOT include any text outside the JSON object.`;

    const userMessage = `User wants: ${userPrompt}\nNumber of rows: ${rowCount}`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage }
    ];

    const response = await this.callLlama(messages, {
      jsonMode: true,
      timeout: TOGETHER_CONFIG.timeouts.schema
    });

    try {
      const schema = JSON.parse(response);
      schema.row_count = rowCount; // Ensure correct row count
      return schema;
    } catch (error) {
      throw new Error('Не удалось распарсить схему. Попробуйте переформулировать запрос.');
    }
  }

  async generateBatch(schema, batchSize, startId = 1) {
    const systemPrompt = `You are a synthetic data generator. Generate realistic, diverse data based on the provided schema.

Respond ONLY with valid JSON array. DO NOT include any text, explanations, or code outside the JSON array.`;

    const userMessage = `Schema:
${JSON.stringify(schema, null, 2)}

Generate exactly ${batchSize} rows of data. Start IDs from ${startId}.

Rules:
1. Follow ALL constraints from the schema exactly
2. Generate diverse, realistic data
3. Maintain data consistency (email must match name if derived_from is specified)
4. Ensure unique values where specified
5. Use auto_increment for ID fields starting from ${startId}
6. For dates, use YYYY-MM-DD format
7. For emails, use realistic domains

Respond with JSON array only:`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage }
    ];

    const response = await this.callLlama(messages, {
      jsonMode: false, // Array mode
      timeout: TOGETHER_CONFIG.timeouts.dataGeneration
    });

    try {
      // Extract JSON array from response
      let jsonText = response.trim();
      
      // Try to find JSON array in response
      const arrayMatch = jsonText.match(/\[[\s\S]*\]/);
      if (arrayMatch) {
        jsonText = arrayMatch[0];
      }
      
      const data = JSON.parse(jsonText);
      
      if (!Array.isArray(data)) {
        throw new Error('Response is not an array');
      }
      
      return data;
    } catch (error) {
      console.error('Failed to parse batch response:', error);
      console.error('Response:', response);
      throw new Error('Не удалось распарсить данные. Попробуйте уменьшить размер батча.');
    }
  }

  getRequestsInLastMinute() {
    return rateLimiter.getRequestsInLastMinute();
  }
}

export const togetherService = new TogetherService();
