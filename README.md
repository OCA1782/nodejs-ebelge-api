# E-Belge REST API Starter

Node.js + Express + PostgreSQL ile e-Fatura, e-Arşiv, e-Adisyon, e-SMM ve e-MM süreçleri için çalıştırılabilir REST servis iskeleti.

> Bu proje gerçek GİB/özel entegratör bağlantısı yapmaz. Entegrasyon noktası `src/integrations/mockIntegrator.js` altında adapter olarak ayrılmıştır. Gerçek servis bağlantısı bu katmana takılır.

## Özellikler

- Express REST API
- PostgreSQL veri modeli
- Migration sistemi
- Swagger UI
- API Key middleware
- Zod request validation
- Belge oluşturma, listeleme, görüntüleme
- Belge gönderim simülasyonu
- Belge iptali
- UBL-benzeri XML preview endpoint'i
- Jest + Supertest örnek testleri

## Kurulum

```bash
cp .env.example .env
docker compose up -d
npm install
npm run migrate
npm run dev
```

Swagger:

```text
http://localhost:3000/docs
```

Health check:

```bash
curl http://localhost:3000/health
```

Korumalı endpoint'ler için header:

```text
x-api-key: dev-secret-api-key
```

## Örnek create request

```bash
curl -X POST http://localhost:3000/api/v1/documents   -H "Content-Type: application/json"   -H "x-api-key: dev-secret-api-key"   -d @examples/create-einvoice.json
```

## Test

```bash
npm test
```

## Temel akış

1. `POST /api/v1/documents` ile taslak belge oluşturulur.
2. `POST /api/v1/documents/{id}/send` ile gönderim simülasyonu yapılır.
3. `GET /api/v1/documents/{id}` ile belge durumu takip edilir.
4. `GET /api/v1/documents/{id}/ubl` ile UBL-benzeri XML görüntülenir.
5. `POST /api/v1/documents/{id}/cancel` ile iptal edilir.

## Desteklenen belge tipleri

- `E_FATURA`
- `E_ARSIV`
- `E_ADISYON`
- `E_SMM`
- `E_MM`

## Notlar

- Para ve vergi hesapları backend tarafında yapılır.
- Request toplamları client'tan alınmaz; sistem hesaplar.
- Gerçek projede imza, mühür, GİB zarfı, durum sorgulama, UBL validasyonu, entegratör auth, retry/outbox ve audit log ayrı modül yapılmalıdır.
