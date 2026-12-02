#!/usr/bin/env python3
"""Herramienta del catálogo del Atelier Universal.

Uso:
  python3 atelier/herramientas/catalogo.py validar
  python3 atelier/herramientas/catalogo.py contar
  python3 atelier/herramientas/catalogo.py buscar "niebla profundidad" [--region Asia] [--periodo "siglo XI"]
                                         [--tecnica tinta] [--tema paisaje] [--tipo artista] [--genero mujer]
  python3 atelier/herramientas/catalogo.py existe "Velazquez"      # detecta duplicados/variantes antes de añadir
  python3 atelier/herramientas/catalogo.py indice                   # regenera atelier/catalogo/INDICE.md

Solo usa la biblioteca estándar (más PyYAML si está disponible).
"""
import argparse
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1] / "catalogo"
CARPETAS = {"artista": RAIZ / "artistas", "tradicion": RAIZ / "tradiciones"}
OBLIGATORIOS = [
    "id", "tipo", "nombre", "fechas", "certeza_fechas", "region", "periodo",
    "medios", "recursos", "obras", "fuente_principal", "estado_verificacion",
]
LISTAS = {"variantes", "region", "periodo", "movimientos", "medios", "temas",
          "recursos", "obras", "relacionados"}
ESTADOS = {"verificado-en-linea", "fuente-identificada", "pendiente"}
CONTINENTES = ["Europa", "América Latina y el Caribe", "Norteamérica", "África", "Asia", "Oceanía"]


def norm(texto):
    texto = unicodedata.normalize("NFKD", str(texto))
    texto = "".join(c for c in texto if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9 ]+", " ", texto.lower()).strip()


def parse_frontmatter(texto):
    m = re.match(r"^---\n(.*?)\n---\n", texto, re.S)
    if not m:
        return None, texto
    bloque, cuerpo = m.group(1), texto[m.end():]
    datos, clave = {}, None
    for linea in bloque.splitlines():
        if not linea.strip():
            continue
        item = re.match(r"^\s+-\s+(.*)$", linea)
        if item and clave:
            if not isinstance(datos.get(clave), list):
                datos[clave] = []
            datos[clave].append(item.group(1).strip().strip('"'))
            continue
        kv = re.match(r"^([A-Za-z_]+):\s*(.*)$", linea)
        if kv:
            clave, valor = kv.group(1), kv.group(2).strip().strip('"')
            datos[clave] = [] if (valor == "" and clave in LISTAS) else valor
    for k in LISTAS:
        if isinstance(datos.get(k), str):
            datos[k] = [datos[k]] if datos[k] else []
    return datos, cuerpo


def cargar():
    fichas = []
    for tipo, carpeta in CARPETAS.items():
        for ruta in sorted(carpeta.glob("*.md")):
            datos, cuerpo = parse_frontmatter(ruta.read_text(encoding="utf-8"))
            fichas.append({"ruta": ruta, "datos": datos or {}, "cuerpo": cuerpo, "carpeta": tipo})
    return fichas


def validar(fichas, silencioso=False):
    errores, avisos = [], []
    ids = Counter(f["datos"].get("id") for f in fichas)
    todos_ids = set(ids)
    nombres = {}
    for f in fichas:
        d, ruta = f["datos"], f["ruta"].relative_to(RAIZ.parent.parent)
        if not d:
            errores.append(f"{ruta}: falta frontmatter")
            continue
        for campo in OBLIGATORIOS:
            if not d.get(campo):
                errores.append(f"{ruta}: campo obligatorio vacío: {campo}")
        if d.get("id") != f["ruta"].stem:
            errores.append(f"{ruta}: id '{d.get('id')}' no coincide con el archivo")
        if ids[d.get("id")] > 1:
            errores.append(f"{ruta}: id duplicado '{d.get('id')}'")
        if d.get("tipo") != f["carpeta"]:
            errores.append(f"{ruta}: tipo '{d.get('tipo')}' en carpeta de {f['carpeta']}")
        if d.get("estado_verificacion") not in ESTADOS:
            errores.append(f"{ruta}: estado_verificacion inválido '{d.get('estado_verificacion')}'")
        if d.get("estado_verificacion") == "verificado-en-linea" and not d.get("url_fuente"):
            errores.append(f"{ruta}: verificado-en-linea sin url_fuente")
        region = d.get("region") or []
        if region and region[0] not in CONTINENTES:
            avisos.append(f"{ruta}: primer valor de region '{region[0]}' no es un continente del catálogo")
        for rel in d.get("relacionados") or []:
            if rel not in todos_ids:
                errores.append(f"{ruta}: relacionado inexistente '{rel}'")
        for enlace in re.findall(r"\[\[([a-z0-9\-]+)\]\]", f["cuerpo"]):
            if enlace not in todos_ids:
                errores.append(f"{ruta}: enlace interno roto [[{enlace}]]")
        for n in [d.get("nombre", "")] + (d.get("variantes") or []):
            clave = norm(n)
            if not clave:
                continue
            if clave in nombres and nombres[clave] != d.get("id"):
                errores.append(f"{ruta}: nombre/variante '{n}' ya usado en '{nombres[clave]}' (posible duplicado)")
            nombres.setdefault(clave, d.get("id"))
    if not silencioso:
        for a in avisos:
            print("AVISO ", a)
        for e in errores:
            print("ERROR ", e)
        print(f"\n{len(errores)} errores, {len(avisos)} avisos.")
    return errores


def contar(fichas):
    art = [f["datos"] for f in fichas if f["datos"].get("tipo") == "artista"]
    tra = [f["datos"] for f in fichas if f["datos"].get("tipo") == "tradicion"]
    print(f"Pintores identificados: {len(art)}")
    print(f"Tradiciones, escuelas y talleres (no cuentan como pintores): {len(tra)}")
    print("\nPor continente (artistas):")
    c = Counter((d.get("region") or ["?"])[0] for d in art)
    for k in CONTINENTES:
        print(f"  {k}: {c.get(k, 0)}")
    print(f"\nMujeres artistas: {sum(1 for d in art if d.get('genero') == 'mujer')}")
    print("\nEstado de verificación (todas las fichas):")
    for k, v in Counter(d.get("estado_verificacion") for d in art + tra).most_common():
        print(f"  {k}: {v}")


def texto_buscable(f):
    d = f["datos"]
    partes = []
    for v in d.values():
        partes.extend(v if isinstance(v, list) else [v])
    return norm(" ".join(map(str, partes)) + " " + f["cuerpo"])


def campo_contiene(d, campos, valor):
    v = norm(valor)
    for campo in campos:
        contenido = d.get(campo) or []
        contenido = contenido if isinstance(contenido, list) else [contenido]
        if any(v in norm(x) for x in contenido):
            return True
    return False


def buscar(fichas, args):
    terminos = [t for t in norm(" ".join(args.texto)).split() if len(t) > 2]
    resultados = []
    for f in fichas:
        d = f["datos"]
        if args.tipo and d.get("tipo") != args.tipo:
            continue
        if args.genero and d.get("genero") != args.genero:
            continue
        if args.region and not campo_contiene(d, ["region"], args.region):
            continue
        if args.periodo and not campo_contiene(d, ["periodo", "movimientos", "fechas"], args.periodo):
            continue
        if args.tecnica and not campo_contiene(d, ["medios"], args.tecnica):
            continue
        if args.tema and not campo_contiene(d, ["temas"], args.tema):
            continue
        if terminos:
            fm = norm(" ".join(d.get("recursos") or []) + " " + " ".join(d.get("temas") or []))
            todo = texto_buscable(f)
            puntos = sum(3 * fm.count(t[:6]) + todo.count(t[:6]) for t in terminos)
            if puntos == 0:
                continue
        else:
            puntos = 1
        resultados.append((puntos, d))
    resultados.sort(key=lambda x: -x[0])
    if not resultados:
        print("Sin resultados en el catálogo. El historiador puede investigar y añadir fichas.")
    for puntos, d in resultados[: args.max]:
        recursos = "; ".join((d.get("recursos") or [])[:2])
        print(f"- {d.get('nombre')} [{d.get('id')}] — {d.get('fechas')} — {', '.join(d.get('region') or [])}")
        print(f"    recursos: {recursos}")
    print(f"\n{len(resultados)} coincidencias (mostrando hasta {args.max}).")


def existe(fichas, nombre):
    objetivo = norm(nombre)
    tokens = set(objetivo.split())
    hallados = []
    for f in fichas:
        d = f["datos"]
        for n in [d.get("nombre", "")] + (d.get("variantes") or []):
            nn = norm(n)
            if nn == objetivo or (tokens and tokens <= set(nn.split())) or objetivo in nn:
                hallados.append((d.get("id"), n))
                break
    if hallados:
        for i, n in hallados:
            print(f"YA EXISTE: {i} (coincide con '{n}') → atelier/catalogo/*/{i}.md")
    else:
        print("NO EXISTE: se puede crear la ficha (verificar homónimos antes).")


def indice(fichas):
    lineas = ["# Índice del catálogo — Atelier Universal", "",
              "Generado por `python3 atelier/herramientas/catalogo.py indice`. No editar a mano.", ""]
    art = sorted((f for f in fichas if f["datos"].get("tipo") == "artista"), key=lambda f: f["datos"].get("nombre", ""))
    tra = sorted((f for f in fichas if f["datos"].get("tipo") == "tradicion"), key=lambda f: f["datos"].get("nombre", ""))
    lineas.append(f"**Pintores identificados: {len(art)}** · Tradiciones/escuelas/talleres: {len(tra)}")
    lineas.append("")
    for continente in CONTINENTES:
        grupo = [f for f in art if (f["datos"].get("region") or [""])[0] == continente]
        if not grupo:
            continue
        lineas += [f"## {continente} ({len(grupo)})", "", "| Artista | Fechas | Región | Estado |", "|---|---|---|---|"]
        for f in grupo:
            d = f["datos"]
            lineas.append(f"| [{d['nombre']}](artistas/{d['id']}.md) | {d.get('fechas','')} | "
                          f"{', '.join((d.get('region') or [])[1:])} | {d.get('estado_verificacion')} |")
        lineas.append("")
    lineas += ["## Tradiciones, escuelas y talleres (no cuentan como pintores)", "",
               "| Ficha | Fechas | Región | Estado |", "|---|---|---|---|"]
    for f in tra:
        d = f["datos"]
        lineas.append(f"| [{d['nombre']}](tradiciones/{d['id']}.md) | {d.get('fechas','')} | "
                      f"{', '.join(d.get('region') or [])} | {d.get('estado_verificacion')} |")
    (RAIZ / "INDICE.md").write_text("\n".join(lineas) + "\n", encoding="utf-8")
    print(f"INDICE.md regenerado: {len(art)} artistas, {len(tra)} tradiciones.")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("validar")
    sub.add_parser("contar")
    sub.add_parser("indice")
    b = sub.add_parser("buscar")
    b.add_argument("texto", nargs="*")
    for opt in ["region", "periodo", "tecnica", "tema", "tipo", "genero"]:
        b.add_argument(f"--{opt}")
    b.add_argument("--max", type=int, default=15)
    e = sub.add_parser("existe")
    e.add_argument("nombre")
    args = p.parse_args()
    fichas = cargar()
    if args.cmd == "validar":
        sys.exit(1 if validar(fichas) else 0)
    if args.cmd == "contar":
        contar(fichas)
    if args.cmd == "buscar":
        buscar(fichas, args)
    if args.cmd == "existe":
        existe(fichas, args.nombre)
    if args.cmd == "indice":
        indice(fichas)


if __name__ == "__main__":
    main()
