# 사용 가이드

[English](guide.md) · [简体中文](guide.zh.md) · [Português (Brasil)](guide.pt.md) · [Español](guide.es.md)

## AI 서비스별 허용, 경고, 차단

- **설정 위치**: 확장 프로그램 아이콘의 **설정**, **AI 서비스** 항목
- **적용 범위**: 기본 등록 66개 서비스의 도메인과 모든 하위 도메인

| 처리 방식 | 동작 |
|---|---|
| 허용 | 사이트 접속 및 전송 내용 검사 |
| 경고 | 사유 입력 후 1시간 동안 접속 허용 |
| 차단 | 사이트 접속 불가 |

![AI 서비스 목록 및 서비스 추가](images/ko/08-services.png)

- **서비스 추가**: 이름과 도메인 입력. 브라우저의 사이트 접근 요청을 1회 허용한 이후 검사 적용

## 검사 항목 선택

- **검사 대상**: 메시지, 첨부한 텍스트·Word·Excel·PowerPoint 파일
- **규칙별 처리**: 사용 안 함, 경고, 차단 중 선택

| 탐지 항목 | 기본값 |
|---|---|
| 카드번호, 개인 키, AWS 키, API 키 및 토큰 | 차단 |
| 주민등록번호, 외국인등록번호 | 차단 |
| JWT 토큰, 비밀번호 기재 | 경고 |
| 휴대전화번호, 여권번호, 운전면허번호, 보안 등급 표시 | 경고 |
| 이메일 주소, 유선전화번호, 사업자등록번호, 법인등록번호 | 사용 안 함 |

![데이터 규칙, 사용자 규칙 및 규칙 시험](images/ko/11-data-rules.png)

- **사용자 규칙 추가**: 쉼표로 구분한 키워드 또는 정규식
- **규칙 시험**: 규칙 동작 확인용. 입력 내용 미저장

## 사용자 화면

- **경고**: 전송 보류. 메시지 수정, 마스킹 후 전송, 그대로 전송 중 선택

![AI 사이트의 경고 화면](images/ko/02-warning.png)

- **차단**: 해당 항목 삭제 전까지 전송 불가. 파일도 동일하게 적용

![메시지 차단 화면](images/ko/03-blocked-message.png)

- **경고 대상 서비스**: 접속 전 사유 입력

![경고 대상 서비스 접속 시 화면](images/ko/06-warn-service.png)

## 활동 기록

- **보관 범위**: 최근 500건, 해당 브라우저 내부
- **기록 항목**: 시각, 서비스, 규칙 또는 파일 이름. 입력 내용 미기록
- **기능**: CSV 저장, 기록 삭제, 사용 중지

![활동 기록](images/ko/12-activity-log.png)

## 설정 공유 및 배포

| 방식 | 방법 | 사용자 변경 |
|---|---|---|
| 파일 | **설정을 파일로 저장** 후 각 브라우저에서 불러오기 | 가능 |
| 브라우저 정책 | 그룹 정책, Intune, Google 관리 콘솔로 배포 | 불가 |
| [관리 서버](server.ko.md) | 브라우저가 조직 서버에서 설정 내려받기 | 연결 중 불가 |

Windows Chrome의 브라우저 정책 예시:

```
HKLM\Software\Policies\Google\Chrome\ExtensionInstallForcelist
  1 (REG_SZ) = kidphjodkengcdmmpfdagohlnimmfmhb;https://clients2.google.com/service/update2/crx

HKLM\Software\Policies\Google\Chrome\3rdparty\extensions\kidphjodkengcdmmpfdagohlnimmfmhb\policy
  settingsJson (REG_SZ) = {"organisation":"Acme","services":{"deepseek":"block"}}
```

- **첫 번째 항목**: 확장 프로그램 설치 및 사용자의 제거 방지
- **`settingsJson`**: 저장한 설정 파일의 내용
- **Microsoft Edge**: `HKLM\Software\Policies\Microsoft\Edge\...` 사용. 도메인 가입 또는 Intune 등 MDM 관리 PC에 한함

## 추가적으로 확인해야 되는 부분

| 항목 | 확인 필요 사항 |
|---|---|
| 이미지·PDF 파일 | 검사 대상 외이므로 허용, 경고, 차단 중 처리 방식 지정 |
| 데스크톱 앱·명령줄 도구 | 브라우저 외부의 사용에 대한 대책 검토 |
| 확장 프로그램 제거 | 브라우저 정책을 통한 설치 여부 검토 |
| 사이트별 차이 | 사용 중인 AI 사이트에서 동작 확인 |
| 변형된 입력 | 단순 변형만 인식하므로 그 밖의 방식에 대한 통과 가능성 검토 |
| 설정 공개 범위 | 사용자 규칙의 비밀번호 및 비밀 정보 포함 여부 확인 |
