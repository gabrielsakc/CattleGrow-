# Atelier Universal — guía breve

Un equipo de agentes de historia de la pintura, análisis visual y dirección artística dentro de Claude Code. Le hablás al **Director del Atelier** en español y él decide qué especialistas intervienen.

## Cómo invocar al director
Abrí Claude Code en este repositorio y escribí cualquiera de estas formas:

- **Forma exacta, siempre funciona:** `/atelier <tu encargo>`
- **Lenguaje natural:** cualquier pedido sobre pintura empezando por `Atelier,`. Por ejemplo: `Atelier, quiero un cuadro para la sala de reuniones`. `CLAUDE.md` hace que Claude cargue al director también sin la palabra.

No hace falta recordar nombres de agentes. Si querés un especialista concreto, podés pedirlo ("que lo revise el maestro de técnicas").

## El equipo
| Perfil | Archivo |
|---|---|
| Director del Atelier (punto de entrada; orquesta e integra) | `.claude/skills/atelier/SKILL.md` |
| Historiador y curador de pintura mundial | `.claude/agents/historiador-curador.md` |
| Maestro de técnicas pictóricas | `.claude/agents/maestro-tecnicas.md` |
| Especialista en composición, luz y color | `.claude/agents/composicion-luz-color.md` |
| Investigador de obras y fuentes | `.claude/agents/investigador-fuentes.md` |
| Pintor conceptual y director artístico | `.claude/agents/director-artistico.md` |
| Especialista en prompts de imagen | `.claude/agents/especialista-prompts.md` |

El director es una *skill* y no un subagente porque en Claude Code los subagentes no pueden lanzar otros subagentes. Al correr en la conversación principal, el director sí puede convocar y combinar a los seis especialistas.

## Seis encargos de ejemplo
1. `/atelier Analizá esta pintura: Images/C3.png`. Responde en tres bloques: observación, interpretación y datos documentados.
2. `/atelier Compará cómo Caravaggio y Rembrandt separan la figura del fondo con poca luz, y decime qué decisión puedo usar en un retrato nocturno`
3. `/atelier Creá una obra original: un tambo al amanecer para la web de CattleGrow, formato 16:9, prompt para Midjourney`
4. `/atelier Diseñá una colección de cinco cuadros sobre el ciclo del agua en el campo, para un pasillo de oficinas`
5. `/atelier Enseñame a pintar la niebla entre montañas en acuarela, nivel principiante`
6. `/atelier Buscame referentes de pintores que construyen profundidad con niebla, y añadí a Judith Leyster al catálogo`

## Catálogo
- Fichas: `atelier/catalogo/artistas/` (pintores identificados) y `atelier/catalogo/tradiciones/` (tradiciones, escuelas, talleres y obras de autoría colectiva o desconocida). Las tradiciones no cuentan como pintores.
- Índice: `atelier/catalogo/INDICE.md`.
- Exclusiones razonadas y candidatos: `atelier/catalogo/EXCLUSIONES.md`.
- Plantilla de ficha: `atelier/catalogo/PLANTILLA.md`.

```bash
python3 atelier/herramientas/catalogo.py contar
```

```bash
python3 atelier/herramientas/catalogo.py buscar "niebla profundidad" --tipo artista
```

```bash
python3 atelier/herramientas/catalogo.py buscar --region África --tecnica óleo
```

```bash
python3 atelier/herramientas/catalogo.py existe "Kngwarreye"
```

```bash
python3 atelier/herramientas/catalogo.py validar
```

`validar` controla campos obligatorios, ids duplicados, nombres y variantes repetidos entre fichas, enlaces `[[id]]` y `relacionados`.

### Estados de verificación
- `verificado-en-linea`: la obra representativa se confirmó por búsqueda web en una fuente institucional o académica. La URL figura en la ficha y apareció en los resultados de búsqueda. En la mayoría de los casos no se abrió la página completa, porque el entorno en la nube bloquea la descarga directa.
- `fuente-identificada`: la fuente se nombra pero no se comprobó en línea.
- `pendiente`: faltan datos. Lo que falta queda en «Campos pendientes».

## Encargos guardados
`atelier/encargos/`. Por ejemplo, la prueba de Biogrow: `atelier/encargos/2026-12-02-biogrow.md`.
