# Clancy2

Claude Code için video üretim skill'leri.

## toon-3d-hikaye-video
Kalın konturlu, guaj dokulu 3B çizgi film tarzında, kuru anlatıcılı komik hikâye videoları üretir: senaryo, Türkçe ses, Three.js sahne, altyazı, efekt, müzik ve MP4.

![Örnek kareler](.claude/skills/toon-3d-hikaye-video/examples/sakin-adam/kontak.jpg)

Örnek film: [`ornek.mp4`](.claude/skills/toon-3d-hikaye-video/examples/sakin-adam/ornek.mp4) (25 sn, 1080p60, sesli)

**Kullanım:** Bu depoyu Claude Code'da aç ve filmi iste. Örnek: *"Toon tarzında 60 saniyelik bir video yap: Türkiye'nin en unutkan kuryesi bomba imha ekibinde."*

**Başka projede kullanmak için** klasörü kişisel skill dizinine kopyala:
```bash
cp -r .claude/skills/toon-3d-hikaye-video ~/.claude/skills/
bash ~/.claude/skills/toon-3d-hikaye-video/scripts/setup.sh
```

**Gerekenler:** Node.js 20+, ffmpeg. Seslendirme için ElevenLabs erişimi (`ELEVENLABS_API_KEY` ortam değişkeni); anahtar depoya yazılmaz. Blender isteğe bağlıdır.

| Klasör | İçerik |
|---|---|
| `SKILL.md` | İş akışı ve kurallar |
| `references/` | Stil analizi, araç tespiti, senaryo, kamera, ses, motor başvurusu |
| `engine/` | Three.js çizgi film motoru |
| `scripts/` | Ses, zaman çizelgesi, kare, render, miks, denetim |
| `blender/` | Blender'dan varlık üretme |
| `examples/sakin-adam/` | 25 saniyelik çalışan örnek |
