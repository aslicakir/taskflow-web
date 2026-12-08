export const STORAGE_KEY = 'taskflow.web.tasks.v1';
export const STATUSES = [
  { id: 'planned', label: 'Yapılacak', short: 'Yapılacak', color: 'slate' },
  { id: 'progress', label: 'Devam ediyor', short: 'Devam ediyor', color: 'amber' },
  { id: 'done', label: 'Tamamlandı', short: 'Tamamlandı', color: 'green' },
];
export const PRIORITIES = { high: 'Yüksek', medium: 'Orta', low: 'Düşük' };

export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function validDate(value) {
  if (value === '') return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && localDate(date) === value;
}

export function validateTask(task) {
  if (typeof task.title !== 'string' || task.title.trim().length < 3) return 'Görev adı en az 3 karakter olmalı.';
  if (task.title.trim().length > 100) return 'Görev adı en fazla 100 karakter olabilir.';
  if (typeof task.description !== 'string' || task.description.length > 600) return 'Açıklama en fazla 600 karakter olabilir.';
  if (!Object.hasOwn(PRIORITIES, task.priority)) return 'Geçerli bir öncelik seç.';
  if (!STATUSES.some((status) => status.id === task.status)) return 'Geçerli bir durum seç.';
  if (typeof task.dueDate !== 'string' || !validDate(task.dueDate)) return 'Geçerli bir tarih seç.';
  return '';
}

export function seedTasks(today = new Date()) {
  const dateAt = (offset) => { const day = new Date(today); day.setDate(day.getDate() + offset); return localDate(day); };
  return [
    { id: 'sample-1', title: 'Haftalık hedefleri belirle', description: 'Bu hafta odaklanacağın üç önemli işi yaz ve önceliklendir.', status: 'planned', priority: 'high', dueDate: dateAt(0) },
    { id: 'sample-2', title: 'Yeni kitap için okuma planı', description: 'Her gün 20 dakikalık bir okuma zamanı ayır.', status: 'planned', priority: 'low', dueDate: dateAt(2) },
    { id: 'sample-3', title: 'Portfolyo tasarımını tamamla', description: 'Proje kartlarını düzenle, mobil görünümü kontrol et.', status: 'progress', priority: 'high', dueDate: dateAt(0) },
    { id: 'sample-4', title: 'React bileşenlerini tekrar et', description: 'Props, state ve bileşenler arası veri akışı üzerine çalış.', status: 'progress', priority: 'medium', dueDate: dateAt(1) },
    { id: 'sample-5', title: 'Çalışma alanını düzenle', description: 'Notlarını toparla ve yeni haftaya yer aç.', status: 'done', priority: 'low', dueDate: dateAt(-1) },
  ];
}

export function loadTasks(storage, today = new Date()) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return { tasks: seedTasks(today), error: '' };
    const tasks = JSON.parse(raw);
    if (!Array.isArray(tasks) || tasks.some((task) => !task || typeof task.id !== 'string' || !task.id || validateTask(task)) || new Set(tasks.map((task) => task.id)).size !== tasks.length) throw new Error('Invalid stored data');
    return { tasks, error: '' };
  } catch {
    return { tasks: [], error: 'Tarayıcıdaki kayıtlar okunamadı. Eski kayıtlar korunuyor; yeni değişiklikler bu oturumda kalacak.' };
  }
}

export function selectTasks(tasks, { scope = 'all', query = '', priority = 'all', today = localDate() } = {}) {
  const term = query.trim().toLocaleLowerCase('tr-TR');
  return tasks.filter((task) => {
    const matchesScope = scope === 'all' || (scope === 'today' && task.dueDate === today && task.status !== 'done') || (scope === 'done' && task.status === 'done');
    return matchesScope && (priority === 'all' || task.priority === priority) && `${task.title} ${task.description}`.toLocaleLowerCase('tr-TR').includes(term);
  });
}

export function createTask(values, id) {
  const task = { ...values, title: values.title.trim(), description: values.description.trim(), id };
  const error = validateTask(task);
  if (error) throw new Error(error);
  return task;
}
