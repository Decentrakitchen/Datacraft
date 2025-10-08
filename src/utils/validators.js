export const validateRowCount = (count) => {
  const num = parseInt(count, 10);
  if (isNaN(num)) {
    return { valid: false, error: 'Количество строк должно быть числом' };
  }
  if (num < 10) {
    return { valid: false, error: 'Минимум 10 строк' };
  }
  if (num > 1000) {
    return { valid: false, error: 'Максимум 1000 строк (ограничение free tier)' };
  }
  return { valid: true, value: num };
};

export const validatePrompt = (prompt) => {
  if (!prompt || prompt.trim().length === 0) {
    return { valid: false, error: 'Введите описание датасета' };
  }
  if (prompt.trim().length < 10) {
    return { valid: false, error: 'Описание слишком короткое (минимум 10 символов)' };
  }
  if (prompt.length > 500) {
    return { valid: false, error: 'Описание слишком длинное (максимум 500 символов)' };
  }
  return { valid: true, value: prompt.trim() };
};

export const validateSchema = (schema) => {
  if (!schema || typeof schema !== 'object') {
    return { valid: false, error: 'Некорректная схема данных' };
  }
  
  if (!schema.fields || !Array.isArray(schema.fields)) {
    return { valid: false, error: 'Схема должна содержать поля' };
  }
  
  if (schema.fields.length === 0) {
    return { valid: false, error: 'Схема должна содержать хотя бы одно поле' };
  }
  
  if (schema.fields.length > 20) {
    return { valid: false, error: 'Максимум 20 полей' };
  }
  
  // Check each field
  for (const field of schema.fields) {
    if (!field.name || !field.type) {
      return { valid: false, error: `Поле должно иметь название и тип` };
    }
  }
  
  return { valid: true, value: schema };
};

export const validateJsonResponse = (text) => {
  try {
    const parsed = JSON.parse(text);
    return { valid: true, value: parsed };
  } catch (error) {
    return { valid: false, error: 'Некорректный JSON ответ от API' };
  }
};
