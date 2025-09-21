// Function to chunk array into overlapping segments for connected routes
export function chunkArrayWithOverlap<T>(array: T[], chunkSize: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += chunkSize - 1) {
    // Overlap by 1 point to connect segments
    const endIndex = Math.min(i + chunkSize, array.length);
    chunks.push(array.slice(i, endIndex));
  }
  return chunks;
}