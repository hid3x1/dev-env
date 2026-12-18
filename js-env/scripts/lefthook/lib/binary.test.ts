import { fc, test } from '@fast-check/vitest';
import { describe, expect, it } from 'vitest';
import { isBinary } from './binary.ts';

const SAMPLE_SIZE = 8000;

/** Bytes from 1 to 255, so the only NUL in a sample is the one a test adds. */
function nonNulBytes(
  constraints: fc.IntArrayConstraints = {},
): fc.Arbitrary<Uint8Array> {
  return fc.uint8Array({ ...constraints, min: 1 });
}

/** `length` non-NUL bytes with a single NUL at `index`. */
function withNulAt(length: number, index: number): Buffer {
  const buffer = Buffer.alloc(length, 1);
  buffer[index] = 0;
  return buffer;
}

describe('isBinary', () => {
  // fast-check keeps arrays short by default; `size: 'max'` lets them reach the 8000-byte sample.
  test.prop({
    bytes: nonNulBytes({ maxLength: SAMPLE_SIZE * 2, size: 'max' }),
  })('NUL を含まない内容はバイナリと判定しない', ({ bytes }) => {
    expect(isBinary(Buffer.from(bytes))).toBe(false);
  });

  test.prop({
    sample: fc.integer({ min: 1, max: SAMPLE_SIZE * 2 }).chain((length) =>
      fc.record({
        length: fc.constant(length),
        index: fc.integer({ min: 0, max: length - 1 }),
      }),
    ),
  })(
    'NUL が先頭 8000 バイト以内にあるときだけバイナリと判定する',
    ({ sample: { length, index } }) => {
      expect(isBinary(withNulAt(length, index))).toBe(index < SAMPLE_SIZE);
    },
  );

  it('8000 バイト目の NUL はバイナリと判定する', () => {
    expect(isBinary(withNulAt(SAMPLE_SIZE + 1, SAMPLE_SIZE - 1))).toBe(true);
  });

  it('8001 バイト目の NUL は判定に使わない', () => {
    expect(isBinary(withNulAt(SAMPLE_SIZE + 1, SAMPLE_SIZE))).toBe(false);
  });
});
