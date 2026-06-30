# Task Tool

이 프로젝트는 이메일/비밀번호 인증이 포함된 Next.js 업무 관리 툴입니다.

## 빠른 시작

```bash
npm install
cp .env.example .env
npm run db:push
npm run db:seed
npm run dev
```

Windows에서는 `cp` 대신 `copy`를 사용하세요.

데모 계정:

- `demo@example.com / password123`
- `worker@example.com / password123`

## 포함 기능

- 회원가입 / 로그인 / 로그아웃
- 프로필 수정 / 비밀번호 변경 / 회원 탈퇴
- 업무 생성 / 수정 / 삭제
- 업무 상태 관리: `대기`, `진행 중`, `완료`
- 등록자 / 담당자 기반 업무 권한
- 업무 목록 / 상세 / 댓글 작성
- Prisma + SQLite 기반 데이터 저장

## 주요 경로

- `/dashboard`: 내가 등록했거나 담당 중인 업무 목록
- `/tasks/new`: 새 업무 생성
- `/tasks/[taskId]`: 업무 상세 및 댓글
- `/tasks/[taskId]/edit`: 업무 수정
- `/settings`: 계정 설정

## 프로젝트 구조

- `src/app`: App Router 페이지
- `src/features/auth`: 인증 기능
- `src/features/users`: 사용자 기능
- `src/features/tasks`: 업무 기능
- `src/features/comments`: 댓글 기능
- `src/components/ui`: 공용 UI 컴포넌트
- `prisma`: 스키마와 시드 데이터

## 자주 쓰는 명령어

- `npm run dev`: 개발 서버 실행
- `npm run test`: 테스트 실행
- `npm run db:push`: Prisma 스키마 반영
- `npm run db:seed`: 데모 데이터 입력
- `npm run db:studio`: DB GUI 열기
