Обновленная структура проекта для Together API (Llama 3.3)
Ключевые отличия от Claude API
javascript// Together API endpoint
https://api.together.xyz/v1/chat/completions

// Модель
meta-llama/Llama-3.3-70B-Instruct-Turbo

// Лимиты Free tier:
- 60 requests/minute
- Нет лимита на токены (но есть context window ~128k tokens)
Обновленная файловая структура
dataset-generator/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── PromptInput.jsx          
│   │   ├── SchemaConfirmation.jsx   # Новый! Подтверждение схемы
│   │   ├── GenerationProgress.jsx   
│   │   ├── DataPreview.jsx          
│   │   ├── DownloadButton.jsx       
│   │   └── ErrorMessage.jsx         
│   │
│   ├── services/
│   │   ├── togetherService.js       # ⭐ Работа с Together API
│   │   ├── schemaParser.js          # Парсинг JSON схемы от Llama
│   │   ├── dataGenerator.js         # Батч-генерация через Llama
│   │   ├── promptBuilder.js         # ⭐ Специальные промпты для Llama
│   │   └── fileExporter.js          
│   │
│   ├── utils/
│   │   ├── llamaPrompts.js          # ⭐ Промпт-шаблоны для Llama 3.3
│   │   ├── validators.js            
│   │   ├── formatters.js            
│   │   └── rateLimiter.js           # ⭐ Rate limiting (60 req/min)
│   │
│   ├── hooks/
│   │   ├── useDatasetGeneration.js  
│   │   └── useTogetherAPI.js        # ⭐ Хук для Together API
│   │
│   ├── config/
│   │   └── together.config.js       # ⭐ Конфигурация API
│   │
│   ├── App.jsx                      
│   ├── index.jsx                    
│   └── styles.css                   
│
├── .env.example                      # API ключ шаблон
├── package.json
└── README.md
Детальная структура сервисов
services/togetherService.js
javascriptФункции:
├── callLlama(messages, options)     // Базовый вызов API
├── parseSchema(prompt, rowCount)    // Этап 1: Промпт → Схема
├── generateBatch(schema, count)     // Этап 2: Схема → Данные (батч)
└── validateResponse(response)       // Проверка JSON ответа

Структура вызова:
{
  method: 'POST',
  url: 'https://api.together.xyz/v1/chat/completions',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: {
    model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
    messages: [...],
    temperature: 0.7,
    max_tokens: 4096,
    response_format: { type: 'json_object' }  // ⭐ JSON mode
  }
}
services/promptBuilder.js
javascriptПромпты для двух этапов:

// Этап 1: Анализ промпта и создание схемы
buildSchemaPrompt(userPrompt, rowCount) → {
  system: "You are a dataset schema designer...",
  user: `Create a JSON schema for: ${userPrompt}...`
}

// Этап 2: Генерация данных по схеме
buildDataPrompt(schema, batchSize) → {
  system: "You are a synthetic data generator...",
  user: `Generate ${batchSize} rows based on schema...`
}
utils/llamaPrompts.js
javascriptЭкспортируемые константы:

SCHEMA_PROMPT_TEMPLATE = `...`       // Шаблон для создания схемы
DATA_PROMPT_TEMPLATE = `...`         // Шаблон для генерации данных
EXAMPLES = {                          // Примеры для few-shot
  ecommerce: {...},
  users: {...},
  transactions: {...}
}
utils/rateLimiter.js
javascriptКласс RateLimiter:
├── queue: Array                      // Очередь запросов
├── requestsPerMinute: 60            
├── lastRequestTime: Date
├── addRequest(fn)                    // Добавить в очередь
├── processQueue()                    // Обработать очередь
└── wait()                            // Подождать если лимит

Использование:
const limiter = new RateLimiter(60);
await limiter.addRequest(() => callLlama(...));
hooks/useTogetherAPI.js
javascriptconst useTogetherAPI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  return {
    parseSchema: async (prompt, rowCount) => {...},
    generateData: async (schema, totalRows) => {...},
    loading,
    error
  };
};

Логика:
1. parseSchema → вызов API для схемы
2. generateData → батчи по 20-50 строк
3. Rate limiting автоматически
hooks/useDatasetGeneration.js
javascriptconst useDatasetGeneration = () => {
  const [state, setState] = useState({
    status: 'idle',
    schema: null,
    data: [],
    progress: { current: 0, total: 0 }
  });
  
  const generate = async (prompt, settings) => {
    // 1. Парсинг схемы
    setState({ status: 'parsing' });
    const schema = await parseSchema(prompt, settings.rowCount);
    
    // 2. Подтверждение пользователем
    setState({ status: 'confirming', schema });
    await waitForConfirmation();
    
    // 3. Генерация батчами
    setState({ status: 'generating' });
    const batchSize = 20;
    const batches = Math.ceil(settings.rowCount / batchSize);
    
    for (let i = 0; i < batches; i++) {
      const batch = await generateBatch(schema, batchSize);
      setState(prev => ({
        ...prev,
        data: [...prev.data, ...batch],
        progress: { 
          current: (i + 1) * batchSize, 
          total: settings.rowCount 
        }
      }));
    }
    
    setState({ status: 'done' });
  };
  
  return { state, generate };
};
Схема данных (промежуточный формат)
javascript// Ответ от Llama на этапе 1 (схема)
{
  "dataset_name": "E-commerce Users",
  "description": "User database for online store",
  "fields": [
    {
      "name": "id",
      "type": "integer",
      "description": "Unique user ID",
      "constraints": {
        "unique": true,
        "auto_increment": true,
        "start": 1
      }
    },
    {
      "name": "name",
      "type": "string",
      "description": "Full name",
      "constraints": {
        "pattern": "firstname lastname",
        "locale": "en_US"
      },
      "examples": ["John Doe", "Jane Smith"]
    },
    {
      "name": "email",
      "type": "email",
      "description": "Email address",
      "constraints": {
        "derived_from": "name",
        "domain": "example.com"
      }
    },
    {
      "name": "age",
      "type": "integer",
      "description": "User age",
      "constraints": {
        "min": 18,
        "max": 80,
        "distribution": "normal",
        "mean": 35,
        "std": 12
      }
    },
    {
      "name": "registration_date",
      "type": "date",
      "description": "Registration date",
      "constraints": {
        "format": "YYYY-MM-DD",
        "min": "2020-01-01",
        "max": "2024-12-31"
      }
    }
  ],
  "row_count": 100,
  "locale": "en_US",
  "seed": null
}
Flow диаграмма
User Input
    ↓
┌───────────────────────────────────────┐
│ 1. Schema Generation                  │
│    Llama: Prompt → JSON Schema        │
│    Time: ~2-3 sec                     │
└───────────────────────────────────────┘
    ↓
┌───────────────────────────────────────┐
│ 2. User Confirmation                  │
│    Show schema, allow edits           │
│    User clicks "Generate"             │
└───────────────────────────────────────┘
    ↓
┌───────────────────────────────────────┐
│ 3. Data Generation (Batched)          │
│    Loop:                              │
│    - Generate 20 rows                 │
│    - Update progress                  │
│    - Wait for rate limit              │
│    - Repeat until complete            │
│    Time: ~30-60 sec for 100 rows      │
└───────────────────────────────────────┘
    ↓
┌───────────────────────────────────────┐
│ 4. Preview & Download                 │
│    Show table preview                 │
│    Export to CSV/JSON/Excel           │
└───────────────────────────────────────┘
Конфигурация (config/together.config.js)
javascriptexport const TOGETHER_CONFIG = {
  apiUrl: 'https://api.together.xyz/v1/chat/completions',
  model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
  
  // Rate limits
  rateLimits: {
    requestsPerMinute: 60,
    safetyMargin: 0.9  // Use only 90% of limit
  },
  
  // Generation settings
  generation: {
    batchSize: 20,           // Строк за один запрос
    maxTokensPerRequest: 4096,
    temperature: 0.7,
    jsonMode: true           // response_format: json_object
  },
  
  // Limits
  limits: {
    maxRows: 1000,           // Free tier ограничение
    maxFields: 20,
    contextWindow: 128000    // Llama 3.3 context
  },
  
  // Timeouts
  timeouts: {
    schema: 10000,           // 10 sec для схемы
    dataGeneration: 30000    // 30 sec для данных
  }
};
Пример промпта для Llama (utils/llamaPrompts.js)
javascriptexport const SCHEMA_PROMPT = `You are a dataset schema designer. Your task is to create a detailed JSON schema for a dataset based on user's description.

User wants: {USER_PROMPT}
Number of rows: {ROW_COUNT}

Respond ONLY with valid JSON in this exact format:
{
  "dataset_name": "string",
  "description": "string",
  "fields": [
    {
      "name": "string",
      "type": "string|integer|float|boolean|date|email",
      "description": "string",
      "constraints": {
        // Type-specific constraints
      },
      "examples": ["example1", "example2"]
    }
  ],
  "row_count": number,
  "locale": "en_US|ru_RU|etc",
  "seed": null
}

Rules:
1. Always include an "id" field as the first field
2. Use realistic constraints (min/max, patterns)
3. Provide 2-3 examples for each field
4. Consider data relationships (email derived from name, etc)
5. Choose appropriate locale based on user's language

DO NOT include any text outside the JSON object.`;

export const DATA_PROMPT = `You are a synthetic data generator. Generate realistic data based on the provided schema.

Schema:
{SCHEMA_JSON}

Generate exactly {BATCH_SIZE} rows of data.

Respond ONLY with valid JSON array in this format:
[
  {
    "field1": value1,
    "field2": value2,
    ...
  },
  ...
]

Rules:
1. Follow ALL constraints from the schema
2. Generate diverse, realistic data
3. Maintain data consistency (email matches name, etc)
4. Use appropriate locale formats
5. Ensure unique values where specified
6. Start IDs from {START_ID}

DO NOT include any text outside the JSON array.`;
package.json (зависимости)
json{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "papaparse": "^5.4.1",        // CSV парсинг/генерация
    "xlsx": "^0.18.5",            // Excel экспорт
    "date-fns": "^2.30.0"         // Работа с датами
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.2.0"
  }
}