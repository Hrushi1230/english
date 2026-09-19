import re
from pathlib import Path

raw = Path('episode-04-script.md').read_text(encoding='utf-8')
raw = raw.replace('’', "'").replace('“', '"').replace('”', '"')

blocks = []
count = 0
for match in re.finditer(r'###\s+(AANYA|ARJUN)\s*\n+(.*?)(?=\n###|\n##|\Z)', raw, re.DOTALL):
    count += 1
    speaker = match.group(1).upper()
    body = match.group(2).strip()
    lines = [l.strip() for l in body.splitlines() if l.strip()]
    spoken_lines = [l for l in lines if not (l.startswith('[') and l.endswith(']'))]
    spoken_text = ' '.join(spoken_lines)
    blocks.append((count, speaker, spoken_text, lines))

out_script = [
    '# PODCAST — EPISODE 04\n',
    '## Episode Title\nTalk About Your Daily Routine Naturally\n',
    '## Target Duration\n8–9 minutes\n',
    '## Format\nTwo-host slow English podcast\n\n---\n\n# SCRIPT\n'
]

out_txt = []

for b in blocks:
    num, spk, txt, lines = b
    fname = f'{num:03d}_{spk.lower()}.mp3'
    delivery = 'warm, conversational' if spk == 'AANYA' else 'casual, curious'
    
    out_script.append(f'### AUDIO {num:03d}')
    out_script.append(f'**Speaker:** {spk}  ')
    out_script.append(f'**File:** `{fname}`  ')
    out_script.append(f'**Delivery:** {delivery}\n')
    out_script.append('**Text:**\n')
    out_script.append(txt + '\n')
    out_script.append('**Pause after:** 450ms\n')
    out_script.append('---\n')
    
    name_display = 'Aanya' if spk == 'AANYA' else 'Arjun'
    out_txt.append(f'{name_display}: {txt}\n')

ep4_dir = Path('project/ep-04')
ep4_dir.mkdir(parents=True, exist_ok=True)
(ep4_dir / 'script.md').write_text('\n'.join(out_script), encoding='utf-8')
(ep4_dir / 'elevenlabs_script.txt').write_text('\n'.join(out_txt), encoding='utf-8')

print(f'Successfully wrote {len(blocks)} blocks to project/ep-04/script.md and elevenlabs_script.txt')
