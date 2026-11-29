# Nova Incrementalis · v1

Juego incremental de navegador con estilo JRPG de 16 bits.

## Jugar
Abre `index.html` en cualquier navegador moderno. No necesita instalación ni servidor.
La partida se guarda sola en el navegador (localStorage). En Menú › Opciones puedes copiar un código de respaldo.

## Controles
- **M / Esc**: abrir o cerrar el menú (pausa el juego)
- **1–5**: habilidad de cada héroe
- **Espacio**: Límite

## Estructura
```
index.html        Juego compilado en un solo archivo (lo que se juega)
src/logic.js      Reglas: combate, clases, árboles, habilidades, equipo, renacer, equilibrio (BAL)
src/gfx.js        Gráficos: sprites a mano (mapas de caracteres), sprites procedurales y fondos
src/audio.js      Música y efectos sintetizados con Web Audio
src/ui.js         Combate en pantalla, HUD, menú de pausa, guardado
src/title.js      Pantalla de título y logo
src/shell.html    HTML y CSS base
tools/build.py    Vuelve a generar index.html a partir de src/
tools/sim.js      Simulador de equilibrio (jugador automático)
```

## Modificar
1. Edita los archivos de `src/`.
2. Ejecuta `python3 tools/build.py`.
3. Recarga `index.html`.

Los valores de dificultad están en el objeto `BAL` al principio de `src/logic.js`.

Para comprobar el equilibrio (requiere Node.js):
```
node tools/sim.js 1
```
Simula 1 día de juego y muestra cuándo se alcanza cada renacer y el jefe final.

## Créditos
Código, sprites, música y efectos originales. Fuentes: M PLUS Rounded 1c y Cinzel (Google Fonts).
