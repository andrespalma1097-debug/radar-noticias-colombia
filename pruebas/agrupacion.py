"""Mide la agrupación de noticias con los datos reales de la hoja NOTICIAS (solo lectura).

Compara el primer paso (agrupar) con el primer paso más la segunda unión (unir) en las últimas
24 y 48 horas, e imprime las uniones nuevas para revisarlas. Solo lee la pestaña NOTICIAS, que es
pública en el tablero; no toca ninguna otra pestaña ni escribe nada.
Uso: python pruebas/agrupacion.py
"""
import os
import sys
from datetime import timedelta

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import historias  # noqa: E402
import hechos  # noqa: E402
import noticias_etl as etl  # noqa: E402


def resumen(items, grupos):
    medios = [len({items[i]["fuente"] for i in g}) for g in grupos]
    n = len(grupos) or 1
    uno = sum(1 for m in medios if m == 1)
    tres = sum(1 for m in medios if m >= 3)
    return len(grupos), uno, round(uno / n * 100, 1), tres


def main():
    libro = etl.conectar()
    ns = [n for n in hechos.leer_noticias(libro) if n["ts"]]
    fin = max(n["ts"] for n in ns)
    for horas in (24, 48):
        items = sorted((n for n in ns if n["ts"] > fin - timedelta(hours=horas)), key=lambda n: n["ts"])
        p1 = historias.agrupar(items)
        p2 = historias.unir(items, p1)
        print(f"\n=== Últimas {horas} h: {len(items)} notas de {len({n['fuente'] for n in items})} medios")
        for nombre, g in (("solo primer paso", p1), ("con segunda unión", p2)):
            tot, uno, pct, tres = resumen(items, g)
            print(f"{nombre}: {tot} noticias únicas · en 1 medio {uno} ({pct} %) · en 3 o más medios {tres}")
        if horas == 48:
            de = {}
            for k, g in enumerate(p1):
                for i in g:
                    de[i] = k
            print("\nUniones nuevas (titular que abre cada historia unida):")
            mostradas = 0
            for g in p2:
                partes = sorted({de[i] for i in g})
                if len(partes) < 2:
                    continue
                print(f"- [{items[g[0]].get('iso')}] " + "  ||  ".join(items[p1[k][0]]["titulo"][:90] for k in partes[:4]))
                mostradas += 1
                if mostradas >= 60:
                    break


if __name__ == "__main__":
    main()
