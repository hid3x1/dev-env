const BINARY_DETECTION_SAMPLE_SIZE = 8000;

/** A file containing a NUL byte within the first few KB is treated as binary, matching pre-commit-hooks' heuristic. */
export function isBinary(buffer: Buffer): boolean {
  return buffer.subarray(0, BINARY_DETECTION_SAMPLE_SIZE).includes(0);
}
