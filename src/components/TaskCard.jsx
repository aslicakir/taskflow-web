import Icon from './Icon.jsx';
import { localDate, PRIORITIES, STATUSES } from '../lib/tasks.js';

export default function TaskCard({ task, onEdit, onDelete, onStatus }) {
  const overdue = task.dueDate && task.dueDate < localDate() && task.status !== 'done';
  const date = task.dueDate ? new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' }).format(new Date(`${task.dueDate}T00:00:00`)) : 'Tarih yok';
  return <article className={`task-card ${task.status === 'done' ? 'is-done' : ''}`}>
    <div className="card-top"><span className={`priority priority-${task.priority}`}><span className="priority-bars" aria-hidden="true"><i /><i /><i /></span>{PRIORITIES[task.priority]} öncelik</span><div className="card-actions"><button className="icon-button" aria-label={`${task.title} görevini düzenle`} onClick={() => onEdit(task)}><Icon name="edit" size={17} /></button><button className="icon-button delete-button" aria-label={`${task.title} görevini sil`} onClick={() => onDelete(task)}><Icon name="trash" size={17} /></button></div></div>
    <button className="task-title" onClick={() => onEdit(task)}>{task.title}</button>
    {task.description && <p className="task-description">{task.description}</p>}
    <div className="card-bottom"><span className={`task-date ${overdue ? 'overdue' : ''}`}><Icon name="calendar" size={15} />{task.dueDate === localDate() ? 'Bugün' : date}{overdue && <span> · Gecikti</span>}</span><label className="status-control"><span className="sr-only">{task.title} durumu</span><select value={task.status} onChange={(event) => onStatus(task.id, event.target.value)}>{STATUSES.map((status) => <option key={status.id} value={status.id}>{status.short}</option>)}</select></label></div>
  </article>;
}
