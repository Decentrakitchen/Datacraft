export const SCHEMA_PROMPT = `You are a dataset schema designer. Your task is to create a detailed JSON schema for a dataset based on user's description.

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
      "constraints": {},
      "examples": ["example1", "example2", "example3"]
    }
  ],
  "row_count": number,
  "locale": "en_US"
}

Field types and their constraints:
- string: { min_length?, max_length?, pattern?, options? }
- integer: { min?, max?, unique?, auto_increment? }
- float: { min?, max?, decimals? }
- boolean: { default? }
- date: { format?, min?, max? }
- email: { domain?, derived_from? }

Rules:
1. Always include an "id" field as the first field (type: integer, auto_increment: true, unique: true)
2. Use realistic constraints (min/max, patterns)
3. Provide 3 diverse examples for each field
4. Consider data relationships (email derived from name, etc)
5. Make field names lowercase with underscores (snake_case)
6. Add meaningful descriptions to each field

DO NOT include any text outside the JSON object.`;

export const DATA_PROMPT = `You are a synthetic data generator. Generate realistic, diverse data based on the provided schema.

Schema:
{SCHEMA_JSON}

Generate exactly {BATCH_SIZE} rows of data. Start IDs from {START_ID}.

Respond ONLY with valid JSON array in this format:
[
  {
    "field1": value1,
    "field2": value2
  }
]

Rules:
1. Follow ALL constraints from the schema exactly
2. Generate diverse, realistic data (vary names, dates, values)
3. Maintain data consistency (email must match name format if derived_from is specified)
4. Use appropriate locale formats
5. Ensure unique values where specified
6. Use auto_increment for ID fields starting from {START_ID}
7. For dates, use format specified in constraints (default: YYYY-MM-DD)
8. For emails, use realistic domains

DO NOT include any text, explanations, or code outside the JSON array.`;

export const EXAMPLE_PROMPTS = [
  "100 пользователей интернет-магазина с именем, email, возрастом и датой регистрации",
  "50 клиентов банка с именем, балансом счета, типом счета и кредитным рейтингом",
  "200 продуктов с названием, категорией, ценой, количеством на складе",
  "75 транзакций с ID пользователя, суммой, датой, статусом платежа",
  "150 сотрудников компании с именем, должностью, зарплатой, отделом, датой найма",
  "300 постов в социальной сети с автором, текстом, лайками, комментариями, датой"
];
