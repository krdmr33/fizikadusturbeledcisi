# Atlas Community Phase 2

Bu paket `atlas-community-private-beta` Worker-i üçündür. ZIP-dəki `wrangler.example.jsonc` ayrıca sınaq Worker-inə aiddir.

1. ZIP-i aç. Yanındakı `wrangler.production.jsonc` faylını çıxardığın qovluğa, `package.json` faylının yanına kopyala.
2. Cloudflare-də `Workers & Pages → atlas-community-private-beta → Settings → Bindings` bölməsində hazırkı `DB` bağlantısının D1 ID-sini tap. Konfiqurasiyadakı `REPLACE_WITH_EXISTING_COMMUNITY_D1_ID` yerinə həmin ID-ni yaz. Əsas saytın `physatlas-progress` bazasını seçmə.
3. Həmin qovluqda PowerShell aç və yerli yoxlamanı işə sal.

```powershell
npm test
npx wrangler login
npx wrangler deploy --config wrangler.production.jsonc --dry-run
npx wrangler d1 migrations list atlas-community-private-beta --remote --config wrangler.production.jsonc
```

Canlı bazada `0001_init.sql`, `0002_features.sql` və `0003_social.sql` artıq tətbiq edilibsə, siyahıda yalnız `0004_phase_two.sql` gözləniləndə aşağıdakı əmri işə sal. Köhnə sxem bazada var, amma miqrasiya tarixçəsində görünmürsə, köhnə miqrasiyaları təkrar icra etmə. Mövcud sxemi yoxladıqdan sonra yalnız `migrations/0004_phase_two.sql` faylını həmin Community bazasında tətbiq et.

```powershell
npx wrangler d1 migrations apply atlas-community-private-beta --remote --config wrangler.production.jsonc
```

Phase 2 əvvəlki Community sessiyalarını qəbul etmir. Mövcud hesabı və mesaj tarixçəsini saxlamaq üçün yeni birdəfəlik dəvəti həmin Community istifadəçi ID-si ilə əlaqələndir. Dəvət üçün `invites` və `phase_invites` cədvəllərində uyğun qeydlər olmalıdır. `phase_invites.recipient_hash` sayta girişdə istifadə olunan təsdiqli e-poçtun boşluqları silinib kiçik hərfə çevrilmiş formasının SHA-256 heşidir. Dəvət kodlarını və hesab məlumatlarını GitHub-a yazma.

Hazır olanda aşağıdakı əmrlə Worker-i yayımla. Sonra `physatlas` Worker-ində `ATLAS_COMMUNITY_PHASE2=1` əlavə et ki, sayt yeni ekrandan və protokoldan istifadə etsin. `ATLAS_COMMUNITY` bağlantısı eyni qapalı Worker-i göstərməlidir. Əvvəlki giriş məhdudiyyətlərini saxla. Worker yayımı ilə gateway ayarının dəyişməsi arasında köhnə söhbətin girişi müvəqqəti dayanır.

```powershell
npx wrangler deploy --config wrangler.production.jsonc
```

Sonra saytın hesab panelindən yeni dəvətlə giriş və bir sınaq mesajı yoxla. Geri qayıtmaq lazım gəlsə, Cloudflare-də özəl Worker-in əvvəlki versiyasına qayıt və əsas Worker-də Phase 2 ayarını söndür.
