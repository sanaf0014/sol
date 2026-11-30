import { describe, expect, it } from 'vitest';
import { describeSpeechFailure } from '../speechErrorMessages';

describe('describeSpeechFailure', () => {
  it('flags network error as environment issue without claiming noise', () => {
    const info = describeSpeechFailure('network', 'ta-IN');
    expect(info.kind).toBe('network');
    expect(info.isEnvironmentIssue).toBe(true);
    expect(info.message.toLowerCase()).not.toContain('noise');
  });

  it('reports no-speech clearly without claiming noise', () => {
    const info = describeSpeechFailure('no-speech', 'en-IN');
    expect(info.kind).toBe('no-speech');
    expect(info.isEnvironmentIssue).toBe(false);
    expect(info.message.toLowerCase()).not.toContain('noise');
  });

  it('maps both not-allowed and service-not-allowed to not-allowed', () => {
    const a = describeSpeechFailure('not-allowed', 'en-IN');
    const b = describeSpeechFailure('service-not-allowed', 'hi-IN');
    expect(a.kind).toBe('not-allowed');
    expect(a.isEnvironmentIssue).toBe(true);
    expect(b.kind).toBe('not-allowed');
    expect(b.isEnvironmentIssue).toBe(true);
  });

  it('includes the active locale in language-not-supported messages', () => {
    const info = describeSpeechFailure('language-not-supported', 'hi-IN');
    expect(info.kind).toBe('language-not-supported');
    expect(info.isEnvironmentIssue).toBe(true);
    expect(info.message).toContain('hi-IN');
  });

  it('uses "Too much noise, please repeat." for noise failures', () => {
    const info = describeSpeechFailure('noise', 'en-IN');
    expect(info.kind).toBe('noise');
    expect(info.message).toBe('Too much noise, please repeat.');
  });

  it('falls back cleanly to unknown kind including raw error code', () => {
    const info = describeSpeechFailure('weird-code', 'te-IN');
    expect(info.kind).toBe('unknown');
    expect(info.isEnvironmentIssue).toBe(false);
    expect(info.message).toContain('weird-code');
  });
});
