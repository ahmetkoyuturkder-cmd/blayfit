# Blay TermFit — 27 Aralık 2026

**Karar:** İlk denemeyi Node.js test raporlarıyla yap. Hedef, hata mesajının temizlik satırlarının altında kaldığı durumlarda kullanıcıya dosya ve satırı ilk bakışta göstermek. Aylık 200 bin npm indirmesi yüksek bir dağıtım hedefi. Henüz kullanıcı, entegrasyon veya kabul taahhüdü yok.

## Alternatifler ve kanıt

- Qwen akış hâlinde JSON ayrıştırmayı önerdi. [Vercel AI SDK çalışması](https://github.com/vercel/ai/pull/1883) ve [vectorjson](https://github.com/teamchong/vectorjson) benzer performans sorununa odaklanıyor. Yeni bir ayrıştırıcı için ölçülmüş avantajımız yok.
- Mistral Unicode, CI algılama ve JSON seçeneklerini değerlendirdi. CI algılamada güçlü bir mevcut paket var: [ci-info](https://github.com/watson/ci-info). Yeni bir sağlayıcıyı mevcut pakete eklemek daha kolay olabilir.
- [Claude Code #37522](https://github.com/anthropics/claude-code/issues/37522) kapatılmış bir çok satırlı çıktı sorunu. Tek başına talep kanıtı sayılmaz. Yerel deney: `cliTruncate('abXYZcd\n12345\nok', 5)` sadece `abXY…` verdi. Bizim sürüm 3 satırı koruyor. Salt satır bazlı kesme birkaç satır kodla taklit edilebilir. Asıl sınanacak özellik, arada kalan hatanın bulunması.
- [cli-truncate](https://github.com/sindresorhus/cli-truncate) 99 yıldız, son push 17.12.2026, MIT. README örneği ve yerel karşılaştırma incelendi. [wrap-ansi](https://github.com/chalk/wrap-ansi) 149 yıldız, 16.12.2026, MIT; satır kaydırmak yükseklik sorununu büyütebilir. [slice-ansi](https://github.com/chalk/slice-ansi) 55 yıldız, 08.11.2026, MIT; cli-truncate zaten kullanıyor. Temel olarak cli-truncate bağımlılığını seçtik. MIT ticari kullanıma izin verir; dağıtılan bağımlılıkların lisans bildirimleri korunmalı.
- OpenCode üzerinden DeepSeek hata bağlamını ve test raporlayıcılarını, GitHub Copilot Auto (GPT-6 Luna) Actions konum bilgisini önerdi. İkisi de ilk sürüme girdi. Modellerin pazar payı ve büyüme iddiaları kanıt olarak kullanılmadı.

## İndirme hesabı

[npm karşılaştırmaları](https://api.npmjs.org/downloads/point/2026-11-27:2026-12-26/cli-truncate,ansi-truncate,partial-json,ci-info) · [raporlayıcılar](https://api.npmjs.org/downloads/point/2026-11-27:2026-12-26/vitest-github-actions-reporter,jest-github-actions-reporter,jest-summary-reporter,playwright-slack-report) · [önceki 3 ay](https://api.npmjs.org/downloads/range/2026-09-01:2026-11-30/ansi-truncate)

27 Kasım–26 Aralık: cli-truncate 302.887.543, ansi-truncate 531.587, partial-json 94.027.216, ci-info 892.601.073. ansi-truncate Eylül/Ekim/Kasım: 512.510 / 471.274 / 493.097. Bu ölçek mümkün; bu sayıların hiçbiri bizim pazar payımızı veya başarı olasılığını ölçmüyor.

Varsayım: aylık ek indirme ≈ paketi bağımlılık olarak kullanan projelerin aylık indirmeleri × yeni sürüm payı × ayrı paket indirmesine dönüşen pay. İkinci oran önbelleği, çakışmayı ve paket içine gömülmeyi basitleştirir. Gömülü dağıtımda katkı sıfır olabilir. CI çalıştırması, npm indirmesi ve tekil kullanıcı ayrı ölçülerdir.

| Senaryo | Proje × hacim × sürüm × dönüşüm | Aylık |
|---|---|---:|
| Küçük | 3 × 10.000 × %25 × %40 | 3.000 |
| Orta | 10 × 50.000 × %40 × %50 | 100.000 |
| Hedef | 8 × 100.000 × %50 × %50 | 200.000 |

Gerçek ölçek kontrolü: vitest-github-actions-reporter (111.005), jest-github-actions-reporter (94.995) ve jest-summary-reporter (308.281) toplam 514.281. Üçü de benimserse %25 net dönüşümde yaklaşık 128.570 indirme; hedef için %38,9 gerekir. playwright-slack-report tek başına 1.169.164; %17,1 net dönüşüm yeterli olurdu. Bunlar örnek adaylar, anlaşma yok. Bir raporlayıcının yapılandırılmış hata verisi zaten yeterliyse ek bağımlılık için gerekçe zayıf.

## İlk doğrulama

1. İzinli, sırları temizlenmiş 30 gerçek başarısız derlemede son 6 satır ile 6 satırlık özeti karşılaştır. Ölçü: doğru hata ve kaynak konumu kaçında görünür? En az 6 ek isabet ve en fazla 1 gerileme hedefle. Henüz ölçülmedi.
2. Önce iki bağımsız projede yerel deneme yap. Bakımcılar isterse sorunu yeniden üreten küçük örneklerle entegrasyon teklif et. Bir ayda bağımsız kullanım yoksa dağıtım varsayımını yeniden değerlendir.
3. Yayından sonra npm 30 günlük indirmeleri ve gerçek bağımlı depoları ayrı izle. Sahte kurulum, gereksiz CI döngüsü veya kampanya garantisi yok. [Anthropic programı](https://claude.com/contact-sales/claude-for-oss) başvuruları ayrıca değerlendirir.
