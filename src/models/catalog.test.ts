import { gptRealtime21Mini } from './catalog';
import { firstPassFields, modelSlug } from './modelDefinition';

describe('gptRealtime21Mini', () => {
  it('matches the field ids of the MCP schema', () => {
    expect(modelSlug(gptRealtime21Mini)).toBe('openai/gpt-realtime-2-1-mini');
    expect(firstPassFields(gptRealtime21Mini).map(field => field.id)).toEqual([
      'voice',
      'system_instructions',
      'reasoning',
      'transcription_model',
      'input_audio_format',
      'output_audio_format',
      'input_audio_rate',
      'output_audio_rate',
      'turn_detection_threshold',
      'turn_detection_silence_ms',
    ]);
  });

  it("defaults transcription to the model's own default", () => {
    const field = gptRealtime21Mini.fields.find(
      candidate => candidate.id === 'transcription_model',
    );

    expect(field?.defaultValue).toBe('gpt-live-transcribe');
    // Only the transcribers the model offers with no shutdown date.
    expect(field?.options?.map(option => option.value)).toEqual([
      'gpt-live-transcribe',
      'gpt-realtime-whisper',
    ]);
  });
});
