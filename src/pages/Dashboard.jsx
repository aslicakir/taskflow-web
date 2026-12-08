import { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskCard from '../components/TaskCard.jsx';
import { createTask, loadTasks, localDate, PRIORITIES, selectTasks, STATUSES, STORAGE_KEY } from '../lib/tasks.js';

export default function Dashboard() {
  const [initial] = useState(() => {
    try { return loadTasks(window.localStorage); }
    catch { return { tasks: [], error: 'Tarayıcı depolamasına erişilemiyor. Görevler bu oturumda kalacak.' }; }
  });
  const [tasks, setTasks] = useState(initial.tasks);
  const [storageError, setStorageError] = useState(initial.error);
  const [scope, setScope] = useState('all');
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState('all');
  const [layout, setLayout] = useState('board');
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [help, setHelp] = useState(false);
  const [toast, setToast] = useState('');
  const timer = useRef(null);
  const today = localDate();
  useEffect(() => {
    if (initial.error) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); setStorageError(''); }
    catch { setStorageError('Değişiklikler tarayıcıya kaydedilemedi. Sekmeyi kapatırsan son değişiklikler kaybolabilir.'); }
  }, [tasks, initial.error]);
  useEffect(() => () => clearTimeout(timer.current), []);
  function notify(message) {
    clearTimeout(timer.current); setToast(message);
    timer.current = setTimeout(() => setToast(''), 3200);
  }
  function save(values) {
    const task = createTask(values, form.task?.id || crypto.randomUUID());
    setTasks((current) => form.task ? current.map((item) => item.id === task.id ? task : item) : [task, ...current]);
    notify(form.task ? 'Değişiklikler kaydedildi.' : 'Yeni görevin hazır. Hadi başlayalım!');
    setForm(null);
  }
  function changeStatus(id, status) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, status } : task));
    notify(status === 'done' ? 'Bir adım daha tamamlandı. Eline sağlık!' : 'Görevin durumu güncellendi.');
  }
  function remove() {
    setTasks((current) => current.filter((task) => task.id !== deleting.id));
    setDeleting(null); notify('Görev silindi.');
  }
  const complete = tasks.filter((task) => task.status === 'done').length;
  const dueToday = tasks.filter((task) => task.dueDate === today && task.status !== 'done').length;
  const active = tasks.length - complete;
  const percent = tasks.length ? Math.round(complete / tasks.length * 100) : 0;
  const visible = selectTasks(tasks, { scope, query, priority, today });
  const title = scope === 'today' ? 'Bugünün görevleri' : scope === 'done' ? 'Tamamlanan görevler' : 'Görev panom';
  const nav = [{ id: 'all', label: 'Tüm görevler', icon: 'grid', count: tasks.length }, { id: 'today', label: 'Bugün', icon: 'calendar', count: dueToday }, { id: 'done', label: 'Tamamlananlar', icon: 'check', count: complete }];

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#main" aria-label="TaskFlow ana içerik"><span className="brand-icon"><Icon name="check" size={25} /></span>taskflow<span className="brand-period">.</span></a>
      <div className="workspace"><span className="workspace-avatar">AÇ</span><div><strong>Kişisel alanım</strong><span>Biraz plan, çokça ilerleme.</span></div></div>
      <p className="nav-label">ÇALIŞMA ALANI</p>
      <nav aria-label="Görev görünümleri">{nav.map((item) => <button key={item.id} className={`nav-button ${scope === item.id ? 'active' : ''}`} aria-current={scope === item.id ? 'page' : undefined} onClick={() => { setScope(item.id); setQuery(''); setPriority('all'); }}><Icon name={item.icon} /><span>{item.label}</span><span className="nav-count">{item.count}</span></button>)}</nav>
      <div className="sidebar-note"><span className="note-icon"><Icon name="spark" size={25} /></span><h3>Küçük adımlar,<br />büyük ilerlemeler.</h3><p>Her şeyi aynı anda bitirmene gerek yok. Bir sonraki adıma odaklan.</p><div className="note-decoration" aria-hidden="true"><span /><span /><span /><span /><span /></div></div>
      <button className="help-button" onClick={() => setHelp(true)}><Icon name="help" size={19} />Nasıl kullanılır?</button>
      <div className="profile"><span className="profile-avatar">AÇ</span><div><strong>Aslı Çakır</strong><span>Kişisel çalışma alanı</span></div><Icon name="chevron" size={16} /></div>
    </aside>

    <div className="main-shell">
      <header className="topbar"><div className="breadcrumb">Çalışma alanım <span>/</span><strong>Görevler</strong></div><span className="storage-state"><Icon name={storageError ? 'clock' : 'check'} size={15} />{storageError ? 'Geçici oturum' : 'Bu tarayıcıda kayıtlı'}</span></header>
      <main id="main">
        <div className="page-heading"><div><p className="eyebrow">BUGÜN İÇİN BİR ADIM</p><h1>İyi işler, iyi bir planla başlar<span>.</span></h1><p>Fikirlerini sıraya koy, önceliğini seç ve kendi akışını bul.</p></div><div className="date-label"><Icon name="calendar" size={18} /><span>{new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())}</span></div></div>
        {storageError && <p className="storage-warning" role="alert">{storageError}</p>}

        <section className="overview" aria-label="Görev özeti">
          <div className="stat-card"><span className="stat-icon gray"><Icon name="layers" /></span><div><p>Toplam görev</p><strong>{tasks.length}<span>planındaki adım</span></strong></div></div>
          <div className="stat-card"><span className="stat-icon orange"><Icon name="clock" /></span><div><p>Devam eden işler</p><strong>{active}<span>tamamlanmayı bekliyor</span></strong></div></div>
          <div className="stat-card"><span className="stat-icon mint"><Icon name="check" /></span><div><p>Tamamlanan</p><strong>{complete}<span>bir adım daha ileride</span></strong></div></div>
          <div className="progress-card"><div className="progress-title"><span>Genel ilerleme</span><strong>%{percent}</strong></div><div className="progress-track" role="progressbar" aria-label="Görev tamamlama oranı" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: `${percent}%` }} /></div><p>{tasks.length ? `${tasks.length} görevin ${complete} tanesi tamamlandı. Böyle devam!` : 'İlk görevini ekleyerek başla.'}</p></div>
        </section>

        <section className="tasks-section" aria-labelledby="tasks-title">
          <div className="section-heading"><div className="section-title"><h2 id="tasks-title">{title}</h2><span>{visible.length} görev</span></div><button className="button primary" onClick={() => setForm({})}><Icon name="plus" size={19} />Yeni görev</button></div>
          <div className="toolbar"><label className="search-field"><Icon name="search" size={19} /><span className="sr-only">Görevlerde ara</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Bir görev ara..." type="search" /></label><div className="toolbar-end"><label className="filter-select"><span className="sr-only">Önceliğe göre filtrele</span><select value={priority} onChange={(event) => setPriority(event.target.value)}><option value="all">Tüm öncelikler</option>{Object.entries(PRIORITIES).map(([id, label]) => <option key={id} value={id}>{label} öncelik</option>)}</select><Icon name="chevron" size={16} /></label><div className="view-switch" role="group" aria-label="Görünüm"><button className={layout === 'board' ? 'selected' : ''} aria-pressed={layout === 'board'} aria-label="Pano görünümü" onClick={() => setLayout('board')}><Icon name="grid" size={18} /></button><button className={layout === 'list' ? 'selected' : ''} aria-pressed={layout === 'list'} aria-label="Liste görünümü" onClick={() => setLayout('list')}><Icon name="list" size={20} /></button></div></div></div>
          {visible.length === 0 && <div className="empty-state"><span className="empty-icon"><Icon name="search" size={28} /></span><h3>{query || priority !== 'all' ? 'Aradığın görev burada görünmüyor.' : scope === 'done' ? 'Tamamlanan görevler burada birikecek.' : scope === 'today' ? 'Bugünün planında açık görev yok.' : 'Yeni bir başlangıca yer aç.'}</h3><p>{query || priority !== 'all' ? 'Başka bir sözcük dene veya öncelik filtresini değiştir.' : 'Küçük bir görev ekleyerek ilk adımını atabilirsin.'}</p>{(query || priority !== 'all') ? <button className="button secondary" onClick={() => { setQuery(''); setPriority('all'); }}>Filtreleri temizle</button> : <button className="button secondary" onClick={() => setForm({})}>İlk adımı ekle</button>}</div>}
          {visible.length > 0 && (layout === 'board' ? <div className="board">{STATUSES.filter((status) => scope !== 'done' || status.id === 'done').map((status) => {
            const items = visible.filter((task) => task.status === status.id);
            return <section className={`board-column column-${status.color}`} key={status.id} aria-label={status.label}><div className="column-heading"><div><span className={`column-mark ${status.color}`} /><h3>{status.label}</h3><span className="column-count">{items.length}</span></div><button className="icon-button" aria-label={`${status.label} sütununa görev ekle`} onClick={() => setForm({ status: status.id })}><Icon name="plus" size={19} /></button></div><div className="column-cards">{items.map((task) => <TaskCard key={task.id} task={task} onEdit={(task) => setForm({ task })} onDelete={setDeleting} onStatus={changeStatus} />)}{items.length === 0 && <p className="column-empty">Bu aşamada görev yok.</p>}</div><button className="column-add" onClick={() => setForm({ status: status.id })}><Icon name="plus" size={17} />Görev ekle</button></section>;
          })}</div> : <div className="task-list">{visible.map((task) => <TaskCard key={task.id} task={task} onEdit={(task) => setForm({ task })} onDelete={setDeleting} onStatus={changeStatus} />)}</div>)}
        </section>
        <footer className="page-footer"><span>DAHA AZ KARMAŞA. DAHA ÇOK ODAK.</span><p>Senin planın, senin akışın.</p></footer>
      </main>
    </div>
    {form && <TaskForm task={form.task} defaultStatus={form.status} onSave={save} onClose={() => setForm(null)} />}
    {deleting && <Modal title="Bu görevi silelim mi?" onClose={() => setDeleting(null)} className="confirm-modal"><p className="confirm-text"><strong>{deleting.title}</strong> görevini silmek üzeresin. Bu işlem geri alınamaz.</p><div className="modal-actions"><button className="button secondary" onClick={() => setDeleting(null)}>Vazgeç</button><button className="button danger" onClick={remove}>Görevi sil</button></div></Modal>}
    {help && <Modal title="Kendi akışını oluştur" onClose={() => setHelp(false)}><div className="help-content"><p><strong>Başla.</strong> Yeni görev düğmesiyle bir iş ekle. Öncelik, tarih ve durum belirleyebilirsin.</p><p><strong>İlerle.</strong> Karttaki durum menüsünden görevini başka aşamaya taşı. Başlığa veya kaleme basarak ayrıntıları düzenle.</p><p><strong>Odaklan.</strong> Arama, öncelik filtresi ve Bugün görünümüyle ihtiyacın olan işleri bul.</p><p className="help-storage">İlk açılışta örnek görevler gösterilir. Verilerin yalnızca bu tarayıcıda saklanır; cihazlar arasında eşitlenmez. Tarayıcı verilerini temizlersen görevler silinir.</p></div><button className="button primary full-width" onClick={() => setHelp(false)}>Anladım, başlayalım</button></Modal>}
    <div className="toast-region" role="status" aria-live="polite">{toast && <div className="toast"><Icon name="check" size={18} />{toast}</div>}</div>
  </div>;
}
