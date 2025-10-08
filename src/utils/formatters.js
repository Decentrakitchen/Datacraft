import { format } from 'date-fns';

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

export const formatNumber = (num) => {
  return new Intl.NumberFormat('ru-RU').format(num);
};

export const formatDuration = (seconds) => {
  if (seconds < 60) {
    return `${Math.round(seconds)} сек`;
  }
  const minutes = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${minutes} мин ${secs} сек`;
};

export const estimateGenerationTime = (rowCount, batchSize = 20) => {
  const batches = Math.ceil(rowCount / batchSize);
  const secondsPerBatch = 3; // Average API response time
  return batches * secondsPerBatch;
};

export const formatFieldType = (type) => {
  const types = {
    string: 'Строка',
    integer: 'Целое число',
    float: 'Дробное число',
    boolean: 'Да/Нет',
    date: 'Дата',
    email: 'Email'
  };
  return types[type] || type;
};

export const formatConstraints = (constraints) => {
  if (!constraints || Object.keys(constraints).length === 0) {
    return 'Нет ограничений';
  }
  
  const parts = [];
  
  if (constraints.min !== undefined && constraints.max !== undefined) {
    parts.push(`${constraints.min}-${constraints.max}`);
  } else if (constraints.min !== undefined) {
    parts.push(`≥ ${constraints.min}`);
  } else if (constraints.max !== undefined) {
    parts.push(`≤ ${constraints.max}`);
  }
  
  if (constraints.unique) {
    parts.push('уникальные');
  }
  
  if (constraints.auto_increment) {
    parts.push('автоинкремент');
  }
  
  if (constraints.pattern) {
    parts.push(`шаблон: ${constraints.pattern}`);
  }
  
  if (constraints.domain) {
    parts.push(`домен: ${constraints.domain}`);
  }
  
  if (constraints.derived_from) {
    parts.push(`из ${constraints.derived_from}`);
  }
  
  return parts.join(', ') || 'Нет ограничений';
};
