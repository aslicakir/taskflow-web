import { useState } from 'react';
import { PRIORITIES, STATUSES, validateTask } from '../lib/tasks.js';
import Modal from './Modal.jsx';

export default function TaskForm({ task, defaultStatus = 'planned', onSave, onClose }) {
  const [values, setValues] = useState(task || { title: '', description: '', priority: 'medium', status: defaultStatus, dueDate: '' });
  const [error, setError] = useState('');
  const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });
  function submit(event) {
    event.preventDefault();
    const issue = validateTask(values);
    if (issue) { setError(issue); return; }
    onSave(values);
  }
  return <Modal title={task ? 'Görevi düzenle' : 'Yeni bir görev ekle'} onClose={onClose}>
    <p className="modal-intro">Büyük hedefler, küçük adımlarla başlar.</p>
    <form onSubmit={submit}>
      <label>Görev adı <span className="required">*</span><input autoFocus name="title" value={values.title} onChange={change} required minLength={3} maxLength={100} placeholder="Ne üzerinde çalışacaksın?" /></label>
      <label>Açıklama <span className="optional">isteğe bağlı</span><textarea name="description" rows={3} maxLength={600} value={values.description} onChange={change} placeholder="İşini kolaylaştıracak birkaç not..." /></label>
      <div className="form-row"><label>Öncelik<select name="priority" value={values.priority} onChange={change}>{Object.entries(PRIORITIES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label><label>Durum<select name="status" value={values.status} onChange={change}>{STATUSES.map((status) => <option key={status.id} value={status.id}>{status.label}</option>)}</select></label></div>
      <label>Bitiş tarihi <span className="optional">isteğe bağlı</span><input type="date" name="dueDate" value={values.dueDate} onChange={change} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-actions"><button type="button" className="button secondary" onClick={onClose}>Vazgeç</button><button type="submit" className="button primary">{task ? 'Değişiklikleri kaydet' : 'Görevi ekle'}</button></div>
    </form>
  </Modal>;
}
