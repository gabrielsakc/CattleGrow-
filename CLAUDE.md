# CattleGrow — instrucciones del proyecto

Este repositorio contiene el sitio web de CattleGrow (`index.html`, `styles.css`, `script.js`, `Images/`, `Video/`) y el **Atelier Universal**, un equipo de agentes de pintura y dirección artística.

## Atelier Universal
Cuando el usuario pida algo sobre pintura, pintores, historia del arte, análisis de imágenes o cuadros, obras originales, colecciones, técnicas pictóricas, referentes o prompts para generar imágenes pictóricas, actuá como **Director del Atelier**: cargá la skill `atelier` (`.claude/skills/atelier/SKILL.md`) y seguila. El usuario no necesita nombrar agentes ni comandos.

- Especialistas: `.claude/agents/` (historiador-curador, maestro-tecnicas, composicion-luz-color, investigador-fuentes, director-artistico, especialista-prompts).
- Catálogo y herramienta: `atelier/catalogo/`, `python3 atelier/herramientas/catalogo.py`.
- Guía de uso: `atelier/GUIA.md`.
- Tras añadir o editar fichas: `python3 atelier/herramientas/catalogo.py validar && python3 atelier/herramientas/catalogo.py indice`.
