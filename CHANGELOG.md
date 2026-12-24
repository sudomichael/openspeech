# Changelog

## 2026-12-24

- **Twenty new model families:** Fish Audio Drama 3, ZONOS3, Kitten TTS 2, Supertonic 3, Higgs TTS 3, IndexTTS 2.5, VibeVoice Realtime, VieNeu-TTS v3 Turbo, Breeze TTS 2, Phonon, Caramel-2, Maya 2 Native, Ming 3.0 TTS, Magpie TTS Multilingual, Audio8 Realistic Air, Libra TTS, sanoTTS, LuxTTS, EMA Lightning, tiny-voca.
- Every entry now has `checked_on`, the day we last compared it with the publisher's pages, and `publisher`. New entries also name the page each fact was read on.
- `scripts/catalog/run.mjs` compares the listed licenses with the ones we read, looks for new models, and checks that the install packages still have the same owners.
- **Corrected install commands.** Until today some commands named packages that are not from the publisher of the model. If you installed one of these from our page, remove it with `pip uninstall <name>`. We have not checked what they do.

  | Model | Package we named, from May 31 to December 24, 2026 | Correct source |
  |---|---|---|
  | Qwen3-TTS | `qwen3-tts` | `pip install -U qwen-tts` |
  | CosyVoice 2 | `cosyvoice` | [QwenAudio/CosyVoice](https://github.com/QwenAudio/CosyVoice) |
  | KittenTTS | `kittentts` | `pip install kittenml` |
  | StyleTTS 2 | `styletts2` | [yl4579/StyleTTS2](https://github.com/yl4579/StyleTTS2) |
  | VibeVoice | `vibevoice` | Microsoft removed the code; the weights are on Hugging Face |
  | Parler-TTS | `parler-tts` | `pip install git+https://github.com/huggingface/parler-tts.git` |
  | Fish Speech 1.5 | `fish-speech` | [fishaudio/fish-speech](https://github.com/fishaudio/fish-speech) |

- The names we gave for Dia, IndexTTS 2, OpenVoice, Spark-TTS, MegaTTS 3 and Higgs Audio did not exist. They now follow the official pages.
- Package names are now checked against `data/packages.json`; a name that is not on that list fails the tests.
