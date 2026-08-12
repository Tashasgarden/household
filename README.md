# 내가 만든 ai가계부

React + TypeScript + Supabase로 만든 간단한 가계부 앱입니다.

## Supabase 설정

### 1. 테이블 생성

Supabase 대시보드 → SQL Editor에서 [`supabase/expense_table.sql`](./supabase/expense_table.sql) 내용을 실행하세요.

### 2. URL / API KEY 받는 법

1. https://supabase.com 접속 후 로그인, 프로젝트 생성(또는 기존 프로젝트 선택)
2. 왼쪽 사이드바에서 **Project Settings(⚙)** → **API** 클릭
3. 아래 두 값을 복사
   - **Project URL** → `VITE_SUPABASE_URL`
   - **Project API keys > anon public** → `VITE_SUPABASE_ANON_KEY`

### 3. 환경변수 설정

`.env.local.example`을 복사해서 `.env.local` 파일을 만들고 값을 채워 넣으세요.

```bash
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

`.env.local`은 `.gitignore`에 포함되어 있어 git에 커밋되지 않습니다.

## 실행

```bash
npm install
npm run dev
```
