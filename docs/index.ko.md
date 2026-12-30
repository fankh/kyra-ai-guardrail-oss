# AI 서비스 전송 전 개인정보 및 키 검사

- **개요**: ChatGPT, Claude, Gemini 등 60개 이상의 AI 서비스로 보내는 메시지와 파일을 검사하는 무료 오픈소스 브라우저 확장 프로그램
- **동작**: 카드번호, 주민등록번호, 휴대전화번호, API 키 등을 전송 전에 차단 또는 경고
- **처리 위치**: 브라우저 내부. 입력 내용의 외부 전송 없음

![전화번호가 포함된 메시지는 경고, 카드번호가 포함된 메시지는 전송 차단](images/demo.gif)

## 시작 절차

1. [Chrome 웹 스토어](https://chromewebstore.google.com/detail/kyra-ai-guardrail-free/kidphjodkengcdmmpfdagohlnimmfmhb?hl=ko)에서 설치. Microsoft Edge도 동일 페이지 사용 가능
2. 설정 화면 자동 표시. 검사 기능은 설치 직후부터 사용 상태
3. 동작 확인: 설정 화면의 **규칙 시험**에 가상의 카드번호 `4111 1111 1111 1111` 입력 후 차단 항목 확인

## 목적별 안내

| 목적 | 참고 문서 |
|---|---|
| 개인 PC 설치 및 설정 | [사용 가이드](guide.ko.md) |
| AI 서비스별 허용, 경고, 차단 | [AI 서비스 설정](guide.ko.md#3-ai-서비스-설정-허용-경고-차단) |
| 검사 항목 변경 및 사용자 규칙 추가 | [검사 설정 및 데이터 규칙](guide.ko.md#4-검사-설정-및-데이터-규칙) |
| 팀 또는 조직에 동일 설정 적용 | [설정 공유 및 조직 배포](guide.ko.md#8-설정-공유-및-조직-배포) |
| 다수 브라우저의 중앙 관리 | [관리 서버 설치 및 운영](server.ko.md) |
| 적용 범위 확인 | [추가적으로 확인해야 되는 부분](guide.ko.md#10-추가적으로-확인해야-되는-부분) |

## 문의

- **질문 및 제안**: [Discussions](https://github.com/fankh/kyra-ai-guardrail-oss/discussions)
- **오류 신고**: [Issues](https://github.com/fankh/kyra-ai-guardrail-oss/issues)
