<div align="center">

<img src="https://raw.githubusercontent.com/wiroai/ReactNative-Realtime/main/.github/assets/wiro-logo.png" alt="Wiro AI" width="240">

# Wiro Realtime for React Native: Voice AI Example for Android and iOS

Realtime voice AI for Android and iOS in React Native and TypeScript: live conversation, speech-to-text and text-to-speech with the Wiro AI API.

[![React Native 0.87](https://img.shields.io/badge/React%20Native-0.87-111111?style=for-the-badge&color=111111&logo=react&logoColor=white)](https://reactnative.dev) [![Android API 26+](https://img.shields.io/badge/Android-API%2026%2B-111111?style=for-the-badge&color=111111&logo=android&logoColor=white)](#requirements) [![iOS 15.1+](https://img.shields.io/badge/iOS-15.1%2B-111111?style=for-the-badge&color=111111&logo=apple&logoColor=white)](#requirements) [![CI](https://img.shields.io/github/actions/workflow/status/wiroai/ReactNative-Realtime/ci.yml?branch=main&style=for-the-badge&color=111111&label=CI&logo=githubactions&logoColor=white)](https://github.com/wiroai/ReactNative-Realtime/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-111111?style=for-the-badge&color=111111)](LICENSE)

[Website](https://wiro.ai) · [Models](https://wiro.ai/models) · [Docs](https://wiro.ai/docs/realtime-voice-conversation) · [Dashboard](https://wiro.ai/panel)

</div>

Wiro Realtime for React Native is the official open-source example for
building realtime voice AI into Android and iOS apps with React Native,
TypeScript and the Wiro AI API. Its three tabs stream audio over
WebSocket for a live speech-to-speech conversation with barge-in, live
speech-to-text from the microphone, and text-to-speech playback. The
auth, networking, realtime and audio layers have no React dependency,
so you can lift them into your own app.

<p align="center">
  <img src="screenshots/conversation.png" alt="Conversation tab of the React Native app with a Start conversation button" width="220">
  <img src="screenshots/transcription.png" alt="Transcription tab of the React Native app with a Start transcribing button" width="220">
  <img src="screenshots/speech.png" alt="Speech tab of the React Native app with a text-to-speech prompt and a Play button" width="220">
</p>

## What's inside

Three realtime audio flows, each a tab in the app, each backed by a
live Wiro AI model over one WebSocket protocol:

| Flow | Model | What it does |
| --- | --- | --- |
| Conversation | [`openai/gpt-realtime-2-1-mini`](https://wiro.ai/models/openai/gpt-realtime-2-1-mini) | Full-duplex voice chat with barge-in |
| Transcription | [`mistralai/voxtral-mini-4b-realtime-2602`](https://wiro.ai/models/mistralai/voxtral-mini-4b-realtime-2602) | Live speech-to-text as you talk |
| Speech | [`openmoss/moss-tts-realtime`](https://wiro.ai/models/openmoss/moss-tts-realtime) or [`openbmb/voxcpm2`](https://wiro.ai/models/openbmb/voxcpm2) | Streaming text-to-speech playback |

The chrome is `react-native-paper` Material 3, all system
components: bottom tabs, app bars, a floating toolbar for the live
call controls, an animated level meter driven by the real
microphone level, chat-bubble transcripts, and Material loading
indicators while connecting. Light and dark Wiro themes follow the
system. There is no custom orb, wave, or tab bar.

## Features

- Live speech-to-speech conversation with voice activity detection,
  barge-in, and a noise gate
- Realtime microphone transcription with streaming partial results
- Streaming text-to-speech with bounded PCM playback
- One native audio graph per platform for capture and playback
  (`AudioRecord`/`AudioTrack` on Android, `AVAudioEngine` on iOS)
  behind a single `WiroPcmAudio` TurboModule, so the platform echo
  canceller (AEC) actually works
- Signed REST Run requests and the full Wiro AI realtime WebSocket
  protocol, in pure TypeScript
- Bounded capture/playback queues, safe PCM overflow shedding, audio
  route and interruption handling
- Cross-feature guard so two tabs never hold the microphone at once
- Automatic reconnect to the same task on socket drops, with a
  bounded restart budget
- Session lifecycle covered by Jest unit tests and fakes, so no
  device is needed to verify the plumbing

## Requirements

- Node 22.11+
- A **physical** Android or iOS phone (the emulator or simulator
  microphone is not a usable voice path)
- Android: Android Studio (or the SDK) with compileSdk 37, minSdk 26
- iOS: Xcode with a valid signing team, CocoaPods, iOS 15.1+
- A [Wiro AI project and API key](https://wiro.ai/panel/project/new)

## Run

Install JavaScript dependencies:

```sh
npm install
```

Copy the credential template and set the key:

```sh
cp .env.example .env
```

Edit `.env`:

```
WIRO_API_KEY=YOUR_API_KEY
WIRO_API_SECRET=
```

`WIRO_API_SECRET` is only for signature-based Wiro AI projects. Leave
it empty for API-key-only projects. `.env` is gitignored.

Launch fails fast when `WIRO_API_KEY` is missing.

Then, on Android, plug in a physical phone and run:

```sh
npm run android
```

On iOS, install pods once, then run:

```sh
bundle install
cd ios && bundle exec pod install && cd ..
npm run ios -- --device
```

> **Credentials warning:** `.env` values are bundled into the app
> at build time via `react-native-config`. Never distribute builds
> containing real credentials: production apps should authenticate
> through a controlled backend or a short-lived credential flow.

## Make it yours

[`src/app/conversationConfig.ts`](src/app/conversationConfig.ts)
holds the persona, the voice, and the model. Editing that one file
is the whole of turning this example into a product.

```ts
PERSONA: '...who the assistant is...',
VOICE: 'marin',
```

Common changes:

- **Give the assistant a job**: rewrite `PERSONA`.
- **Change the voice**: set `VOICE` to any option the model catalog
  lists (`src/models/catalog.ts`).
- **Tune the engineering parameters**: `parameters` overrides the
  catalog defaults for turn detection, audio formats, and rates.
- **Ship only the conversation**: delete `src/ui/transcription/`,
  `src/ui/speech/`, `src/services/transcription/`, and
  `src/services/speech/` (plus their `*.test.ts` files), then
  remove the two destinations from `src/ui/home/screen.tsx`.
  Shared layers under `models/`, `networking/`, `auth/`,
  `realtime/`, and `audio/` are untouched.

## How a conversation runs

```text
REST:      https://api.wiro.ai/v1
WebSocket: wss://socket.wiro.ai/v1
Run:       POST /Run/{owner}/{model}
```

1. `POST /Run/{owner}/{model}` returns a task id and a task token.
2. A WebSocket opens and subscribes with
   `{ "type": "task_info", "tasktoken": "..." }`.
3. After `task_stream_ready`, 20 ms PCM chunks stream up as
   `UTF8(tasktoken + "|") + pcm_bytes`; audio and transcripts stream
   back.
4. The app sends `task_session_end` on leave, which closes the
   session. A quiet session is closed by the server after 30 seconds
   without speech, and the app then receives `task_end` and
   `task_postprocess_end`.

Audio is signed 16-bit PCM, 24 kHz, mono, little-endian on both
sides.

Authentication is `x-api-key` alone, or `x-api-key` + `x-nonce` +
`x-signature` where the signature is
`HMAC-SHA256(key = API_KEY, message = API_SECRET + NONCE)`.

## Project layout

```text
src/
  app/          entry config, env, theme (Wiro light/dark)
  models/       catalog, parameters, run result
  networking/   HTTP client, endpoints, Run launcher
  auth/         credentials, nonce, headers
  realtime/     socket, session, framing
  audio/        PCM constants, recorder/player queues, sink types
  services/     Conversation / Transcription / Speech (no React)
  ui/           navigation + screens
    home/ conversation/ transcription/ speech/ shared/
specs/          TurboModule codegen spec (NativeWiroPcmAudio.ts)
android/        RN app + WiroPcmAudio Kotlin module
ios/            RN app + WiroPcmAudio Swift module
```

`models/`, `networking/`, `auth/`, `realtime/`, and `audio/` have
no dependency on React or any screen service and cover the whole
Wiro AI integration, so they are the part worth lifting into your
own app. Tests mirror `src/` and live next to the code
(`*.test.ts`); fakes live in `support/` folders.

## Tests

```sh
npm run lint && npm run typecheck && npm test
```

Tests mirror `src/` and ship fakes for audio, network, and the
socket, so the entire session lifecycle runs without a device. CI
runs the same three commands on pushes to `main` and on pull
requests.

## Contributing

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a pull
request; [`AGENTS.md`](AGENTS.md) is the architecture document it
points at. To report a security problem, follow
[`SECURITY.md`](SECURITY.md) instead of opening a public issue.

## Documentation

- [Realtime voice guide](https://wiro.ai/docs/realtime-voice-conversation)
- [Wiro AI documentation](https://wiro.ai/docs)
- [Available models](https://wiro.ai/models)
- Same example on other platforms:
  [Swift](https://github.com/wiroai/Swift-Realtime) ·
  [Kotlin](https://github.com/wiroai/Kotlin-Realtime) ·
  [Flutter](https://github.com/wiroai/Dart-Realtime)
- [ReactNative-QuickStart](https://github.com/wiroai/ReactNative-QuickStart):
  Wiro AI SDK for React Native and Expo, published as [`@wiro-ai/wiro-react-native` on npm](https://www.npmjs.com/package/@wiro-ai/wiro-react-native)

## More from Wiro AI

| Repository | What it is |
| --- | --- |
| [Wiro-MCP](https://github.com/wiroai/Wiro-MCP) | Official MCP server for Wiro AI, [`@wiro-ai/wiro-mcp` on npm](https://www.npmjs.com/package/@wiro-ai/wiro-mcp) |
| [Wiro-Agent-Connectors](https://github.com/wiroai/Wiro-Agent-Connectors) | MCP connectors for Gmail, Shopify, YouTube, Notion and other services without an official MCP server, [`@wiro-ai/wiro-agent-connectors` on npm](https://www.npmjs.com/package/@wiro-ai/wiro-agent-connectors) |
| [Wiro-LLM](https://github.com/wiroai/Wiro-LLM) | Vercel AI SDK provider for chat, images, speech, transcription and video, [`@wiro-ai/wiro-llm` on npm](https://www.npmjs.com/package/@wiro-ai/wiro-llm) |
| [Wiro-Chromium-Extension](https://github.com/wiroai/Wiro-Chromium-Extension) | Wiro AI extension for Chrome, Edge, Opera and Brave |
| [Wiro-Firefox-Extension](https://github.com/wiroai/Wiro-Firefox-Extension) | Wiro AI add-on for Firefox |
| [Wiro-Safari-Extension](https://github.com/wiroai/Wiro-Safari-Extension) | Wiro AI extension for Safari on the Mac |
| [Wiro-Plugin](https://github.com/wiroai/Wiro-Plugin) | Wiro AI plugin for Cursor, Claude Code, Gemini CLI, Devin, Antigravity and Kiro |
| [Wiro-Skills](https://github.com/wiroai/Wiro-Skills) | Agent skills for images, image edits, video, music, speech, transcripts, 3D and model search |
| [Swift-QuickStart](https://github.com/wiroai/Swift-QuickStart) | WiroKit, the Wiro AI SDK for iOS |
| [Kotlin-QuickStart](https://github.com/wiroai/Kotlin-QuickStart) | WiroKit, the Wiro AI SDK for Android |
| [Dart-QuickStart](https://github.com/wiroai/Dart-QuickStart) | Wiro AI SDK for Dart and Flutter, [`wiro` on pub.dev](https://pub.dev/packages/wiro) |
| [ReactNative-QuickStart](https://github.com/wiroai/ReactNative-QuickStart) | Wiro AI SDK for React Native and Expo, [`@wiro-ai/wiro-react-native` on npm](https://www.npmjs.com/package/@wiro-ai/wiro-react-native) |
| [Swift-Realtime](https://github.com/wiroai/Swift-Realtime) | Realtime voice AI example for iOS |
| [Kotlin-Realtime](https://github.com/wiroai/Kotlin-Realtime) | Realtime voice AI example for Android |
| [Dart-Realtime](https://github.com/wiroai/Dart-Realtime) | Realtime voice AI example for Flutter |
| [n8n-nodes-wiro](https://github.com/wiroai/n8n-nodes-wiro) | One Wiro AI node for n8n with a searchable model picker, [`@wiro-ai/n8n-nodes-wiro` on npm](https://www.npmjs.com/package/@wiro-ai/n8n-nodes-wiro) |
| [Wiro-Dify-Plugin](https://github.com/wiroai/Wiro-Dify-Plugin) | Wiro AI plugins for Dify: the LLM gateway as a model provider, plus image, video, speech and music tools |
| [Wiro-ComfyUI](https://github.com/wiroai/Wiro-ComfyUI) | Wiro AI nodes for ComfyUI |
| [Wiro-Hermes](https://github.com/wiroai/Wiro-Hermes) | Wiro AI plugins for Hermes Agent: image, video, audio and 3D tools, plus the LLM gateway as a model provider |
| [Wiro-Zed](https://github.com/wiroai/Wiro-Zed) | Wiro AI MCP server extension for Zed |
| [Wiro-Action](https://github.com/wiroai/Wiro-Action) | GitHub Action for Wiro AI models and the LLM gateway, [on the GitHub Marketplace](https://github.com/marketplace/actions/wiro-ai-action) |
| [Wiro-Raycast](https://github.com/wiroai/Wiro-Raycast) | Wiro AI extension for Raycast: image and video generation, LLM chat and model search |
| [Wiro-WordPress](https://github.com/wiroai/Wiro-WordPress) | Wiro AI plugin for WordPress: featured images, image edits, alt text, narration and SEO suggestions |
| [Wiro-Obsidian](https://github.com/wiroai/Wiro-Obsidian) | Wiro AI plugin for Obsidian: images, video, speech, music, transcription and text tools |
| [Wiro-Blender](https://github.com/wiroai/Wiro-Blender) | Wiro AI add-on for Blender: text to 3D, image to 3D and textures |
| [Wiro-Figma](https://github.com/wiroai/Wiro-Figma) | Wiro AI plugin for Figma: images, vectors, image edits and text |
| [Wiro-Next-Starter](https://github.com/wiroai/Wiro-Next-Starter) | Next.js starter for Wiro AI: Playground, image, video and audio tools, and LLM chat, ready for Vercel and Railway |
| [Wiro-Docs](https://github.com/wiroai/Wiro-Docs) | Source of the Wiro AI API docs |
| [wiroai.github.io](https://wiroai.github.io) | Every open-source project from Wiro AI on one page, with a page for each repository |

[Website](https://wiro.ai) · [Models](https://wiro.ai/models) · [Docs](https://wiro.ai/docs) · [X](https://x.com/wiroai)

## License

[MIT](LICENSE)

---

<div align="center">

<img src="https://wiro.ai/images/koala/accent-heavy-koala.png" alt="Wiro AI koala mascot" width="80" />

**Built by the Wiro AI team**

[wiro.ai](https://wiro.ai) · [GitHub @wiroai](https://github.com/wiroai)

</div>
