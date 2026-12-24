# Changelog

## 2026-12-24

- **Corrected install commands.** Until today some commands named packages that are not from the publisher of the model. If you installed one of these from our page, remove it with `pip uninstall <name>`. We have not checked what they do.

  | Model | Package we named, from May 31 to December 24, 2026 | Correct source |
  |---|---|---|
  | Qwen3-TTS | `qwen3-tts` | `pip install -U qwen-tts` |
  | CosyVoice 2 | `cosyvoice` | [FunAudioLLM/CosyVoice](https://github.com/FunAudioLLM/CosyVoice) |
  | KittenTTS | `kittentts` | `pip install kittenml` |
  | StyleTTS 2 | `styletts2` | [yl4579/StyleTTS2](https://github.com/yl4579/StyleTTS2) |
  | VibeVoice | `vibevoice` | Microsoft removed the code; the weights are on Hugging Face |
  | Parler-TTS | `parler-tts` | `pip install git+https://github.com/huggingface/parler-tts.git` |
  | Fish Speech 1.5 | `fish-speech` | [fishaudio/fish-speech](https://github.com/fishaudio/fish-speech) |

- The names we gave for Dia, IndexTTS 2, OpenVoice, Spark-TTS, MegaTTS 3 and Higgs Audio did not exist. They now follow the official pages.
- Package names are now checked against `data/packages.json`; a name that is not on that list fails the tests.
