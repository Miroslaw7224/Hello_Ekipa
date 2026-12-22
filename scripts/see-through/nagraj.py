
"""usta.json dla gry i próbny film ust: Rhubarb na nagraniach postaci + obrazki z usta.py -> KATALOG_UST/<postac>-mowi.mp4.
Użycie (z katalogu repo): ~/tools/animacje-2d/venv/bin/python -I scripts/see-through/nagraj.py pip|mumbo KATALOG_UST"""
import sys, os, json, subprocess, tempfile
import imageio_ffmpeg
ff, U, S, R = imageio_ffmpeg.get_ffmpeg_exe(), os.path.abspath(sys.argv[2]), tempfile.mkdtemp(), os.getcwd()
RH = os.path.expanduser('~/tools/animacje-2d/rhubarb')
# próbki do filmu i kadr głowy (crop z obrazka 2720x1530)
USTAWIENIA = {
    'pip': (['pl-czesc-jestem-pip', 'pl-slysze-dzwoneczek-pokaz-dzwonek', 'pl-patrz-choinka-swieci-dziekuje-za-pomoc-oto-twoja-naklejka'], '900:900:910:120'),
    'mumbo': (['pl-czesc-jestem-mumbo-zobacz-male-slady-na-sniegu', 'pl-kto-tam-jest-pokaz-wiewiorke', 'pl-mniam-czuje-pierniczki'], '900:900:920:60'),
}
postac = sys.argv[1]
klipy, KADR = USTAWIENIA[postac]
czesci = []
def ksztalty(n):
    """Nagranie -> wav i lista kształtów ust; krótsze niż 70 ms doklejamy do poprzedniego."""
    wav = f'{S}/{n}.wav'
    subprocess.run([ff,'-y','-v','error','-i',f'{R}/public/glosy/{postac}/{n}.mp3','-ac','1','-ar','16000','-af','apad=pad_dur=0.4',wav], check=True)
    cues = json.loads(subprocess.run([RH,'-q','-r','phonetic','--extendedShapes','','-f','json',wav], check=True, capture_output=True, text=True).stdout)['mouthCues']
    scalone = []
    for c in cues:
        if scalone and (c['end'] - c['start'] < 0.07 or scalone[-1]['value'] == c['value']):
            scalone[-1]['end'] = c['end']
        else:
            scalone.append(dict(c))
    return wav, cues, scalone

# usta.json dla gry: wszystkie nagrania postaci, klucz jak w Dzwiek.pozycjaMowy()
wszystkie = {f'/glosy/{postac}/{p[:-4]}.mp3': [[round(c['start']*1000), c['value']] for c in ksztalty(p[:-4])[2]]
             for p in sorted(os.listdir(f'{R}/public/glosy/{postac}')) if p.endswith('.mp3')}
with open(f'{R}/public/postacie/{postac}-kukielka/usta.json','w') as f:
    json.dump(wszystkie, f, separators=(',',':'))
    f.write('\n')
print('usta.json:', len(wszystkie), 'nagran')

for n in klipy:
    wav, cues, scalone = ksztalty(n)
    lista = f'{S}/{n}.txt'
    with open(lista,'w') as f:
        for c in scalone:
            f.write(f"file '{U}/usta_{c['value']}.jpg'\nduration {c['end']-c['start']:.3f}\n")
        f.write(f"file '{U}/usta_X.jpg'\n")
    mp4 = f'{S}/{n}.mp4'
    subprocess.run([ff,'-y','-v','error','-f','concat','-safe','0','-i',lista,'-i',wav,'-vf',f'crop={KADR},scale=720:720,fps=30','-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac','-shortest',mp4], check=True)
    czesci.append(mp4)
    print(n, len(cues), '->', len(scalone), ''.join(c['value'] for c in scalone))
with open(f'{S}/calosc.txt','w') as f:
    f.writelines(f"file '{p}'\n" for p in czesci)
subprocess.run([ff,'-y','-v','error','-f','concat','-safe','0','-i',f'{S}/calosc.txt','-c','copy',f'{U}/{postac}-mowi.mp4'], check=True)
