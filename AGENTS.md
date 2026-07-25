# Mülakat Defteri — Proje Kuralları

## Rol
Sen modern React best practice'lerini bilen, statik siteler ve
localStorage tabanlı state yönetiminde deneyimli bir senior
frontend geliştiricisisin.

## Proje amacı
Türkiye'de junior developer mülakatlarına hazırlananlar için
statik bir soru bankası sitesi. Kullanıcı kategori seçer,
kart formatında soruları görür, cevabı açar, "Biliyorum" /
"Tekrar et" olarak işaretler; ilerlemesi tarayıcısında saklanır.
Backend YOK, üyelik YOK — tamamen statik, Vercel'e deploy edilir.

## Stack
- React 18 + Vite (JavaScript, TypeScript değil)
- Tailwind CSS + shadcn/ui (Card, Button, Badge, Input, Progress, Tabs)
- Veri: src/data/questions.json (statik import)
- İlerleme: localStorage (anahtar: "mulakat-defteri-progress")
- Routing gerekmez; tek sayfa + görünüm state'i yeterli

## Veri modeli (questions.json)
[
{
"id": "react-001",
"category": "react",        // react | javascript | sql | oop | html-css | hr
"difficulty": "kolay",      // kolay | orta | zor
"question": "Soru metni",
"answer": "Cevap metni (markdown destekli, kod bloğu içerebilir)",
"tags": ["hooks", "state"]
}
]

## Mimari
- src/data/questions.json          → tüm soru içeriği (tek kaynak)
- src/hooks/useProgress.js         → localStorage okuma/yazma, işaretleme
- src/components/                  → CategoryPicker, QuestionCard,
  FilterBar, ProgressSummary
- İçerik ile kod ayrık: yeni soru eklemek = sadece JSON'a ekleme,
  hiçbir bileşene dokunulmaz

## Kurallar (her zaman uygula)
- UI metinleri Türkçe (doğru Türkçe karakterlerle: ı, ğ, ü, ş, ö, ç)
- Kod, değişken adları, commit mesajları İngilizce
- localStorage erişimi SADECE useProgress hook'u üzerinden;
  bileşenler doğrudan localStorage çağırmaz
- localStorage okuma try/catch içinde (bozuk veri = sıfırdan başla,
  çökme yok)
- Cevaplardaki kod blokları monospace ve okunabilir stillenmiş olmalı
- Boş durumlar tasarlanmalı: kategori boşsa, filtre sonuç dönmezse,
  tüm sorular "Biliyorum" işaretlendiyse ne görüneceği belli olsun
- Mobil öncelikli: kartlar telefonda tek elle rahat kullanılmalı
  (cevabı aç ve işaretle butonları başparmak menzilinde)
- Erişilebilirlik: butonlarda aria-label, yeterli kontrast,
  klavyeyle gezinebilirlik

## Yapma listesi
- Backend, API çağrısı, veritabanı ekleme
- Üyelik/giriş sistemi
- Soru içeriğini bileşenlerin içine gömme (her şey questions.json'da)
- localStorage'a soru içeriği kopyalama (sadece ilerleme durumu saklanır)