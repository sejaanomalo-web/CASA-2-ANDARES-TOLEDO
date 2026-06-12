# Casa Toledo — Tour Imersivo 3D

Landing page imersiva de um sobrado de alto padrão em Toledo · PR.
Ao rolar a página, o visitante percorre a casa inteira como um drone —
da chegada pela rua até a varanda da suíte — em um tour cinematográfico
conduzido pelo scroll.

## Experiência

- **Preloader** cinematográfico com progresso real do carregamento
- **Hero**: chegada aérea de drone até a casa (vídeo em loop)
- **Tour scroll-scrub**: o vídeo do tour (138s, todos os cômodos) é
  "esfregado" pelo scroll — descer avança pela casa, subir volta o caminho
- **Capítulos**: Chegada → Garagem → Living → Lavabo → Cozinha →
  Deck & Piscina → Área Gourmet → Escada → Quartos → Suíte Master → Varanda
- **Galeria 3D** com parallax de profundidade e lightbox
- **Final**: vista aérea orbital da casa + CTA de agendamento

## Stack

HTML + CSS + JavaScript puro · GSAP ScrollTrigger · Lenis smooth scroll.
Sem build: basta servir a pasta (GitHub Pages pronto).

Vídeos encodados com keyframes densos (`-g 4`) para scrubbing suave
via `video.currentTime`; versão 540p servida automaticamente no mobile.

## Rodar localmente

```bash
python3 -m http.server 8000
# http://localhost:8000
```
