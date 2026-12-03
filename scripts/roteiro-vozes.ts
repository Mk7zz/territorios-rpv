/**
 * Gera docs/ROTEIRO-VOZES.md: todas as falas gravadas por crianças (Mestres do Saber e a Pomba,
 * que narra os pontos focais), com o nome do arquivo de cada gravação. Cada fala é gravada duas
 * vezes, por uma menina e por um menino, porque o jogo inteiro fala com a voz do personagem que a
 * criança montou. Rodar com `npm run roteiro` sempre que mudar alguma fala.
 */
import { existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { clean, cityOfPlace, MASTER_PLACES, RETIRED_MASTERS } from '../src/lib/cidade';
import { CITIES } from '../src/lib/cidades';
import type { Gender } from '../src/lib/personagem';
import { allClips, POMBA, pombaClips, type Clip } from '../src/lib/vozes';

const OUT = resolve(process.cwd(), 'docs/ROTEIRO-VOZES.md');
const VOZES = resolve(process.cwd(), 'public/vozes');
const GENDERS: Gender[] = ['menina', 'menino'];

interface Voice {
  folder: string;
  name: string;
  /** Como o personagem fala (para quem vai gravar). */
  how: string;
  blocks: { title: string; clips: Clip[] }[];
}

const VOICES: Voice[] = [
  { folder: POMBA, name: 'Pomba (narradora dos lugares)', how: 'A pombinha guia, alegre e animada, que passeia com a criança pela cidade.', blocks: pombaClips() },
  ...Object.values(MASTER_PLACES).map((p) => ({ folder: p.id, name: `${p.master!.name} · ${CITIES[cityOfPlace(p.id)].name}`, how: p.master!.how ?? '', blocks: allClips(p.id) })),
  // Saíram do mapa: só o acerto e o erro deles continuam tocando (acerto/erro padrão do jogo).
  ...Object.values(RETIRED_MASTERS).map((p) => ({ folder: p.id, name: `${p.master!.name} (acerto e erro padrão)`, how: p.master!.how ?? '', blocks: allClips(p.id).slice(1, 3) })),
];

/** Se a fala já tem gravação na pasta (em qualquer formato aceito; o id pode ter subpasta). */
const recorded = (gender: Gender, folder: string, id: string) => ['mp3', 'm4a', 'opus', 'ogg', 'wav'].some((e) => existsSync(resolve(VOZES, gender, folder, `${id}.${e}`)));
const shared = (folder: string, id: string) => existsSync(resolve(VOZES, 'comum', folder, `${id}.mp3`));

const total = VOICES.reduce((n, v) => n + v.blocks.reduce((k, b) => k + b.clips.length, 0), 0);

const parts: string[] = [
  '# Roteiro de vozes',
  '',
  '> Gerado a partir do jogo (`npm run roteiro`). Não edite à mão: mude a fala no código e gere de novo.',
  '',
  `São ${total} falas. As variantes gravadas por menina e menino acompanham o personagem no jogo. Quando a variante escolhida está ausente, o jogo pode usar uma gravação comum.`,
  '',
  '## Como gravar',
  '',
  '- **Um arquivo por fala**, com o nome exato da coluna "Arquivo" (ex.: `entrada.mp3`). Vale `.mp3`, `.m4a` (gravador do Windows e iPhone), `.opus` (áudio do WhatsApp), `.ogg` ou `.wav`.',
  '- A gravação da menina vai em `public/vozes/menina/<pasta>/` e a do menino em `public/vozes/menino/<pasta>/`. O nome da pasta aparece no título de cada personagem, abaixo.',
  '- **Pomba:** cada lugar tem a sua pasta dentro de `pomba` (ex.: `public/vozes/menina/pomba/ponte/`), com um áudio da pergunta (`pergunta-1`, `pergunta-2`...) e um da resposta certa (`resposta-1`, `resposta-2`...). O número é a ordem da pergunta no lugar.',
  '- **Acerto nos lugares.** A Pomba usa as gravações de acerto comuns. As falas chamadas \`acerto-para-menina\` se dirigem à personagem menina. O jogo também pode recorrer às gravações de acerto e erro dos Mestres do Saber.',
  '- Pode gravar no celular, num lugar silencioso, com o aparelho a um palmo da boca.',
  '- Fale **devagar e bem claro**: quem escuta também são crianças aprendendo a ler.',
  '- Deixe só um respiro de silêncio no começo e no fim. Se errar, grave a fala inteira de novo.',
  '- Enquanto uma fala não tem gravação, ela fica **em silêncio** (só o texto na tela). A voz de IA de todas as falas já está pronta em `public/vozes/ia/` e liga com `VOZ_IA = true` em `src/lib/cidade.ts`; a gravação da criança sempre passa na frente.',
  '- As colunas “Menina” e “Menino” mostram a gravação disponível para cada personagem. “Comum” indica um MP3 que ambos podem ouvir, na pasta `public/vozes/comum/`.',
  '',
];

for (const v of VOICES) {
  parts.push(`## ${v.name} (pasta \`${v.folder}\`)`, '', `**Como fala:** ${v.how}`, '');
  for (const block of v.blocks) {
    parts.push(`### ${block.title}`, '', '| Arquivo | Fala | Menina | Menino |', '| --- | --- | --- | --- |');
    for (const c of block.clips) {
      const id = c.id!;
      const common = shared(v.folder, id);
      const availability = GENDERS.map((g) => {
        if (id.startsWith('acerto-para-menina-') && g === 'menino') return '';
        if (recorded(g, v.folder, id)) return 'gravada';
        return common ? 'comum' : '';
      });
      parts.push(`| \`${id}.mp3\` | ${clean(c.text).replace(/\|/g, '\\|')} | ${availability.join(' | ')} |`);
    }
    parts.push('');
  }
}

writeFileSync(OUT, parts.join('\n'));
console.log(`Roteiro gerado com ${total} falas em docs/ROTEIRO-VOZES.md`);
