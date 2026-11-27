#!/usr/bin/env python3
"""Extrai a marca vertical da PMDF (simbolo + logotipo) da pagina 9 do RIV
(Portaria PMDF n. 1.299/2022, Anexo Unico), sem redesenho: a arte vetorial
oficial e rasterizada com fundo transparente e apenas recortada.

Uso: python3 extrair_marca_riv.py CAMINHO_DO_RIV.pdf PASTA_DE_SAIDA
Requer: poppler-utils (pdftocairo), Pillow, numpy, scipy.
"""
import hashlib, subprocess, sys, tempfile, pathlib
import numpy as np
from PIL import Image
from scipy import ndimage

def sha256(p):
    return hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()

def main(pdf, outdir):
    outdir = pathlib.Path(outdir); outdir.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        base = pathlib.Path(td) / "p9"
        # Pagina 9 = item 1.1 (versao principal). 600 dpi, fundo transparente,
        # janela que contem simbolo + logotipo (coordenadas em pixels a 600 dpi).
        subprocess.run(["pdftocairo", "-png", "-transp", "-r", "600", "-f", "9", "-l", "9",
                        "-x", "3300", "-y", "1250", "-W", "2200", "-H", "2500", pdf, str(base)],
                       check=True)
        src = next(pathlib.Path(td).glob("p9*.png"))
        im = Image.open(src).convert("RGBA")
    arr = np.array(im)
    mask = arr[:, :, 3] > 0
    lab, n = ndimage.label(mask, structure=np.ones((3, 3)))
    objs = ndimage.find_objects(lab)
    # Remove as linhas de cota do RIV (chaves "Simbolo" e "Logotipo"), que nao
    # fazem parte da marca: componentes acima do simbolo (y < 100) ou abaixo do
    # logotipo (y >= 2350).
    for i, sl in enumerate(objs, start=1):
        y0, y1 = sl[0].start, sl[0].stop
        if y1 <= 100 or y0 >= 2350:
            arr[lab == i] = 0
    clean = Image.fromarray(arr)
    bbox = clean.split()[-1].getbbox()
    pad = 8
    bbox = (max(bbox[0]-pad, 0), max(bbox[1]-pad, 0), min(bbox[2]+pad, clean.width), min(bbox[3]+pad, clean.height))
    marca = clean.crop(bbox)
    for h in (240, 360, 720):
        w = round(marca.width * h / marca.height)
        out = outdir / f"pmdf-marca-vertical-{h}.png"
        marca.resize((w, h), Image.LANCZOS).save(out, optimize=True)
        print(out.name, (w, h), out.stat().st_size, "bytes", sha256(out))
    print("RIV sha256:", sha256(pdf))

if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
