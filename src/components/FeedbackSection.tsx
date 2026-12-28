import { FormEvent, useEffect, useState } from 'react';
import {
  Loader2,
  LogOut,
  MessageSquare,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  auth,
  consumeAdminRedirectResult,
  db,
  handleFirestoreError,
  isAdminUser,
  OperationType,
  signInAdminWithGoogle,
} from '../lib/firebase';

interface AppComment {
  id: string;
  author: string;
  text: string;
  createdAt: Timestamp | null;
}

const COMMENTS_COLLECTION = 'comments';
const LAST_AUTHOR_KEY = 'qalam_last_comment_author_v1';
const MIN_AUTHOR_LEN = 2;
const MAX_AUTHOR_LEN = 50;
const MIN_COMMENT_LEN = 3;
const MAX_COMMENT_LEN = 500;
const MAX_VISIBLE_COMMENTS = 50;

function formatTimestampUz(ts: Timestamp | null): string {
  if (!ts) return 'Hozirgina';
  try {
    const date = ts.toDate();
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('uz-UZ', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '';
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

interface FeedbackSectionProps {
  embedded?: boolean;
}

export function FeedbackSection({ embedded = false }: FeedbackSectionProps = {}) {
  const [comments, setComments] = useState<AppComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const [author, setAuthor] = useState<string>(() => {
    try {
      return localStorage.getItem(LAST_AUTHOR_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const isAdmin = isAdminUser(user);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    let cancelled = false;
    void consumeAdminRedirectResult().then((res) => {
      if (cancelled) return;
      if (res.errorMessage) {
        setAuthMessage(res.errorMessage);
      } else if (res.user && !isAdminUser(res.user)) {
        setAuthMessage(
          'Bu hisobda izohlarni o‘chirish huquqi yo‘q (faqat egasi o‘chira oladi).'
        );
      }
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const commentsQuery = query(
      collection(db, COMMENTS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(MAX_VISIBLE_COMMENTS)
    );

    const unsubscribe = onSnapshot(
      commentsQuery,
      (snapshot) => {
        const items: AppComment[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            author: typeof data.author === 'string' ? data.author : '',
            text: typeof data.text === 'string' ? data.text : '',
            createdAt:
              data.createdAt instanceof Timestamp ? data.createdAt : null,
          };
        });
        setComments(items);
        setLoading(false);
        setLoadError(null);
      },
      (snapshotError) => {
        setLoading(false);
        const msg =
          snapshotError instanceof Error ? snapshotError.message : '';
        if (msg.toLowerCase().includes('quota')) {
          setLoadError(
            "Kunlik bepul limit tugadi. Iltimos, ertaga qaytadan urinib ko‘ring."
          );
        } else {
          setLoadError("Izohlarni yuklab bo‘lmadi. Internet aloqasini tekshiring.");
        }
        try {
          handleFirestoreError(
            snapshotError,
            OperationType.LIST,
            COMMENTS_COLLECTION
          );
        } catch {
          // Error already logged with structured context
        }
      }
    );

    return unsubscribe;
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const cleanAuthor = author.trim().slice(0, MAX_AUTHOR_LEN);
    const cleanText = text.trim().slice(0, MAX_COMMENT_LEN);

    if (cleanAuthor.length < MIN_AUTHOR_LEN) {
      setError('Iltimos, ismingizni kiriting (kamida 2 ta harf).');
      return;
    }
    if (cleanText.length < MIN_COMMENT_LEN) {
      setError('Iltimos, fikringizni yozing (kamida 3 ta belgi).');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await addDoc(collection(db, COMMENTS_COLLECTION), {
        author: cleanAuthor,
        text: cleanText,
        createdAt: serverTimestamp(),
      });

      setText('');
      setSubmittedNotice(true);
      try {
        localStorage.setItem(LAST_AUTHOR_KEY, cleanAuthor);
      } catch {
        // Ignore storage errors
      }
      window.setTimeout(() => setSubmittedNotice(false), 3500);
    } catch (submitError) {
      const msg = submitError instanceof Error ? submitError.message : '';
      if (msg.toLowerCase().includes('quota')) {
        setError("Kunlik bepul yozish limiti tugadi. Ertaga qayta urinib ko‘ring.");
      } else {
        setError("Izohni yuborib bo‘lmadi. Internet aloqasini tekshiring.");
      }
      try {
        handleFirestoreError(
          submitError,
          OperationType.CREATE,
          COMMENTS_COLLECTION
        );
      } catch {
        // Error already logged with structured context
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminSignIn = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    setAuthMessage(null);
    const result = await signInAdminWithGoogle();
    if (result.status === 'redirecting') {
      return;
    }
    if (result.status === 'error') {
      setAuthMessage(result.message);
    } else if (!isAdminUser(result.user)) {
      setAuthMessage(
        'Bu hisobda izohlarni o‘chirish huquqi yo‘q (faqat egasi o‘chira oladi).'
      );
    }
    setAuthBusy(false);
  };

  const handleAdminSignOut = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin || deletingId) return;
    setDeletingId(id);
    setError(null);
    try {
      await deleteDoc(doc(db, COMMENTS_COLLECTION, id));
    } catch (deleteError) {
      setError("Izohni o‘chirib bo‘lmadi. Admin hisobida ekaningizni tekshiring.");
      try {
        handleFirestoreError(
          deleteError,
          OperationType.DELETE,
          `${COMMENTS_COLLECTION}/${id}`
        );
      } catch {
        // Error already logged with structured context
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      id="fikrlar"
      aria-labelledby="fikrlar-heading"
      className={
        embedded
          ? 'mt-10 w-full'
          : 'mx-auto mt-12 w-full max-w-6xl px-4 sm:px-6'
      }
    >
      <div className="rounded-2xl border border-[#E2E6E5] bg-white p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E6E5] pb-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EBF4F2] text-[#0F6A5B]">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="fikrlar-heading"
                className="text-lg font-bold tracking-tight text-[#0F172A] sm:text-xl"
              >
                Dastur haqida fikr va takliflar
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">
                Login shart emas — ismingizni yozib fikringizni qoldiring, barcha
                foydalanuvchilarga ko‘rinadi.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="whitespace-nowrap shrink-0 rounded-lg bg-[#F6F8F7] px-2.5 py-1 text-xs font-semibold text-[#475569] tabular-nums">
              {comments.length} ta izoh
            </span>
            {authReady && !user && (
              <button
                type="button"
                onClick={handleAdminSignIn}
                disabled={authBusy}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-white px-2.5 py-1 text-xs font-medium text-[#64748B] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B] disabled:opacity-60"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {authBusy ? 'Kutilmoqda...' : 'Admin kirish'}
              </button>
            )}
            {authReady && user && (
              <div className="flex items-center gap-2">
                {isAdmin && (
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg bg-[#EBF4F2] px-2.5 py-1 text-xs font-semibold text-[#0F6A5B]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Admin
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleAdminSignOut}
                  disabled={authBusy}
                  className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-white px-2.5 py-1 text-xs font-medium text-[#64748B] transition-colors hover:text-[#0F172A] disabled:opacity-60"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Chiqish
                </button>
              </div>
            )}
          </div>
        </div>

        {authMessage && (
          <p
            role="status"
            className="mt-3 rounded-lg bg-[#FEF3F2] px-3 py-2 text-xs font-medium text-[#B42318]"
          >
            {authMessage}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3" noValidate>
          <div className="grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label
                htmlFor="feedback-author"
                className="mb-1.5 block text-xs font-semibold text-[#334155]"
              >
                Ismingiz
              </label>
              <input
                id="feedback-author"
                type="text"
                value={author}
                maxLength={MAX_AUTHOR_LEN}
                onChange={(e) => {
                  setAuthor(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Masalan: Abdulloh"
                autoComplete="name"
                disabled={submitting}
                className="w-full rounded-lg border border-[#E2E6E5] bg-[#F8FAFA] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F6A5B] focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </div>

            <div className="sm:col-span-8">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="feedback-text"
                  className="text-xs font-semibold text-[#334155]"
                >
                  Fikringiz
                </label>
                <span className="text-[11px] text-[#94A3B8] tabular-nums">
                  {text.length}/{MAX_COMMENT_LEN}
                </span>
              </div>
              <textarea
                id="feedback-text"
                rows={2}
                value={text}
                maxLength={MAX_COMMENT_LEN}
                onChange={(e) => {
                  setText(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Darslar, dizayn yoki qo‘shish kerak bo‘lgan mavzular haqida yozing..."
                disabled={submitting}
                className="w-full resize-y rounded-lg border border-[#E2E6E5] bg-[#F8FAFA] px-3.5 py-2.5 text-sm leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F6A5B] focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#B42318]">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-[#64748B]">
              {submittedNotice ? (
                <span className="font-semibold text-[#0F6A5B]">
                  Rahmat! Fikringiz barcha foydalanuvchilarga yuborildi.
                </span>
              ) : (
                'Yangi izohlar barcha qurilmalarda jonli ko‘rinadi.'
              )}
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#0F6A5B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {submitting ? 'Yuborilmoqda...' : 'Fikr qoldirish'}
            </button>
          </div>
        </form>

        <div className="mt-6 space-y-3 border-t border-[#E2E6E5] pt-5">
          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-[#F8FAFA] px-4 py-8 text-xs text-[#64748B]">
              <Loader2 className="h-4 w-4 animate-spin text-[#0F6A5B]" aria-hidden="true" />
              Izohlar yuklanmoqda...
            </div>
          ) : loadError ? (
            <p className="rounded-xl bg-[#FEF3F2] px-4 py-5 text-center text-xs font-medium text-[#B42318]">
              {loadError}
            </p>
          ) : comments.length === 0 ? (
            <p className="rounded-xl bg-[#F8FAFA] px-4 py-6 text-center text-xs text-[#64748B]">
              Hozircha izohlar yo‘q. Dastur haqidagi birinchi fikrni siz qoldiring!
            </p>
          ) : (
            comments.map((item) => (
              <article
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E6E5] bg-[#F8FAFA] p-4"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EBF4F2] text-xs font-bold text-[#0F6A5B]"
                  >
                    {getInitials(item.author)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <p className="break-words text-sm font-semibold text-[#0F172A]">
                        {item.author}
                      </p>
                      <time className="text-[11px] text-[#64748B]">
                        {formatTimestampUz(item.createdAt)}
                      </time>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#334155]">
                      {item.text}
                    </p>
                  </div>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    disabled={deletingId === item.id}
                    onClick={() => handleDelete(item.id)}
                    aria-label={`${item.author} izohini o‘chirish`}
                    title="O‘chirish"
                    className="cursor-pointer rounded-lg p-1.5 text-[#94A3B8] transition-colors hover:bg-[#FEF3F2] hover:text-[#B42318] disabled:opacity-50 shrink-0"
                  >
                    {deletingId === item.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                )}
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
