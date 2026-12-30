# AI 서비스 전송 전 개인정보 및 키 검사

[English](index.md) · [简体中文](index.zh.md) · [Português (Brasil)](index.pt.md) · [Español](index.es.md)

- **개요**: ChatGPT, Claude, Gemini 등 60개 이상의 AI 서비스로 보내는 내용을 검사하는 오픈소스 AI 가드레일(브라우저 확장 프로그램)
- **동작**: 카드번호, 주민등록번호, API 키 등을 전송 전에 경고 또는 차단
- **처리 위치**: 브라우저 내부. 입력 내용의 외부 전송 없음

![전화번호가 포함된 메시지는 경고, 카드번호가 포함된 메시지는 전송 차단](images/demo.gif)

## 시작 절차

1. [Chrome 웹 스토어](https://chromewebstore.google.com/detail/kyra-ai-guardrail-free/kidphjodkengcdmmpfdagohlnimmfmhb?hl=ko)에서 설치. Microsoft Edge도 동일 페이지 사용
2. 설정 화면 자동 표시. 검사 기능은 설치 직후부터 사용 상태
3. **규칙 시험**에 가상의 카드번호 `4111 1111 1111 1111` 입력 후 차단 항목 확인

## 목적별 안내

| 목적 | 참고 문서 |
|---|---|
| 서비스 및 규칙 지정, 설정 공유 | [사용 가이드](guide.ko.md) |
| 다수 브라우저에 동일 설정 적용 | [관리 서버](server.ko.md) |
| 자주 묻는 질문 확인 | [질문과 답변](faq.ko.md) |
| AI 가드레일 및 AX 보안 이해 | [AI 가드레일과 AX 보안](ai-guardrail.ko.md) |
| 적합한 버전 확인 | [무료 버전과 상용 버전](compare.ko.md) |
