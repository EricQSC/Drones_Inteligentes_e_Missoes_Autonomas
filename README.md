# SkyCourier – Drones Inteligentes e Missões Autónomas
Jogo 2D em Phaser 4 (Sistemas Multimédia, ESTG-IPVC 2026-2027). Tema: **Drones inteligentes e missões autónomas**.

## Instalação e execução
```bash
npm install
npm run dev      # abre em http://localhost:5173
npm run build    # versão final em /dist
```

## Controlos
- **Setas / WASD**: pilotagem manual (assume sempre o controlo e cancela a rota).
- **Rato / toque**: cada clique/toque adiciona um *waypoint* (máx. 8) → piloto automático.
- **Espaço**: cancela os waypoints. **M**: som on/off. **Esc**: menu.

## Conceitos técnicos (tema)
1. **Gestão de energia** – consumo por tempo + carga + esforço dos motores + vento; estações de recarga.
2. **Navegação autónoma** – seguimento de waypoints com *arrive steering* e **compensação de vento** (controlador proporcional) que gasta mais bateria.

## Estrutura
Ver `src/` (scenes, classes, utils). Os gráficos e sons são gerados por código (canvas / WebAudio),
pelo que `assets/` fica livre para os teus próprios sprites, spritesheets, tilemaps e áudio.

## Executar com Apache/XAMPP (sem npm)
Copia a pasta para `htdocs` e abre `http://localhost/skycourier-phaser/`. O Phaser é carregado por CDN
(para funcionar offline, copia `node_modules/phaser/dist/phaser.min.js` para `lib/` e altera o `<script>` do `index.html`).
