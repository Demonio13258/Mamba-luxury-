"""usage: python scripts/edge_voice.py <SCRIPT.md> <out dir> [voice] [rate]  -> voice.wav + words.json (edge-tts word times)"""
import asyncio, json, re, subprocess, sys
import os, ssl
import edge_tts, edge_tts.communicate as _c
if os.path.exists("/root/.ccr/ca-bundle.crt"): _c.SSL_CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")  # verified TLS through the proxy CA
script, out = sys.argv[1:3]
voice = sys.argv[3] if len(sys.argv) > 3 else "es-MX-JorgeNeural"
rate = sys.argv[4] if len(sys.argv) > 4 else "+12%"
rows = [m for l in open(script, encoding="utf-8") if (m := re.match(r"^\| (\d+) \|[^|]*\|([^|]*)\|", l))]
words = [(w, int(m[1])) for m in rows for w in m[2].split() if re.sub(r"\W", "", w)]
async def main():
    c = edge_tts.Communicate(" ".join(m[2].strip() for m in rows), voice, rate=rate, boundary="WordBoundary")
    marks = []
    with open(f"{out}/voice.mp3", "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary": marks.append((ch["text"], ch["offset"] / 1e7, ch["duration"] / 1e7))
    return marks
marks = asyncio.run(main())
norm = lambda s: re.sub(r"\W", "", s).lower()
i, res = 0, []
for t, s, d in marks:  # a mark can hold several script words ("mil novecientos cuatro"): split its time evenly
    n = [x for x in re.split(r"\s+", t) if norm(x)]
    for k, x in enumerate(n):
        assert norm(words[i][0]) == norm(x), (words[i], x)
        res.append({"w": words[i][0], "s": round(s + d * k / len(n), 3), "e": round(s + d * (k + 1) / len(n), 3), "beat": words[i][1]}); i += 1
assert i == len(words), (i, len(words))
json.dump(res, open(f"{out}/words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{out}/voice.mp3", "-ar", "48000", "-ac", "1", f"{out}/voice.wav"], check=True)
print(len(res), "words", res[-1]["e"], "s")
