import { useEffect, useMemo, useState, type FormEvent } from "react";
import { supabase, isSupabaseConfigured } from "./lib/supabaseClient";

type EntryType = "income" | "expense";

interface Entry {
  id: string;
  date: string;
  type: EntryType;
  title: string;
  amount: number;
  memo: string | null;
  created_at: string;
}

function todayString(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatWon(n: number): string {
  return n.toLocaleString("ko-KR") + "원";
}

export default function App() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [date, setDate] = useState(todayString());
  const [type, setType] = useState<EntryType>("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");

  useEffect(() => {
    if (isSupabaseConfigured) {
      fetchEntries();
    } else {
      setLoading(false);
    }
  }, []);

  async function fetchEntries() {
    setLoading(true);
    setErrorMsg(null);
    const { data, error } = await supabase
      .from("expense")
      .select("*")
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setEntries(data ?? []);
    }
    setLoading(false);
  }

  const { totalIncome, totalExpense, balance } = useMemo(() => {
    const income = entries
      .filter((e) => e.type === "income")
      .reduce((sum, e) => sum + Number(e.amount), 0);
    const expense = entries
      .filter((e) => e.type === "expense")
      .reduce((sum, e) => sum + Number(e.amount), 0);
    return { totalIncome: income, totalExpense: expense, balance: income - expense };
  }, [entries]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsedAmount = Number(amount);
    if (!date || !title.trim() || !parsedAmount) return;
    if (!isSupabaseConfigured) {
      setErrorMsg(".env.local에 Supabase URL/API KEY를 먼저 설정하세요.");
      return;
    }

    setSaving(true);
    setErrorMsg(null);

    const { error } = await supabase.from("expense").insert({
      date,
      type,
      title: title.trim(),
      amount: parsedAmount,
      memo: memo.trim() || null,
    });

    setSaving(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setTitle("");
    setAmount("");
    setMemo("");
    await fetchEntries();
  }

  async function handleDelete(id: string) {
    const prev = entries;
    setEntries((cur) => cur.filter((entry) => entry.id !== id));
    const { error } = await supabase.from("expense").delete().eq("id", id);
    if (error) {
      setErrorMsg(error.message);
      setEntries(prev);
    }
  }

  return (
    <>
      <header className="header">
        <h1>내가 만든 ai가계부</h1>
      </header>

      <main className="main">
        {!isSupabaseConfigured && (
          <div className="config-banner">
            Supabase 연결이 설정되지 않았습니다. <code>.env.local</code>에{" "}
            <code>VITE_SUPABASE_URL</code>과 <code>VITE_SUPABASE_ANON_KEY</code>를 입력한 뒤
            개발 서버를 재시작하세요. (자세한 방법은 README.md 참고)
          </div>
        )}
        <section className="card">
          <h2>지출내역 입력</h2>
          <form className="entry-form" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="date">날짜</label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="type">구분</label>
              <select
                id="type"
                value={type}
                onChange={(e) => setType(e.target.value as EntryType)}
              >
                <option value="expense">지출</option>
                <option value="income">수입</option>
              </select>
            </div>
            <div>
              <label htmlFor="title">항목</label>
              <input
                id="title"
                type="text"
                placeholder="예: 점심식사"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="amount">금액</label>
              <input
                id="amount"
                type="number"
                placeholder="0"
                min={0}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <div className="full">
              <label htmlFor="memo">메모 (선택)</label>
              <input
                id="memo"
                type="text"
                placeholder="메모를 입력하세요"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
              />
            </div>
            <button type="submit" disabled={saving}>
              {saving ? "저장 중..." : "저장"}
            </button>
          </form>
          {errorMsg && <p className="error-msg">{errorMsg}</p>}
        </section>

        <section className="card">
          <h2>요약</h2>
          <div className="summary">
            <div className="income">
              <div className="label">총 수입</div>
              <div className="value">{formatWon(totalIncome)}</div>
            </div>
            <div className="expense">
              <div className="label">총 지출</div>
              <div className="value">{formatWon(totalExpense)}</div>
            </div>
            <div className="balance">
              <div className="label">잔액</div>
              <div className="value">{formatWon(balance)}</div>
            </div>
          </div>
        </section>

        <section className="card">
          <h2>내역 목록</h2>
          {loading ? (
            <div className="empty">불러오는 중...</div>
          ) : entries.length === 0 ? (
            <div className="empty">아직 입력된 내역이 없습니다.</div>
          ) : (
            <div className="entry-cards">
              {entries.map((entry) => (
                <div key={entry.id} className={`entry-card ${entry.type}`}>
                  <div className="entry-card-main">
                    <span className="entry-card-title">{entry.title}</span>
                    <span className="entry-card-amount">
                      {entry.type === "income" ? "+" : "-"}
                      {formatWon(Number(entry.amount))}
                    </span>
                  </div>
                  <div className="entry-card-meta">
                    <span>{entry.date}</span>
                    <span className="entry-card-type">
                      {entry.type === "income" ? "수입" : "지출"}
                    </span>
                    {entry.memo && <span className="entry-card-memo">{entry.memo}</span>}
                  </div>
                  <button className="del-btn" onClick={() => handleDelete(entry.id)}>
                    삭제
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
