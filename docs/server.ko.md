# 관리 서버

[English](server.md) · [简体中文](server.zh.md) · [Português (Brasil)](server.pt.md) · [Español](server.es.md)

- **역할**: 연결된 모든 브라우저에 동일한 설정 배포 및 브라우저 목록 표시
- **운영 주체**: 조직이 자체 운영하는 선택 구성 요소. 개인 사용 시 불필요

![관리 화면의 브라우저](images/ko/17-server-admin.png)

| 보고 항목 | 보고하지 않는 항목 |
|---|---|
| 브라우저 이름, 버전, 검사 사용 여부 | 사이트, 규칙, 파일 이름 |
| 일별 차단 및 경고 건수 | 입력하거나 첨부한 내용 |

## PC 1대에서 시험

Node 20 이상, [저장소](https://github.com/fankh/kyra-ai-guardrail-oss)를 내려받은 폴더에서 실행:

```
node server/server.js
```

`http://127.0.0.1:8787/` 접속 후 최초 실행 시 1회 표시되는 **관리자 키**로 로그인

## Docker로 설치

- **준비 항목**: Docker Compose 2가 설치된 Linux 서버, 모든 PC에서 접근 가능한 이름 또는 고정 IP 주소

1. 파일 내려받기

   ```
   git clone https://github.com/fankh/kyra-ai-guardrail-oss
   cd kyra-ai-guardrail-oss/server
   cp env.example .env
   ```

2. `.env`의 `KYRA_HOST`에 이름 또는 IP 주소 입력, `KYRA_TLS`는 인증서에 따라 지정

   | 인증서 | `KYRA_TLS` |
   |---|---|
   | 공개 도메인이며 인터넷에서 80, 443 포트 접근 가능 | 빈 값. 인증서 자동 발급 |
   | 보유 인증서를 `server/certs/`에 배치 | `/certs/cert.pem /certs/key.pem` |
   | 없음 | `internal`. 4단계의 인증서를 모든 PC에 신뢰 등록 |

3. 관리자 키 생성 후 암호 관리 프로그램에 보관, 서버 시작

   ```
   docker compose run --build --rm --no-deps server --reset-admin-key
   docker compose up -d
   ```

4. `internal`인 경우에만 해당: 인증서 저장 후 모든 PC의 신뢰할 수 있는 루트 인증 기관에 등록

   ```
   docker compose cp proxy:/data/caddy/pki/authorities/local/root.crt .
   ```

- **주소 형식**: 동일 PC의 서버를 제외하고 `https://` 주소만 연결 가능

## 설정 등록 및 배포

1. 서버 주소 접속 후 로그인
2. **AI 서비스**와 **데이터 규칙**에서 허용, 경고, 차단 선택
3. **저장 및 배포** 선택. 브라우저의 다음 확인 시 반영(기본 30분 주기)

![관리 화면의 AI 서비스](images/ko/20-server-services.png)

## 브라우저 연결

- **소수 PC**: 확장 프로그램 설정의 **관리 서버**에 서버 주소와 서버 **설정** 화면의 **등록 키** 입력 후 **연결**

![연결 전 관리 서버 항목](images/ko/13-server-not-connected.png)

- **다수 PC**: [사용 가이드](guide.ko.md#설정-공유-및-배포)의 설치 정책과 함께 아래 값 배포. 사용자의 연결 해제 불가

```
HKLM\Software\Policies\Google\Chrome\3rdparty\extensions\kidphjodkengcdmmpfdagohlnimmfmhb\policy
  serverUrl   (REG_SZ) = https://guardrail.example.com/
  serverKey   (REG_SZ) = <등록 키>
  deviceLabel (REG_SZ) = PC-0123
```

- **`deviceLabel`**: 목록에 표시되는 이름(선택)
- **`settingsJson`**: 서버 설정보다 우선하므로 동시 배포 금지

## 운영

`server/` 폴더에서 실행.

| 작업 | 명령 |
|---|---|
| 백업 | `docker compose cp server:/data/state.json .` |
| 업데이트 | `git pull` 후 `docker compose up -d --build` |
| 메시지 확인 | `docker compose logs server` |

- **백업 보관**: 등록 키가 포함되므로 안전한 곳에 보관

관리자 키 재발급:

```
docker compose stop server
docker compose run --rm --no-deps server --reset-admin-key
docker compose up -d
```

백업 복원:

```
docker compose stop server
docker compose run --rm --no-deps -T --entrypoint sh server -c 'cat > /data/state.json' < state.json
docker compose up -d
```

- **서버 중단 시**: 브라우저가 보유 중인 설정 유지

## Docker 없이 설치

- **요구 사항**: Node 20 이상 및 저장소 전체
- **구성**: 전용 사용자의 서비스로 실행, `KYRA_DATA_DIR`에 해당 사용자만 읽을 수 있는 폴더 지정
- **HTTPS**: `127.0.0.1:8787` 앞에 nginx 등 HTTPS 리버스 프록시 배치

```
KYRA_DATA_DIR=/var/lib/kyra-guardrail node server/server.js --reset-admin-key
KYRA_DATA_DIR=/var/lib/kyra-guardrail node server/server.js
```

## 문제 발생 시 확인 사항

| 증상 | 확인 사항 |
|---|---|
| 주소 거부 | `https://`로 시작하는 주소 여부 |
| 서버 접속 불가 | 해당 PC에서 `/healthz` 접속. 인증서 경고 표시 시 인증서 신뢰 등록 필요 |
| 키 미승인 | 관리자 키가 아닌 등록 키 입력 여부 |
| 목록에 브라우저 미표시 | 해당 PC의 `chrome://policy` 확인 후 **정책 새로고침** |
| 직접 추가한 서비스 미검사 | 해당 브라우저에서 **접근 허용** 1회 선택 |
| 포트 사용 중 | `.env`의 `HTTP_PORT`, `HTTPS_PORT` 변경. 이 경우 주소에 포트 포함 |
