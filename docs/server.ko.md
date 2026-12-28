# 관리 서버 설치 및 운영

[English](server.md) · [사용 안내서](guide.ko.md)

- **역할**: 설정 문서 1건을 연결된 모든 브라우저에 배포하고, 연결된 브라우저를 목록으로 표시
- **운영 주체**: 조직이 자체 운영하는 선택 구성 요소
- **수신하지 않는 정보**: 사이트, 규칙, 파일 이름, 입력 내용

1. [사전 준비](#1-사전-준비)
2. [Docker로 실행](#2-docker로-실행)
3. [Docker 없이 실행](#3-docker-없이-실행)
4. [설정 등록](#4-설정-등록)
5. [브라우저 연결](#5-브라우저-연결)
6. [운영](#6-운영)
7. [문제 발생 시 확인 사항](#7-문제-발생-시-확인-사항)

## 1. 사전 준비

| 준비 항목 | 내용 |
|---|---|
| Linux 서버 | Docker 및 Compose 2, 또는 Node 20 이상 |
| 서버 이름 | 모든 PC에서 조회 가능한 이름(예: `guardrail.example.com`). 내부 전용 이름 사용 가능. 내부 DNS가 없는 경우 [고정 IP 주소](#ip-주소-사용) 사용 |
| 인증서 | 다른 장비의 HTTP 주소는 확장 프로그램이 연결 거부 |

인증서 조달 방식에 따른 `KYRA_TLS` 설정:

| 환경 | `KYRA_TLS` | 추가 작업 |
|---|---|---|
| 공개 도메인이며 인터넷에서 80, 443 포트 접근 가능 | 빈 값 | 없음. Let's Encrypt 인증서 자동 발급 및 갱신 |
| 내부 서버이며 보유 인증서 있음 | `/certs/cert.pem /certs/key.pem` | 두 파일을 `server/certs/`에 배치 |
| 내부 서버이며 보유 인증서 없음 | `internal` | 서버가 생성한 인증서를 모든 PC에 신뢰 등록(2장 5단계) |

### IP 주소 사용

- **권장 방식**: 전사 배포 시 서버 이름 사용. 서버 이전 시 DNS 레코드 1건만 변경. IP 주소 사용 시 모든 PC의 주소 변경 필요
- **적용 대상**: 내부 DNS가 없는 소규모 환경
- **서버 설정**: 서버에 고정 IP 지정(예: `192.168.0.10`) 후 `KYRA_HOST=192.168.0.10` 입력
- **인증서**: `KYRA_TLS=internal` 또는 해당 IP가 `subjectAltName`(IP 유형)에 포함된 보유 인증서. 이름으로만 발급된 인증서는 연결 거부
- **브라우저 주소**: `https://192.168.0.10/`. 다른 장비의 `http://` 주소는 IP 주소인 경우에도 연결 거부

## 2. Docker로 실행

1. 파일 내려받기

   ```
   git clone https://github.com/fankh/kyra-ai-guardrail-oss
   cd kyra-ai-guardrail-oss/server
   cp env.example .env
   ```

2. `.env`의 `KYRA_HOST`에 서버 이름 또는 IP 주소, `KYRA_TLS`에 위 표의 값 입력
3. **관리자 키** 생성. 1회만 표시되므로 암호 관리 프로그램에 보관 필요

   ```
   docker compose run --build --rm --no-deps server --reset-admin-key
   ```

4. 서버 시작 후 `https://guardrail.example.com/healthz` 접속. 정상 응답은 `{"ok":true}`

   ```
   docker compose up -d
   ```

5. `KYRA_TLS=internal`인 경우에만 해당: 루트 인증서 저장 후 모든 PC에 신뢰 등록. Windows 그룹 정책 위치는
   **컴퓨터 구성 > 정책 > Windows 설정 > 보안 설정 > 공개 키 정책 > 신뢰할 수 있는 루트 인증 기관**

   ```
   docker compose cp proxy:/data/caddy/pki/authorities/local/root.crt .
   ```

## 3. Docker 없이 실행

- **요구 사항**: Node 20 이상, 추가 설치 항목 없음
- **파일 구성**: 서버가 확장 프로그램의 파일을 함께 사용하므로 저장소 전체 필요

```
sudo git clone https://github.com/fankh/kyra-ai-guardrail-oss /opt/kyra-guardrail
sudo useradd --system --shell /usr/sbin/nologin kyra-guardrail
sudo install -d -o kyra-guardrail -m 700 /var/lib/kyra-guardrail
sudo -u kyra-guardrail env KYRA_DATA_DIR=/var/lib/kyra-guardrail node /opt/kyra-guardrail/server/server.js --reset-admin-key
```

- **관리자 키**: 마지막 명령 실행 시 1회 표시
- **서비스 등록**: 아래 내용을 `/etc/systemd/system/kyra-guardrail.service`로 저장. Node 경로는 `which node`로 확인

```
[Unit]
Description=KYRA AI Guardrail Free management server
After=network.target

[Service]
User=kyra-guardrail
Environment=KYRA_DATA_DIR=/var/lib/kyra-guardrail
ExecStart=/usr/bin/node /opt/kyra-guardrail/server/server.js
Restart=always

[Install]
WantedBy=multi-user.target
```

- **서비스 시작**: `sudo systemctl enable --now kyra-guardrail`
- **HTTPS 적용**: 서버는 `127.0.0.1:8787`에서만 수신하므로 인증서를 적용한 리버스 프록시 필요. nginx 예시:

```
server {
  listen 443 ssl;
  server_name guardrail.example.com;
  ssl_certificate     /etc/ssl/guardrail.crt;
  ssl_certificate_key /etc/ssl/guardrail.key;
  client_max_body_size 2m;
  location / { proxy_pass http://127.0.0.1:8787; }
}
```

## 4. 설정 등록

1. `https://guardrail.example.com/` 접속 후 관리자 키로 로그인
2. **AI 서비스**와 **데이터 규칙**에서 허용, 경고, 차단 선택
3. **저장 및 배포** 선택
4. **설정**에서 **등록 키** 복사. 브라우저 연결 시 필요

- **기존 브라우저 설정 활용**: 확장 프로그램의 **설정을 파일로 저장** 후 관리 화면 **설정**의 **설정 파일 불러오기** 사용

## 5. 브라우저 연결

- **소수 PC**: 확장 프로그램 설정의 **관리 서버**에 서버 주소와 등록 키 입력 후 **연결**. 사용자의 연결 해제 가능
- **전사 배포**: 그룹 정책 또는 Intune으로 확장 프로그램과 아래 값 배포. 사용자의 제거 및 연결 해제 불가

Windows Chrome 기준:

```
HKLM\Software\Policies\Google\Chrome\ExtensionInstallForcelist
  1 (REG_SZ) = kidphjodkengcdmmpfdagohlnimmfmhb;https://clients2.google.com/service/update2/crx

HKLM\Software\Policies\Google\Chrome\3rdparty\extensions\kidphjodkengcdmmpfdagohlnimmfmhb\policy
  serverUrl   (REG_SZ) = https://guardrail.example.com/
  serverKey   (REG_SZ) = <등록 키>
  deviceLabel (REG_SZ) = PC-0123
```

- **Microsoft Edge**: `HKLM\Software\Policies\Microsoft\Edge\...`에 동일한 값 적용. 정책을 통한 Chrome 웹 스토어 설치는 도메인 가입 또는 Intune 등 MDM 등록 PC에서만 가능하며, 그 외 PC는 `edge://policy`에 `[BLOCKED]` 표시
- **`deviceLabel`**: 브라우저 목록에 표시되는 이름(선택)
- **`settingsJson`**: 서버 설정보다 우선하므로 동시 배포 금지
- **사전 확인**: PC 1대에 우선 적용 후 관리 화면의 **브라우저**에서 표시 여부 확인

## 6. 운영

Docker 명령은 `server/` 폴더에서 실행.

| 작업 | Docker 사용 | Docker 미사용 |
|---|---|---|
| 백업 | `docker compose cp server:/data/state.json .` | `/var/lib/kyra-guardrail/state.json` 복사 |
| 복원 | 아래 절차 참조 | 서비스 중지, 동일 소유자로 파일 복원, 서비스 시작 |
| 업데이트 | `git pull` 후 `docker compose up -d --build` | `git pull` 후 서비스 재시작 |
| 관리자 키 재발급 | 아래 절차 참조 | 서비스 중지, `--reset-admin-key` 명령 재실행, 서비스 시작 |
| 메시지 확인 | `docker compose logs server` | `journalctl -u kyra-guardrail` |

- **백업 대상**: `state.json` 1개. 등록 키가 포함되므로 안전한 곳에 보관 필요

**관리자 키 재발급**: 실행 중인 서버는 기존 키를 다시 저장할 수 있으므로 서버 중지 후 진행 필요

```
docker compose stop server
docker compose run --rm --no-deps server --reset-admin-key
docker compose up -d
```

**복원**: 현재 폴더의 `state.json` 기준

```
docker compose stop server
docker compose run --rm --no-deps -T --entrypoint sh server -c 'cat > /data/state.json' < state.json
docker compose up -d
```

- **등록 키 재발급**: 관리 화면의 **등록 키 새로 만들기** 실행 후 모든 브라우저에 새 키 배포. 배포 전까지 보유 중인 설정 유지
- **서버 중단 시**: 마지막으로 내려받은 설정 유지

## 7. 문제 발생 시 확인 사항

| 증상 | 확인 사항 |
|---|---|
| 확장 프로그램이 주소를 거부 | `https://`로 시작하는 주소 여부(IP 주소 포함) |
| 이름과 IP 주소 중 한쪽만 접속 가능 | 인증서는 `KYRA_HOST` 값에만 유효하므로 브라우저에도 동일한 주소 입력 |
| 서버 접속 불가 | 해당 PC에서 `/healthz` 접속. 인증서 경고 표시 시 인증서 신뢰 등록 필요 |
| 등록 키 미승인 | 등록 키 재발급 여부, 관리자 키를 잘못 입력했는지 여부 |
| 목록에 브라우저 미표시 | 해당 PC의 `chrome://policy`에서 적용된 값 확인 후 **정책 새로고침** |
| 직접 추가한 서비스 미적용 | 브라우저별로 **접근 허용** 1회 필요 |
| `docker compose up` 실행 시 포트 사용 중 | `.env`의 `HTTP_PORT`, `HTTPS_PORT` 변경. 이 경우 주소에 포트 포함 필요 |
