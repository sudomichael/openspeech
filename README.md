# OpenSpeech

**Hear open text-to-speech models read the same script, and see which ones you may use in paid work.**

115 open models in one directory: recordings (66 models so far), the hardware they need, how to install them, and a license check of the code and the voice weights, done separately.

[openspeech.dev](https://www.openspeech.dev) · [Compare voices](https://www.openspeech.dev/compare) · [Ask from your AI assistant](#ask-from-your-ai-assistant) · [Suggest a model](#suggest-a-model)

![The front page of openspeech.dev: one sentence, drawn in the shape of the voice that reads it](.github/images/openspeech.png)

**Correction, December 24, 2026:** some install commands on our pages named packages that are not from the model's publisher, among them `qwen3-tts`. If you installed one, [see which and how to remove it](CHANGELOG.md).

## Which voices may I use in paid work?

Many "open" speech models have open code but voice weights that forbid commercial use. We read both licenses for all 115 models (last check: 24 December 2026) and link the source of every answer in [`data/models.json`](data/models.json).

69 models have licenses that allow it:

<details open>
<summary><strong>The 69 models</strong></summary>

| Model | License | Languages | Voice cloning | Runs on |
|---|---|---:|---|---|
| [Kokoro-82M](https://www.openspeech.dev/models/kokoro-82m) | Apache-2.0 | 8 | no | CPU |
| [Chatterbox](https://www.openspeech.dev/models/chatterbox) | MIT | 1 | yes | 8 GB GPU |
| [Bark](https://www.openspeech.dev/models/bark) | MIT | 13 | yes | 12 GB GPU |
| [Parler-TTS](https://www.openspeech.dev/models/parler-tts) | Apache-2.0 | 1 | no | 6 GB GPU |
| [Dia](https://www.openspeech.dev/models/dia) | Apache-2.0 | 1 | yes | 10 GB GPU |
| [CosyVoice 2](https://www.openspeech.dev/models/cosyvoice2) | Apache-2.0 | 7 | yes | 6 GB GPU |
| [Qwen3-TTS](https://www.openspeech.dev/models/qwen3-tts) | Apache-2.0 | 10 | yes | 8 GB GPU |
| [KittenTTS](https://www.openspeech.dev/models/kittentts) | Apache-2.0 | 1 | no | CPU |
| [OpenVoice v2](https://www.openspeech.dev/models/openvoice-v2) | MIT | 6 | yes | 4 GB GPU |
| [MeloTTS](https://www.openspeech.dev/models/melotts) | MIT | 6 | no | CPU |
| [MegaTTS 3](https://www.openspeech.dev/models/megatts3) | Apache-2.0 | 2 | yes | 8 GB GPU |
| [WhisperSpeech](https://www.openspeech.dev/models/whisperspeech) | MIT | 2 | yes | 6 GB GPU |
| [GPT-SoVITS](https://www.openspeech.dev/models/gpt-sovits) | MIT | 5 | yes | 4 GB GPU |
| [Zonos](https://www.openspeech.dev/models/zonos) | Apache-2.0 | 5 | yes | 8 GB GPU |
| [Maya1](https://www.openspeech.dev/models/maya1) | Apache-2.0 | 1 | no | 12 GB GPU |
| [SoulX-Podcast](https://www.openspeech.dev/models/soulx-podcast) | Apache-2.0 | 2 | yes | 8 GB GPU |
| [Chatterbox Turbo](https://www.openspeech.dev/models/chatterbox-turbo) | MIT | 1 | yes | see page |
| [Chatterbox Nano](https://www.openspeech.dev/models/chatterbox-nano) | MIT | 1 | yes | CPU |
| [Chatterbox Multilingual V3](https://www.openspeech.dev/models/chatterbox-multilingual-v3) | MIT | 23 | yes | see page |
| [CosyVoice 3](https://www.openspeech.dev/models/cosyvoice3) | Apache-2.0 | 9 | yes | see page |
| [Pocket TTS](https://www.openspeech.dev/models/pocket-tts) | MIT (code) · CC-BY-4.0 (weights) | 6 | yes | CPU |
| [MOSS-TTS v1.5](https://www.openspeech.dev/models/moss-tts-v1-5) | Apache-2.0 | 12 | yes | see page |
| [MOSS-TTS Local Transformer v1.5](https://www.openspeech.dev/models/moss-tts-local-v1-5) | Apache-2.0 | 12 | yes | see page |
| [MOSS-TTS Nano](https://www.openspeech.dev/models/moss-tts-nano) | Apache-2.0 | 2 | yes | CPU |
| [VoxCPM2](https://www.openspeech.dev/models/voxcpm2) | Apache-2.0 | 30 | yes | see page |
| [Soprano 1.1](https://www.openspeech.dev/models/soprano-1-1) | Apache-2.0 | 1 | no | CPU |
| [GLM-TTS](https://www.openspeech.dev/models/glm-tts) | MIT | 2 | yes | see page |
| [Dia2 2B](https://www.openspeech.dev/models/dia2-2b) | Apache-2.0 | 1 | yes | see page |
| [AuK](https://www.openspeech.dev/models/auk) | MIT | 2 | yes | see page |
| [AuK-Flash](https://www.openspeech.dev/models/auk-flash) | MIT | 2 | yes | see page |
| [ZONOS3](https://www.openspeech.dev/models/zonos3) | Apache-2.0 | 43 | yes | CPU |
| [VieNeu-TTS v3 Turbo](https://www.openspeech.dev/models/vieneu-tts-v3) | Apache-2.0 | 2 | yes | CPU |
| [Phonon](https://www.openspeech.dev/models/phonon) | Apache-2.0 | 1 | no | CPU |
| [Caramel-2](https://www.openspeech.dev/models/caramel-2) | Apache-2.0 | 1 | no | see page |
| [Maya 2 Native](https://www.openspeech.dev/models/maya2-native) | Apache-2.0 | 12 | yes | 9.2 GB GPU |
| [Ming 3.0 TTS](https://www.openspeech.dev/models/ming-3-tts) | MIT | 7 | yes | see page |
| [Audio8 Realistic Air](https://www.openspeech.dev/models/audio8-realistic-air) | Apache-2.0 | 23 | yes | see page |
| [Libra TTS](https://www.openspeech.dev/models/libra-tts) | Apache-2.0 | 16 | no | CPU |
| [LuxTTS](https://www.openspeech.dev/models/luxtts) | Apache-2.0 | 1 | yes | CPU |
| [EMA Lightning](https://www.openspeech.dev/models/ema-lightning) | Apache-2.0 | 1 | no | CPU |
| [tiny-voca](https://www.openspeech.dev/models/tiny-voca) | Apache-2.0 | 1 | no | CPU |
| [Chotu-TTS](https://www.openspeech.dev/models/chotu-tts) | Apache-2.0 | 1 | no | CPU |
| [Irodori-TTS v5](https://www.openspeech.dev/models/irodori-tts-v5) | MIT | 1 | yes | see page |
| [Mithi](https://www.openspeech.dev/models/mithi) | Apache-2.0 | 11 | no | CPU |
| [PiVo](https://www.openspeech.dev/models/pivo) | Apache-2.0 | 1 | no | CPU |
| [Antalia-2 Mini](https://www.openspeech.dev/models/antalia-2-mini) | Apache-2.0 | 1 | no | CPU |
| [Pokka](https://www.openspeech.dev/models/pokka) | Apache-2.0 | 25 | yes | CPU |
| [Inflect Mini v3](https://www.openspeech.dev/models/inflect-mini-v3) | Apache-2.0 | 1 | no | CPU |
| [VelvetVoice](https://www.openspeech.dev/models/velvetvoice) | CC-BY-4.0 | 1 | yes | CPU |
| [tiny-ava](https://www.openspeech.dev/models/tiny-ava) | CC-BY-4.0 | 2 | no | CPU |
| [tiny-voca Arabic](https://www.openspeech.dev/models/tiny-voca-arabic) | Apache-2.0 | 1 | no | CPU |
| [Kartoffel-TinyVoca](https://www.openspeech.dev/models/kartoffel-tinyvoca) | CC-BY-4.0 | 1 | no | CPU |
| [Nara Mini v1](https://www.openspeech.dev/models/nara-mini) | Apache-2.0 | 2 | no | CPU |
| [LongCat-AudioDiT2](https://www.openspeech.dev/models/longcat-audiodit2) | MIT | 2 | yes | see page |
| [chibi-tts](https://www.openspeech.dev/models/chibi-tts) | Apache-2.0 | 1 | no | CPU |
| [yazgı-tts-1](https://www.openspeech.dev/models/yazgi-tts-1) | Apache-2.0 | 1 | yes | CPU |
| [MetaVoice-1B](https://www.openspeech.dev/models/metavoice) | Apache-2.0 | 1 | yes | 12 GB GPU |
| [YarnGPT2](https://www.openspeech.dev/models/yarngpt) | Apache-2.0 | 4 | no | see page |
| [Tortoise TTS](https://www.openspeech.dev/models/tortoise-tts) | Apache-2.0 | 1 | yes | 4 GB GPU |
| [dots.tts](https://www.openspeech.dev/models/dots-tts) | Apache-2.0 | 24 | yes | see page |
| [Indic Parler-TTS](https://www.openspeech.dev/models/indic-parler-tts) | Apache-2.0 | 21 | no | see page |
| [KugelAudio 0 Open](https://www.openspeech.dev/models/kugelaudio) | MIT | 23 | no | 19 GB GPU |
| [OuteTTS 1.0](https://www.openspeech.dev/models/outetts) | Apache-2.0 | 14 | yes | see page |
| [SpeechT5](https://www.openspeech.dev/models/speecht5) | MIT | 1 | no | see page |
| [Veena](https://www.openspeech.dev/models/veena) | Apache-2.0 | 2 | no | see page |
| [SILMA TTS](https://www.openspeech.dev/models/silma-tts) | Apache-2.0 | 2 | yes | see page |
| [ZeroTTS](https://www.openspeech.dev/models/zerotts) | MIT | 1 | yes | CPU |
| [FreyaTTS Small](https://www.openspeech.dev/models/freya-tts) | Apache-2.0 | 1 | no | 1.5 GB GPU |
| [Confucius4-TTS](https://www.openspeech.dev/models/confucius4-tts) | Apache-2.0 | 14 | yes | see page |

</details>

- **With conditions (28):** Piper, IndexTTS 2, VibeVoice, Orpheus TTS, StyleTTS 2, Higgs Audio v2, Sesame CSM-1B, NeuTTS Air, Kyutai TTS (some of its voices are noncommercial), Muyan-TTS, TADA 3B Multilingual, Fish Audio Drama 3, Kitten TTS 2, Supertonic 3, Higgs TTS 3, IndexTTS 2.5, VibeVoice Realtime, Magpie TTS Multilingual, sanoTTS, Robin, Gepard 1.0, IndicF5, MioTTS, Dramabox, KaniTTS 2, Miso TTS 8B, MARS5, Scenema Audio
- **Not for commercial use without a separate license (17):** XTTS v2, Fish Speech 1.5, F5-TTS, Spark-TTS, Voxtral TTS, Llasa, Fish Audio S2 Pro, OmniVoice, Breeze TTS 2, Underdog Woof, VoXtream3, Wilga, VoiceCraft, ZipVoice, Echo-TTS, MMS-TTS, MiraTTS
- **Unclear (1):** Step-Audio-EditX

This is our reading, not legal advice. Licenses change: check the linked source before you ship. Copy a real person's voice only with their permission.

## Ask from your AI assistant

OpenSpeech is also an MCP server, so Claude, Cursor, VS Code and others can look up a model for you. It is free, read-only and needs no account.

```bash
claude mcp add --transport http openspeech https://www.openspeech.dev/mcp
```

For other assistants, add `https://www.openspeech.dev/mcp` as a remote MCP server. Then ask, for example: "Which open voice model speaks German, runs without a GPU and may be used in a product?"

| Tool | What it answers |
|---|---|
| `find_tts_model` | Which models fit a language, a budget of GPU memory, or commercial use |
| `compare_tts_models` | Two to four models next to each other |
| `get_tts_model` | License, hardware, install command and recordings of one model |

## Use the data

[`data/models.json`](data/models.json) holds everything the site shows. For example, all models that may be used commercially and run without a GPU:

```bash
jq -r '.[] | select(.commercial_use == "permissive" and .vram_gb == 0) | .name' data/models.json
```

## Run it yourself

You need Node 22 or newer.

```bash
git clone https://github.com/sudomichael/openspeech
cd openspeech
npm install
npm run dev
```

Open http://localhost:3000. The recordings are in the repository, so no keys are needed. Voting and saved listening reviews need a Redis database (`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`); everything else works without it.

Built with Next.js, Tailwind CSS and plain JSON files.

## Suggest a model

- [Send us the name of a model](https://app.openspeech.dev/help), or
- add it yourself: one entry in `data/models.json` and three recordings. [CONTRIBUTING.md](CONTRIBUTING.md) shows how.
- Heard a broken recording or found a wrong license? [Tell us](https://app.openspeech.dev/help).

66 of the 115 models have recordings so far. The other 49 are the most useful place to help.

## No server, no setup

[OpenSpeech Studio](https://app.openspeech.dev) is our paid service: write a script, pick an open voice, download the finished audio. It pays for this directory. The studio's code is not part of this repository.

## License

The code is [MIT](LICENSE). Each model, voice and recording keeps the license of its own project. The first model list came from [awesome-ai-voice](https://github.com/wildminder/awesome-ai-voice). We are not affiliated with any model author.
