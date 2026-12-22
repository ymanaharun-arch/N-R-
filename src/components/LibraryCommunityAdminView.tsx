import React, { useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  BookOpen,
  CheckCircle2,
  FolderPlus,
  Flag,
  Heart,
  Library,
  MessageSquare,
  Plus,
  Shield,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { VERIFIED_HADITHS } from '../data/dailyContent';
import { DUAS_DATA } from '../data/duas';
import { PROPHETS_DATA } from '../data/prophets';
import type { AdminManagedItem, AppRoute, ContentStatus, LearningLevel, NotificationPrefs } from '../types';

export const LibraryLearningView: React.FC<{ onNavigate: (route: AppRoute) => void }> = ({ onNavigate }) => {
  const {
    state,
    addLibraryCollection,
    removeItemFromCollection,
    toggleFavoriteHadith,
    updateProfile,
  } = useAppState();

  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');

  const favHadiths = useMemo(
    () => VERIFIED_HADITHS.filter((h) => state.favoriteHadiths.includes(h.id)),
    [state.favoriteHadiths]
  );
  const favDuas = useMemo(
    () => DUAS_DATA.filter((d) => state.favoriteDuas.includes(d.id)),
    [state.favoriteDuas]
  );
  const favProphets = useMemo(
    () => PROPHETS_DATA.filter((p) => state.favoriteProphets.includes(p.id)),
    [state.favoriteProphets]
  );

  const noteEntries = useMemo(() => Object.entries(state.ayahNotes), [state.ayahNotes]);
  const weeklyTotal = useMemo(
    () => Object.values(state.weeklyActivityLog).reduce((a, b) => a + b, 0),
    [state.weeklyActivityLog]
  );

  const dueReviews = useMemo(
    () => [...state.reviewSchedule].sort((a, b) => a.nextReviewAt.localeCompare(b.nextReviewAt)),
    [state.reviewSchedule]
  );

  return (
    <div className="space-y-8">
      <div className="border-b border-[var(--border-hairline)] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[var(--accent-gold)]">Kişisel Kayıtlar · Akıllı Tekrar</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
            Kütüphanem ve Öğrenme Planı
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num text-[var(--text-muted)]">
          <span>Toplam Etkinlik: {weeklyTotal}</span>
          <span>·</span>
          <span>Favori Ayet: {state.favoriteAyahs.length}</span>
          <span>·</span>
          <span>Not: {noteEntries.length}</span>
        </div>
      </div>

      {/* Goals & Level */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[var(--text-muted)]">Öğrenme Seviyesi</p>
          <div className="flex items-center gap-1.5">
            {([
              { id: 'baslangic', label: 'Başlangıç' },
              { id: 'orta', label: 'Orta' },
              { id: 'ileri', label: 'İleri' },
            ] as Array<{ id: LearningLevel; label: string }>).map((lv) => (
              <button
                key={lv.id}
                type="button"
                onClick={() => updateProfile({ learningLevel: lv.id })}
                className={`min-h-[36px] px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                  state.learningLevel === lv.id
                    ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                    : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                }`}
              >
                {lv.label}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[var(--text-muted)]">Haftalık Ders Hedefi</p>
          <div className="flex items-center gap-1.5">
            {[3, 5, 7, 10].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => updateProfile({ weeklyGoalLessons: v })}
                className={`min-h-[36px] min-w-[40px] rounded-xl border font-mono-num text-xs font-semibold cursor-pointer ${
                  state.weeklyGoalLessons === v
                    ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                    : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[var(--text-muted)]">Günlük Dakika Hedefi</p>
          <div className="flex items-center gap-1.5">
            {[10, 15, 30, 45].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => updateProfile({ dailyGoalMinutes: m })}
                className={`min-h-[36px] px-2.5 rounded-xl border font-mono-num text-xs font-semibold cursor-pointer ${
                  state.dailyGoalMinutes === m
                    ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]'
                    : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                }`}
              >
                {m} dk
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Personal Collections */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Library className="w-5 h-5 text-[var(--accent-emerald)]" />
            Koleksiyonlarım
          </h2>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newColName.trim()) return;
            addLibraryCollection(newColName, newColDesc || 'Kişisel çalışma listesi');
            setNewColName('');
            setNewColDesc('');
          }}
          className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3"
        >
          <input
            type="text"
            value={newColName}
            onChange={(e) => setNewColName(e.target.value)}
            placeholder="Yeni koleksiyon adı (ör: Ramazan Notlarım)"
            className="sm:col-span-4 min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)]"
          />
          <input
            type="text"
            value={newColDesc}
            onChange={(e) => setNewColDesc(e.target.value)}
            placeholder="Kısa açıklama"
            className="sm:col-span-5 min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)]"
          />
          <button
            type="submit"
            className="sm:col-span-3 min-h-[40px] px-4 rounded-xl bg-[var(--accent-emerald)] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            Oluştur
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.libraryCollections.map((col) => (
            <div key={col.id} className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{col.name}</h3>
                <p className="text-xs text-[var(--text-muted)]">{col.description}</p>
              </div>
              {col.items.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] py-2">Henüz içerik eklenmemiş.</p>
              ) : (
                <ul className="divide-y divide-[var(--border-hairline)]">
                  {col.items.map((item) => (
                    <li key={`${item.type}-${item.id}`} className="py-2 flex items-center justify-between gap-2 text-sm">
                      <button
                        type="button"
                        onClick={() => item.route && onNavigate(item.route)}
                        className="text-left text-[var(--text-primary)] hover:text-[var(--accent-emerald)] cursor-pointer"
                      >
                        {item.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItemFromCollection(col.id, item.id)}
                        aria-label="Koleksiyondan çıkar"
                        className="text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Favorites, Notes & Smart Review */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Heart className="w-4 h-4 text-[var(--accent-gold)]" />
            Favorilerim
          </h2>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs font-semibold text-[var(--text-muted)] mb-1">Dualar ({favDuas.length})</p>
              {favDuas.length === 0 ? (
                <button type="button" onClick={() => onNavigate('duas')} className="text-xs text-[var(--accent-emerald)] cursor-pointer">
                  Dua arşivine gidip favori ekleyin →
                </button>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {favDuas.map((d) => (
                    <button key={d.id} type="button" onClick={() => onNavigate('duas')} className="text-xs font-medium text-[var(--text-primary)] underline underline-offset-4 cursor-pointer">
                      {d.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-3">
              <p className="text-xs font-semibold text-[var(--text-muted)] mb-1">Peygamber Kıssaları ({favProphets.length})</p>
              {favProphets.length === 0 ? (
                <button type="button" onClick={() => onNavigate('prophets')} className="text-xs text-[var(--accent-emerald)] cursor-pointer">
                  Peygamberler Akademisine gidin →
                </button>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {favProphets.map((p) => (
                    <button key={p.id} type="button" onClick={() => onNavigate('prophets')} className="text-xs font-medium text-[var(--text-primary)] underline underline-offset-4 cursor-pointer">
                      {p.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-3">
              <p className="text-xs font-semibold text-[var(--text-muted)] mb-1">Hadisler ({favHadiths.length})</p>
              {favHadiths.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">Ana sayfadan günün hadisini favorilerinize ekleyebilirsiniz.</p>
              ) : (
                <ul className="space-y-2">
                  {favHadiths.map((h) => (
                    <li key={h.id} className="text-xs text-[var(--text-secondary)] flex items-start justify-between gap-2">
                      <span>“{h.text}” <em className="text-[var(--text-muted)]">({h.source})</em></span>
                      <button type="button" onClick={() => toggleFavoriteHadith(h.id)} className="text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer shrink-0">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[var(--accent-emerald)]" />
            Ayet Notları & Tekrar Sırası
          </h2>
          {noteEntries.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Kur’an Merkezinde herhangi bir ayete dokunarak kişisel not ekleyebilirsiniz.
            </p>
          ) : (
            <ul className="space-y-2">
              {noteEntries.slice(0, 6).map(([key, note]) => (
                <li key={key} className="rounded-xl bg-[var(--bg-subtle)] p-3 text-xs space-y-1">
                  <span className="font-mono-num font-semibold text-[var(--accent-emerald)]">Sure {key.replace(':', ' · Ayet ')}</span>
                  <p className="text-[var(--text-secondary)]">{note}</p>
                </li>
              ))}
            </ul>
          )}

          <div className="border-t border-[var(--border-hairline)] pt-3 space-y-2">
            <p className="text-xs font-semibold text-[var(--text-muted)]">Aralıklı Tekrar Listesi ({dueReviews.length})</p>
            {dueReviews.length === 0 ? (
              <button type="button" onClick={() => onNavigate('memorize')} className="text-xs text-[var(--accent-emerald)] cursor-pointer">
                Ezberleme Merkezinde tekrar planı oluştur →
              </button>
            ) : (
              <ul className="divide-y divide-[var(--border-hairline)]">
                {dueReviews.slice(0, 5).map((r) => (
                  <li key={r.id} className="py-2 flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">{r.title}</span>
                    <span className="text-[var(--text-muted)] font-mono-num">
                      {new Date(r.nextReviewAt).toLocaleDateString('tr-TR')} · {r.difficulty}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

const NOTIFICATION_LABELS: Array<{ key: keyof NotificationPrefs; title: string; desc: string }> = [
  { key: 'prayerTimes', title: 'Namaz Vakitleri', desc: 'Seçili şehrin vakit geçiş hatırlatmaları.' },
  { key: 'dailyVerse', title: 'Günün Ayeti', desc: 'Sabah saatlerinde meal ve kısa tefekkür.' },
  { key: 'dailyDua', title: 'Günün Duası', desc: 'Günlük kısa dua önerisi.' },
  { key: 'lessonReminder', title: 'Ders Hatırlatması', desc: 'Kaldığınız namaz veya peygamber dersine devam.' },
  { key: 'memorizeReview', title: 'Ezber Tekrarı', desc: 'Aralıklı tekrar zamanı gelen dua ve sureler.' },
  { key: 'learningGoals', title: 'Öğrenme Hedefleri', desc: 'Günlük ve haftalık hedef takibi.' },
  { key: 'religiousDays', title: 'Dini Günler ve Kandiller', desc: 'Takvimde işaretlediğiniz mübarek geceler.' },
  { key: 'ramadan', title: 'Ramazan Bilgilendirmeleri', desc: 'Sahur, iftar ve günlük Ramazan hedefleri.' },
];

export const NotificationsView: React.FC = () => {
  const { state, setNotificationPref } = useAppState();
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-[var(--border-hairline)] pb-5 space-y-1">
        <p className="text-xs font-medium text-[var(--accent-gold)]">Yerel Tercih Kaydı</p>
        <h1 className="font-display text-3xl font-semibold text-[var(--text-primary)]">Bildirim ve Hatırlatma Ayarları</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Bu tercihler tarayıcınızda saklanır; sunucu taraflı anlık bildirim (push) bağlantısı etkin değildir.
        </p>
      </div>
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
        {NOTIFICATION_LABELS.map((item) => {
          const enabled = state.notifications[item.key];
          return (
            <div key={item.key} className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Bell className={`w-4 h-4 mt-1 shrink-0 ${enabled ? 'text-[var(--accent-emerald)]' : 'text-[var(--text-muted)]'}`} />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{item.desc}</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={() => setNotificationPref(item.key, !enabled)}
                className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
                  enabled ? 'bg-[var(--accent-emerald)]' : 'bg-[var(--border-strong)]'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                    enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CommunityView: React.FC = () => {
  const {
    state,
    addCommunityPost,
    likeCommunityPost,
    replyCommunityPost,
    reportCommunityPost,
    blockCommunityUser,
    updateProfile,
  } = useAppState();

  const [groupFilter, setGroupFilter] = useState('Tümü');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [group, setGroup] = useState('Namaz Öğrenme Grubu');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const visiblePosts = useMemo(
    () =>
      state.communityPosts.filter((p) => {
        if (state.blockedUsers.includes(p.author)) return false;
        if (groupFilter !== 'Tümü' && p.group !== groupFilter) return false;
        return true;
      }),
    [state.communityPosts, state.blockedUsers, groupFilter]
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-5 space-y-2">
        <p className="text-xs font-medium text-[var(--accent-gold)]">Öğrenme Grupları · Moderasyon</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">Topluluk ve Paylaşım Alanı</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Bu sürüm yerel çalışma alanıyla çalışır: paylaşımlar, beğeniler ve engellemeler yalnızca bu cihazdaki tarayıcıda tutulur, çevrimiçi diğer kullanıcılara gönderilmez.
        </p>
      </div>

      {/* Create Post */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim() || !body.trim()) return;
          addCommunityPost({
            author: state.userName || 'Misafir Öğrenci',
            group,
            category: 'basari',
            title: title.trim(),
            body: body.trim(),
          });
          setTitle('');
          setBody('');
        }}
        className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Users className="w-4 h-4 text-[var(--accent-emerald)]" />
            Yeni Not veya Hedef Paylaş
          </h2>
          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={state.privacyPublicProgress}
              onChange={(e) => updateProfile({ privacyPublicProgress: e.target.checked })}
            />
            İlerleme özeti paylaşılabilir
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Başlık"
            className="sm:col-span-2 min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)]"
          />
          <select
            value={group}
            onChange={(e) => setGroup(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-primary)]"
          >
            <option>Namaz Öğrenme Grubu</option>
            <option>Kur’an ve Meal Okuma</option>
            <option>Peygamberler Tarihi</option>
          </select>
        </div>
        <textarea
          rows={2}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Bugün ne öğrendiniz veya hangi hedefi tamamladınız?"
          className="w-full p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)]"
        />
        <div className="flex justify-end">
          <button type="submit" className="min-h-[38px] px-4 rounded-xl bg-[var(--accent-emerald)] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
            <Plus className="w-4 h-4" />
            Paylaş
          </button>
        </div>
      </form>

      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {['Tümü', 'Namaz Öğrenme Grubu', 'Kur’an ve Meal Okuma', 'Peygamberler Tarihi'].map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroupFilter(g)}
            className={`min-h-[36px] px-3 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              groupFilter === g
                ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Posts */}
      <div className="space-y-4">
        {visiblePosts.map((post) => (
          <article key={post.id} className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-xs text-[var(--text-muted)]">
                  <strong className="text-[var(--text-primary)]">{post.author}</strong> · {post.group} ·{' '}
                  {new Date(post.createdAt).toLocaleDateString('tr-TR')}
                </p>
                <h3 className="mt-1 text-base font-semibold text-[var(--text-primary)]">{post.title}</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => reportCommunityPost(post.id)}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--danger)] flex items-center gap-1 cursor-pointer"
                  title="İçeriği bildir"
                >
                  <Flag className="w-3.5 h-3.5" />
                  {post.reported ? 'Bildirildi' : 'Bildir'}
                </button>
                <button
                  type="button"
                  onClick={() => blockCommunityUser(post.author)}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--danger)] flex items-center gap-1 cursor-pointer ml-2"
                  title="Kullanıcıyı gizle"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Gizle
                </button>
              </div>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{post.body}</p>

            <div className="flex items-center gap-4 border-t border-[var(--border-hairline)] pt-3 text-xs">
              <button
                type="button"
                onClick={() => likeCommunityPost(post.id)}
                className="flex items-center gap-1.5 text-[var(--accent-emerald)] font-semibold cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5" />
                Teşekkür ({post.likes})
              </button>
              <span className="flex items-center gap-1 text-[var(--text-muted)]">
                <MessageSquare className="w-3.5 h-3.5" />
                {post.replies.length} yanıt
              </span>
            </div>

            {post.replies.length > 0 && (
              <ul className="space-y-2 pl-4 border-l border-[var(--border-hairline)]">
                {post.replies.map((r) => (
                  <li key={r.id} className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">{r.author}:</strong> {r.text}
                  </li>
                ))}
              </ul>
            )}

            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={replyDrafts[post.id] ?? ''}
                onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                placeholder="Nazik bir yanıt yazın..."
                className="flex-1 min-h-[36px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs text-[var(--text-primary)]"
              />
              <button
                type="button"
                onClick={() => {
                  const text = replyDrafts[post.id] ?? '';
                  if (!text.trim()) return;
                  replyCommunityPost(post.id, state.userName || 'Misafir Öğrenci', text);
                  setReplyDrafts((prev) => ({ ...prev, [post.id]: '' }));
                }}
                className="min-h-[36px] px-3 rounded-xl border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                Yanıtla
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

const STATUS_LABELS: Record<ContentStatus, string> = {
  taslak: 'Taslak',
  incelemede: 'İncelemede',
  onaylandi: 'Onaylandı',
  yayinda: 'Yayında',
};

export const AdminWorkspaceView: React.FC = () => {
  const { state, upsertAdminItem, updateAdminItemStatus, deleteAdminItem } = useAppState();
  const [title, setTitle] = useState('');
  const [source, setSource] = useState('');
  const [kind, setKind] = useState<AdminManagedItem['kind']>('ders');
  const [note, setNote] = useState('');

  const counts = useMemo(() => {
    return {
      total: state.adminItems.length,
      yayinda: state.adminItems.filter((i) => i.status === 'yayinda').length,
      incelemede: state.adminItems.filter((i) => i.status === 'incelemede').length,
      reported: state.communityPosts.filter((p) => p.reported).length,
    };
  }, [state.adminItems, state.communityPosts]);

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-5 space-y-2">
        <p className="text-xs font-medium text-[var(--accent-gold)] flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5" />
          İçerik İş Akışı · Yerel Yönetim Alanı
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          Yönetim ve Kaynak Kontrol Paneli
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Çok kullanıcılı sunucu/yetki altyapısı kurulmadığı için bu panel yerel tarayıcıda çalışan içerik taslak ve onay akışını gösterir.
        </p>
      </div>

      {/* Honest Local Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Toplam Kayıt', val: counts.total },
          { label: 'Yayında', val: counts.yayinda },
          { label: 'İncelemede', val: counts.incelemede },
          { label: 'Bildirilen Paylaşım', val: counts.reported },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs text-[var(--text-muted)]">{s.label}</p>
            <p className="mt-1 font-mono-num text-2xl font-semibold text-[var(--text-primary)]">{s.val}</p>
          </div>
        ))}
      </div>

      {/* Add Content Item */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim() || !source.trim()) return;
          upsertAdminItem({ kind, title: title.trim(), source: source.trim(), note: note.trim(), status: 'taslak' });
          setTitle('');
          setSource('');
          setNote('');
        }}
        className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
      >
        <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[var(--accent-emerald)]" />
          Yeni İçerik Kaydı Ekle
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as AdminManagedItem['kind'])}
            className="min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="ders">Ders</option>
            <option value="dua">Dua</option>
            <option value="sure">Sure</option>
            <option value="peygamber">Peygamber Kıssası</option>
            <option value="kaynak">Kaynak</option>
            <option value="bildirim">Bildirim</option>
          </select>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="İçerik başlığı"
            className="sm:col-span-2 min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)]"
          />
          <input
            type="text"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Kaynak (ör: Diyanet / Buhârî)"
            className="min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="İnceleme notu"
            className="flex-1 min-w-[200px] min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)]"
          />
          <button type="submit" className="min-h-[40px] px-4 rounded-xl bg-[var(--accent-emerald)] text-white text-xs font-semibold cursor-pointer">
            Taslak Ekle
          </button>
        </div>
      </form>

      {/* Workflow Table */}
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
        {state.adminItems.map((item) => (
          <div key={item.id} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs text-[var(--text-muted)]">
                {item.kind.toUpperCase()} · {item.source} · {item.updatedAt}
              </p>
              <p className="text-base font-semibold text-[var(--text-primary)]">{item.title}</p>
              {item.note && <p className="text-xs text-[var(--text-secondary)]">{item.note}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={item.status}
                onChange={(e) => updateAdminItemStatus(item.id, e.target.value as ContentStatus)}
                aria-label={`${item.title} durumu`}
                className="min-h-[36px] px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-primary)]"
              >
                {(Object.keys(STATUS_LABELS) as ContentStatus[]).map((st) => (
                  <option key={st} value={st}>{STATUS_LABELS[st]}</option>
                ))}
              </select>
              {item.status === 'yayinda' && (
                <CheckCircle2 className="w-4 h-4 text-[var(--accent-emerald)]" aria-label="Yayında" />
              )}
              <button
                type="button"
                onClick={() => deleteAdminItem(item.id)}
                aria-label="Kaydı sil"
                className="min-h-[36px] min-w-[36px] rounded-xl border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
