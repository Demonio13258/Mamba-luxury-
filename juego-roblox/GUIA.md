# Isla del Caos

Juego de supervivencia por rondas. Los jugadores esperan en el lobby, viajan a la isla y aguantan 60 segundos contra un desastre al azar: meteoritos, lava, suelo frágil o gas tóxico. Sobrevivir da monedas para comprar estelas.

## Probarlo

1. Instala [Roblox Studio](https://create.roblox.com) e inicia sesión.
2. Descarga `IslaDelCaos.rbxl` y ábrelo con doble clic (o en Studio: **File > Open from File**).
3. Pulsa **Play** (F5). La primera ronda empieza a los 15 segundos.
4. Para probar con varios jugadores, usa la pestaña **Test** y elige un servidor local con 2 o más jugadores.

Antes de publicar verás en Output un aviso de que el guardado no está disponible. Es normal.

## Publicarlo

1. **File > Publish to Roblox** y ponle nombre.
2. Para probar el guardado dentro de Studio: **Game Settings > Security > Enable Studio Access to API Services**.
3. Cuando esté listo, hazlo público desde el Creator Dashboard. Roblox te pedirá completar un cuestionario de contenido.

## Cambiar cosas

En la ventana **Explorer** de Studio:

| Quiero cambiar... | Dónde |
|---|---|
| Tiempos, premios, jugadores mínimos | `ReplicatedStorage > Configuracion` |
| Estelas y precios | `ReplicatedStorage > Estelas` |
| Un desastre (daño, velocidad) | `ServerScriptService > Desastres` |
| El mapa | `Workspace > Isla` y `Workspace > Lobby` |
| Colores y textos de la pantalla | `StarterGui > Interfaz > Interfaz` |

**Añadir un desastre:** duplica uno dentro de `Desastres` (Ctrl+D), cámbiale el nombre y edítalo. El juego lo detecta solo.

## Sobre los archivos

`src/` contiene una copia del código. Si editas en Studio, tu versión buena es la de Studio: `herramientas/construir.luau` vuelve a crear el `.rbxl` desde `src/` y sobrescribe el archivo. Necesita [Lune](https://github.com/lune-org/lune).
